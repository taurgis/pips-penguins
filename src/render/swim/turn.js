/**
 * @file Everything that moves in one turn, as a function of time: the swap, then for each link of the
 * chain the divers, the lean and the slide, with the moments for the sounds. The board paints what
 * `sample(t)` says and nothing else, and the gap test measures the very same.
 */

import { leanOf } from '../../shared/floe.js';
import { planDive, sideFor } from './dive.js';
import { drain, ease } from './pose.js';
import { planSlide } from './slide.js';
import { planSwap, SWAP_CALM_S, SWAP_S } from './swap.js';
import { timeline } from './timeline.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {ReturnType<typeof import('./pool.js').createSwim>} Swim */

/** Between the start of one diver and the next. */
const NEXT = 0.08;
const LEAN_S = 0.22;
const LEVEL_S = 0.16;
/** From the last take-off to the floe starting to lean. */
const TIP_AFTER = 0.1;
/** How long a floe that stays level shows that. */
const LEVEL_PAUSE = 0.25;

/**
 * @param {Stage} stage
 * @param {Turn} turn
 * @param {{ swim: Swim, t0?: number, calm?: boolean, picked?: number, held?: number }} options
 *   `held`: how far the finger had already taken the swap, 0 to 1
 */
export function planTurn(stage, turn, options) {
  return drain(turnSteps(stage, turn, options));
}

/**
 * The same in small steps: call `next()` as often as there is time for, until it is `done`; its value
 * is the plan. The swimmers are booked on the way, so finish one before the next, or `settle` them.
 * @param {Stage} stage
 * @param {Turn} turn
 * @param {Parameters<typeof planTurn>[2]} options
 * @yields {void} between two pieces of work
 */
export function* turnSteps(stage, turn, { swim, t0 = 0, calm = false, picked, held = 0 }) {
  const line = timeline(stage, turn.before, swim);
  const { a, b } = turn.move;
  const swap = planSwap(stage, turn.before, a, b, picked);
  const swapFor = (calm ? SWAP_CALM_S : SWAP_S) * (1 - held);
  line.cue(t0, 'swap');
  for (const id of swap.ids) line.move(id, t0, (t) => swap.at(id, Math.min(1, held + (t - t0) / Math.max(1e-3, swapFor) * (1 - held))));
  /** Where everybody stands, and who is frozen, as the chain goes on. */
  const spots = turn.before.spots.slice();
  [spots[a], spots[b]] = [spots[b], spots[a]];
  let ice = turn.before.ice;
  /** Seconds after the row that a cube beside it has melted. */
  const THAW_S = 0.4;
  const pip = turn.state.pip;
  let now = t0 + swapFor + 0.02;
  /** Everybody who has dived in this turn: they may still be in the air when a floe leans. */
  const flying = new Set();
  for (const id of swap.ids) {
    const to = spots.indexOf(id);
    line.rest(id, now - 0.01, stage.standing(to), stage.floeOf(to));
  }

  for (const [i, link] of turn.links.entries()) {
    yield;
    line.cue(now, 'row', { row: i + 1, count: link.out.length });
    if (link.thaw.length) line.cue(now + 0.1, 'thaw');
    const thawed = now + THAW_S;
    for (const id of link.thaw) line.thaw(id, thawed);
    let last = now;
    let takeoff = now;
    let wet = now;
    let splashed = now;
    for (const [order, diver] of link.out.entries()) {
      const side = sideFor(stage, diver.spot, link.tips[diver.floe], order);
      const waiting = link.out.slice(order + 1).map((o) => o.id);
      const dive = yield* planDive({
        stage, spot: diver.spot, side, balls: stage.balls(diver.id), earliest: order ? last + NEXT : now,
        taken: swim.landings, pip,
        others: (t, landing, near) => line.bodies(t, { skip: diver.id, landing, standing: waiting, near }),
      });
      last = dive.start;
      takeoff = Math.max(takeoff, dive.start);
      wet = Math.max(wet, dive.end);
      splashed = Math.max(splashed, dive.landing.t);
      flying.add(diver.id);
      line.move(diver.id, dive.start, dive.pose);
      line.gone(diver.id, dive.end);
      swim.splash(dive.landing);
      swim.join(diver.id, dive.from, dive.end);
      line.cue(dive.start, 'dive', { spot: diver.spot, hat: stage.crew[diver.id].hat });
      line.cue(dive.landing.t, 'splash', { row: i + 1 });
      line.tight(dive.tight);
      spots[diver.spot] = null;
    }
    ice = ice.filter((id) => !link.thaw.includes(id));

    // The floe leans and everybody slides while the last divers are still coming down, when there is room.
    if (!link.slides.length) {
      line.cue(takeoff + TIP_AFTER, 'level', { tip: null });
      now = wet + LEVEL_PAUSE;
      continue;
    }
    yield;
    const slide = planSlide(stage, link, { calm, frozen: ice });
    yield;
    const tips = link.tips;
    /** How a floe leans `t` seconds after the slide set off. */
    const leaning = (/** @type {number} */ floe, /** @type {number} */ t) =>
      leanOf(tips[floe], ease(t / LEAN_S) * (1 - ease((t - slide.end) / LEVEL_S)), stage.plan.floes[floe].half);
    // whoever was in a cube and slides now is out of it first
    let go = Math.max(takeoff + TIP_AFTER, link.slides.some((s) => link.thaw.includes(s.id)) ? thawed : 0);
    // the floe rises again after the slide, so that counts too
    while (go < wet && !(yield* line.fits(slide, go, flying, leaning, slide.end + LEVEL_S))) go += 0.08;
    const tip = tips.find(Boolean) ?? null;
    line.cue(go, 'tip', { tip });
    line.cue(go + 0.05, 'slide', { count: link.slides.length });
    const down = go + slide.end;
    stage.plan.floes.forEach((_, floe) => {
      if (!tips[floe]) return;
      line.lean(floe, go, down + LEVEL_S, (t) => leaning(floe, t - go));
    });
    for (const [id, track] of slide.tracks) line.move(id, go, (t) => track.pose(t - go), track.floe);
    for (const { id, t } of slide.arrivals) {
      line.cue(go + t, 'bump');
      const to = link.slides.find((s) => s.id === id)?.to ?? 0;
      line.rest(id, down, stage.standing(to), stage.floeOf(to));
    }
    for (const { id, t, at } of slide.sunk) {
      line.cue(go + t - 0.2, 'hole');
      line.gone(id, go + t);
      swim.join(id, at, go + t);
    }
    for (const s of link.slides) spots[s.from] = null;
    for (const s of link.slides) if (!s.gone) spots[s.to] = s.id;
    // the next row dives from a level floe, as soon as the last splash is there to see
    now = Math.max(splashed, down + LEVEL_S);
    if (i === turn.links.length - 1) now = Math.max(now, wet);
  }

  return line.finish(now);
}
