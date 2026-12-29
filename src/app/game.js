/**
 * @file The game screen: it connects the session (what happens), the board (the
 * picture), the play buttons and the sound. The rules are always ahead of the
 * picture. A finger that comes while a turn still moves waits while the rest of
 * it goes by quicker (answer.js); in calm motion the picture is cut to where the
 * state says (docs/architecture.md section 1). A broken animation or sound never
 * ends a level.
 */

import { isOpen, levelAt, nextLevel, PARTS } from '../shared/campaign.js';
import { readInsets } from '../ui/base/layout.js';
import { createPlayUi } from '../ui/play/index.js';
import { createAnswer } from './answer.js';
import { createEnding } from './ending.js';
import { guard, waited } from 'pips-engine/app/guard.js';
import { createKept } from './kept-level.js';
import { createPlaceAhead } from 'pips-engine/app/place-ahead.js';
import { createThinking } from './thinking.js';
import { createTouch } from './touch.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Session} Session */

/** The room the buttons take, and what a card asks for on top of that. */
function widest(insets, covers) {
  const side = (name) => Math.max(insets[name], covers?.[name] ?? 0);
  return { top: side('top'), right: side('right'), bottom: side('bottom'), left: side('left') };
}

/** How many penguins still stand on the ice. @param {Session} session */
const onIce = (session) => session.state.spots
  .filter((id) => id !== null && session.crew[id].kind === 'penguin').length;

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {import('../contracts.js').Board} deps.board
 * @param {import('../contracts.js').Audio} deps.audio
 * @param {import('../contracts.js').Reader} deps.reader
 * @param {readonly Level[]} deps.levels
 * @param {(name: import('../contracts.js').PlaceName) => import('../contracts.js').Place} deps.placeFor
 * @param {(levelId: number, moments: string[]) => { isNew: boolean, earned: import('../contracts.js').Earned|null }} deps.onSolved
 * @param {() => number[]} deps.solved
 * @param {() => import('../contracts.js').Rest} deps.restNow counts a solved level
 * @param {(granted: () => void) => void} deps.onMoreTime
 * @param {() => boolean} deps.leftHanded
 * @param {() => void} deps.onSoundOn the child asked for sound in Pip's bubble
 * @param {(idea: string) => number} deps.known
 * @param {(idea: string, times: number) => void} deps.onKnown
 * @param {() => void} deps.onHome
 * @param {() => void} deps.onMap
 * @param {() => void} [deps.releaseFingers]
 * @param {import('../contracts.js').PlayCallbacks['showPart']} [deps.showPart] the picture at the end of a part
 * @param {typeof createPlayUi} [deps.createUi] a test passes its own, so that it needs no page
 * @param {typeof readInsets} [deps.insets] likewise
 * @param {Parameters<typeof createPlaceAhead>[0]['run']} [deps.prepareAhead] likewise
 * @param {Parameters<typeof createKept>[0]} [deps.halfway] the half-played level in the save
 * @param {Parameters<typeof createAnswer>[0]['marks']} [deps.marks] the ring and the tick of a touch
 * @param {(swap: () => void) => unknown} [deps.pass] goes over to another level with no hard cut
 */
