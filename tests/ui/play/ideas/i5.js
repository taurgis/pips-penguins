/** The examples of the reference for the rainbow hat, the basket and two floes, in the real game screen. */
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { arrived } from '../coach-harness.js';

const byId = (/** @type {number} */ id) => EXAMPLES.find((level) => level.id === id);
export const OWN = [111, 131, 151].map(byId);

export const at = (/** @type {number} */ id, levels = [...LEVELS, ...OWN]) => arrived(id, { levels });
