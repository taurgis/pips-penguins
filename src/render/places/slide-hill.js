/**
 * @file The hill of the snow slide, on a floe of its own behind or beside the
 * level, with three small penguins that take turns. They move as penguins do: up
 * the hill on foot with a waddle, then flat on the belly, head first, with a push
 * of the feet and the flippers held out, and up on their feet again at the foot.
 * (Woods Hole Oceanographic Institution, "Why do emperor penguins toboggan?";
 * coolantarctica.com on the Adélie penguin.) One slides at a time. In calm motion
 * all three just stand. They wear no hat, so that nobody takes them for a player.
 */

import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Vector3,
} from 'three';
import {
  blob, cyl, DETAIL, merge, paint, ramp,
} from '../engine/geo.js';
import { sway } from '../water/clock.js';
import { keepOut } from './kit.js';
import {
  brighter, calmWatch, inked, seenSpot,
} from './living.js';
import { iceSlab, rectOutline } from './shapes.js';

/** Half the floe under the hill. */
export const HILL = Object.freeze({ x: 1.5, z: 0.6 });
/** The top of that floe above the sea, and how high the snow stands on it. */
const DECK = 0.12;
const HIGH = 0.64;
/** How large a penguin of the hill is, and how thick it is when it lies. */
const BIG = 1.3;
const BELLY_DEEP = 0.13;

/** How high the snow is at a point of the floe, above its top. */
export function heightAt(x, z) {
  const along = x < 0.75 ? ramp(-1.05, 0.75, x) : ramp(1.32, 0.75, x);
  const across = Math.max(0, 1 - (z / 0.52) ** 4);
  return HIGH * along * across;
}

const onSnow = ([x, z]) => new Vector3(x, 0, z);
/** Down the front of the hill, and back up along its far side. */
const SLIDE = new CatmullRomCurve3([[0.74, 0], [0.15, 0.12], [-0.55, 0.24], [-1.06, 0.26]].map(onSnow));
const WALK = new CatmullRomCurve3([[-1.06, 0.26], [-1.24, -0.04], [-0.85, -0.25], [-0.15, -0.24], [0.42, -0.14], [0.74, 0]].map(onSnow));

/** Seconds of one round: down, and up again. Three of them are a third apart. */
export const ROUND_S = 15;
export const RIDERS = 3;
/** Where in its round each one stands still in calm motion: on top, at the foot, on the way up. */
const RESTS = [0.4, 5.2, 10.4];

const point = new Vector3();
const tangent = new Vector3();
const headingOf = (curve, u) => {
  curve.getTangentAt(Math.min(1, Math.max(0, u)), tangent);
  return Math.atan2(tangent.x, tangent.z);
};
/** From one heading to another the short way round. */
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * ramp(0, 1, k);

/**
 * Where a penguin of the hill is `t` seconds into its round: the point between its
 * feet, its heading (0 looks at the child), how far it is tipped forward on to
 * its belly and how far it rocks to a side.
 * @param {number} t @param {{ x: number, y: number, z: number, yaw: number, pitch: number, roll: number }} [out]
 */