export function createGame({
  root, board, audio, reader, levels, placeFor, onSolved, solved, restNow, onMoreTime, leftHanded, onSoundOn,
  known, onKnown, onHome, onMap, showPart, releaseFingers = () => {}, createUi = createPlayUi, insets = readInsets, prepareAhead,
  halfway = { get: () => null, set() {} }, marks = { ring() {}, tick() {} }, pass = (swap) => swap(),
}) {
  /** @type {Level|null} */
  let level = null;
  /** The level on the screen. @type {import('./kept-level.js').Play | null} */
  let play = null;
  /** Levels that were left half way go on where they were, the last one also after a reload. */
  const kept = createKept(halfway);
  let done = false;
  /** A turn whose picture is still running. */
  let turning = null;
  /** The last turn, for the buttons over the floe. */
  let told = null;
  /** Counts up at every change of level, so that what was on its way knows that it is over. */
  let run = 0;

  const sound = (name, detail) => guard(() => audio.sfx(name, detail));
  const ahead = createPlaceAhead({ board, levels, placeFor, run: prepareAhead });
  const ending = createEnding({ board, ui: () => ui, sound, live: levels.length, onSolved, solved, restNow });
  const thinking = createThinking({
    onStuck() {
      play.visit.stuck();
      sound('stuck');
    },
    tell: (stuck, because) => ui.hopeless(stuck, because),
  });

  const touch = createTouch({
    board,
    session: () => play.session,
    swap(a, b) {
      const { pip } = play.session.state;
      turn({ a: Math.min(a, b), b: Math.max(a, b), ...(pip ? { pip } : {}) });
    },
    refused(why, a, b) {
      guard(() => board.refuse({ a, b, why }));
      sound('no');
      ui.refused(why);
    },
    held: (peek) => ui.held(peek),
    pip(side) {
      if (!level.pip) {
        // Through the play screen, so that the coach knows and Pip says what he shows.
        ui.askPip();
        return;
      }
      // His empty floe, or the other one when he himself is tapped.
      walk(side && side !== play.session.state.pip ? side : play.session.state.pip === 'left' ? 'right' : 'left');
    },
  });

  const answer = createAnswer({
    board,
    touch,
    session: () => play.session,
    marks,
    sound,
    shown: () => Boolean(play),
    open: () => Boolean(play) && !done,
    moving: () => Boolean(turning),
    fresh: () => level.role === 'show' && turning?.seenBefore === false && !solved().includes(level.id),
    skip: () => ending.skip(),
    cut: settle,
  });

  const ui = createUi(root, {
    onUndo: undo,
    onRestart: () => back((session) => session.again(), (visit) => visit.again()),
    onHelp: help,
    onHand: (at) => guard(() => board.hand(at)),
    skip: ending.skip,
    showPart,
    onNext: () => pass(() => start(nextLevel(solved(), levels.length))),
    onOther: () => pass(() => start(elsewhere() ?? nextLevel(solved(), levels.length))),
    canOther: () => elsewhere() !== null,
    onAgain: () => start(level.id),
    onHome: () => onHome(),
    onMap: () => onMap(),
    onMoreTime,
    known,
    onKnown,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    readingSilenced: () => reader.silenced(),
    onSoundOn,
    leftHanded,
    locate: (what) => board.screenOf(what),
    onPipSay(text, mood) {
      guard(() => audio.pipSay(text, mood));
      guard(() => board.pipMood(mood));
    },
  });

  function sync() {
    if (!play) return;
    const { session } = play;
    ui.sync({ canUndo: session.canUndo, pip: session.state.pip, left: onIce(session) });
  }

  /** Put everything that moves where it belongs, and say what the turn brought. */
  function settle() {
    if (!turning) return;
    guard(() => board.finish());
    landed(turning);
  }

  /** The picture of a turn has come to rest. */
  function landed(mine) {
    if (turning !== mine) return;
    turning = null;
    ui.turned(mine.turn, mine.seenBefore);
    if (!play.session.solved) return;
    answer.clear();
    finish();
  }


  /** @param {import('../contracts.js').Move} move */
  function turn(move) {
    const { session, visit, seen } = play;
    const next = session.play(move);
    if (!next) return;
    touch.reset();
    visit.turned(next);
    const key = JSON.stringify(next.state);
    const mine = { turn: next, seenBefore: seen.has(key) };
    seen.add(key);
    turning = mine;
    told = next;
    kept.note(play);
    guard(() => board.help(null));
    guard(() => board.hand(null));
    ui.held(null);
    sync();
    waited(() => board.play(next, answer.cue)).then(() => { landed(mine); answer.drain(); });
  }

  /** A button or a key may act on the level: it is open, unsolved and at rest. */
  function ready() {
    settle();
    return Boolean(play) && !done;
  }

  /** Pip walks to his other floe. It is not a move. @param {import('../contracts.js').Side} side */
  function walk(side) {
    if (answer.waits()) return answer.later(() => walk(side));
    if (!ready() || !play.session.walk(side)) return;
    play.visit.walked();
    kept.note(play);
    guard(() => board.help(null));
    sound('walk');
    ui.walked(side);
    sync();
    waited(() => board.walk(side));
  }

  /**
   * Step back and Again: the board goes to the other position without a story.
   * @param {(session: Session) => boolean} change
   * @param {(visit: import('./kept-level.js').Play['visit']) => void} note
   */
  function back(change, note) {
    if (answer.waits()) return answer.later(() => back(change, note));
    if (!ready()) return;
    touch.clear();
    if (!change(play.session)) return;
    note(play.visit);
    kept.note(play);
    guard(() => board.help(null));
    sound('undo');
    guard(() => board.show(play.session.state));
    ui.pipAt(board.screenOf({ pip: play.session.state.pip }));
    sync();
  }

  function undo() {
    back((session) => session.undo(), (visit) => visit.back());
  }

  function help() {
    if (!ready()) return null;
    const given = play.session.help();
    if ('step' in given) {
      play.visit.helped(given.step);
      kept.note(play);
    }
    // At its second step Pip goes to the side from where it can be done.
    const walks = 'walk' in given && given.step === 2;
    const swaps = 'step' in given && given.step === 3 && 'move' in given;
    // Help that only points may come by itself: a penguin that was picked by a tap stays picked.
    if (walks || swaps) touch.clear();
    if (walks) walk(given.walk);
    else if (swaps) turn(given.move);
    else guard(() => board.help(given));
    return given;
  }

  /** Forget what is on its way: the picture and the finger. */
  function cancel() {
    run += 1;
    turning = null;
    answer.clear();
    ending.cancel();
    releaseFingers();
    touch.clear();
    guard(() => board.finish());
    guard(() => board.help(null));
    guard(() => board.hand(null));
    reader.stop();
  }

  /** What Next will open once this level is solved. */
  const comingUp = () => nextLevel([...solved(), level.id], levels.length);

  /** Another unsolved level that is open, never the one on the screen: the next one up first. */
  function elsewhere() {
    const open = levels.map(({ id }) => id)
      .filter((id) => id !== level.id && !solved().includes(id) && isOpen(id, solved()));
    return open.find((id) => id > level.id) ?? open[0] ?? null;
  }

  /** What the map can open: the first level of every part that is open. */
  const onTheMap = () => PARTS.map((_, part) => levelAt(part + 1, 1)).filter((id) => isOpen(id, solved()));

  function fit() {
    guard(() => board.setInsets(widest(insets(), ui.covers())));
    ui.pipAt(board.screenOf({ pip: play.session.state.pip }));
  }

  function start(levelId) {
    // A turn that wins is never lost.
    answer.settle();
    cancel();
    if (play) kept.leave(play, done);
    const before = level?.place;
    level = levels.find((candidate) => candidate.id === levelId) ?? levels[0];
    const isNew = !solved().includes(level.id);
    const opened = kept.open(level, !isNew);
    play = opened.play;
    done = false;
    thinking.reset();
    guard(() => board.setInsets(insets()));
    board.load(level, play.session.state, placeFor(level.place));
    guard(() => audio.scene(level.place));
    ui.start(level, opened.resumed, isNew);
    ui.pipAt(board.screenOf({ pip: play.session.state.pip }));
    sync();
    enter(before !== level.place);
  }

  /** The level comes in. @param {boolean} newPlace */
  async function enter(newPlace) {
    const mine = run;
    ui.hold(true);
    await waited(() => board.arrive(newPlace));
    if (mine !== run) return;
    ui.hold(false);
    guard(() => ahead.ready(level, comingUp()));
  }

  function finish() {
    done = true;
    ending.finish(level.id, play.visit.moments(), () => {
      fit();
      guard(() => ahead.ready(level, comingUp()));
    });
    // Only now that the solving is stored.
    kept.done(level.id);
  }

  return {
    start,
    /** For the warm-up behind the start screen: whatever the map can open, after `here`.
     * @param {import('../contracts.js').PlaceName} here */
    mapAhead: (here) => ahead.places(here, onTheMap()),
    /** A finger on the board (answer.js). `down` returns true when it took something. */
    down: answer.down,
    move: answer.move,
    up: answer.up,
    cancelFinger: answer.cancel,
    /** The key W. */
    walkOver() {
      if (play && !done && level.pip) walk(play.session.state.pip === 'left' ? 'right' : 'left');
    },
    undo,
    close() {
      answer.settle();
      cancel();
      if (play) kept.leave(play, done);
      // The map may lie behind this: a child can pick another place there.
      if (level) guard(() => ahead.map(level.place, onTheMap()));
      play = null;
      level = null;
      ui.close();
    },
    /** Progress was reset or restored: no level goes on where it was. */
    forget() {
      kept.clear();
      play = null;
    },
    /** Where the keyboard can walk: every spot of the floe. */
    stops() {
      if (!play || done) return [];
      const floor = level.floor?.join('') ?? '';
      return play.session.state.spots
        .flatMap((_, spot) => (floor[spot] === 'x' ? [] : [board.screenOf({ spot })]));
    },
    /** Today's time is used up while a level is open: it is finished all the same. */
    timeUp() {
      if (play && !done) ui.pipSaysAfter('play.lastOne', 'tired');
    },
    update(dt) {
      if (play && !done) {
        const { stuck } = play;
        thinking.run(play, Boolean(turning));
        // It counts for a treasure, so a reload must not count it again.
        if (play.stuck !== stuck) kept.note(play);
      }
      ending.update(dt);
      ui.update(dt);
    },
    /** A level is open and not yet solved: the time that counts as play. */
    get running() { return Boolean(play) && !done; },
    /** Something still moves, or a card is on its way. */
    get busy() { return Boolean(turning) || ending.busy; },
    /** An open level, not yet solved, and the penguin that waits for its neighbour. */
    get open() { return play && !done ? { session: play.session, level, picked: touch.picked } : null; },
    get told() { return told; },
    get levelId() { return level?.id ?? null; },
    relayout() {
      if (level) fit();
    },
  };
}
