/**
 * The 200 drafts of the level research, as tests can still play them. They were made for the rule of the
 * first version, where the side they jumped from came up. Under today's rule some cannot be won; the
 * others get a shortest way of today where their own plan no longer wins.
 */
import { loadDrafts } from '../tools/levels/load.js';
import { planFor, play } from '../tools/levels/play.js';

let kept = null;

/** @returns {import('../src/contracts.js').Level[]} those that can be won, each with a plan that wins */
export function playableDrafts() {
  kept ??= loadDrafts().flatMap((level) => {
    const plan = play(level, level.plan).won ? level.plan : planFor(level);
    return plan ? [{ ...level, plan }] : [];
  });
  return structuredClone(kept);
}
