/**
 * @file A level that was left half way goes on where it was: in memory as it was
 * left, and in the save as what was done on the floe, so that it is still there,
 * Step back and all, after the page was closed, dropped or reloaded. The save
 * holds the last one only, as in Pip's Burrow.
 */

import { createVisit } from '../core/feats.js';
import { createSession } from '../core/session.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Made} Made */
/** @typedef {import('../contracts.js').Halfway} Halfway */
/** A level on the screen: its session, what counts for a treasure, the positions it has had, and
 *  whether it was already called hopeless. */
/** @typedef {{ session: import('../contracts.js').Session, visit: ReturnType<typeof createVisit>,
 *              seen: Set<string>, stuck: boolean }} Play */

/** A level at its start. @param {Level} level @param {boolean} replay @returns {Play} */
function newPlay(level, replay) {
  const session = createSession(level);
  return { session, visit: createVisit(level, { replay }), seen: new Set([JSON.stringify(session.state)]), stuck: false };
}

/** A short mark (FNV-1a) of a board or a position. @param {unknown} value */
export function markOf(value) {
  const text = JSON.stringify(value);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** Do one kept thing again. @param {Play} play @param {Made} made @returns {boolean} it could be done */
function redo({ session, visit, seen }, made) {
  // Pip walks first: walking is not kept by itself.
  if (made.pip) session.walk(made.pip);
  if ('again' in made) {
    if (!session.again()) return false;
    visit.again();
    return true;
  }
  const turn = session.play(made);
  if (!turn) return false;
  visit.turned(turn);
  seen.add(JSON.stringify(turn.state));
  return true;
}

/**
 * The kept level made again. Null when the board is another one by now, or the same moves lead
 * somewhere else, as after a change of the rules: then the level starts fresh.
 * @param {Halfway|null} halfway @param {Level} level @param {boolean} replay
 */
function restored(halfway, level, replay) {
  if (halfway?.level !== level.id || halfway.of !== markOf(level)) return null;
  const play = newPlay(level, replay);
  if (!halfway.made.every((made) => redo(play, made)) || play.session.solved) return null;
  if (halfway.pip) play.session.walk(halfway.pip);
  if (markOf(play.session.state) !== halfway.to) return null;
  play.visit.restore(halfway.seen);
  play.stuck = halfway.stuck;
  return play;
}

/**
 * @param {{ get(): Halfway | null, set(halfway: Halfway | null): void }} store the save's `halfway`
 */
export function createKept(store) {
  /** The levels that were left since the page was opened. @type {Map<number, Play>} */
  const left = new Map();

  /** Nothing of this level is kept any more. @param {number} id */
  function done(id) {
    left.delete(id);
    if (store.get()?.level === id) store.set(null);
  }

  return {
    /** A level as it is to be opened. @param {Level} level @param {boolean} replay it was solved before */
    open(level, replay) {
      const found = left.get(level.id) ?? restored(store.get(), level, replay);
      return { play: found ?? newPlay(level, replay), resumed: Boolean(found) };
    },
    /** A level is left. @param {Play} play @param {boolean} solved */
    leave(play, solved) {
      const { session } = play;
      if (!solved && (session.turns > 0 || session.helped > 0)) left.set(session.level.id, play);
      else left.delete(session.level.id);
    },
    /**
     * After every change of an open level: store what a reload must not lose. The swap that solves it
     * is not stored: until the solving itself is (`done`), the level comes back one swap before it.
     * @param {Play} play
     */
    note({ session, visit, stuck }) {
      const { level, state } = session;
      if (session.solved) return;
      if (!session.canUndo) return done(level.id);
      store.set({
        level: level.id, of: markOf(level), to: markOf(state), made: [...session.made], pip: state.pip, stuck, seen: visit.seen(),
      });
    },
    done,
    clear() {
      left.clear();
    },
  };
}
