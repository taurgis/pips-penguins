/**
 * @file Somebody who slides to another spot slips: the feet shoot out from under it, it comes down on
 * its back, goes on like that, turning round and kicking, lies a moment and scrambles up. Only where
 * it touches nobody, and not in calm motion.
 */

import { chance } from './balance.js';
import { between, bodyOf, toBox, unlean } from './gap.js';
import { clamp, dip, ease, onFloe, turnTo } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {{ id: number, floe: number, to: number, far: number, start: number, arrive: number, pose: (t: number) => Pose }} Slider
 *  `far`: how far it goes. `start` and `arrive` from the moment the floes set off; `pose`: how it would
 *  slide, on its floe */

/** Seconds from the slip to the back hitting the ice. */
const DOWN_S = 0.28;
/** Seconds it lies kicking where it comes to rest, and takes to get up. */
const LIE_S = 0.5;
const UP_S = 0.55;
/** How far back somebody lies who slipped. */
const BACK = 1.3;
/** The middle of a lying penguin is this far behind its feet, along the body. */
const HALF = 0.55;
/** How much it turns while it goes: all the way round, the other way, a little, or not at all. */
const SPINS = [Math.PI * 2, -Math.PI * 2, 0.7, 0];
const STEP = 1 / 60;
/** So many are tried at most, so that the plan of a turn is not kept waiting. */
const TRIES = 3;
/** Nobody nearer than this while somebody falls, and no further into the ice or over its edge. */
const AIR = 0.02;
const SNOW = 0.1;
const OVER = 0.35;

/** How long after it arrives somebody who slipped is on its feet again. */
export const RISE_S = LIE_S + UP_S;

/**
 * Who of a lean could slip: a penguin that slides at least a spot and does not drop into a hole.
 * @param {Stage} stage @param {import('../../contracts.js').Link} link
 * @param {ReturnType<typeof import('./floes.js').lagSlide>} moves the slide as it is played
 * @param {readonly number[]} lags @param {readonly number[]} busy who has something else to do
 * @returns {Slider[]}
 */
function slippable(stage, link, moves, lags, busy) {
  return link.slides.flatMap(({ id, from, to, floe }) => {
    const arrival = moves.arrivals.find((one) => one.id === id);
    const track = moves.tracks.get(id);
    const [x0, z0] = stage.ground(from);
    const [x1, z1] = stage.ground(to);
    const far = Math.hypot(x1 - x0, z1 - z0);
    if (!arrival || !track || far < 0.9 || busy.includes(id) || stage.crew[id].kind !== 'penguin') return [];
    return [{ id, floe, to, far, start: track.start + lags[floe], arrive: arrival.t, pose: track.pose }];
  });
}

/**
 * @param {Stage} stage @param {Slider} slider @param {number} spin how far it turns on its way
 * @returns {(t: number) => Pose}
 */
function slipping(stage, { id, start, arrive, pose }, spin) {
  const balls = stage.balls(id);
  return (t) => {
    const base = pose(t);
    if (t <= start) return base;
    const gone = t - start;
    const up = ease((t - arrive - LIE_S) / UP_S);
    const down = ease(gone / DOWN_S) * (1 - up);
    const pitch = -BACK * down;
    // the way it was going to look, and round and round from there
    const heading = turnTo(0, base.turn || 0, 1);
    const turn = turnTo(heading + spin * ease(gone / Math.max(DOWN_S, arrive - start)), 0, up);
    // the feet go out ahead, so that the middle of it stays on its way
    const out = HALF * Math.sin(-pitch);
    const flat = down > 0.15;
    const kick = ease(gone / 0.15) * (1 - ease((t - arrive - LIE_S * 0.6) / 0.35));
    const hop = Math.sin(Math.PI * clamp(gone / DOWN_S)) * 0.16;
    return {
      ...base,
      x: base.x + Math.sin(turn) * out,
      z: base.z + Math.cos(turn) * out,
      y: (flat ? Math.max(0, dip(balls, pitch) - 0.04) : 0) + hop,
      turn,
      tilt: [pitch, Math.sin(gone * 9) * 0.14 * down],
      how: flat ? 'held' : 'stand',
      k: flat ? 1 : 0,
      wobble: kick,
    };
  };
}

