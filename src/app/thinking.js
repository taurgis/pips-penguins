/**
 * @file The thinking between two frames: the session looks at a few more
 * positions, and the game says once that a level cannot be won from here.
 */

/** Milliseconds a frame: less while something moves. */
const THINK_IDLE_MS = 12;
const THINK_MS = 4;

/**
 * @param {{ onStuck(): void, tell(stuck: boolean, because: string|null): void }} hooks
 *   `onStuck` once in a visit for each time it gets stuck, `tell` at every change
 */
export function createThinking({ onStuck, tell }) {
  /** Whether the game has said that it cannot be won from here. */
  let told = false;

  return {
    /** A level is on the screen: nothing was said about it yet. */
    reset() {
      told = false;
    },
    /**
     * @param {{ session: import('../contracts.js').Session, stuck: boolean }} play
     * @param {boolean} moving the picture still runs: first the picture, then the words
     */
    run(play, moving) {
      const { session } = play;
      session.look(moving ? THINK_MS : THINK_IDLE_MS);
      if (moving) return;
      const stuck = session.hopeless === true;
      if (stuck === told) return;
      told = stuck;
      // A level that was left stuck does not count as stuck again.
      if (stuck && !play.stuck) onStuck();
      play.stuck = stuck;
      tell(stuck, stuck ? session.because : null);
    },
  };
}
