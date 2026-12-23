/**
 * @file Everything that moves in one turn, as a function of time: the swap, then for each link of the
 * chain the divers, the lean and the slide, with the moments for the sounds. The board paints what
 * `sample(t)` says and nothing else, and the gap test measures the very same.
 */

import { leanOf } from '../../shared/floe.js';
import { FALL_S, HOLD_S, planFall, staying, teetering } from './balance.js';
import { planDive, sideFor } from './dive.js';
import { cueTips, lagsOf, lagSlide } from './floes.js';
import { drain, ease } from './pose.js';
import { SHOVE_S, shoveLean } from './shove.js';
import { planSlide } from './slide.js';
import { planSwap, SWAP_CALM_S, SWAP_S } from './swap.js';
import { timeline } from './timeline.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {ReturnType<typeof import('./pool.js').createSwim>} Swim */

/** Between the start of one diver and the next. */
const NEXT = 0.08;
/** Seconds in which a floe tips, and comes level again. Slow enough for a child to see why they slide. */
const LEAN_S = 0.6;
const LEVEL_S = 0.4;
/** From the last take-off to the floe starting to lean. */
const TIP_AFTER = 0.1;
/** How long a floe that stays level shows that. */
const LEVEL_PAUSE = 0.25;

/**
 * @param {Stage} stage
 * @param {Turn} turn
 * @param {{ swim: Swim, t0?: number, calm?: boolean, picked?: number, held?: number, tumble?: number }} options
 *   `held`: how far the finger had already taken the swap, 0 to 1. `tumble`: somebody may fall while a
 *   floe leans, and this number picks who; without it nobody does. At most one in a turn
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
export function* turnSteps(stage, turn, { swim, t0 = 0, calm = false, picked, held = 0, tumble }) {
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
  /** Who fell, when it hits the ice and until when it is busy. @type {{ id: number, at: number, until: number } | null} */
  let fell = null;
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

    // The floe that Pip holds wants to come up on his side; he shoves it down when nobody is in the way.
    let shoved = 0;
    if (link.held.includes('pip')) {
      const floe = stage.plan.floes.length > 1 && pip === 'right' ? 1 : 0;
      const leaning = (/** @type {number} */ f, /** @type {number} */ t) => shoveLean(f === floe ? t : 0, pip, calm);
      let go = takeoff + TIP_AFTER;
      while (go < wet && !(yield* line.fits({ tracks: new Map(), end: SHOVE_S }, go, flying, leaning))) go += 0.08;
      shoved = go + SHOVE_S;
      line.lean(floe, go, shoved, (t) => leaning(floe, t - go));
    }

    // The floe leans and everybody slides while the last divers are still coming down, when there is room.
    if (!link.slides.length) {
      line.cue(takeoff + TIP_AFTER, 'level', { tip: null });
      now = Math.max(wet + LEVEL_PAUSE, shoved);
      continue;
    }
    yield;
    // planned as if both floes set off at once; the second one is put off below
    const slide = planSlide(stage, link, { calm, frozen: ice, wait: calm ? 0 : HOLD_S });
    yield;
    const tips = link.tips;
    const lags = lagsOf(tips);
    /** How a floe leans `t` seconds after it set off. */
    const alone = (/** @type {number} */ floe, /** @type {number} */ t) =>
      leanOf(tips[floe], ease(t / LEAN_S) * (1 - ease((t - slide.end) / LEVEL_S)), stage.plan.floes[floe].half);
    /** The same, `t` seconds after the first floe set off. */
    const leaning = (/** @type {number} */ floe, /** @type {number} */ t) => alone(floe, t - lags[floe]);
    // While the floe leans they fight for their balance, also who stays where it is.
    const stayers = calm ? [] : spots.flatMap((id, spot) => {
      const floe = stage.floeOf(spot);
      // who has just melted out of its cube is too stiff for it, and may still be seen inside
      const stiff = id !== null && (ice.includes(id) || link.thaw.includes(id));
      const fights = id !== null && tips[floe] && !slide.tracks.has(id) && !stiff && stage.crew[id].kind === 'penguin';
      return fights ? [{ id, spot, floe }] : [];
    });
    if (!calm) {
      for (const [id, track] of slide.tracks) {
        if (stage.crew[id].kind !== 'penguin' || ice.includes(id)) continue;
        track.pose = teetering(track.pose, track.start, id, (t) => alone(track.floe, t));
      }
      for (const { id, spot, floe } of stayers) {
        slide.tracks.set(id, { floe, start: 0, pose: staying(stage.standing(spot), slide.end, id, (t) => alone(floe, t)) });
      }
    }
    const moves = lagSlide(slide, link, lags);
    // whoever was in a cube and slides now is out of it first
    let go = Math.max(takeoff + TIP_AFTER, link.slides.some((s) => link.thaw.includes(s.id)) ? thawed : 0);
    // the floe rises again after the slide, so that counts too
    while (go < wet && !(yield* line.fits(moves, go, flying, leaning, moves.end + LEVEL_S))) go += 0.08;
    cueTips(line, go, tips, lags);
    line.cue(go + 0.05 + (calm ? 0 : HOLD_S), 'slide', { count: link.slides.length });
    const down = go + moves.end;
    stage.plan.floes.forEach((_, floe) => {
      if (!tips[floe]) return;
      line.lean(floe, go, down + LEVEL_S, (t) => leaning(floe, t - go));
    });
    for (const [id, track] of moves.tracks) line.move(id, go, (t) => track.pose(t - go), track.floe);
    for (const { id, spot, floe } of stayers) line.rest(id, down, stage.standing(spot), floe);
    for (const { id, t } of moves.arrivals) {
      line.cue(go + t, 'bump');
      const to = link.slides.find((s) => s.id === id)?.to ?? 0;
      line.rest(id, down, stage.standing(to), stage.floeOf(to));
    }
    for (const { id, t, at } of moves.sunk) {
      line.cue(go + t - 0.2, 'hole');
      line.gone(id, go + t);
      swim.join(id, at, go + t);
    }
    // Now and then somebody who stays falls. Never one who has more to do in this turn.
    const later = turn.links.slice(i + 1).flatMap((next) => [...next.out, ...next.slides].map((one) => one.id));
    if (tumble !== undefined && !fell) {
      const fall = yield* planFall({
        // only on a floe that sets off at once: the fall is timed from then
        stage, stayers: stayers.filter(({ id, floe }) => !later.includes(id) && !lags[floe]), go, seed: tumble, lean: leaning,
        tip: (floe) => tips[floe],
        others: (t, skip) => [...line.bodies(t, { skip }), stage.pipAt(pip)],
      });
      if (fall) {
        fell = { id: fall.id, at: go + fall.thud, until: go + FALL_S };
        line.move(fall.id, go, (t) => fall.pose(t - go), fall.floe);
        line.rest(fall.id, fell.until, stage.standing(fall.spot), fall.floe);
        line.cue(fell.at, 'bump');
      }
    }
    for (const s of link.slides) spots[s.from] = null;
    for (const s of link.slides) if (!s.gone) spots[s.to] = s.id;
    // the next row dives from a level floe, as soon as the last splash is there to see
    now = Math.max(splashed, down + LEVEL_S, fell?.until ?? 0, shoved);
    if (i === turn.links.length - 1) now = Math.max(now, wet);
  }

  return { ...line.finish(now), fell };
}