export function riderAt(t, out = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 }) {
  const u = ((t % ROUND_S) + ROUND_S) % ROUND_S;
  const start = headingOf(SLIDE, 0);
  const end = headingOf(SLIDE, 1);
  let curve = SLIDE;
  let along = 0;
  let yaw = 0;
  let flat = 0;
  let roll = 0;
  let bob = 0;
  if (u < 1.6) {
    // Looks about, shifting from foot to foot, then turns to the slope.
    yaw = u < 0.9 ? 0.45 * Math.sin((u / 0.9) * Math.PI * 2) : turnTo(0, start, (u - 0.9) / 0.7);
    roll = 0.07 * Math.sin(u * 9) * ramp(0, 0.3, u) * ramp(1.4, 0.9, u);
  } else if (u < 2.05) {
    yaw = start;
    flat = ramp(1.6, 2.05, u);
  } else if (u < 3.95) {
    along = ramp(0, 1, (u - 2.05) / 1.9);
    yaw = headingOf(SLIDE, along);
    flat = 1;
    // A push of the feet, left and right.
    roll = 0.09 * Math.sin((u - 2.05) * 18) * ramp(2.75, 2.1, u) * ramp(2.05, 2.15, u);
  } else if (u < 5) {
    along = 1;
    yaw = end;
    flat = ramp(4.85, 4.3, u);
    roll = 0.05 * Math.sin((u - 3.95) * 14) * ramp(3.95, 4.05, u) * ramp(4.35, 4.05, u);
  } else if (u < 5.6) {
    along = 1;
    yaw = end;
    // Shakes the snow off.
    roll = 0.14 * Math.sin((u - 5) * 31) * ramp(5, 5.1, u) * ramp(5.6, 5.2, u);
  } else if (u < 6.2) {
    curve = WALK;
    yaw = turnTo(end, headingOf(WALK, 0), (u - 5.6) / 0.6);
  } else if (u < 14) {
    curve = WALK;
    along = (u - 6.2) / 7.8;
    yaw = headingOf(WALK, along);
    const step = (u - 6.2) * 9;
    const going = ramp(6.2, 6.6, u) * ramp(14, 13.6, u);
    roll = 0.19 * Math.sin(step) * going;
    bob = 0.015 * Math.abs(Math.cos(step)) * going;
  } else {
    curve = WALK;
    along = 1;
    yaw = turnTo(headingOf(WALK, 1), 0, (u - 14) / 0.8);
  }
  curve.getPointAt(along, point);
  const ahead = 0.22 * flat;
  const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)];
  const slope = (heightAt(point.x + dx * (ahead + 0.1), point.z + dz * (ahead + 0.1))
    - heightAt(point.x + dx * (ahead - 0.1), point.z + dz * (ahead - 0.1))) / 0.2;
  out.x = point.x;
  out.z = point.z;
  // Lying down, the belly is as far in front of the feet as the body is thick.
  out.y = DECK + heightAt(point.x, point.z) + flat * BELLY_DEEP + bob;
  out.yaw = yaw;
  out.pitch = flat * (Math.PI / 2 - Math.atan(slope));
  out.roll = roll;
  return out;
}

const COAT = '#27354f';
const BELLY = '#ffffff';
const ORANGE = '#ff9a2e';

/** One small penguin, its feet at [0, 0, 0], looking at +z. */
function rider(d) {
  const parts = [
    blob({ c: [0, 0.17, -0.005], r: [0.11, 0.165, 0.1], seg: d.mid }, COAT),
    blob({ c: [0, 0.155, 0.036], r: [0.084, 0.135, 0.072], seg: d.mid }, BELLY),
    blob({ c: [0, 0.33, 0.005], r: [0.082, 0.078, 0.08], seg: d.mid }, COAT),
    cyl({ c: [0, 0.318, 0.108], r: 0.028, top: 0.004, len: 0.07, axis: 'z', sides: 5 }, ORANGE),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      blob({ c: [side * 0.036, 0.348, 0.07], r: [0.019, 0.022, 0.012], seg: d.tiny }, BELLY),
      blob({ c: [side * 0.13, 0.17, 0], r: [0.022, 0.1, 0.045], seg: d.small, rot: [0, 0, side * 0.5] }, COAT),
      blob({ c: [side * 0.052, 0.016, 0.045], r: [0.042, 0.018, 0.064], seg: d.small }, ORANGE),
    );
  }
  return merge(parts).scale(BIG, BIG, BIG);
}

/** A little red flag on a stick, pointing to `side`, its foot at [x, y, z]. Without a knob on top on Battery saver. */
export function flag(x, y, z, side = 1, size = 1, d = DETAIL.high) {
  const cloth = cyl({
    c: [0, 0, 0], r: 0.085 * size, top: 0.004, len: 0.2 * size, sides: 4,
  }, '#ee3b30');
  cloth.scale(1, 1, 0.3).rotateZ(-side * (Math.PI / 2)).translate(x + side * 0.105 * size, y + 0.36 * size, z);
  const parts = [cyl({ c: [x, y + 0.22 * size, z], r: 0.018 * size, len: 0.44 * size, sides: d.level ? 5 : 3 }, '#8c6450'), cloth];
  if (d.level) parts.push(blob({ c: [x, y + 0.45 * size, z], r: [0.028 * size, 0.028 * size, 0.028 * size], seg: [5, 3] }, '#8c6450'));
  return parts;
}

