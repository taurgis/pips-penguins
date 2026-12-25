/** The pictures, the written form and the two searches of the level tools. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXAMPLES, LEVELS as TEN } from '../../docs/reference/rules/levels.mjs';
import { analyse } from '../../tools/levels/analyse.js';
import { askFor, draftIdeas, find } from '../../tools/levels/find.js';
import { formatFile } from '../../tools/levels/format.js';
import { ideaNames, TOOL_IDEAS } from '../../tools/levels/ideas/index.js';
import { listOf, loadDrafts, ROOT } from '../../tools/levels/load.js';
import { outputDir } from '../../tools/levels/output.js';
import { sheetOf, stepsOf } from '../../tools/levels/picture.js';
import { IDEAS } from '../core/boards.mjs';

const folder = mkdtempSync(join(tmpdir(), 'penguins-levels-test-'));
test.after(() => rmSync(folder, { recursive: true, force: true }));

test('the tools know the ten ideas of the rules', () => {
  assert.deepEqual([...ideaNames].sort(), [...IDEAS].sort());
  assert.deepEqual(TOOL_IDEAS.map((idea) => idea.part), [2, 3, 4, 6, 7, 9, 10, 12, 14, 16]);
});

test('every example shows its idea, and every idea has a way to take it away', () => {
  for (const level of EXAMPLES) {
    const [idea] = TOOL_IDEAS.filter((one) => one.uses(level));
    assert.ok(idea, `level ${level.id}`);
    for (const bare of idea.without(level)) assert.equal(idea.uses(bare), false, `level ${level.id}: ${idea.name}`);
  }
});

test('a written level reads back as it was', async () => {
  const file = join(folder, 'levels.mjs');
  const levels = [...TEN, ...EXAMPLES];
  writeFileSync(file, formatFile(levels, ['the first one']));
  assert.deepEqual(await listOf(file), levels);
});

test('a picture holds every step, and the bare one the start alone', () => {
  const steps = stepsOf(TEN[2]);
  for (const words of ['1: 5↔6', '2: 8↔12', '3: 0↔4', 'solved', 'floe ']) assert.ok(steps.includes(words), words);
  const bare = stepsOf(TEN[2], { bare: true });
  for (const words of ['1: 5↔6', 'twist', 'solved']) assert.ok(!bare.includes(words), words);
  assert.ok(sheetOf(TEN).includes('10 · part 1 · feast'));
  assert.ok(!sheetOf(TEN, { bare: true }).includes('part 1'));
  for (const level of EXAMPLES) assert.ok(stepsOf(level).startsWith('<svg'), `level ${level.id}`);
});

test('pictures and finds stay out of the repository', () => {
  assert.throws(() => outputDir(join(ROOT, 'docs')), /outside/);
  assert.equal(outputDir(folder), folder);
});

const alone = { others: [] };
const passes = (level) => assert.deepEqual(analyse(level).failures, []);

test('find fills a show, a think and a peak place, and the same seed gives the same answer', async () => {
  for (const id of [21, 16, 19]) {
    const ask = () => askFor(id, { seed: 4, ...alone });
    const one = await find(await ask(), { count: 2 });
    const two = await find(await ask(), { count: 2, workers: 1 });
    assert.equal(one.found.length, 2, `level ${id}`);
    assert.deepEqual(two.found.map((c) => c.level), one.found.map((c) => c.level), 'whatever the number of threads');
    for (const { level } of one.found) passes(level);
  }
});

test('find fills a place with two floes, and one with the rainbow hat and a second idea', async () => {
  for (const [id, ideas] of [[156, ['floes']], [126, ['rainbow', 'snow']]]) {
    const { found } = await find(await askFor(id, { ideas, ...alone }), { count: 1 });
    assert.equal(found.length, 1, `level ${id}`);
    passes(found[0].level);
  }
});

/** A floe drawn by hand, for a think of part 3: the hats are open. */
const drawing = { id: 27, rows: ['.?.??', '??.?.', '?.?.?', '??.?.'], floor: ['.....', '..~..', '.....', '.....'] };

test('around keeps what was drawn and deals out the hats', async () => {
  const { found } = await find(await askFor(27, { drawing: { ...drawing, ideas: ['snow'] }, ...alone }), { count: 2 });
  assert.ok(found.length, 'nothing found');
  for (const { level } of found) {
    passes(level);
    assert.deepEqual(level.rows.map((row) => row.replace(/[rybg]/g, '?')), drawing.rows);
    assert.deepEqual(level.floor, drawing.floor);
  }
});

test('around says at once what no hats can change', async () => {
  const says = (rows, words, options = {}) => assert.rejects(askFor(27, { drawing: { id: 27, rows }, ...alone, ...options }), words);
  await says(['???..', '.....', '.....', '.....'], /15% full; a think of part 3 is 55% to 72% full/);
  await says(['????.', '.....', '.....'], /4 penguins cannot stand in rows of three/);
  await says(['z..', '...', '...'], /stands for nobody/);
  await assert.rejects(askFor(11, { ideas: ['elephant'], ...alone }), /elephant comes with part 9/);
});

test('a search that finds nothing says what the nearest board misses', async () => {
  // six penguins can dive in two swaps at most, and a peak has three or more
  const small = { id: 29, rows: ['.??.', '??..', '.??.'], floor: ['x...', '....', '...x'] };
  const result = await find(await askFor(29, { drawing: small, ...alone }), { count: 1, tries: 3 });
  assert.deepEqual([result.found.length, result.tried, result.stopped], [0, 3, 'tries']);
  assert.ok(result.near.faults.length, 'it says what is wrong');
});

test('the drafts are read, and each place has the ideas of its draft', () => {
  assert.deepEqual(loadDrafts().map((level) => level.id), Array.from({ length: 200 }, (_, i) => i + 1));
  assert.deepEqual(draftIdeas(11), ['pip']);
  assert.deepEqual(draftIdeas(1), []);
});

test('the command checks a file of levels and shows one', () => {
  const file = join(folder, 'own.mjs');
  writeFileSync(file, formatFile(TEN.slice(0, 2)));
  const run = (...words) => execFileSync(process.execPath, [join(ROOT, 'tools/levels.mjs'), ...words], { encoding: 'utf8' });
  assert.match(run('check', file), /LEVELS OK: 2 of 2 level\(s\) of the file/);
  assert.match(run('draft', '11'), /pip: 'left'/);
  const out = join(folder, 'pictures');
  assert.match(run('show', file, '--bare', '--out', out), /own-bare\.svg/);
  assert.ok(readdirSync(out).includes('own-bare.svg'));
});
