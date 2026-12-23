/**
 * @file What Pip says about each later idea: one file for each idea and one line here
 * (docs/architecture.md section 3). The common words are in `../coach-messages.js`; a file here only
 * adds what its idea changes. Its Dutch lines and the English ones are in docs/onboarding.md
 * section 5.
 *
 * `name` is the idea's name, the same as a level's `lesson.idea` and as the `because` of a lost
 * level. `messages` holds the idea's own texts, one block for each language. Every hook gives a line
 * whose `key` is a key of those messages, or null to leave it to the common words. The coach decides
 * when, and counts how often the idea went well.
 *
 * - `say` and `win`: at the start and on the card of the level that brings the idea (its
 *   `lesson.idea` is `name`). A key in that level's own `lesson` comes first.
 * - `turned`: after a swap, when something of this idea happened. Said only while the idea is fresh.
 * - `refused`: something of this idea cannot be moved, such as a frozen penguin.
 * - `hopeless`: it cannot be won and `because` is this idea's name.
 * - `help`: with a step of help, or a walk that Pip has to make first, when it is about this idea.
 * - `waiting`: the child has not made a swap yet and waits, and the idea is fresh. `walked`: they have
 *   let Pip walk. `hand`: where a hand taps with the line.
 *
 * A line is at most six words, or twelve where Pip explains.
 *
 * @typedef {{ key: string, vars?: Record<string, string|number>, hand?: { pip: null } }} IdeaLine
 * @typedef {{
 *   name: string,
 *   uses: (level: import('../../../contracts.js').Level) => boolean,
 *   messages: Record<string, Record<string, any>>,
 *   say?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   win?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   turned?: (turn: import('../../../contracts.js').Turn, level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   refused?: (why: import('../../../contracts.js').Why, level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   hopeless?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   help?: (help: import('../../../contracts.js').Help, level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   waiting?: (level: import('../../../contracts.js').Level, walked: boolean) => IdeaLine|null,
 * }} CoachIdea
 */

import { basket } from './basket.js';
import { block } from './block.js';
import { elephant } from './elephant.js';
import { floes } from './floes.js';
import { four } from './four.js';
import { frozen } from './frozen.js';
import { hole } from './hole.js';
import { pip } from './pip.js';
import { rainbow } from './rainbow.js';
import { snow } from './snow.js';

/** In the order in which a child meets them. @type {CoachIdea[]} */
export const IDEAS = [pip, snow, block, frozen, four, elephant, hole, rainbow, basket, floes];