/**
 * Whether a fall touches nobody, and stays on the ice.
 * @yields {void} between a few moments, so that no frame waits
 * @returns {Generator<void, boolean, void>}
 */
function* clear({ stage, others, floe, pose, id, lean, go, from, to }) {
  const box = stage.ice[floe];
  const { middle } = stage.plan.floes[floe];
  const balls = stage.balls(id);
  for (let t = from, n = 0; t <= to; t += STEP, n += 1) {
    if (n % 6 === 5) yield;
    const now = lean(t);
    const body = bodyOf(balls, onFloe(pose(t), now, middle));
    if (!body) return false;
    const flat = unlean(body, now, middle);
    if (toBox(flat, box) < -SNOW) return false;
    if (flat.balls.some(([x, , z, r]) => x - r < box.x0 - OVER || x + r > box.x1 + OVER || z - r < box.z0 - OVER || z + r > box.z1 + OVER)) return false;
    if (others(go + t).some((other) => between(body, other) < AIR)) return false;
  }
  return true;
}

/**
 * Who slips, if anybody: the one who goes furthest, where there is the most to see, or the next one,
 * with a way to do it that touches nobody. `seed` picks among equals. Call it when everybody else of this lean has its moves.
 * @param {Object} what
 * @param {Stage} what.stage
 * @param {Slider[]} what.sliders
 * @param {(t: number, skip: number) => import('./gap.js').Body[]} what.others everybody else at `t`, in the plan's time
 * @param {(floe: number, t: number) => { x: number, z: number }} what.lean from the moment the floes set off
 * @param {number} what.go that moment, in the plan's time @param {number} what.seed
 * @yields {void} between a few moments, so that no frame waits
 * @returns {Generator<void, { id: number, floe: number, to: number, pose: (t: number) => Pose, thud: number, up: number } | null, void>}
 *   `thud`: when it hits the ice, `up`: when it stands, both from `go`
 */
function* planSlip({ stage, sliders, others, lean, go, seed }) {
  const order = [...sliders].sort((a, b) => Math.round(b.far - a.far) || chance(a.id, seed) - chance(b.id, seed)).slice(0, TRIES);
  for (const slider of order) {
    const { id, floe, to, start, arrive } = slider;
    const up = arrive + RISE_S;
    for (const spin of SPINS) {
      const pose = slipping(stage, slider, spin);
      const fits = yield* clear({
        stage, others: (t) => others(t, id), floe, pose, id, lean: (t) => lean(floe, t), go, from: start, to: up,
      });
      if (fits) return { id, floe, to, pose, thud: start + DOWN_S, up };
    }
  }
  return null;
}

/**
 * One link of a turn: maybe one of its sliders slips. Puts it into the plan, and says who and when.
 * @param {ReturnType<typeof import('./timeline.js').timeline>} line the plan so far, with every move of this link
 * @param {Object} what
 * @param {Stage} what.stage @param {import('../../contracts.js').Turn} what.turn @param {number} what.i which link
 * @param {ReturnType<typeof import('./floes.js').lagSlide>} what.moves @param {readonly number[]} what.lags
 * @param {readonly number[]} what.stiff frozen, or only just out of its cube
 * @param {number} what.go
 * @param {number|undefined} what.seed who it may be; without it nobody slips
 * @param {(floe: number, t: number) => { x: number, z: number }} what.lean
 * @yields {void} between a few moments, so that no frame waits
 * @returns {Generator<void, { id: number, at: number, until: number } | null, void>}
 */
export function* slipInto(line, { stage, turn, i, moves, lags, stiff, go, seed, lean }) {
  if (seed === undefined) return null;
  // never one who has more to do in this turn
  const later = turn.links.slice(i + 1).flatMap((next) => [...next.out, ...next.slides].map((one) => one.id));
  const slip = yield* planSlip({
    stage, sliders: slippable(stage, turn.links[i], moves, lags, [...later, ...stiff]), go, seed, lean,
    others: (t, skip) => [...line.bodies(t, { skip }), stage.pipAt(turn.state.pip)],
  });
  if (!slip) return null;
  const until = go + slip.up;
  line.move(slip.id, go, (t) => slip.pose(t - go), slip.floe);
  line.rest(slip.id, until, stage.standing(slip.to), slip.floe);
  line.cue(go + slip.thud, 'bump');
  return { id: slip.id, at: go + slip.thud, until };
}
