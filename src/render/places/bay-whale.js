/**
 * @file The whale of the whale bay, a humpback. It moves as the real one does:
 * the top of the head with the blowholes comes up first and blows a low, bushy
 * cloud, the back rolls forward and the small fin on its hump passes, a few
 * times over. Before the deep dive it arches its back high and lifts its tail,
 * so that the pale underside of the flukes shows, and slides down without a
 * splash (sources in docs/progress/G3.md). One whale, at one spot at a time: it
 * takes turns between the spots that are on the screen. In calm motion it lies
 * still at the top of the water, as whales do when they rest. Its shapes are in
 * bay-whale-shape.js.
 */

import { Group, Mesh, Vector3 } from 'three';
import { sceneInk, sceneryMaterial } from '../engine/materials.js';
import { createLane, SPEED } from '../../shared/lane.js';
import { now, sway } from '../water/clock.js';
import { CLEAR } from './anchors.js';
import { FOAM, JOINT, shapeOf } from './bay-whale-shape.js';

/** A little smaller than it was drawn, so that it fits beside a wide floe and reads as further off. */
const SIZE = 0.9;

/* ------------------------------------------------------------------ the dive */

/** Seconds from one visit to the next, the rest under water included. */
export const PERIOD = 30;
/** Times of the three blows, when the blowholes are out. */
const BLOWS = [1.3, 5.9, 10.5];
/** How long a cloud of vapour stands. */
const BLOW_S = 1.9;

/**
 * The visit, as [time, height of the middle, how the nose points, how the tail is
 * bent (positive: down), how far it has gone, size of the foam, its place along
 * the whale]. Heights are from the sea; below -1.6 nothing shows.
 */
const DIVE = [
  [0, -1.6, 0.25, 0, -0.6, 0, 0],
  [1.3, -0.3, 0.17, 0, -0.42, 1, 0.35],
  [2.6, -0.2, 0.01, 0, -0.26, 1.2, 0],
  [3.6, -0.34, -0.17, 0.12, -0.14, 0.9, -0.5],
  [4.6, -1.1, -0.12, 0, -0.04, 0, -0.5],
  [5.9, -0.3, 0.16, 0, 0.04, 1, 0.35],
  [7.2, -0.2, 0.01, 0, 0.12, 1.2, 0],
  [8.2, -0.34, -0.17, 0.12, 0.18, 0.9, -0.5],
  [9.2, -1.1, -0.12, 0, 0.23, 0, -0.5],
  [10.5, -0.3, 0.16, 0, 0.28, 1, 0.35],
  [11.8, -0.19, 0.01, 0, 0.34, 1.2, 0],
  // The deep dive: the back arches high ...
  [12.9, -0.1, -0.42, 0.28, 0.4, 1, -0.3],
  [14.1, -0.6, -1.0, -0.05, 0.45, 0.8, -0.8],
  // ... the flukes come up and stand a moment ...
  [15.2, -0.78, -1.28, -0.22, 0.47, 0.7, -0.62],
  [16.4, -0.92, -1.34, -0.18, 0.48, 0.65, -0.55],
  // ... and slide down.
  [18, -2.9, -1.38, 0, 0.5, 0, -0.4],
];

/** At rest, as whales that lie at the top of the water. */
export const RESTING = Object.freeze({ y: -0.2, pitch: 0, bend: 0.04, along: 0, foam: 1.1, at: 0 });

const ease = (k) => k * k * (3 - 2 * k);
const clamp01 = (k) => Math.min(1, Math.max(0, k));

/**
 * How large the foam and the flippers are: nothing once the back has gone under,
 * however far the keys of `DIVE` still are apart. In the deep dive the tail is out.
 */
export function foamOf({ y, pitch, foam }) {
  return foam * Math.max(ease(clamp01((y + 0.6) / 0.24)), ease(clamp01((-pitch - 0.5) / 0.4)));
}

