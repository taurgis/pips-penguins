/**
 * @file What one finger does on the board (docs/design.md section 5). A swipe
 * lifts a penguin: from a third of a spot it shows what would happen, beyond
 * half letting go does it. Two taps do the same. A tap on Pip makes him walk, or
 * asks for help where he cannot. It never changes the level itself: a move goes
 * to the game.
 */

import { guard } from './guard.js';

/** @typedef {import('../contracts.js').Target} Target */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Session} Session */

/** How far along the way to the next spot shows what would happen, and does it. */
const SHOW_AT = 1 / 3;
const PLAY_AT = 1 / 2;

/** The spots beside and behind one. @param {Session} session @param {Spot} spot */
export function besides(session, spot) {
  const width = session.level.rows[0].length;
  const column = spot % width;
  return [
    column > 0 ? spot - 1 : -1,
    column < width - 1 ? spot + 1 : -1,
    spot - width,
    spot + width,
  ].filter((other) => other >= 0 && other < session.state.spots.length);
}

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {() => Session|null} deps.session
 * @param {(a: Spot, b: Spot) => void} deps.swap one the rules allow
 * @param {(why: import('../contracts.js').Why, a: Spot, b?: Spot) => void} deps.refused
 * @param {(peek: import('../contracts.js').Peek|null) => void} deps.held what a finger shows
 * @param {(side: import('../contracts.js').Side|null) => void} deps.pip a tap on Pip or on his other floe
 */
export function createTouch({ board, session, swap, refused, held, pip }) {
  /** @type {Spot|null} the penguin picked by a tap */
  let picked = null;
  /** The finger that is down. @type {{ target: Target, x: number, y: number, over: Spot|null, k: number } | null} */
  let finger = null;

  /** What the board answers, or nothing when it fails: a finger never ends a level. */
  function ask(question) {
    let answer = null;
    guard(() => { answer = question(); });
    return answer;
  }

  const penguinAt = (spot) => session().state.spots[spot] !== null;

  function pick(spot) {
    if (spot === picked) return;
    picked = spot;
    guard(() => board.pick(spot));
  }

  /** Put down what a finger holds. */
  function putDown() {
    if (finger?.over === null || finger === null) return;
    finger.over = null;
    finger.k = 0;
    guard(() => board.let());
    held(null);
  }

  /** A swap that a child asked for, by a swipe or a second tap. */
  function trySwap(a, b) {
    const peek = session().peek(a, b);
    pick(null);
    if (peek.ok) swap(a, b);
    else refused(/** @type {{ why: import('../contracts.js').Why }} */ (peek).why, a, b);
  }

  /** The neighbour the finger goes towards, and how far: 0 to 1 of the way. */
  function towards(from, dx, dy) {
    const start = board.screenOf({ spot: from });
    let best = null;
    for (const spot of besides(session(), from)) {
      const end = board.screenOf({ spot });
      const wx = end.x - start.x;
      const wy = end.y - start.y;
      const length = wx * wx + wy * wy;
      if (!length) continue;
      const k = (dx * wx + dy * wy) / length;
      if (k > 0 && (!best || k > best.k)) best = { spot, k: Math.min(1, k) };
    }
    return best;
  }

  /** A tap, with the finger lifted where it came down. @param {Target|null} target */
  function tap(target) {
    if (!target) {
      pick(null);
      return;
    }
    if ('pip' in target) {
      pick(null);
      pip(target.pip);
      return;
    }
    const { spot } = target;
    if (picked === spot) pick(null);
    else if (picked !== null && besides(session(), picked).includes(spot)) trySwap(picked, spot);
    else {
      // also a spot with nobody: what lies there may answer a tap
      const why = session().why(spot);
      pick(null);
      if (why && why !== 'edge') refused(why, spot);
      else if (penguinAt(spot)) pick(spot);
    }
  }

  return {
    get picked() { return picked; },
    /** The position is another one now, and the board shows it: nothing is picked or held. */
    reset() {
      picked = null;
      finger = null;
    },
    /** Nothing stays picked or lifted: a button was pressed, or the level is left. */
    clear() {
      putDown();
      finger = null;
      pick(null);
    },
    down(x, y) {
      const target = ask(() => board.at(x, y));
      finger = { target, x, y, over: null, k: 0 };
    },
    /** The finger moved far enough to be swiping. */
    move(x, y) {
      const from = finger?.target && 'spot' in finger.target ? finger.target.spot : null;
      if (from === null || !penguinAt(from)) return;
      const next = ask(() => towards(from, x - finger.x, y - finger.y));
      if (!next) {
        putDown();
        return;
      }
      pick(null);
      const peek = session().peek(from, next.spot);
      finger.over = next.spot;
      finger.k = next.k;
      guard(() => board.hold(from, next.spot, next.k, peek));
      held(next.k >= SHOW_AT ? peek : null);
    },
    up(x, y, moved) {
      const was = finger;
      if (!was) return;
      if (moved && was.over !== null) {
        this.move(x, y);
        const { over, k } = finger;
        putDown();
        finger = null;
        if (over !== null && k > PLAY_AT) trySwap(/** @type {{ spot: Spot }} */ (was.target).spot, over);
        return;
      }
      finger = null;
      // A shaky finger still counts, as long as it ends where it began.
      if (moved && JSON.stringify(ask(() => board.at(x, y))) !== JSON.stringify(was.target)) return;
      tap(was.target);
    },
    /** The system took the finger away: the penguin goes back. */
    cancel() {
      putDown();
      finger = null;
    },
  };
}
