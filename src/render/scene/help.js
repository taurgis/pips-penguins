/**
 * @file Pip's help on the floe (docs/design.md section 5): rings round those who can jump together,
 * an arrow over the one that has to move, a ring round the floe he has to go to. The third step is a
 * swap, which the game plays.
 */

/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('../swim/stage.js').Stage} Stage */
/** @typedef {NonNullable<import('../../contracts.js').Marks['rings']>[number]} Ring */

export function createHelp() {
  /** @type {Help|null} */
  let help = null;

  return {
    /** @param {Help|null} next */
    show(next) {
      help = next;
    },
    /**
     * What help points at. `at(spot)`: where a spot is now, on its floe.
     * @param {Stage} stage @param {(spot: number) => { x: number, y: number, z: number, lean: { x: number, z: number } }} at
     * @returns {{ rings: Ring[], arrow: { x: number, y: number, z: number }|null }}
     */
    signs(stage, at) {
      if (!help || 'back' in help) return { rings: [], arrow: null };
      if ('walk' in help) {
        const seat = stage.plan.seats[help.walk];
        return { rings: seat ? [{ x: seat[0], z: seat[1], kind: 'help' }] : [], arrow: null };
      }
      if (help.step === 1) return { rings: help.spots.map((spot) => ({ ...at(spot), kind: 'help' })), arrow: null };
      if (help.step === 2) return { rings: [], arrow: at(help.spot) };
      return { rings: [], arrow: null };
    },
  };
}