/** Where the whale is `t` seconds into a visit. */
export function poseAt(t) {
  const last = DIVE[DIVE.length - 1];
  if (t >= last[0]) return { y: -3, pitch: last[2], bend: 0, along: last[4], foam: 0, at: last[6] };
  let i = 0;
  while (i < DIVE.length - 2 && DIVE[i + 1][0] <= t) i += 1;
  const [a, b] = [DIVE[i], DIVE[i + 1]];
  const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  const s = ease(k);
  const mix = (n) => a[n] + (b[n] - a[n]) * s;
  return { y: mix(1), pitch: mix(2), bend: mix(3), along: a[4] + (b[4] - a[4]) * k, foam: mix(5), at: mix(6) };
}

/** The cloud at `t`: how large and how much risen, or null when there is none. */
export function blowAt(t) {
  for (const start of BLOWS) {
    const k = (t - start) / BLOW_S;
    if (k < 0 || k >= 1) continue;
    const size = Math.min(1, k / 0.18) * (1 - ease(Math.max(0, (k - 0.55) / 0.45)));
    return { start, size, rise: 0.22 * ease(k), wide: 0.75 + 0.45 * k };
  }
  return null;
}

/* -------------------------------------------------------------------- spots */

/** From the edge of the swimmers' room to the middle of the whale. */
const OUT = { back: 1.35, side: 0.8 };

/**
 * How far out the swimmers come, at the back and at the sides. The whale keeps to
 * the lane itself and not to the wider room of the scenery (anchors.js): it has to
 * come up where a phone still shows the sea.
 */
function swimmersBox(plan) {
  const lane = createLane(plan);
  const box = { minX: 0, maxX: 0, minZ: 0 };
  for (let t = 0; t < lane.length / SPEED; t += 0.25) {
    const { x, z } = lane.at(0, t);
    box.minX = Math.min(box.minX, x - CLEAR);
    box.maxX = Math.max(box.maxX, x + CLEAR);
    box.minZ = Math.min(box.minZ, z - CLEAR);
  }
  return box;
}

/**
 * The places where it can come up, all outside the lane of the swimmers: two
 * behind the floe, heading away from the middle, and one at each side, heading
 * away from the child. Each faces away a little, so that the underside of the
 * flukes is seen.
 * @param {import('../../contracts.js').FloePlan} plan
 */
export function spotsFor(plan) {
  const box = swimmersBox(plan);
  const along = Math.min(2.6, plan.half[0] * 0.5);
  const spot = (x, z, fx, fz) => {
    const long = Math.hypot(fx, fz);
    return { x, z, fx: fx / long, fz: fz / long, yaw: Math.atan2(-fz, fx) };
  };
  return [
    spot(along, box.minZ - OUT.back, 1, -0.45),
    spot(-along, box.minZ - OUT.back, -1, -0.45),
    spot(box.maxX + OUT.side, -0.4, 0.08, -1),
    spot(box.minX - OUT.side, -0.4, -0.08, -1),
  ];
}

const seen = new Vector3();

/** How much of the whale at a spot is on the screen, from 0 to 1. */
export function inSight(spot, water, camera) {
  let count = 0;
  const points = [-1.2, -0.6, 0, 0.6, 1.2];
  for (const k of points) {
    seen.set(spot.x + spot.fx * k, water + 0.25, spot.z + spot.fz * k).project(camera);
    // Home and the level number lie over the top left (ui/play).
    const covered = seen.y > 0.76 && seen.x < 0;
    if (!covered && Math.abs(seen.x) < 0.97 && seen.y < 0.97 && seen.y > -0.9) count += 1;
  }
  return count / points.length;
}

/** The next spot: of those that are best in sight, the one after `before`. */
export function nextSpot(spots, water, camera, before) {
  const shows = spots.map((spot) => inSight(spot, water, camera));
  const best = Math.max(...shows);
  for (let step = 1; step <= spots.length; step += 1) {
    const i = (before + step) % spots.length;
    if (shows[i] >= best - 0.01) return i;
  }
  return 0;
}

/* -------------------------------------------------------------------- whale */

function solid(geometry, name, ink = true) {
  const mesh = new Mesh(geometry, sceneryMaterial);
  mesh.name = name;
  if (ink) {
    const line = new Mesh(geometry, sceneInk);
    line.name = `${name} ink`;
    line.userData.ink = true;
    mesh.add(line);
  }
  return mesh;
}

