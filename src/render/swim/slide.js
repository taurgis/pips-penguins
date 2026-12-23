/**
 * @file The slide of one link: everybody goes down on their belly, head first, the way the floe leans,
 * and nobody touches anybody. Those in front start first. Who follows stays a spot behind, and lies
 * only as flat as there is room for in front of their beak, so they get up as they come near.
 */

import { COLUMN, ROW } from '../../shared/floe.js';
import { posture } from './body.js';
import { clamp, dip, ease, mix, reach, stand, turnTo } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Link} Link */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Balls} Balls */

/** As flat as a penguin lies on the ice. */
const FLAT = 1.35;
/** Seconds for the start of a slide, and more for every unit of the way. */
const SETOFF = 0.38;
const EACH = 0.19;
/** In calm motion the same, at an even speed. */
const SETOFF_CALM = 0.4;
const EACH_CALM = 0.17;
const LATER = 0.06;
const AIR = 0.06;
/** How far the head may go out over the edge of the ice. */
const OVER_EDGE = 0.35;
/** Into a hole. */
export const SINK_S = 0.6;
const STEP = 0.01;
/** From this pitch on a penguin counts as lying. */
const LIES = 0.2;

const WAYS = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };

/** How far a thing that stands reaches back towards somebody who comes the way (dx, dz). */
const towards = (/** @type {Balls} */ balls, dx, dz) => Math.max(...balls.map(([x, , z, r]) => -(dx * x + dz * z) + r));

/** How far ahead of its feet (`sign` 1) or behind (-1) a penguin gets that lies forward by `pitch`. */
const lying = (/** @type {Balls} */ balls, /** @type {number} */ pitch, sign = 1) =>
  reach(posture(balls, pitch > LIES ? 'belly' : 'stand', pitch), pitch, sign);

/** @type {WeakMap<Balls, Map<number, number>>} */
const flats = new WeakMap();

/** The flattest a penguin can lie with its head no further ahead than `room`. */
function flattest(/** @type {Balls} */ balls, /** @type {number} */ room) {
  if (lying(balls, FLAT) <= room) return FLAT;
  let kept = flats.get(balls);
  if (!kept) flats.set(balls, (kept = new Map()));
  // rounded down, so it never lies flatter than there is room for
  const step = Math.floor(room * 500);
  let flat = kept.get(step);
  if (flat === undefined) kept.set(step, (flat = search(balls, step / 500)));
  return flat;
}

function search(/** @type {Balls} */ balls, /** @type {number} */ room) {
  let low = 0;
  let high = FLAT;
  for (let i = 0; i < 14; i += 1) {
    const half = (low + high) / 2;
    if (lying(balls, half) <= room) low = half;
    else high = half;
  }
  return low;
}

/** Faster towards the end, so that they come to rest with a soft bump. In calm motion even. */
const profile = (/** @type {number} */ q, /** @type {boolean} */ calm) => (calm ? q : q * q * (1.8 - 0.8 * q));

/**
 * @param {Stage} stage
 * @param {Link} link
* @param {{ calm?: boolean, frozen?: number[], wait?: number }} [options] `frozen`: who is in a cube of
 *   ice after it. `wait`: seconds before the first sets off
 * @returns {{ end: number, arrivals: { id: number, t: number }[], sunk: { id: number, t: number, at: [number, number] }[],
 *             tracks: Map<number, { floe: number, start: number, pose: (t: number) => Pose }> }} times from the start of the lean
 */
