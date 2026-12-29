/**
 * @file Pip's coach: what he says and when he helps (docs/onboarding.md sections 3 and 4). The play
 * screen only shows it (`CoachForm` in `index.js`). The words are in `coach-words.js`, what is kept
 * of a visit in `coach-visit.js`, and pips-engine's `ui/play/fingers.js` sees a finger on the glass.
 *
 * Help is counted per idea, not per level. Below `KNOWN` unaided successes an idea is fresh: Pip
 * says what happens and help comes soon. A known one is left alone. A child that wanders or waits
 * gets a step of help; the third step, the swap itself, only ever comes with a tap on Pip's button.
 */

import { isDialogOpen } from '../base/dialog.js';
import { createHand } from './coach-hand.js';
import { KNOWN, newVisit, QUIET, walkedAbout, WANDER, wentRound } from './coach-visit.js';
import { watchFingers } from 'pips-engine/ui/play/fingers.js';
import { createWords } from './coach-words.js';
import { IDEAS } from './ideas/index.js';

/** Seconds a remark stays, and a line that asks for something. */
const PASSING = 3.5;
const STAYING = 7;
/** Seconds before help comes by itself for wandering or missing, so that what he says is heard. */
const HELP_AFTER = 2.5;
/** What the save keeps for "the hand has pointed at Step back once". */
const BACK_SHOWN = 'stepback';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {{ key: string, vars?: Record<string, string|number>, mood?: PipMood }} CoachLine */

/**
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ ideas?: readonly import('./ideas/index.js').CoachIdea[] }} [parts] a test passes its own ideas
 */
