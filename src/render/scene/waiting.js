/** @file Who waits for something on the board: `wait` gives a promise, `done` keeps it. */

export function createWaiting() {
  /** @type {(() => void)|null} */
  let resolve = null;
  return {
    get open() { return resolve !== null; },
    done() {
      const call = resolve;
      resolve = null;
      call?.();
    },
    /** @returns {Promise<void>} */
    wait() {
      this.done();
      return new Promise((next) => { resolve = next; });
    },
  };
}