/** The clock of the sea, after which it starts again (water/clock.js). */
const LOOP = 2000 * Math.PI;

/**
 * The whale of one level. `object.userData.pose(t, spot)` puts it where it is `t`
 * seconds into a visit, or at rest when `t` is null; drawing does that by itself.
 * @param {import('../../contracts.js').FloePlan} plan
 * @param {import('../../contracts.js').QualityPreset} preset
 */
export function createWhale(plan, preset) {
  const copy = (name) => shapeOf(name, preset).clone();
  const spots = spotsFor(plan);
  const object = new Group();
  object.name = 'whale';
  const turn = new Group();
  const tip = new Group();
  const joint = new Group();
  joint.position.x = JOINT;
  const trunk = solid(copy('body'), 'whale body');
  joint.add(solid(copy('tail'), 'whale tail'));
  tip.add(trunk, joint);
  turn.add(tip);
  turn.scale.setScalar(SIZE);
  const cloud = solid(copy('vapour'), 'whale blow', false);
  const foam = solid(copy('foam'), 'whale foam', false);
  object.add(turn, cloud, foam);

  const clock = { start: null, sway: 0, now: null, calm: false, visit: -1, spot: -1 };

  function pose(t, spot) {
    const p = t === null ? RESTING : poseAt(t);
    turn.position.set(spot.x + spot.fx * p.along, plan.water + p.y * SIZE, spot.z + spot.fz * p.along);
    turn.rotation.y = spot.yaw;
    tip.rotation.z = p.pitch;
    joint.rotation.z = p.bend;
    const size = foamOf(p);
    foam.visible = size > 0.02;
    const at = p.along + p.at * SIZE;
    foam.position.set(spot.x + spot.fx * at, plan.water + 0.02, spot.z + spot.fz * at);
    foam.rotation.y = spot.yaw;
    foam.scale.set(FOAM.long * SIZE * size, 1, FOAM.wide * SIZE * size);
    const blow = t === null ? null : blowAt(t);
    cloud.visible = Boolean(blow) && blow.size > 0.02;
    if (blow) {
      // The vapour stays where it was breathed out.
      const then = poseAt(blow.start);
      const head = then.along + 0.84 * SIZE * Math.cos(then.pitch);
      const top = (then.y + 0.84 * Math.sin(then.pitch) + 0.5) * SIZE;
      cloud.position.set(spot.x + spot.fx * head, plan.water + top + blow.rise, spot.z + spot.fz * head);
      cloud.scale.set(blow.size * blow.wide, blow.size, blow.size * blow.wide).multiplyScalar(SIZE);
    }
    object.updateMatrixWorld(true);
  }

  function drive(camera) {
    const [time, moved] = [now.value, sway.value];
    if (clock.now !== null && time !== clock.now) clock.calm = moved === clock.sway;
    clock.now = time;
    clock.sway = moved;
    if (clock.start === null) clock.start = moved;
    const t = (((moved - clock.start) % LOOP) + LOOP) % LOOP;
    const visit = Math.floor(t / PERIOD);
    if (visit !== clock.visit || clock.spot < 0) {
      clock.visit = visit;
      clock.spot = nextSpot(spots, plan.water, camera, clock.spot);
    }
    // The screen may have changed (turned round): move while it is out of sight.
    const under = t % PERIOD > DIVE[DIVE.length - 1][0];
    if ((under || clock.calm) && inSight(spots[clock.spot], plan.water, camera) === 0) {
      clock.spot = nextSpot(spots, plan.water, camera, clock.spot);
    }
    pose(clock.calm ? null : t % PERIOD, spots[clock.spot]);
  }

  // The body is drawn before the rest, so that all of it moves in the same picture.
  trunk.renderOrder = -10;
  trunk.frustumCulled = false;
  trunk.onBeforeRender = (_renderer, _scene, camera) => drive(camera);
  pose(null, spots[0]);
  object.userData = { pose, spots };
  return object;
}
