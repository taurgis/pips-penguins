/**
 * @file Two floes that both lean do so one after the other, so that a child sees that each one leans
 * by itself (docs/design.md section 4). Only the moment moves: each floe leans and its penguins slide
 * as they would anyway, the right one a little later.
 */

/** @typedef {import('../../contracts.js').Tip} Tip */

/** Seconds that the second floe waits. */
export const AFTER_S = 0.4;

/** Seconds that each floe waits before it leans. @param {readonly Tip[]} tips one for each floe */
export const lagsOf = (tips) => (tips.length > 1 && tips[0] && tips[1] ? [0, AFTER_S] : tips.map(() => 0));

/**
 * The sound of a floe that leans, and that of the second of two a moment later.
 * @param {{ cue(t: number, cue: 'tip', detail: { tip: Tip }): void }} line
 * @param {number} go when the first one sets off
 * @param {readonly Tip[]} tips @param {readonly number[]} lags
 */
export function cueTips(line, go, tips, lags) {
  line.cue(go, 'tip', { tip: tips.find(Boolean) ?? null });
  const later = lags.findIndex((lag) => lag > 0);
  if (later >= 0) line.cue(go + lags[later], 'tip', { tip: tips[later] });
}

/**
 * The slide of a link with everything of each floe put off by its lag: who slides, who only fights
 * for balance, and the moments at which somebody arrives or drops into a hole.
 * @param {ReturnType<typeof import('./slide.js').planSlide>} slide
 * @param {import('../../contracts.js').Link} link @param {readonly number[]} lags
 */
export function lagSlide(slide, link, lags) {
  const floeOf = new Map(link.slides.map((s) => [s.id, s.floe]));
  const lagOf = (/** @type {number} */ id) => lags[floeOf.get(id) ?? 0];
  const tracks = new Map([...slide.tracks].map(([id, track]) => {
    const lag = lags[track.floe];
    return [id, lag ? { ...track, pose: (/** @type {number} */ t) => track.pose(t - lag) } : track];
  }));
  return {
    end: slide.end + Math.max(...lags),
    tracks,
    arrivals: slide.arrivals.map((one) => ({ ...one, t: one.t + lagOf(one.id) })),
    sunk: slide.sunk.map((one) => ({ ...one, t: one.t + lagOf(one.id) })),
  };
}
