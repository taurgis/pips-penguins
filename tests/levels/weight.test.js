/** No floe of any level ever goes down on the side where it is lighter (docs/design.md section 3). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { crewOf } from '../../src/core/board.js';
import { act, moves, start } from '../../src/core/rules.js';
import { LEVELS } from '../../src/levels/index.js';

const WEIGHT = { penguin: 1, elephant: 6, basket: 0 };

/** How much more weighs on the side of `tip` than opposite, after the dive of this link. */
function downhill(level, spots, floe, tip) {
  const width = level.rows[0].length;
  const [from, to] = level.floes ? [[0, width / 2], [width / 2, width]][floe] : [0, width];
  const crew = crewOf(level);
  return spots.reduce((sum, id, spot) => {
    const x = spot % width;
    if (id === null || x < from || x >= to) return sum;
    // weight times distance from the middle, as on a seesaw
    const away = tip === 'left' || tip === 'right' ? x - (from + to - 1) / 2 : Math.floor(spot / width) - (level.rows.length - 1) / 2;
    const towards = tip === 'right' || tip === 'front' ? 1 : -1;
    return sum + towards * away * WEIGHT[crew[id].kind];
  }, 0);
}

/** Every tip of a turn, against who is left standing after the dive it follows. */
function judged(level, turn) {
  let spots = turn.before.spots.slice();
  [spots[turn.move.a], spots[turn.move.b]] = [spots[turn.move.b], spots[turn.move.a]];
  return turn.links.reduce((count, link) => {
    const left = spots.slice();
    for (const diver of link.out) left[diver.spot] = null;
    spots = link.state.spots;
    link.tips.forEach((tip, floe) => {
      if (tip) assert.ok(downhill(level, left, floe, tip) >= 0, `level ${level.id}: ${turn.move.a}-${turn.move.b} goes ${tip}`);
    });
    return count + link.tips.filter(Boolean).length;
  }, 0);
}

test('in all levels no swap tips a floe towards its lighter side', () => {
  let tips = 0;
  for (const level of LEVELS) {
    let state = start(level);
    for (const planned of level.plan) {
      const here = planned.pip ? { ...state, pip: planned.pip } : state;
      // every swap that counts here, not only the one of the plan
      for (const move of moves(level, here)) tips += judged(level, act(level, here, move));
      state = act(level, state, planned).state;
    }
  }
  assert.ok(tips > 1000, `${tips} tips judged`);
});
