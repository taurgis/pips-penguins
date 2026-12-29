/**
 * @file What one finger does on the board (docs/design.md section 5). A penguin
 * comes up under it and goes along. Once it is far enough the board shows what
 * would happen, and letting go does just that. Two taps do the same. A tap on Pip makes him walk, or
 * asks for help where he cannot. It never changes the level itself: a move goes
 * to the game.
 */

import { guard } from 'pips-engine/app/guard.js';

/** @typedef {import('../contracts.js').Target} Target */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Session} Session */

/** From this far along the way to the next spot letting go does it, until it is back at this: a finger
 *  that shakes, or rolls a little as it comes off the glass, changes nothing. */
const GO_AT = 0.45;
const BACK_AT = 0.3;
/** Another neighbour has to be this much nearer before the finger goes to that one. */
const TURN_AT = 0.12;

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
  /** The finger that is down. @type {{ target: Target, x: number, y: number, over: Spot|null, go: boolean, up: boolean } | null} */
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
    if (!finger?.up) return;
    Object.assign(finger, { over: null, go: false, up: false });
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

  /**
   * The neighbour the finger goes towards, how far (0 to 1), and how far it is to the right and the front.
   * @param {Spot} from @param {Spot|null} over the neighbour it went to until now
   */
  function towards(from, over, dx, dy) {
    const start = board.screenOf({ spot: from });
    /** @type {[number, number]} */
    const way = [0, 0];
    let best = null;
    for (const spot of besides(session(), from)) {
      const end = board.screenOf({ spot });
      const wx = end.x - start.x;
      const wy = end.y - start.y;
      const length = wx * wx + wy * wy;
      if (!length) continue;
      const k = (dx * wx + dy * wy) / length;
      const aside = Math.abs(spot - from) === 1;
      const sign = spot > from ? 1 : -1;
      // where there is a neighbour on both sides, the one it goes to says how far
      if (k > 0 || !way[aside ? 0 : 1]) way[aside ? 0 : 1] = k * sign;
      const near = k + (spot === over ? TURN_AT : 0);
      if (k > 0 && (!best || near > best.near)) best = { spot, k: Math.min(1, k), near };
    }
    return { b: best?.spot ?? null, k: best?.k ?? 0, way };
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
    /** @returns {boolean} the finger landed on something */
    down(x, y) {
      const target = ask(() => board.at(x, y));
      finger = { target, x, y, over: null, go: false, up: false };
      // the second tap of a swap is for the one that was picked
      const second = () => picked !== null && besides(session(), picked).includes(target.spot);
      if (target && 'spot' in target && penguinAt(target.spot) && !session().why(target.spot) && !second()) {
        finger.up = true;
        guard(() => board.grab(target.spot));
      }
      return Boolean(target);
    },
    /** The finger moved far enough to be swiping. */
    move(x, y) {
      const from = finger?.target && 'spot' in finger.target ? finger.target.spot : null;
      if (from === null || !penguinAt(from)) return;
      const next = ask(() => towards(from, finger.over, x - finger.x, y - finger.y));
      if (!next) {
        putDown();
        return;
      }
      pick(null);
      const { b } = next;
      const peek = b === null ? null : session().peek(from, b);
      finger.go = b !== null && next.k >= (finger.go && finger.over === b ? BACK_AT : GO_AT);
      finger.over = b;
      finger.up = true;
      const { go } = finger;
      guard(() => board.hold(from, { ...next, ok: Boolean(peek?.ok), go }, peek));
      held(go ? peek : null);
    },
    up(x, y, moved) {
      const was = finger;
      if (!was) return;
      if (moved && was.over !== null) {
        this.move(x, y);
        const { over, go } = finger;
        putDown();
        finger = null;
        if (over !== null && go) trySwap(/** @type {{ spot: Spot }} */ (was.target).spot, over);
        return;
      }
      putDown();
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
