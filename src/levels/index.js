/**
 * @file Every level of the game, in order and without a gap. A part of ten levels
 * lives in `part-NN.js`; a part is live once it is named here (docs/level-plan.md).
 */

import { LEVELS as PART_01 } from './part-01.js';

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = [...PART_01];
