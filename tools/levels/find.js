/**
 * @file `find` and `around`: boards for one place, unlike the levels that are there. Tries are
 * numbered and looked at in their order, so the same seed gives the same answer; a limit of time
 * can only cut the list short.
 */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import { partOf } from '../../src/shared/campaign.js';
import { sameShare, ALIKE } from './alike.js';
import { checkLevels } from './check.js';
import { ideaNamed, toolIdeasOf } from './ideas/index.js';
import { loadDrafts, loadParts } from './load.js';
import { drawingFaults, fixedFaults } from './make.js';
import { roleOf } from './roles.js';

/** @typedef {import('./search.js').Ask} Ask */
/** @typedef {import('./search.js').Tried} Tried */

export const WORKERS = Math.max(1, availableParallelism());

/** The ideas that the draft of a place has. */
export const draftIdeas = (/** @type {number} */ id) => toolIdeasOf(loadDrafts()[id - 1]).map((idea) => idea.name);

/**
 * @param {number} id
 * @param {{ ideas?: string[], seed?: number, drawing?: import('./make.js').Drawing, others?: import('./alike.js').Seen[] }} [options]
 *   `others`: what the other levels look like; without it the part files are read
 * @returns {Promise<Ask>}
 */
export async function askFor(id, { ideas, seed = 1, drawing, others } = {}) {
  const names = ideas ?? drawing?.ideas ?? (drawing ? [] : draftIdeas(id));
  const early = names.map(ideaNamed).find((idea) => idea.part > partOf(id));
  if (early) throw new Error(`${early.name} comes with part ${early.part}; level ${id} is in part ${partOf(id)}`);
  const wrong = drawing ? drawingFaults(drawing) : [];
  if (wrong.length) throw new Error(`drawing for level ${id}: ${wrong.join('; ')}`);
  const seen = others ?? checkLevels((await loadParts()).levels.filter((level) => level.id !== id))
    .flatMap((r) => (r.seen ? [r.seen] : []));
  const ask = { id, role: roleOf(id), ideas: names, seed, drawing, others: seen };
  const fixed = drawing ? fixedFaults(ask) : [];
  if (fixed.length) throw new Error(`drawing for level ${id}: ${fixed.join('; ')} (no hats can change that)`);
  return ask;
}

/** Threads that each try one number at a time. */
function threads(/** @type {Ask} */ ask, /** @type {number} */ size) {
  const idle = [];
  const waiting = [];
  const next = (slot) => {
    const job = waiting.shift();
    if (!job) return idle.push(slot);
    slot.job = job;
    return slot.worker.postMessage(job.index);
  };
  const slots = Array.from({ length: size }, () => {
    const slot = { worker: new Worker(new URL('worker.js', import.meta.url), { workerData: ask }), job: /** @type {any} */ (null) };
    slot.worker.on('message', (answer) => {
      const { done, fail } = slot.job;
      next(slot);
      if (answer.error) fail(new Error(answer.error));
      else done(answer.value);
    });
    slot.worker.on('error', (error) => slot.job?.fail(error));
    idle.push(slot);
    return slot;
  });
  return {
    /** @returns {Promise<Tried|null>} */
    run(/** @type {number} */ index) {
      const answer = new Promise((done, fail) => {
        waiting.push({ index, done, fail });
        const slot = idle.pop();
        if (slot) next(slot);
      });
      // a try that is still running when the search stops is dropped with its thread
      answer.catch(() => {});
      return answer;
    },
    close: () => Promise.all(slots.map(({ worker }) => worker.terminate())),
  };
}

/** Two finds that a person who chooses would take for one: around a drawing only the same board. */
const twins = (ask, a, b) => {
  if (ask.drawing) return JSON.stringify([a.level.rows, a.level.floor, a.level.pip, a.level.goal]) === JSON.stringify([b.level.rows, b.level.floor, b.level.pip, b.level.goal]);
  const seen = (level) => ({ size: `${level.rows[0].length}x${level.rows.length}`, width: level.rows[0].length, who: [...level.rows.join('')], floor: [...(level.floor?.join('') ?? '.'.repeat(level.rows.join('').length))] });
  return sameShare(/** @type {any} */ (seen(a.level)), /** @type {any} */ (seen(b.level))) >= ALIKE.picture;
};

/**
 * @param {Ask} ask
 * @param {{ count?: number, tries?: number, seconds?: number, workers?: number }} [limits]
 * @returns {Promise<{ found: Tried[], near: Tried|null, tried: number, stopped: 'count'|'tries'|'time', seconds: number }>}
 *   `near`: the board that came nearest, when none passes
 */
export async function find(ask, { count = 8, tries = 100000, seconds = 60, workers = WORKERS } = {}) {
  const started = Date.now();
  const pool = threads(ask, workers);
  /** @type {Tried[]} */
  const found = [];
  /** @type {Tried|null} */
  let near = null;
  let tried = 0;
  /** @type {'count'|'tries'|'time'} */
  let stopped = 'tries';
  let sent = 0;
  /** @type {Promise<Tried|null>[]} */
  const running = [];
  const send = () => {
    if (sent >= tries) return;
    running.push(pool.run(sent));
    sent += 1;
  };
  try {
    for (let i = 0; i < workers * 2; i += 1) send();
    while (running.length) {
      const left = started + seconds * 1000 - Date.now();
      let timer;
      const late = new Promise((done) => { timer = setTimeout(done, Math.max(0, left), 'late'); });
      const one = await Promise.race([running[0], late]);
      clearTimeout(timer);
      if (one === 'late') {
        stopped = 'time';
        break;
      }
      running.shift();
      tried += 1;
      const result = /** @type {Tried|null} */ (one);
      if (result && result.off <= 1e-9) {
        if (!found.some((other) => twins(ask, other, result))) found.push(result);
      } else if (result && (!near || result.off < near.off)) near = result;
      if (found.length >= count) {
        stopped = 'count';
        break;
      }
      send();
    }
  } finally {
    await pool.close();
  }
  return { found, near: found.length ? null : near, tried, stopped, seconds: (Date.now() - started) / 1000 };
}