export function planSlide(stage, link, { calm = false, frozen = link.state.ice, wait = 0 } = {}) {
  /** Where everybody is before the slide. @type {Map<number, number>} */
  const before = stage.spotsOf(link.state);
  for (const slide of link.slides) before.set(slide.id, slide.from);
  const sliding = new Set(link.slides.map((slide) => slide.id));
  const still = new Map([...before].filter(([id]) => !sliding.has(id)).map(([id, spot]) => [spot, id]));

  const tracks = new Map();
  const arrivals = [];
  const sunk = [];
  let end = 0;

  /** @type {Map<string, any>} the last one that was planned in each line of the floe */
  const last = new Map();
  let order = 0;
  for (const slide of link.slides) {
    const [dx, dz] = WAYS[/** @type {'left'} */ (link.tips[slide.floe])];
    const figure = stage.crew[slide.id];
    const balls = stage.balls(slide.id, frozen.includes(slide.id));
    const [x0, z0] = stage.ground(slide.from);
    const [x1, z1] = stage.ground(slide.to);
    const coord = (/** @type {number} */ x, /** @type {number} */ z) => x * dx + z * dz;
    const c0 = coord(x0, z0);
    const c1 = coord(x1, z1);
    const d = c1 - c0;
    const line = `${slide.floe}:${dx ? Math.floor(slide.from / stage.floe.width) : slide.from % stage.floe.width}`;
    const lead = last.get(line);
    const start = wait + LATER * order;
    order += 1;
    const long = calm ? SETOFF_CALM + EACH_CALM * d : SETOFF + EACH * d;
    const own = (/** @type {number} */ t) => c0 + d * profile(clamp((t - start) / long), calm);

    // What stands further on in this line: somebody, a block, or the edge of the ice.
    let wall = Infinity;
    const hz = stage.plan.half[1];
    const floe = stage.ice[slide.floe];
    const edge = dx > 0 ? floe.x1 : dx < 0 ? -floe.x0 : hz;
    wall = edge + OVER_EDGE;
    const step = dx ? 1 : stage.floe.width;
    const sign = dx + dz;
    const lineSpots = dx ? stage.floe.floes[slide.floe].to - stage.floe.floes[slide.floe].from : stage.floe.height;
    for (let spot = slide.to + sign * step, i = 0; i < lineSpots; i += 1, spot += sign * step) {
      if (spot < 0 || spot >= stage.floe.size) break;
      if (dx && Math.floor(spot / stage.floe.width) !== Math.floor(slide.to / stage.floe.width)) break;
      if (stage.floeOf(spot) !== slide.floe) break;
      const [x, z] = stage.ground(spot);
      if (stage.floe.floor[spot] === '#') { wall = Math.min(wall, coord(x, z) - 0.42); break; }
      const id = still.get(spot);
      if (id !== undefined) {
        wall = Math.min(wall, coord(x, z) - towards(stage.balls(id, frozen.includes(id)), dx, dz));
        break;
      }
    }

    // behind the one before: never closer than where they will both lie still
    const gap = lead ? (lead.gone && slide.gone ? (dx ? COLUMN : ROW) : lead.c1 - c1) : 0;
    const coordAt = (/** @type {number} */ t) => {
      let c = own(t);
      if (lead) {
        const free = lead.gone ? Math.max(0, t - lead.under) * 4 : 0;
        c = Math.min(c, lead.coordAt(t) - gap + free);
      }
      return c;
    };
    let arrive = start;
    while (coordAt(arrive) < c1 - 1e-3 && arrive < 8) arrive += STEP;

    const lies = figure.kind === 'penguin';
    const way = Math.atan2(dx, dz);
    const under = slide.gone ? arrive + SINK_S : Infinity;

    const pitchAt = (/** @type {number} */ t) => {
      if (!lies) return 0;
      const c = coordAt(t);
      const wanted = FLAT * ease((t - start - 0.12) / 0.3) * ease((c1 - c) / 0.6);
      let room = wall - c - AIR;
      if (lead && !(lead.gone && t > lead.under)) room = Math.min(room, lead.coordAt(t) + lead.backAt(t) - c - AIR);
      return Math.min(wanted, flattest(balls, room));
    };
    // turned towards the way while they slide, and back to the child once upright again
    const turnedAt = (/** @type {number} */ t) => (lies && d ? (t < arrive ? ease((t - start) / 0.17) : 1 - ease((t - arrive) / 0.25)) : 0);
    const me = {
      c1, coordAt, under, gone: slide.gone,
      /** Where the back end is, seen from the feet: behind them. Turned away, a side sticks out. */
      backAt: (/** @type {number} */ t) => {
        // somebody who drops into a hole stays turned the way they came
        if (slide.gone && t >= arrive) return lying(balls, 0, -1);
        const turned = turnedAt(t);
        const side = -towards(balls, dx, dz);
        if (turned <= 0) return side;
        const back = lying(balls, pitchAt(t), -1);
        return turned >= 1 ? back : Math.min(side, back);
      },
    };
    last.set(line, me);

    const pose = (/** @type {number} */ t) => {
      const c = coordAt(t);
      const k = d ? clamp((c - c0) / d) : 1;
      const x = mix(x0, x1, k);
      const z = mix(z0, z1, k);
      if (slide.gone && t >= arrive) {
        const s = clamp((t - arrive) / SINK_S);
        return stand({ x, y: -1.9 * s * s, z, turn: turnTo(0, way, d ? 1 : 0), tilt: [0.4 * s, 0], how: 'dive', k: s });
      }
      if (!lies) return stand({ x, y: 0, z, tilt: [0, calm ? 0 : Math.sin(k * Math.PI * 2) * 0.05] });
      const pitch = pitchAt(t);
      const flat = pitch > LIES;
      return stand({
        x, z, y: Math.max(0, dip(posture(balls, flat ? 'belly' : 'stand', pitch), pitch) - 0.04),
        turn: turnTo(0, way, turnedAt(t)), tilt: [pitch, 0],
        how: flat ? 'belly' : 'stand', k: flat ? k : 0,
      });
    };
    tracks.set(slide.id, { floe: slide.floe, start, pose });
    if (slide.gone) sunk.push({ id: slide.id, t: under, at: /** @type {[number, number]} */ ([x1, z1]) });
    else arrivals.push({ id: slide.id, t: arrive });
    end = Math.max(end, slide.gone ? under : arrive + 0.1);
  }
  return { end, arrivals, sunk, tracks };
}
