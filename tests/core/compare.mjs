/** Holds src/core/ against docs/reference/rules/rules.mjs in every position of a level. */

import assert from 'node:assert/strict';
import * as R from '../../docs/reference/rules/rules.mjs';
import { old } from '../../docs/reference/rules/form.mjs';
import { codesOf, readLevel } from '../../src/core/board.js';
import { allowed, isWon, peek, whyNot } from '../../src/core/rules.js';
import { positions } from './boards.mjs';

const WAY = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };
const SIDE = { left: -1, right: 1 };
const sorted = (list) => [...list].sort((a, b) => a - b);
/** The same as `assert.deepEqual` for flat data, and much faster. */
const same = (got, want, say) => {
  const [a, b] = [JSON.stringify(got), JSON.stringify(want)];
  if (a !== b) assert.equal(a, b, say());
};

/** Everybody is in one place only, and whoever left the floe dived or went through a hole. */
function nobodyLost(turn, say) {
  let before = turn.before.spots.filter((id) => id != null);
  for (const link of turn.links) {
    const after = link.state.spots.filter((id) => id != null);
    if (new Set(after).size !== after.length) assert.fail(`${say()}: somebody on two spots`);
    const left = [...link.out.map((who) => who.id), ...link.slides.filter((slide) => slide.gone).map((slide) => slide.id)];
    same(sorted([...after, ...left]), sorted(before), () => `${say()}: somebody lost`);
    before = after;
  }
}

/** @returns {number} how many positions were compared */
export function compare(level) {
  const reference = old(level);
  const all = positions(level);
  for (const { state, turns } of all) {
    const say = () => `level ${level.id} ${JSON.stringify(level.rows)} at ${codesOf(level, state)}`;
    const s = { ...reference, c: codesOf(level, state), ...(state.pip ? { pip: SIDE[state.pip] } : {}) };
    for (const [a, b] of readLevel(level).pairs) {
      const counts = R.allowed(s, a, b);
      if (allowed(level, state, { a, b }) !== counts) assert.fail(`${say()}: whether ${a}-${b} counts`);
      const told = peek(level, state, a, b);
      if (told.ok !== counts) assert.fail(`${say()}: what a finger that holds ${a}-${b} is told`);
      if (!told.ok && (whyNot(level, state, a) ?? whyNot(level, state, b) ?? told.why) !== told.why) assert.fail(`${say()}: why ${a}-${b}`);
    }
    const theirs = R.moves(s);
    same(turns.map((t) => [t.move.a, t.move.b, t.move.pip ? SIDE[t.move.pip] : 0]), theirs.map((m) => [m.i, m.j, m.pip]), () => `${say()}: the swaps`);
    turns.forEach((turn, n) => {
      const other = theirs[n];
      same(turn.links.length, other.film.length / 2, () => `${say()}: the length of the chain`);
      turn.links.forEach((link, k) => {
        const [dive, slide] = [other.film[2 * k], other.film[2 * k + 1]];
        same(sorted(link.out.map((who) => who.spot)), sorted(dive.out), () => `${say()}: who dives`);
        same(link.thaw.length, dive.thaw.length, () => `${say()}: who melts`);
        same(link.tips.map((tip) => (tip ? WAY[tip] : [0, 0])), dive.tips, () => `${say()}: how it leans`);
        same(link.slides.map((w) => [w.from, w.to, w.gone]), slide.went, () => `${say()}: who slides`);
        same(codesOf(level, link.state), slide.s.c, () => `${say()}: the floe after a link`);
      });
      // the finger that holds is told the first step of this very turn
      const told = peek(level, { ...state, pip: turn.links[0].state.pip }, turn.move.a, turn.move.b);
      const first = turn.links[0];
      same([sorted(told.out), told.tips, told.held], [sorted(first.out.map((who) => who.spot)), first.tips, first.held], () => `${say()}: the peek`);
      same(codesOf(level, turn.state), other.s.c, () => `${say()}: the floe afterwards`);
      same(turn.won, R.won(other.s), () => `${say()}: whether it is won`);
      same(isWon(level, turn.state), turn.won, () => `${say()}: isWon`);
      nobodyLost(turn, say);
    });
  }
  return all.length;
}
