/**
 * @file The sounds that belong to an idea, one file each. A file exports its sounds by name, in the
 * form of `audio/sounds/board.js`, with everything the tests and the meter need. A new idea adds its
 * own two lines here and nothing anywhere else: `import frozen from './frozen.js';` and `frozen,` in
 * the list.
 */
import basket from './basket.js';
import block from './block.js';
import elephant from './elephant.js';
import frozen from './frozen.js';
import hole from './hole.js';
import pip from './pip.js';
import rainbow from './rainbow.js';
import snow from './snow.js';

/** @type {ReadonlyArray<Record<string, object>>} */
export const IDEA_SOUNDS = Object.freeze([
  pip,
  snow,
  block,
  frozen,
  elephant,
  hole,
  rainbow,
  basket,
]);