export function createCoach(callbacks, { ideas = IDEAS } = {}) {
  const words = createWords(ideas);
  /** @type {Map<number, ReturnType<typeof newVisit>>} */
  const visits = new Map();
  /** @type {Level|null} */
  let level = null;
  let visit = newVisit();
  let idea = 'order';
  let isNew = false;

  /** @type {CoachLine|null} */
  let line = null;
  /** What the line is for, so that it can be taken back. @type {'say'|'stuck'|'other'} */
  let about = 'other';
  let left = 0;
  /** @type {CoachLine|null} */
  let after = null;
  /** @type {'undo'|'help'|null} */
  let pulse = null;
  /** @type {'undo'|null} */
  let point = null;
  /** Why it cannot be won, when that needs its own words. @type {string|null} */
  let because = null;

  /** Penguins on the ice at the last look, or null before the first. @type {number|null} */
  let onIce = null;
  /** A swap still plays, a level comes in, everybody swims. */
  let moving = false;
  let arriving = false;
  let solved = false;
  /** Inside a call to the game's help: what happens then is Pip's doing, not the child's. */
  let asking = false;
  /** Seconds without a touch, and how many things Pip has done about it. */
  let quiet = 0;
  let stage = 0;
  /** Help that comes by itself in a moment. @type {{ target: number, wait: number } | null} */
  let due = null;
  /** @type {ReturnType<typeof watchFingers> | null} */
  let fingers = null;

  const hand = createHand(callbacks, () => (
    !level?.lesson?.hand || !isNew || visit.moved || visit.lost || arriving || solved || fingers?.down ? null : level));
  const known = (name = idea) => callbacks.known(name) || 0;
  const isFresh = (name = idea) => known(name) < KNOWN;

  /** @param {{ key: string, vars?: Record<string, string|number> }} next */
  function show(next, /** @type {PipMood} */ mood = 'talk', seconds = PASSING, /** @type {typeof about} */ what = 'other') {
    line = { ...next, mood };
    about = what;
    left = seconds;
  }

  function hush() {
    line = null;
    about = 'other';
  }

  const touched = () => {
    quiet = 0;
    stage = 0;
  };

  const startLine = () => (isNew && level ? words.lesson(level, 'say') : null);

  function sayStart() {
    const say = startLine();
    if (say) show(say, 'talk', STAYING, 'say');
    return Boolean(say);
  }

  function sayStuck() {
    show(words.stuck(level, because), 'shake', STAYING, 'stuck');
    pulse = 'undo';
    after = null;
  }

  /* Help. */

  /** One step of the game's help, and Pip's words with it. @returns {Help|null} */
  function ask() {
    let help = null;
    asking = true;
    try {
      help = callbacks.onHelp();
    } finally {
      asking = false;
    }
    if (!help) return null;
    if ('back' in help) {
      sayStuck();
      return help;
    }
    visit.helped = true;
    // The third step is a swap: help starts over, and the picture of it is Pip's.
    if (!('walk' in help)) {
      visit.step = help.step === 3 ? 0 : help.step;
      if (help.step === 3) visit.pips = true;
    }
    show(words.help(level, help), 'point', STAYING);
    pulse = null;
    return help;
  }

  /** Help that nobody asked for, up to this step. Never the third one. @param {number} target */
  function helpByItself(target) {
    const most = Math.min(2, target);
    for (let calls = 0; calls < most && visit.step < most; calls += 1) {
      const help = ask();
      if (!help || 'back' in help) return;
      // Pip walks at the second step, and that is enough for now.
      if ('walk' in help && (help.step === 2 || most === 1)) return;
    }
  }

  // The child goes round: one step of help by itself, then another, then Pip's button.
  function wander() {
    if (!visit.lowered) {
      visit.lowered = true;
      callbacks.onKnown(idea, Math.max(0, known() - 1));
    }
    if (visit.auto >= 2) {
      pulse = 'help';
      return;
    }
    visit.auto += 1;
    due = { target: visit.auto, wait: HELP_AFTER };
  }

  /** Nobody touches the screen. @returns {boolean} there is something new to show */
  function silence() {
    const waits = isFresh() ? QUIET.fresh : QUIET.known;
    if (stage >= waits.length || quiet < waits[stage]) return false;
    stage += 1;
    if (visit.lost) sayStuck();
    // Before the first swap Pip says his line again, or what an idea has for a child that waits.
    else if (!visit.tried) {
      const next = words.waiting(level, visit.walks + visit.walkRuns > 0, isFresh);
      if (!next) return sayStart();
      show(next, 'talk', STAYING);
      if (next.hand) callbacks.onHand(next.hand);
    } else helpByItself(stage);
    return true;
  }

  function clear() {
    hush();
    after = null;
    pulse = null;
    point = null;
    because = null;
    due = null;
  }

  function stop() {
    level = null;
    clear();
    fingers?.stop();
    fingers = null;
  }

  return {
    get line() { return line; },
    get pulse() { return pulse; },
    /** The button that a hand points at. */
    get point() { return point; },

    /** @param {Level} next @param {{ resumed: boolean, isNew: boolean, canHelp?: boolean }} info */
    start(next, info) {
      stop();
      level = next;
      isNew = info.isNew;
      idea = words.ideaOf(next);
      visit = (info.resumed && visits.get(next.id)) || newVisit();
      visit.pips = false;
      visits.set(next.id, visit);
      onIce = null;
      moving = false;
      arriving = false;
      solved = false;
      touched();
      fingers = watchFingers({
        onTouch() {
          touched();
          hand.taken();
        },
        onLift: touched,
      });
      sayStart();
      hand.show();
    },

    /** After every change. Fewer penguins on the ice: a swap plays. More: a step back.
     * @param {Parameters<import('../../contracts.js').PlayUi['sync']>[0]} state */
    sync(state) {
      if (!level) return;
      const before = onIce;
      onIce = state.left;
      if (before === null || state.left === before) return;
      if (!asking) touched();
      due = null;
      if (about !== 'stuck') hush();
      if (state.left < before) {
        // The picture first, words afterwards.
        moving = true;
        return;
      }
      moving = false;
      visit.step = 0;
      visit.misses = 0;
      if (pulse !== 'undo') pulse = null;
    },

    /** The picture of a swap has come to rest. @param {import('../../contracts.js').Turn} turn */
    turned(turn) {
      if (!level) return;
      moving = false;
      touched();
      due = null;
      Object.assign(visit, { moved: true, tried: true, step: 0, misses: 0, walks: 0 });
      const pips = visit.pips;
      visit.pips = false;
      // What Pip says about his own swap stays.
      if (!pips && about !== 'stuck') hush();
      if (pulse !== 'undo') pulse = null;
      hand.show();
      if (turn.won) {
        hush();
        return;
      }
      if (pips || visit.lost) return;
      const remark = words.remark(level, turn, isFresh);
      if (remark) show(remark);
      if (wentRound(visit, turn)) wander();
    },

    /** @param {import('../../contracts.js').Why} why */
    refused(why) {
      if (!level) return;
      touched();
      // While it cannot be won, that is what counts.
      if (visit.lost) return;
      visit.tried = true;
      if (why === 'row' || why === 'same') visit.misses += 1;
      const said = words.refused(level, why, isFresh);
      if (said) show(said, 'oops');
      if (visit.misses >= WANDER.misses && isFresh('row') && !visit.missHelped) {
        visit.missHelped = true;
        due = { target: 1, wait: HELP_AFTER };
      }
    },

    walked() {
      if (!level || asking) return;
      touched();
      if (!visit.lost && walkedAbout(visit)) wander();
    },

    held() {
      touched();
    },

    /** @param {boolean} on @param {string|null} [why] the idea that has its own words for it */
    hopeless(on, why = null) {
      if (!level) return;
      if (on) {
        if (!visit.lost) visit.losses += 1;
        visit.lost = true;
        because = why;
        due = null;
        sayStuck();
        if (!known(BACK_SHOWN)) {
          point = 'undo';
          callbacks.onKnown(BACK_SHOWN, 1);
        }
        return;
      }
      visit.lost = false;
      point = null;
      if (pulse === 'undo') pulse = null;
      if (about === 'stuck') hush();
    },

    /** @param {boolean} on everybody swims */
    partying(on) {
      if (!on) return;
      solved = true;
      due = null;
    },

    /** What the card holds beside its usual words.
     * @param {{ isNew: boolean }} result @returns {{ line?: CoachLine }} */
    solved(result) {
      clear();
      if (!level) return {};
      solved = true;
      moving = false;
      visits.delete(level.id);
      if (!visit.helped && visit.losses <= 1) callbacks.onKnown(idea, Math.min(9, known() + 1));
      const win = result.isNew ? words.lesson(level, 'win') : null;
      return win ? { line: { ...win, mood: 'cheer' } } : {};
    },

    /** A tap on the help button: the next step, always. */
    askPip() {
      if (!level) return;
      touched();
      due = null;
      after = null;
      ask();
    },

    /** @param {string|null} key @param {PipMood} [mood] */
    say(key, mood) {
      if (key) show({ key }, mood);
      else hush();
    },
    /** A line for when nothing else has to be said. @param {string} key @param {PipMood} [mood] */
    sayAfter(key, mood = 'talk') {
      after = { key, mood };
    },
    /** A level comes in: the line waits, and so does the hand. @param {boolean} on */
    hold(on) {
      arriving = on;
      touched();
      hand.show();
    },

    /** @returns {boolean} the line or a button has changed */
    update(dt) {
      if (!level) return false;
      let changed = false;
      if (line && !arriving) {
        left -= dt;
        if (left <= 0) {
          hush();
          changed = true;
        }
      }
      if (!line && after && !arriving) {
        show(after, after.mood, STAYING);
        after = null;
        changed = true;
      }
      // A finger on the glass, an open menu and anything that moves are not silence.
      if (arriving || solved || moving || fingers?.down || isDialogOpen()) return changed;
      hand.update(dt);
      if (due) {
        due.wait -= dt;
        if (due.wait > 0) return changed;
        const { target } = due;
        due = null;
        helpByItself(target);
        return true;
      }
      quiet += dt;
      return silence() || changed;
    },

    stop,
  };
}
