/**
 * @file A penguin that a finger carries. It comes off the ice, above every hat, and then goes exactly
 * where the finger goes. The neighbour it would change places with walks under it to the free spot as
 * soon as letting go would do it, so a child sees what will happen. Towards a spot where nothing can
 * happen it goes along less and less, like something on elastic.
 *
 * One small step of time at a time (`stepCarry`), from any moment to any other goal, so the drag, the
 * way back and the swap itself are one movement: `swap.js` runs the same steps ahead. Its rules keep
 * everybody apart: nobody goes sideways below the hats, and nobody comes down on somebody.
 */

import { COLUMN, ROW } from '../../shared/floe.js';
import { clamp, ease, mix, onFloe, stand } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Finger} Finger */

/** How high it is carried, and from where on it is clear of the highest hat. */
const OVER = 1.66;
const CLEAR = 1.53;
/** A finger that only rests on it lifts it so far. So low it also hangs over the spot it came to, once
 *  the neighbour is gone from there: then nobody behind it is hidden, and it is under the finger. */
const PERK = 0.2;
/** From so far along the way it is over the new spot, until the finger is back at this; and this near its own. */
const NEAR_NEW = 0.8;
const LEAVES_NEW = 0.62;
const NEAR_OWN = 0.15;
/** From one floe to the other the neighbour hops over the water, under the one that is carried. */
const HOP = 0.28;
/** Carried it hangs a little towards the viewer, so that it stays by the finger on the screen. */
const NEARER = 0.4;

/** Seconds of the way up, of the way down to a spot that it only hangs over, and of the way across when no
 *  finger leads; and the most it goes, a second. */
const RISE_S = 0.055;
const LOWER_S = 0.09;
const ACROSS_S = 0.1;
const FASTEST = 3.2;
/** Coming down: how hard it falls, and how long it steadies itself. */
const FALL = 32;
const LAND_S = 0.16;
/** Seconds in which the neighbour walks to the free spot. */
const WALK_S = 0.36;
/** How fast it catches up with a finger that was ahead of it, a second. */
const CATCH = 26;
/** It hangs by the finger: the feet swing behind. How far for its speed, how far at most. */
const SWING = 0.085;
const SWING_MOST = 0.34;
const HANG = 0.75;
/** Elastic: how far it goes along at most towards what cannot be done, and towards the edge. */
const PULL = 0.75;
const PULL_EDGE = 0.3;
/** The same towards the front, where Pip's ears are. */
const PULL_FRONT = 0.08;
/** Who cannot be lifted only shivers: two neighbours have little more than this between them. */
const STRAIN = 0.018;
/** One step at most, in seconds. */
const STEP_S = 1 / 60;

/**
 * Where somebody who is carried is now. `x`, `z`: from the middle of its own spot `a`. `friend`: the spot of
 * the neighbour that makes room, `p` how far (0 to 1). `lag`: how far behind the finger. `stuck`: it cannot be
 * lifted, and only strains.
 * @typedef {{ id: number, a: number, spots: State['spots'], x: number, y: number, z: number, vx: number, vy: number, vz: number,
 *             friend: number|null, p: number, facing: number, lagX: number, lagZ: number, key: string,
 *             pitch: number, roll: number, vPitch: number, vRoll: number, down: number, stuck: boolean,
 *             strain: number, t: number }} Grip
 */

/**
 * What it is after. `lead`: a finger has it, and it keeps up; otherwise it goes by itself. `land`: it comes
 * down there. `friend`: the spot of the neighbour that has to make room.
 * @typedef {{ x: number, z: number, height: number, friend: number|null, lead: boolean, land: boolean, key: string,
 *             strain?: number }} Goal
 */

/** @param {Stage} stage @param {State} state @param {number} a the spot of who is lifted @returns {Grip} */
export function createGrip(stage, state, a) {
  const id = /** @type {number} */ (state.spots[a]);
  return {
    id, a, spots: state.spots, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, friend: null, p: 0, facing: 0, lagX: 0, lagZ: 0, key: '',
    pitch: 0, roll: 0, vPitch: 0, vRoll: 0, down: 0, strain: 0, t: 0,
    stuck: state.ice.includes(id) || stage.crew[id].kind !== 'penguin',
  };
}

/** From the middle of spot `a` to that of `b`. @param {Stage} stage */
function wayTo(stage, /** @type {number} */ a, /** @type {number} */ b) {
  const [ax, az] = stage.ground(a);
  const [bx, bz] = stage.ground(b);
  return [bx - ax, bz - az];
}

