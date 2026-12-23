/**
 * @file What the level tools know about each idea (docs/architecture.md section 3): how the
 * finder puts it on a board, how the check plays without it, how a picture draws it. In the
 * order in which the journey brings them.
 */
import { pip } from './pip.js';
import { snow } from './snow.js';
import { block } from './block.js';
import { frozen } from './frozen.js';
import { four } from './four.js';
import { elephant } from './elephant.js';
import { hole } from './hole.js';
import { rainbow } from './rainbow.js';
import { basket } from './basket.js';
import { floes } from './floes.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */
/** @typedef {import('../../../src/contracts.js').State} State */

/**
 * A board that is being made (make.js).
 * @typedef {{ floor: string, who: string, dealt: boolean, ice: boolean }} Cell
 * @typedef {{ width: number, cells: Cell[], pip?: 'left'|'right', goal?: 'left'|'right',
 *             four?: true, floes?: 2 }} Board
 */

/**
 * `part`: the part that brings the idea. `without`: the same level without it, for rule 3; more
 * than one when there are several ways to take it away, and then it counts when every way goes
 * another way. `seen`: in some places it is enough that the plan shows it. `put`: put it on a
 * board; false when there is no room. `phase`: when the finder does that: 'shape' before the
 * size, 'floor' and 'thing' before the penguins, 'penguin' after them, 'flag' at any time.
 * `draw`: what a picture shows for it, under and over the penguins, as SVG.
 *
 * @typedef {{ name: string, part: number, phase: 'shape'|'floor'|'thing'|'penguin'|'flag',
 *   uses(level: Level): boolean, without(level: Level): Level[], seen?(level: Level, turns: any[], crew: any[]): boolean,
 *   put(board: Board, R: () => number): boolean,
 *   draw?(level: Level, geo: import('../picture.js').Geo, state: State, more: { crew: readonly any[] }):
 *     { under?: string, over?: string } }} ToolIdea
 */

/** @type {ToolIdea[]} */
export const TOOL_IDEAS = [pip, snow, block, frozen, four, elephant, hole, rainbow, basket, floes];

export const ideaNames = TOOL_IDEAS.map((idea) => idea.name);

/** The ideas that this level uses. @param {Level} level */
export const toolIdeasOf = (level) => TOOL_IDEAS.filter((idea) => idea.uses(level));

export function ideaNamed(/** @type {string} */ name) {
  const idea = TOOL_IDEAS.find((one) => one.name === name);
  if (!idea) throw new Error(`no idea "${name}": one of ${ideaNames.join(', ')}`);
  return idea;
}
