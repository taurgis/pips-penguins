/**
 * `npm run levels <command>` (docs/level-plan.md section 4).
 *
 *   check                 every src/levels/part-NN.js, live or not, against rules 1 to 11
 *   check 21-30           report only these (rules 8 and 9 still see all)
 *   check my-levels.mjs   a file that exports LEVELS, together with the parts
 *   check --drafts        the 200 drafts of the research
 *   show 37               a picture of the start and of every step of the plan, and what the
 *                         check knows; `show 31-40`: ten on one sheet; `--bare` without
 *                         numbers and plan; `--draft` the draft, not the part;
 *                         `show found.mjs` every level of that file, `--pick 3` one of them
 *   draft 37              the draft of a place as level data
 *   around drawings.mjs   hats for floes that were drawn by hand; `around drawings.mjs 37` one
 *   find 37 --count 20    boards from nothing
 *                         for both: --ideas pip,snow (or none)  --seed  --seconds  --tries
 *
 * `around` reads a file that exports DRAWINGS: a list of
 * `{ id, rows, floor?, four?, floes?, pip?, goal?, ideas?, outside? }`, with rows as in a level
 * and `?` for a penguin whose hat may be any. A size, a lane or a share full that no hats can
 * change is told at once.
 *
 * Pictures and finds go to a folder outside the repository (--out, else the temp folder).
 * Rule 12, nobody passes through anybody, is measured by `npm run clip`.
 */
import { writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { LEVELS } from '../src/levels/index.js';
import { analyse } from './levels/analyse.js';
import { checkLevels, faultLines } from './levels/check.js';
import { askFor, find } from './levels/find.js';
import { formatFile, formatLevel } from './levels/format.js';
import { listOf, loadDrafts, loadParts } from './levels/load.js';
import { outputDir, writePicture } from './levels/output.js';
import { sheetOf, stepsOf } from './levels/picture.js';
import { play } from './levels/play.js';

/** @typedef {import('../src/contracts.js').Level} Level */

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    drafts: { type: 'boolean' }, draft: { type: 'boolean' }, bare: { type: 'boolean' }, out: { type: 'string' },
    count: { type: 'string', default: '8' }, seed: { type: 'string', default: '1' }, ideas: { type: 'string' },
    tries: { type: 'string', default: '100000' }, seconds: { type: 'string', default: '60' }, pick: { type: 'string' },
  },
});
const [command = 'check', ...rest] = positionals;