/** Less and less, and never as far as `most`. */
const elastic = (/** @type {number} */ far, /** @type {number} */ most) => (Math.sign(far) * Math.abs(far) * most) / (Math.abs(far) + most);

/** Where a finger wants it. @param {Stage} stage @param {State} state @param {Grip} grip @param {Finger} finger @returns {Goal} */
export function followGoal(stage, state, grip, { b, k, way, ok, go }) {
  const [u, v] = way;
  const [dx, dz] = b === null ? [0, 0] : wayTo(stage, grip.a, b);
  const sideways = b === null ? Math.abs(u) > Math.abs(v) : Math.abs(dx) > 0.01;
  const [along, aside] = sideways ? [u, v] : [v, u];
  /** As shares of the way to a spot. */
  const edge = (/** @type {number} */ off, /** @type {boolean} */ front) => elastic(off, front && off > 0 ? PULL_FRONT : PULL_EDGE);
  const far = b === null ? edge(along, !sideways) : ok ? k : elastic(k, PULL);
  // The nearer it is to the next spot, the less it strays from the line.
  const stray = edge(aside * (1 - ease((Math.abs(along) - Math.abs(aside)) / 0.45)), sideways);
  const x = sideways ? (b === null ? far : far * dx) : stray;
  const z = sideways ? stray * ROW : (b === null ? far * ROW : far * dz);
  const friend = go && ok && b !== null && state.spots[b] !== null ? b : null;
  const free = grip.friend === friend && (friend === null || grip.p === 1);
  const over = `over ${b}`;
  if (go && ok && free && k >= (grip.key === over ? LEAVES_NEW : NEAR_NEW)) return { ...restGoal(), x: dx, z: dz, friend, key: over };
  if (free && !go && Math.max(Math.abs(u), Math.abs(v)) < NEAR_OWN) return restGoal();
  return { x, z, height: OVER, friend, lead: true, land: false, key: `${b} ${ok}`, strain: Math.min(1, Math.hypot(u, v) * 2) };
}

/** A finger rests on it. @returns {Goal} */
export const restGoal = () => ({ x: 0, z: 0, height: PERK, friend: null, lead: true, land: false, key: 'rest' });

/** It comes down on spot `to`: its own, or that of the neighbour. @param {Stage} stage @param {State} state @param {Grip} grip @returns {Goal} */
export function landGoal(stage, state, grip, /** @type {number} */ to) {
  const [x, z] = wayTo(stage, grip.a, to);
  const friend = to !== grip.a && state.spots[to] !== null ? to : null;
  return { x, z, height: OVER, friend, lead: false, land: true, key: 'land' };
}

/** It goes part of the way to `b` by itself and shows that it goes no further. @param {Stage} stage @param {Grip} grip @returns {Goal} */
export function tryGoal(stage, grip, /** @type {number} */ b) {
  const [x, z] = wayTo(stage, grip.a, b);
  const far = elastic(1, PULL);
  return { x: x * far, z: z * far, height: OVER, friend: null, lead: false, land: false, key: 'try' };
}

/** One value on its way to another without a jolt. @returns {[number, number]} the value and its speed */
function glide(/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ speed, /** @type {number} */ time, /** @type {number} */ dt, most = Infinity) {
  const w = 2 / time;
  const x = w * dt;
  const fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const limit = most * time;
  const off = Math.max(-limit, Math.min(limit, from - to));
  const more = (speed + w * off) * dt;
  return [from - off + (off + more) * fade, (speed - w * more) * fade];
}

const across = (/** @type {Stage} */ stage, /** @type {Grip} */ grip, /** @type {number|null} */ b) => b !== null && stage.floeOf(b) !== stage.floeOf(grip.a);

