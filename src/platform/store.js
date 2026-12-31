/**
 * @file The save: what this game keeps, and under which key. The storage itself, with its backup copy,
 * export and restore, is the engine's (`pips-engine/platform/store.js`).
 * The other Pip games live on the same origin: only the key below and its backup are ever read or
 * written, and storage is never cleared.
 *
 * A field that is not listed in `sanitize()` is not stored.
 */

import { count, createFields, isObject } from 'pips-engine/platform/save-fields.js';
import { cleanLog } from 'pips-engine/platform/play-log.js';
import { createStore } from 'pips-engine/platform/store.js';
import { FEATS } from '../core/feats.js';
import { LOCALE_IDS } from '../i18n/index.js';
import { LEVELS_PER_PART } from '../shared/campaign.js';
import { BREAK_CHOICES, LIMIT_CHOICES } from '../shared/play-time.js';
import { DEFAULT_VOLUMES, QUALITY_CHOICES } from '../shared/settings.js';

const KEY = 'pip-penguins.v1';
/** In every copy, and part of its checksum: a copy of another Pip game is refused here, and ours there. */
const GAME = 'pips-penguins';
/** Never raise it on its own: docs/architecture.md, "The save". */
const VERSION = 1;
/** Far above the number of levels, so a newer save is not cut short. */
const HIGHEST_LEVEL = 999;
/** Far above the moves of any level, so only a damaged save has more. */
const MOST_MADE = 500;
/** Far above the spots of any floe. */
const HIGHEST_SPOT = 999;
/** A short mark of a board or of a position (`app/kept-level.js`). */
const MARK = /^[0-9a-f]{8}$/;

/** The fields that every Pip game keeps in the same way. */
const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES,
  feats: FEATS, highestLevel: HIGHEST_LEVEL,
});

/** @typedef {import('../contracts.js').Earned} Earned */

/**
 * @typedef {Object} Save
 * @property {number[]} solved solved level numbers; the next level, the map and its parts follow from it
 * @property {string[]} feats the clever moments the child has had (`FEATS` in `core/feats.js`), in the order of the first time
 * @property {Earned | null} newest what was earned last
 * @property {Record<string, number>} help how often an idea went well without help, 0 to 9
 * @property {import('pips-engine/platform/play-log.js').PlayLog} playLog the days before today, the last 28 with play
 * @property {boolean} muted sound starts off, so that nothing plays unasked
 * @property {boolean} soundChosen someone switched the sound on or off themselves
 * @property {{ master: number, music: number, sfx: number }} mix the volume sliders, each from 0 to 1
 *   (`DEFAULT_VOLUMES` in `shared/settings.js`)
 * @property {string} locale only used when `localeChosen`
 * @property {boolean} localeChosen someone picked a language
 * @property {'auto'|'high'|'balanced'|'saver'} quality graphics
 * @property {boolean} calm less motion
 * @property {boolean} extraClear a calmer sea and thicker lines
 * @property {boolean} readAloud show the read-aloud buttons
 * @property {boolean} leftHanded buttons on the other side
 * @property {{ limitMin: number, breakEvery: number }} parental daily limit and break reminder, 0 = off
 * @property {{ day: string, seconds: number, bonus: number, levels: number, sinceBreak: number }} playToday today's counters
 * @property {boolean} crashReports an adult switched crash reports on
 * @property {boolean} crashPromptDismissed an adult said no to the invitation
 * @property {import('../contracts.js').Halfway | null} halfway the level that was left half played
 */

const side = (value) => value === 'left' || value === 'right';

const spot = (value) => Number.isInteger(value) && value >= 0 && value <= HIGHEST_SPOT;

/** One entry of `Halfway.made`, with nothing else in it, or null. */
function madeStep(step) {
  if (!isObject(step) || (step.pip !== undefined && !side(step.pip))) return null;
  const pip = step.pip ? { pip: step.pip } : {};
  if (step.again === true) return { again: true, ...pip };
  return spot(step.a) && spot(step.b) ? { a: step.a, b: step.b, ...pip } : null;
}

/** The half-played level. A doubtful one is dropped: the level then starts fresh. */
function halfPlayed(input) {
  if (!isObject(input) || !Number.isInteger(input.level) || input.level < 1 || input.level > HIGHEST_LEVEL) return null;
  if (!MARK.test(input.of) || !MARK.test(input.to) || !Array.isArray(input.made)) return null;
  const made = input.made.length > MOST_MADE ? [] : input.made.map(madeStep);
  if (!made.length || !made.every(Boolean)) return null;
  const seen = isObject(input.seen) ? input.seen : {};
  return {
    level: input.level,
    of: input.of,
    to: input.to,
    made,
    pip: side(input.pip) ? input.pip : null,
    stuck: input.stuck === true,
    seen: {
      turns: count(seen.turns, 9999),
      walked: seen.walked === true,
      returned: seen.returned === true,
      step: count(seen.step, 3),
      stuck: count(seen.stuck, 9999),
    },
  };
}

/**
 * Any value in, a complete and safe save out. A bad field falls back on its own. The order of the fields
 * is part of the checksum of a save: never sort them.
 *
 * @param {unknown} input
 * @returns {Save}
 */
function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    solved: fields.levels(raw.solved),
    feats: fields.feats(raw.feats),
    newest: fields.newest(raw.newest, 'part', LEVELS_PER_PART),
    help: fields.help(raw.help),
    ...fields.settings(raw),
    halfway: halfPlayed(raw.halfway),
    playLog: cleanLog(raw.playLog),
  };
}

/** The eight things the game does with its save: `pips-engine/platform/store.js` says what each does. */
export const {
  loadStore, readStored, watchStore, saveStore, storageWorks, exportSave, importSave, resetProgress,
} = createStore({
  key: KEY,
  game: GAME,
  version: VERSION,
  sanitize,
  // What starting again empties; the grown-up's choices and today's play time stay.
  fresh: () => ({ solved: [], feats: [], newest: null, help: {}, halfway: null, playLog: {} }),
});
