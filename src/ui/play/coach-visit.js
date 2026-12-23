/**
 * @file What the coach remembers of one visit to a level, and when a child is wandering
 * (docs/onboarding.md section 4).
 */

/** From so many unaided successes an idea is known. */
export const KNOWN = 2;
/**
 * Seconds without a touch before the first and the second thing Pip does: for a fresh idea step 1
 * and step 2, for a known one only step 1. Before the first swap he only says his line again.
 */
export const QUIET = Object.freeze({ fresh: Object.freeze([8, 24]), known: Object.freeze([30]) });
/** So often the same position, so many walks without a swap, and twice so, is wandering. So many
 *  swaps in a row that make no row ask for help too. */
export const WANDER = Object.freeze({ again: 3, walks: 5, walkRuns: 2, misses: 3 });

/** What is remembered of one visit, also when the level is left half way. */
export function newVisit() {
  return {
    /** A swap was played, and a swap was tried at all. */
    moved: false, tried: false,
    helped: false, counted: false,
    /** Wandering has taken one off the idea's number, and missing has brought its help. */
    lowered: false, missHelped: false,
    /** Times it could not be won, and whether it cannot now. */
    losses: 0, lost: false,
    /** The step of help about penguins given in the position on the floe. */
    step: 0,
    /** How many steps came because the child was wandering. */
    auto: 0,
    /** Pip makes a swap himself, whose picture is still to come. */
    pips: false,
    misses: 0, walks: 0, walkRuns: 0,
    /** @type {Map<string, number>} how often a swap led to each position */ positions: new Map(),
  };
}

/** Counts a swap of the child, and says whether it has been going round.
 * @param {ReturnType<typeof newVisit>} visit @param {import('../../contracts.js').Turn} turn */
export function wentRound(visit, turn) {
  const { positions } = visit;
  // Where Pip stands does not make it another position: walking is free.
  const key = JSON.stringify([turn.state.spots, turn.state.ice]);
  const times = (positions.get(key) ?? 0) + 1;
  if (times < WANDER.again) {
    positions.set(key, times);
    return false;
  }
  positions.clear();
  return true;
}

/** Counts a walk of the child, and says whether Pip has been walking to and fro for a while.
 * @param {ReturnType<typeof newVisit>} visit */
export function walkedAbout(visit) {
  visit.walks += 1;
  if (visit.walks < WANDER.walks) return false;
  visit.walks = 0;
  visit.walkRuns += 1;
  if (visit.walkRuns < WANDER.walkRuns) return false;
  visit.walkRuns = 0;
  return true;
}