/** The snow of the hill, with the track that the bellies have worn. */
function mound(d) {
  const [across, deep] = [[10, 6], [16, 8], [22, 10]][d.level];
  const position = [];
  const index = [];
  for (let j = 0; j <= deep; j += 1) {
    for (let i = 0; i <= across; i += 1) {
      const x = -1.3 + (2.62 * i) / across;
      const z = -0.52 + (1.04 * j) / deep;
      // The rim hides just under the top of the floe.
      position.push(x, DECK - 0.006 + heightAt(x, z), z);
    }
  }
  const row = across + 1;
  for (let j = 0; j < deep; j += 1) {
    for (let i = 0; i < across; i += 1) {
      const a = j * row + i;
      index.push(a, a + row, a + row + 1, a, a + row + 1, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const track = SLIDE.getSpacedPoints(24);
  const snow = new Color('#eef6ff');
  const low = new Color('#8fb8e6');
  const worn = new Color('#5c9fe0');
  // Bluer at the foot and on the steep sides, so that the hill shows its shape from above.
  return paint(geometry, (x, y, z, nx, ny, nz, out) => {
    const off = Math.min(...track.map((p) => Math.hypot(p.x - x, p.z - z)));
    const up = ramp(DECK, DECK + HIGH * 0.8, y) * ramp(0.45, 0.85, ny);
    out.copy(low).lerp(snow, up);
    if (y < DECK + 0.01) out.copy(snow).lerp(low, 0.35);
    out.lerp(worn, ramp(0.17, 0.07, off) * ramp(DECK - 0.004, DECK + 0.02, y));
  });
}

/** The hill and one penguin, made once for each quality and copied for every level. */
const spares = new Map();

function makeHill(d) {
  const ice = { top: '#f3faff', rim: '#ffffff', wall: '#a9d0ee', foot: '#4a7fb0' };
  const base = iceSlab(rectOutline(0, 0, HILL.x, HILL.z, { out: 0.42, step: d.level ? 0.3 : 0.7, arc: d.level ? 5 : 2 }), ice, 0.5)
    .map((g) => g.translate(0, DECK, 0));
  // The mound is not turned up as ice is: its shades are what shows its shape.
  return merge([...base.map((g) => brighter(g, 1.18)), mound(d), ...flag(1.34, DECK, -0.22, 1, 1, d), ...flag(-1.36, DECK, -0.3, -1, 1, d)]);
}

/** The two things to make ahead, each in a step of its own: neither is small on an old tablet. */
export const hillSteps = (preset) => ['hill', 'rider'].map((part) => () => { spare(preset, part); });

function spare(preset, part) {
  let made = spares.get(preset);
  if (!made) spares.set(preset, made = {});
  made[part] ??= part === 'hill' ? makeHill(DETAIL[preset]) : rider(DETAIL[preset]);
  return made[part];
}

/** A hill beside the level is a little smaller, so that a tablet sees more of it. */
const ASIDE = 0.85;

/**
 * Where the hill may stand beside a level: behind it, right of it, left of it. Its
 * y is the sea, and it stays out of the swimmers' room. Beside the level it is
 * turned, so that it takes little width and the penguins slide towards the child.
 * @returns {import('./living.js').Spot[]}
 */
export function hillSpots(plan) {
  const room = keepOut(plan);
  const beside = HILL.z * ASIDE + 0.03;
  return [
    { x: 1.35, y: plan.water, z: room.minZ - HILL.z - 0.03, size: 1, turn: 0 },
    { x: room.maxX + beside, y: plan.water, z: -0.4, size: ASIDE, turn: Math.PI / 2 },
    { x: room.minX - beside, y: plan.water, z: -0.4, size: ASIDE, turn: Math.PI / 2 },
  ];
}

/** What of the hill should be in view: its top, the foot of the slide and its ends. */
const SEEN = /** @type {[number, number, number][]} */ ([
  [0.74, 1.15, 0], [0.2, 0.75, 0.1], [-0.55, 0.5, 0.24], [-1.06, 0.45, 0.26], [1.3, 0.2, 0.4], [-1.3, 0.2, 0.4], [-0.15, 0.85, -0.24],
]);

/** The hill with its penguins, ready to stand beside a level. */
export function createHill(plan, preset) {
  const group = new Group();
  group.name = 'slide hill';
  const spots = hillSpots(plan);
  group.position.set(spots[0].x, spots[0].y, spots[0].z);
  const hill = inked(spare(preset, 'hill').clone(), 'hill');
  const shape = spare(preset, 'rider').clone();
  const riders = Array.from({ length: RIDERS }, () => {
    const mesh = inked(shape, 'slider');
    mesh.rotation.order = 'YXZ';
    return mesh;
  });
  group.add(hill, ...riders);

  const calm = calmWatch();
  const pose = riderAt(0);
  const move = (resting) => riders.forEach((mesh, n) => {
    riderAt(resting ? RESTS[n] : sway.value + (n * ROUND_S) / RIDERS, pose);
    mesh.position.set(pose.x, pose.y, pose.z);
    mesh.rotation.set(pose.pitch, pose.yaw, resting ? 0 : pose.roll);
    mesh.updateMatrixWorld(true);
  });
  move(false);
  const look = seenSpot(group, spots, SEEN);
  hill.frustumCulled = false;
  hill.onBeforeRender = (_renderer, _scene, camera) => {
    look(camera);
    move(calm());
  };
  return group;
}