/** @param {Stage} stage @param {Grip} grip changed @param {Goal} goal @param {number} dt @param {boolean} calm */
function step(stage, grip, goal, dt, calm) {
  grip.t += dt;
  if (grip.stuck) {
    grip.strain = goal.land ? 0 : goal.strain ?? 0;
    grip.down = LAND_S;
    return;
  }
  // A neighbour that hops over the water needs more room above it.
  const more = across(stage, grip, grip.friend) || across(stage, grip, goal.friend) ? HOP : 0;
  const high = grip.y >= CLEAR;

  // The neighbour. One at a time: who made room before goes back first.
  const walk = high && grip.y >= CLEAR + more ? dt / WALK_S : 0;
  const was = grip.p;
  if (grip.friend === goal.friend) {
    if (grip.friend !== null) grip.p = Math.min(1, grip.p + walk);
  } else {
    grip.p = Math.max(0, grip.p - walk);
    if (grip.p === 0) grip.friend = goal.friend;
  }
  // it looks where it walks, and at the child when it is there
  let facing = 0;
  if (grip.friend !== null && grip.p !== was) {
    const [dx, dz] = wayTo(stage, grip.a, grip.friend);
    const way = grip.p > was ? -1 : 1;
    facing = Math.max(-2, Math.min(2, Math.atan2(dx * way, dz * way)));
  }
  grip.facing += (facing - grip.facing) * (1 - Math.exp(-14 * dt));

  // Along the ice, only above the hats.
  const [x, z] = [grip.x, grip.z];
  const settled = grip.friend === goal.friend && (grip.friend === null || grip.p === 1);
  const there = goal.land && Math.hypot(goal.x - x, goal.z - z) < 0.02;
  if (goal.lead) {
    if (grip.key !== goal.key || !high) {
      grip.lagX = x - goal.x;
      grip.lagZ = z - goal.z;
    }
    if (high) {
      const stays = Math.exp(-CATCH * dt);
      grip.lagX *= stays;
      grip.lagZ *= stays;
      grip.x = goal.x + grip.lagX;
      grip.z = goal.z + grip.lagZ;
    }
    [grip.vx, grip.vz] = [(grip.x - x) / dt, (grip.z - z) / dt];
  } else if (there) {
    [grip.x, grip.z, grip.vx, grip.vz] = [goal.x, goal.z, 0, 0];
  } else if (high) {
    [grip.x, grip.vx] = glide(x, goal.x, Math.max(-FASTEST, Math.min(FASTEST, grip.vx)), ACROSS_S, dt, FASTEST);
    [grip.z, grip.vz] = glide(z, goal.z, Math.max(-FASTEST, Math.min(FASTEST, grip.vz)), ACROSS_S, dt, FASTEST);
  }
  grip.key = goal.key;

  // Up, or down when nobody is in the way.
  if (there && settled) {
    if (grip.y > 0) {
      grip.vy = Math.min(0, grip.vy) - FALL * dt;
      grip.y = Math.max(0, grip.y + grip.vy * dt);
      grip.down = 0;
    } else {
      grip.vy = 0;
      grip.down += dt;
    }
  } else {
    grip.down = 0;
    // low only over a spot, never on the way there
    const low = goal.height === PERK && settled && Math.hypot(goal.x - grip.x, goal.z - grip.z) < 0.02;
    [grip.y, grip.vy] = glide(grip.y, low ? PERK : OVER + more, grip.vy, low && grip.y > PERK ? LOWER_S : RISE_S, dt);
  }

  // The body hangs by the finger, and swings on for a moment.
  const hang = calm || there ? 0 : SWING;
  const most = (/** @type {number} */ v) => Math.max(-SWING_MOST, Math.min(SWING_MOST, v * hang));
  grip.vRoll += ((most(-grip.vx) - grip.roll) * 170 - grip.vRoll * 13) * dt;
  grip.vPitch += ((most(grip.vz) - grip.pitch) * 170 - grip.vPitch * 13) * dt;
  grip.roll += grip.vRoll * dt;
  grip.pitch += grip.vPitch * dt;
}

/** So much later. @param {Stage} stage @param {Grip} grip changed @param {Goal} goal @param {number} dt @param {boolean} [calm] */
export function stepCarry(stage, grip, goal, dt, calm = false) {
  if (dt <= 0) return;
  const steps = Math.max(1, Math.ceil(dt / STEP_S - 1e-6));
  for (let i = 0; i < steps; i += 1) step(stage, grip, goal, dt / steps, calm);
}

/** Whether it has come down and stands. */
export const landed = (/** @type {Grip} */ grip) => grip.down >= LAND_S;

/** Every number of a movement between two moments. @param {Grip} one @param {Grip} two @param {number} k @returns {Grip} */
export function between(one, two, k) {
  const now = { ...one };
  for (const key of /** @type {const} */ (['x', 'y', 'z', 'facing', 'pitch', 'roll', 'down'])) now[key] = mix(one[key], two[key], k);
  if (one.friend === two.friend) now.p = mix(one.p, two.p, k);
  return now;
}

