/** @file Rules 0, 10 and 11: the level data itself, what fits on a screen and in the lane. */
import { readLevel } from '../../src/core/board.js';
import { LEVELS_PER_PART, PARTS, partOf, placeOf } from '../../src/shared/campaign.js';
import { planOf } from '../../src/shared/floe.js';
import { createLane } from '../../src/shared/lane.js';
import { BASKET, floorOf, penguinsIn, whoOf } from './letters.js';
import { toolIdeasOf } from './ideas/index.js';
import { rangeOf, roleOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** Columns by rows: 4 x 3 to 5 x 5, 3 x 5 upright, and 6 wide. */
export const SIZES = Object.freeze(['4x3', '4x4', '4x5', '5x3', '5x4', '5x5', '3x5', '6x3', '6x4', '6x5']);
export const MOST_PENGUINS = 19;
/** Free places in the lane beyond one for each penguin. */
const SPARE = 2;

/**
 * `fatal`: the level cannot be read, so nothing else can be said about it.
 * @param {Level} level @returns {{ fatal: string[], faults: string[] }}
 */
export function formFaults(level) {
  /** @type {string[]} */
  const fatal = [];
  /** @type {string[]} */
  const faults = [];
  const count = PARTS.length * LEVELS_PER_PART;
  if (!Number.isInteger(level.id) || level.id < 1 || level.id > count) return { fatal: [`the number is not 1 to ${count}`], faults };
  if (!Array.isArray(level.rows) || !level.rows.length) return { fatal: ['no rows'], faults };
  if (!Array.isArray(level.plan)) return { fatal: ['no plan'], faults };
  try {
    readLevel(level);
  } catch (error) {
    return { fatal: [String(/** @type {Error} */ (error).message).replace(/^level \d+: /, '')], faults };
  }
  if (level.place !== placeOf(level.id)) faults.push(`the place of this level is ${placeOf(level.id)}, not ${level.place}`);
  const role = roleOf(level.id);
  if (level.role !== role) faults.push(`this place is a ${role}, not a ${level.role}`);
  const { dots } = rangeOf(role, partOf(level.id));
  if (level.dots !== dots) faults.push(`a ${role} has ${dots} dot(s)`);
  for (const side of /** @type {const} */ (['pip', 'goal'])) {
    if (level[side] !== undefined && level[side] !== 'left' && level[side] !== 'right') faults.push(`${side} is left or right`);
  }
  if (level.four !== undefined && level.four !== true) faults.push('four is true or left out');
  if (level.floes !== undefined && level.floes !== 2) faults.push('floes is 2 or left out');
  const baskets = whoOf(level).filter((letter) => letter === BASKET).length;
  if (baskets !== (level.goal ? 1 : 0)) faults.push('a level with a goal has one basket, and only such a level has one');
  if (!level.plan.every((move) => move && Number.isInteger(move.a) && Number.isInteger(move.b))) faults.push('each move of the plan names two spots, a and b');
  else if (level.plan.some((move) => move.pip && !level.pip)) faults.push('the plan names a side of Pip, but Pip is not there');
  for (const idea of toolIdeasOf(level)) {
    if (partOf(level.id) < idea.part) faults.push(`${idea.name} comes with part ${idea.part}`);
  }
  return { fatal, faults };
}

/** Rule 10. @param {Level} level @returns {string[]} */
export function fitFaults(level) {
  const { width, height, size } = readLevel(level);
  /** @type {string[]} */
  const faults = [];
  if (!SIZES.includes(`${width}x${height}`)) faults.push(`${width} x ${height} is not a size of the game (${SIZES.join(', ')})`);
  const corners = [0, width - 1, size - width, size - 1];
  if (floorOf(level).some((letter, spot) => letter === 'x' && !corners.includes(spot))) faults.push('a bite is only at a corner');
  const penguins = penguinsIn(level);
  if (penguins > MOST_PENGUINS) faults.push(`${penguins} penguins; at most ${MOST_PENGUINS}`);
  const { places } = createLane(planOf(level));
  if (places < penguins + SPARE) faults.push(`the lane has ${places} places for ${penguins} penguins; it needs ${penguins + SPARE}`);
  return faults;
}

/** Rule 11: at most two ideas, three only in the feast of parts 19 and 20. */
export function ideaCountFaults(/** @type {Level} */ level) {
  const names = toolIdeasOf(level).map((idea) => idea.name);
  const most = level.role === 'feast' && partOf(level.id) >= 19 ? 3 : 2;
  return names.length > most ? [`${names.length} ideas (${names.join(', ')}); at most ${most} here`] : [];
}
