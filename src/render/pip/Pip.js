/**
 * @file Pip is the fox of pips-engine (`pips-engine/fox/`); Penguins has him wear nothing
 * extra. He moves the same at any picture rate (`steady`).
 */

import { createPip as createFox } from 'pips-engine/fox/Pip.js';

export { pipSteps } from 'pips-engine/fox/Pip.js';

/** As `createPip` of the engine, which says what the options do. @param {Parameters<typeof createFox>[0]} [options] */
export const createPip = (options) => createFox({ steady: true, ...options });
