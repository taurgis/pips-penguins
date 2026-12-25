/**
 * Does anybody go through anybody? The gap test of docs/architecture.md section 2, over every level.
 *
 *   npm run clip            every level and the reference, also in calm motion and with the near lane
 *                           of a phone, fifty boards of every size, and only swimming
 *   npm run clip 11-20      these levels of src/levels/
 *   npm run clip -- --shard=1/3   the first of three parts of the work: GitHub runs them side by side
 *
 * Runs in as many processes as there are processors. It fails when anything comes to 0 or less.
 */

import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { LEVELS } from '../src/levels/index.js';
import { start } from '../src/core/rules.js';
import { SIZES, REFERENCE, crowd, sized, sizeName } from './clip/boards.mjs';

import { checkLevel, game } from './clip/ways.mjs';

/** Minutes of nothing but swimming for every size. */
const MINUTES = 6;

function run(job) {
  if (job.swim) {
    const level = crowd(job.swim, 900 + job.index);
    const one = game(level, job.options);
    const empty = { ...start(level), spots: start(level).spots.map(() => null) };
    one.party(empty, MINUTES * 60, 'swimming', 0.1, false);
    one.party(empty, 60, 'leaping', 0.05);
    return { name: `${sizeName(job.swim)}: ${one.stage.crew.length} swimmers`, report: one.report };
  }
  const report = checkLevel(job.level, job.options);
  return { name: job.name, report };
}

if (!isMainThread) {
  parentPort.on('message', (job) => {
    const started = performance.now();
    const { name, report } = run(job);
    parentPort.postMessage({
      name, least: report.least, closest: report.closest.slice(0, 2), smallest: report.smallest,
      frames: report.frames, falls: report.falls, seconds: (performance.now() - started) / 1000,
    });
  });
} else {
  const args = process.argv.slice(2);
  // `--shard=2/3`: every third job from the second on
  const [part, parts] = (args.find((arg) => arg.startsWith('--shard='))?.slice(8) ?? '1/1').split('/').map(Number);
  const [from, to = from] = (args.find((arg) => !arg.startsWith('--')) ?? '').split('-').map(Number);
  const all = from
    ? LEVELS.filter((level) => level.id >= from && level.id <= to).flatMap((level) => [
      { name: `level ${level.id}`, level }, { name: `near ${level.id}`, level, options: { near: true } },
    ])
    : [
      ...LEVELS.map((level) => ({ name: `level ${level.id}`, level })),
      ...REFERENCE.map((level) => ({ name: `reference ${level.id}`, level })),
      ...[...LEVELS, ...REFERENCE].map((level) => ({ name: `calm ${level.id}`, level, options: { calm: true } })),
      ...sized().map((level) => ({ name: `board ${level.id}`, level, options: { party: 2 } })),
      ...SIZES.map((swim, index) => ({ swim, index })),
      // on a phone the swimmers keep closer to the sides (shared/floe.js)
      ...[...LEVELS, ...REFERENCE].map((level) => ({ name: `near ${level.id}`, level, options: { near: true } })),
      ...[...LEVELS, ...REFERENCE].map((level) => ({ name: `near calm ${level.id}`, level, options: { near: true, calm: true } })),
      ...sized().map((level) => ({ name: `near board ${level.id}`, level, options: { party: 2, near: true } })),
      ...SIZES.map((swim, index) => ({ swim, index, options: { near: true } })),
    ];

  const jobs = all.filter((_, i) => i % parts === part - 1);
  if (!jobs.length) throw new Error(`nothing to do in part ${part} of ${parts}`);
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(cpus().length, jobs.length) }, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url));
    const give = () => {
      if (next < jobs.length) {
        worker.postMessage(jobs[next++]);
        return;
      }
      worker.terminate();
      done();
    };
    worker.on('message', (result) => {
      results.push(result);
      give();
    });
    worker.on('error', fail);
    give();
  })));

  const least = {};
  for (const result of results) {
    for (const [kind, gap] of Object.entries(result.least)) least[kind] = Math.min(gap, least[kind] ?? Infinity);
  }
  const bad = results.filter((result) => !(result.smallest > 0)).sort((a, b) => a.smallest - b.smallest);
  console.log('Smallest gap of each kind, in world units:');
  for (const [kind, gap] of Object.entries(least).sort((a, b) => a[1] - b[1])) console.log(`  ${kind.padEnd(12)} ${gap.toFixed(3)}`);
  const longest = results.reduce((a, b) => (b.seconds > a.seconds ? b : a), results[0]);
  console.log(`${results.length} boards, ${results.reduce((n, r) => n + r.frames, 0)} moments, somebody falls in ${results.reduce((n, r) => n + r.falls, 0)} turns. The longest: ${longest.name}, ${longest.seconds.toFixed(1)} s.`);
  if (bad.length) {
    console.error(`\nTOUCHING on ${bad.length} of ${results.length}:`);
    for (const result of bad.slice(0, 12)) console.error(`  ${result.name}: ${JSON.stringify(result.closest[0])}`);
    process.exitCode = 1;
  } else console.log('Nobody goes through anybody.');
}
