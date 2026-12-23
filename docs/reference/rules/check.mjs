// node docs/reference/rules/check.mjs : the rules, the first ten levels and the ten examples.
import { readFileSync } from 'node:fs';
import * as R from './rules.mjs';
import { old, oldMove } from './form.mjs';
import { EXAMPLES, LEVELS } from './levels.mjs';

let bad = 0;
const must = (ok, name, text) => { if (!ok) { bad += 1; console.log('NOT', name, text); } };

/** Plays a level's own plan and compares it with every other way. */
function play(level) {
  const s = old(level); const N = s.w * s.h; let t = s; let longest = 0; const tips = [];
  must(level.rows.every((r) => r.length === s.w) && (!level.floor || level.floor.join('').length === N), level.id, 'has rows of one length');
  must(!R.lines(s).hit.size, level.id, 'has no row at the start');
  for (const m of level.plan) {
    const { i, j, pip } = oldMove(m);
    must(R.allowed(t, i, j), level.id, 'its plan only makes swaps that count');
    const r = R.settle({ ...R.swapped(t, i, j), ...(pip ? { pip } : {}) });
    longest = Math.max(longest, r.film.length / 2); t = r.s;
    for (const f of r.film) if (f.went) tips.push(f.tips.map(([x, y]) => (x > 0 ? '>' : x ? '<' : y > 0 ? 'v' : y ? '^' : '=')).join(''));
  }
  must(R.won(t), level.id, 'its plan wins');
  const all = R.study(s);
  must(all.len === level.plan.length, level.id, `its plan is a shortest way (${all.len})`);
  return { all, longest, tips };
}

console.log('level  swaps  wins at first try, looking 1 and 2 ahead  dead  positions  longest chain  tips');
for (const level of [...LEVELS, ...EXAMPLES]) {
  const { all, longest, tips } = play(level); const pc = (v) => `${Math.round(v * 100)}%`.padStart(4);
  console.log(String(level.id).padStart(5), String(all.len).padStart(5), pc(all.see[1]), pc(all.see[2]), pc(all.dead), String(all.states).padStart(5), String(longest).padStart(3), ' ', tips.join(' '));
}

// The rules one by one, on boards that show them.
const tip = (rows, spots, more = {}) => JSON.stringify(R.tipOf(old({ id: 'tip', rows, ...more }), spots));
must(tip(['.....', '.....', '.....'], [0, 5, 10]) === '[[1,0]]', 'tip', 'the side they jump from comes up');
must(tip(['.....', '.....', '.....'], [2, 7, 12]) === '[[0,0]]', 'tip', 'the middle column leaves it level');
must(tip(['.....', '.....', '.....'], [0, 5, 10], { pip: 'left' }) === '[[0,0]]', 'tip', 'Pip keeps his side down');
must(tip(['E....', '.....', '.....'], [1, 6, 11]) === '[[0,0]]', 'tip', 'a sea elephant keeps its side down');
must(tip(['.....', '.....', '.....'], [0, 1, 2], { four: true }) === '[[0,1]]', 'tip', 'from the back they slide to the front');
must(tip(['......', '......', '......'], [0, 6, 12], { floes: 2, pip: 'left' }) === '[[0,0],[0,0]]', 'tip', 'Pip holds the outer side of the floe he stands at');
must(tip(['......', '......', '......'], [3, 9, 15], { floes: 2, pip: 'left' }) === '[[0,0],[1,0]]', 'tip', 'and nothing of the other floe');
const slid = (rows, floor, way) => R.slide(old({ id: 'slide', rows, floor }), [way]).c.join('');
must(slid(['.r..'], ['..~.'], [1, 0]) === '0010', 'slide', 'fresh snow stops who comes on it');
must(slid(['r...'], ['.o..'], [1, 0]) === '0000', 'slide', 'a penguin goes through the hole');
must(slid(['E...'], ['.o..'], [1, 0]) === '20000', 'slide', 'a sea elephant stops at the hole');
must(slid(['r...'], ['...#'], [1, 0]) === '0010', 'slide', 'an ice block stops a slide');
must(slid(['Rr..'], undefined, [1, 0]) === '11001', 'slide', 'a frozen penguin does not slide');

for (const file of ['levels200', 'plain200']) {
  const list = JSON.parse(readFileSync(new URL(`../level-variety/data/${file}.json`, import.meta.url), 'utf8'));
  for (const level of list) play(level);
  console.log(file, list.length, 'drafts played');
}
console.log(bad ? `${bad} problems` : 'all good');
process.exitCode = bad ? 1 : 0;
