/**
 * @file What takes time: moments that happen once, and movements from 0 to 1. One `update` a frame
 * runs what is due; `finish` brings everything to its end at once.
 */

/** @typedef {{ at: number, long: number, run: (k: number) => void, keep: boolean, done: boolean }} Part */

export function createTimeline() {
  /** @type {Part[]} */
  let parts = [];
  let now = 0;
  let end = 0;

  /** @param {number} at @param {number} long @param {(k: number) => void} run @param {boolean} keep */
  function add(at, long, run, keep) {
    parts.push({ at, long, run, keep, done: false });
    end = Math.max(end, at + long);
  }

  return {
    get time() { return now; },
    /** Seconds from the start until the last part is over. */
    get long() { return end; },
    get done() { return now >= end; },
    /** Something that happens once. `keep`: it also happens when the timeline is finished early,
     *  because there is something to see of it. @param {number} at @param {() => void} run */
    at(at, run, { keep = false } = {}) { add(at, 0, () => run(), keep); },
    /** A movement: `run` gets 0 to 1 on every frame from `at`, and exactly 1 at its end.
     *  @param {number} at @param {number} long @param {(k: number) => void} run */
    span(at, long, run) { add(at, long, run, false); },
    /** Not to be done before this many seconds. @param {number} at */
    until(at) { end = Math.max(end, at); },
    /** @param {number} dt */
    update(dt) {
      now += dt;
      for (const part of parts) {
        if (part.done || now < part.at) continue;
        const k = part.long ? Math.min(1, (now - part.at) / part.long) : 1;
        part.done = k >= 1;
        part.run(k);
      }
    },
    /** To the end: what was marked `keep` still happens, nothing else does. */
    finish() {
      const left = parts.filter((part) => !part.done && part.keep);
      parts = [];
      now = end;
      for (const part of left) part.run(1);
    },
  };
}