/** "37", "31-40" */
function idsOf(/** @type {string} */ words) {
  const match = /^(\d+)(?:-(\d+))?$/.exec(words ?? '');
  const from = Number(match?.[1]);
  const to = Number(match?.[2] ?? match?.[1]);
  if (!match || from < 1 || to > 200 || from > to) throw new Error(`"${words}" is not a level or a range of levels`);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
const isFile = (/** @type {string} */ word) => /\.(js|mjs)$/.test(word ?? '');
const byNumber = (/** @type {Level[]} */ levels) => new Map(levels.map((level) => [level.id, level]));

async function check() {
  const started = Date.now();
  const file = rest.find(isFile);
  const only = rest.filter((word) => !isFile(word)).flatMap(idsOf);
  const parts = flags.drafts ? { levels: loadDrafts(), files: 0, faults: [] } : await loadParts();
  const extra = file ? await listOf(file) : [];
  const results = checkLevels([...parts.levels.filter((level) => !extra.some((e) => e.id === level.id)), ...extra]);
  const wanted = only.length ? results.filter((r) => only.includes(r.id)) : file ? results.filter((r) => extra.some((e) => e.id === r.id)) : results;
  const refused = wanted.filter((r) => r.failures.length);
  // a live level that no part holds yet (a stand-in) still has to be solvable
  const loose = flags.drafts || file ? [] : LEVELS.filter((level) => !parts.levels.some((p) => p.id === level.id) && !play(level, level.plan).won);
  for (const line of [...parts.faults, ...faultLines(wanted), ...loose.map((level) => `live level ${level.id}: its plan does not win`)]) console.log(line);
  const missing = only.filter((id) => !results.some((r) => r.id === id));
  if (missing.length) console.log(`not there: ${missing.join(', ')}`);
  const where = flags.drafts ? 'draft(s)' : file && !only.length ? 'level(s) of the file' : `level(s) in ${parts.files} part file(s)`;
  const bad = refused.length + parts.faults.length + loose.length + missing.length;
  console.log(`${bad ? 'LEVELS FAIL' : 'LEVELS OK'}: ${wanted.length - refused.length} of ${wanted.length} ${where} pass rules 1 to 11, in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (bad) process.exitCode = 1;
}

/** For every place the level of its part, else its draft. */
const everyPlace = async () => byNumber([...loadDrafts(), ...(await loadParts()).levels]);

/** What `show` says about one level in words. */
function describe(/** @type {Level} */ level) {
  const result = analyse(level);
  const { facts } = result;
  const percent = (/** @type {number} */ share) => `${Math.round(share * 100)}%`;
  const known = facts ? [
    `${facts.swaps} swaps, ${facts.positions} positions, ${percent(facts.dead)} dead, longest chain ${facts.chain}`,
    `wins at the first try ${percent(facts.wins)} looking one ahead, ${percent(facts.wins2)} two ahead`,
    `${facts.penguins} penguins, ${percent(facts.full)} full`,
  ] : [];
  const faults = faultLines([result]);
  return [formatLevel(level), ...known, ...(faults.length ? faults : ['passes every rule of its own'])].join('\n');
}

async function show() {
  const file = rest.find(isFile);
  const what = rest.find((word) => !isFile(word));
  // a file of finds holds several levels with the same number
  const all = file ? await listOf(file) : null;
  const places = all ? null : flags.draft ? byNumber(loadDrafts()) : await everyPlace();
  const ids = what ? idsOf(what) : all ? null : [];
  const found = all ? all.filter((level) => !ids || ids.includes(level.id)) : ids.flatMap((id) => places.get(id) ?? []);
  const chosen = flags.pick ? found.slice(Number(flags.pick) - 1, Number(flags.pick)) : found;
  if (!chosen.length) throw new Error('name a level, a range or a file');
  if (!all && !flags.draft) {
    const made = new Set((await loadParts()).levels.map((level) => level.id));
    const drafted = chosen.filter((level) => !made.has(level.id)).map((level) => level.id);
    if (drafted.length) console.log(`no part file yet, so this shows the draft: ${drafted.join(', ')}`);
  }
  const name = `${file ? basename(file, extname(file)) : `${flags.draft ? 'draft' : 'level'}-${what}`}${flags.pick ? `-pick${flags.pick}` : ''}${flags.bare ? '-bare' : ''}`;
  const many = chosen.length > 1;
  const captions = all && many && new Set(chosen.map((level) => level.id)).size < chosen.length
    ? chosen.map((level, i) => `${i + 1}: level ${level.id} · ${level.role}`) : [];
  const svg = many ? sheetOf(chosen, { bare: flags.bare, captions }) : stepsOf(chosen[0], { bare: flags.bare });
  const files = await writePicture(join(outputDir(flags.out), name), svg);
  if (!many && !flags.bare) console.log(describe(chosen[0]));
  console.log(files.join('\n'));
}

function draft() {
  const levels = byNumber(loadDrafts());
  for (const id of idsOf(rest[0])) {
    console.log(`  // draft ${id}: a start from the research, not a level.`);
    console.log(formatLevel(levels.get(id)));
  }
}

const limits = () => ({ count: Number(flags.count), tries: Number(flags.tries), seconds: Number(flags.seconds) });
const given = () => flags.ideas?.split(',').filter((name) => name && name !== 'none');

/** One search: says what it found, and writes the levels and a sheet of them. */
async function search(/** @type {import('./levels/search.js').Ask} */ ask, /** @type {string} */ kind) {
  console.log(`level ${ask.id}: ${ask.role}, ideas ${ask.ideas.join(' + ') || 'none'}, seed ${ask.seed}`);
  const result = await find(ask, limits());
  const why = { count: '', tries: ' (all tries made)', time: ' (stopped by the clock: a longer --seconds may find more)' }[result.stopped];
  console.log(`${result.found.length} found in ${result.tried} tries, ${result.seconds.toFixed(1)} s${why}`);
  if (!result.found.length) {
    process.exitCode = 1;
    if (!result.near) return console.log('no board could be drawn: the size, the floor or the number of penguins does not fit the place');
    console.log(`the nearest board could not meet:\n${result.near.faults.map((fault) => `  ${fault}`).join('\n')}`);
  }
  const levels = result.found.length ? result.found.map((c) => c.level) : [result.near.level];
  const texts = levels.map((level, i) => {
    const { facts } = analyse(level);
    const numbers = facts ? `${facts.swaps} swaps, wins ${Math.round(facts.wins * 100)}%, ${Math.round(facts.dead * 100)}% dead, chain ${facts.chain}` : '';
    return result.found.length ? `${i + 1}: ${numbers}` : `not passing: ${result.near.faults.join('; ')}`;
  });
  for (const line of texts) console.log(`  ${line}`);
  const base = join(outputDir(flags.out), `${kind}-${ask.id}-seed${ask.seed}${result.found.length ? '' : '-near'}`);
  writeFileSync(`${base}.mjs`, formatFile(levels, texts));
  const files = await writePicture(base, sheetOf(levels, { captions: levels.map((level, i) => `${i + 1}: level ${level.id}`) }));
  console.log([`${base}.mjs`, ...files].join('\n'));
}

async function fromNothing() {
  const [id] = idsOf(rest[0]);
  await search(await askFor(id, { ideas: given(), seed: Number(flags.seed) }), 'find');
}

async function around() {
  if (!isFile(rest[0])) throw new Error('around takes a file that exports DRAWINGS');
  const drawings = await listOf(rest[0], ['DRAWINGS', 'LEVELS']);
  const wanted = rest[1] ? idsOf(rest[1]) : null;
  for (const drawing of drawings.filter((d) => !wanted || wanted.includes(d.id))) {
    try {
      await search(await askFor(drawing.id, { ideas: given(), seed: Number(flags.seed), drawing }), 'around');
    } catch (error) {
      // one drawing that cannot be used does not stop the others
      console.error(`levels: ${/** @type {Error} */ (error).message}`);
      process.exitCode = 1;
    }
  }
}

const commands = { check, show, draft, around, find: fromNothing };
try {
  const run = commands[/** @type {keyof typeof commands} */ (command)];
  if (!run) throw new Error(`unknown command "${command}": check, show, draft, around or find`);
  await run();
} catch (error) {
  console.error(`levels: ${/** @type {Error} */ (error).message}`);
  process.exitCode = 1;
}
