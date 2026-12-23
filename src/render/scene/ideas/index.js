/**
 * @file What each later idea shows on the board. One file for each idea and one line here; nothing
 * else on the board knows an idea by name (docs/architecture.md section 3, "The idea on the board").
 */

import { basket } from './basket.js';
import { block } from './block.js';
import { elephant } from './elephant.js';
import { frozen } from './frozen.js';
import { hole } from './hole.js';
import { pip } from './pip.js';
import { rainbow } from './rainbow.js';
import { snow } from './snow.js';

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').State} State */
/** @typedef {import('../../../contracts.js').Turn} Turn */
/** @typedef {import('../../../contracts.js').Why} Why */
/** @typedef {import('../../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../picture.js').Picture} Picture */

/**
 * Things of an idea's own in one level. `object` is added to the board. `update` runs once a frame
 * with the picture as it will be shown and the state it is painted from; it answers true while it
 * needs every frame. `refuse`: a tap could not do anything. A prop may hold more for `dress`.
 * @typedef {{ object: any, update?(picture: Picture, state: State, dt: number, calm: boolean): boolean | void,
 *             refuse?(what: { a: number, b?: number, why: Why }): void,
 *             dispose(): void, [more: string]: any }} Prop
 */

/**
 * The moments of one turn, in seconds from its start. `end`: when everything stands still. `rows`:
 * when each link of the chain starts. `at` and `span` are those of `timeline.js`, and end with the
 * turn, also when a finger does not wait for it. `cue` is heard when it is called.
 * @typedef {{ calm: boolean, end: number, rows: number[],
 *             at(seconds: number, run: () => void, options?: { keep?: boolean }): void,
 *             span(from: number, long: number, run: (k: number) => void): void,
 *             cue(name: import('../../../contracts.js').Cue, detail?: import('../../../contracts.js').CueDetail): void }} Story
 */

/**
 * `uses`: whether a level has this idea; the rest is called only then. `steps`: what can be made
 * before a level needs it, in small steps: shapes, and `compile(object)` for the shader programs.
 * `props`: its own things, made with the level. `dress`: change the picture, on every frame, after
 * what moves; `prop` is what `props` gave. `turn`: its own moments, when a turn plays.
 * @typedef {{ name: string, uses(level: Level): boolean,
 *             steps?(preset: QualityPreset, compile: (object: any) => (() => void)[]): Iterable<() => unknown>,
 *             props?(level: Level, preset: QualityPreset): Prop,
 *             dress?(picture: Picture, state: State, level: Level, prop: Prop | null): void,
 *             turn?(turn: Turn, story: Story, level: Level): void }} BoardIdea
 */

/** @type {BoardIdea[]} */
export const BOARD_IDEAS = [pip, snow, block, frozen, elephant, hole, rainbow, basket];