/**
 * Who is carried and who makes room, over floes that lie flat. `lay` puts them on floes that lean.
 * @param {Stage} stage @param {Grip} grip @param {boolean} [calm]
 * @returns {[number, Pose][]}
 */
export function carried(stage, grip, calm = false) {
  const [ax, az] = stage.ground(grip.a);
  if (grip.stuck) return [[grip.id, stand({ x: ax + (calm ? 0 : Math.sin(grip.t * 38) * STRAIN * grip.strain), y: 0, z: az })]];
  const up = clamp(grip.y / OVER);
  // no swing is left when the feet touch the ice
  const [pitch, roll] = [grip.pitch * ease(up * 1.6), grip.roll * ease(up * 1.6)];
  /** @type {[number, Pose][]} */
  const all = [[grip.id, stand({
    x: ax + grip.x + Math.sin(roll) * HANG,
    y: grip.y + (Math.abs(pitch) + Math.abs(roll)) * 0.22,
    z: az + grip.z + NEARER * ease(up) - Math.sin(pitch) * HANG,
    tilt: [pitch, roll],
    how: grip.y > 0 ? 'held' : 'stand',
    k: clamp(grip.y / PERK) * mix(0.6, 1, up),
    wobble: grip.y > 0 || calm ? 0 : 1 - clamp(grip.down / LAND_S),
  })]];
  if (grip.friend === null || grip.p === 0) return all;
  const [bx, bz] = stage.ground(grip.friend);
  const k = ease(grip.p);
  const hop = across(stage, grip, grip.friend) ? HOP * Math.sin(Math.PI * k) : 0;
  all.push([/** @type {number} */ (grip.spots[grip.friend]), stand({ x: mix(bx, ax, k), y: hop, z: mix(bz, az, k), turn: grip.facing })]);
  return all;
}

/** So high it is free of its floe. */
const FREE = 0.25;

/** `at`, but not further out from the middle than `under` is once past the outermost spot, at `edge`. */
function within(/** @type {number} */ at, /** @type {number} */ under, /** @type {number} */ edge, /** @type {number} */ free) {
  const bound = Math.max(edge, Math.abs(under));
  return Math.abs(at) > bound ? mix(at, Math.sign(at) * bound, free) : at;
}

/**
 * A pose on floes that lean. Over the water between two floes it goes from the lean of one into that of the other.
 * @param {Stage} stage @param {Pose} pose @param {import('../../contracts.js').Lean[]} leans @returns {Pose}
 */
export function lay(stage, pose, leans) {
  if (pose.how === 'held' && pose.y > 0) {
    // one that is lifted hangs in the finger: it does not go down with a floe that sinks under it, and does
    // not swing out over the edge with it, into Pip
    const along = lay(stage, { ...pose, how: 'stand' }, leans);
    const under = lay(stage, { ...pose, how: 'stand', y: 0 }, leans);
    const free = clamp(pose.y / FREE);
    const { middle, half } = stage.plan.floes.reduce((a, b) => (Math.abs(under.x - b.middle) < Math.abs(under.x - a.middle) ? b : a));
    return {
      ...along, how: 'held',
      x: middle + within(along.x - middle, under.x - middle, half - COLUMN / 2, free),
      z: within(along.z, under.z, stage.plan.half[1] - ROW / 2, free),
      y: along.y + Math.max(0, pose.y - along.y) * free,
    };
  }
  const { floes } = stage.plan;
  if (floes.length === 1) return onFloe(pose, leans[0], floes[0].middle);
  // 0 at the last spot of the left floe, 1 at the first of the right one
  const inner = floes[1].middle - floes[1].half + COLUMN / 2;
  const k = clamp((pose.x + inner) / (2 * inner));
  const [one, two] = floes.map((floe, i) => (k === 1 - i ? pose : onFloe(pose, leans[i], floe.middle)));
  if (k === 0 || k === 1) return k ? two : one;
  const tilt = /** @type {[number, number]} */ ([0, 1].map((i) => mix(one.tilt?.[i] ?? 0, two.tilt?.[i] ?? 0, k)));
  return { ...one, x: mix(one.x, two.x, k), y: mix(one.y, two.y, k), z: mix(one.z, two.z, k), turn: mix(one.turn, two.turn, k), tilt };
}
