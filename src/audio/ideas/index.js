/**
 * @file The sounds that belong to an idea, one file each. A file exports its sounds by name, in the
 * form of `audio/sounds/board.js`, with everything the tests and the meter need. A new idea adds its
 * own two lines here and nothing anywhere else: `import frozen from './frozen.js';` and `frozen,` in
 * the list.
 *
 * Still to come, each with the package of its idea: `walk` (pip), `snow`, `block`, `thaw` (frozen),
 * `heavy` (elephant), `hole`, `rainbow`, `basket`.
 */
/** @type {ReadonlyArray<Record<string, object>>} */
export const IDEA_SOUNDS = Object.freeze([]);
