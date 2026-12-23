// From the form of src/contracts.js to the numbers that rules.mjs works with.
import { BIG, BOX, ANY, EDGE, HOLE, SNOW } from './rules.mjs';

const WHO = { '.': 0, r: 1, y: 2, b: 3, g: 4, '*': ANY, R: 11, Y: 12, B: 13, G: 14, E: BIG, F: BOX };
const FLOOR = { '.': 0, x: EDGE, '#': EDGE, o: HOLE, '~': SNOW };
const side = (name) => (name === 'left' ? -1 : 1);

/** A level as rules.mjs reads it. An unknown letter throws. */
export function old(level) {
  const read = (rows, table) => [...rows.join('')].map((c) => { if (!(c in table)) throw new Error(`level ${level.id}: "${c}"`); return table[c]; });
  return {
    w: level.rows[0].length, h: level.rows.length, c: read(level.rows, WHO),
    ...(level.floor ? { f: read(level.floor, FLOOR) } : {}),
    ...(level.four ? { four: 1 } : {}), ...(level.floes ? { split: level.rows[0].length / 2 } : {}),
    ...(level.pip ? { pip: side(level.pip) } : {}), ...(level.goal ? { goal: side(level.goal) } : {}),
  };
}
export const oldMove = (m) => ({ i: m.a, j: m.b, pip: m.pip ? side(m.pip) : 0 });
