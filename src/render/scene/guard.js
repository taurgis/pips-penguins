/**
 * @file A part of the board that throws is left out and reported; the turn still ends where the state
 * says.
 */

export function createGuard() {
  const broken = new Set();
  return {
    /** A new level: every part may try again. */
    reset() {
      broken.clear();
    },
    /** @param {string} name */
    broken: (name) => broken.has(name),
    /**
     * @template T @param {string} name @param {() => T} run @returns {T | undefined}
     */
    safely(name, run) {
      if (broken.has(name)) return undefined;
      try {
        return run();
      } catch (error) {
        broken.add(name);
        console.error(`The board goes on without ${name}`, error);
        return undefined;
      }
    },
  };
}
