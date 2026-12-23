/** @file One thread of the finder: tries the boards whose numbers it is given. */
import { parentPort, workerData } from 'node:worker_threads';
import { tryOne } from './search.js';

parentPort?.on('message', (/** @type {number} */ index) => {
  try {
    parentPort?.postMessage({ value: tryOne(workerData, index) });
  } catch (error) {
    parentPort?.postMessage({ error: `${/** @type {Error} */ (error).stack ?? error}` });
  }
});
