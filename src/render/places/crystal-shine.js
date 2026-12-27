/**
 * @file What shines and drips in the ice grotto (crystal.js): crystals, the
 * rocks near a level that hold them with their light on the water, drops that
 * fall from the roof of the cave and leave a ring, and glints that come and go.
 * In calm motion no drop falls and the glints stand still.
 */

import {
  BufferAttribute, BufferGeometry, Group, InstancedMesh, Object3D, TorusGeometry,
} from 'three';
import {
  blob, cyl, DETAIL, merge, paint,
} from '../engine/geo.js';
import { sceneryMaterial } from '../engine/materials.js';
import { sway } from '../water/clock.js';
import { keepOut } from './kit.js';
import { brighter, calmWatch, inked } from './living.js';
import { stamp } from './moving.js';

/** Crystals give light: their colours are turned up, so that no side of them goes dark. */
const SHINE = 1.4;
const HUES = ['#3fdcff', '#9a74ff', '#7ff6f0'];
/** A cluster of three: [off x, off z, height, tipped sideways, tipped forward, which hue]. */
const CLUSTER = [[0, 0, 1, 0.06, -0.08, 0], [0.24, 0.12, 0.66, -0.42, 0.1, 1], [-0.22, 0.14, 0.5, 0.48, 0.16, 2]];

/**
 * A cluster of pointed crystals with six sides, `size` high, its foot at [x, y, z].
 * With `lean` (-1 or 1) it tips that way. Without `rnd` it is the same every time.
 */
export function crystals(d, rnd, x, y, z, size, lean = 0) {
  return CLUSTER.flatMap(([ox, deep, tall, tip, forward, hue]) => {
    // On a corner nothing leans over the ice: everything tips out and back.
    const oz = lean ? -0.6 * deep : deep;
    const roll = lean ? -lean * Math.abs(tip) : tip;
    const pitch = lean ? -Math.abs(forward) : forward;
    const long = size * tall * (rnd ? 0.8 + 0.4 * rnd() : 1);
    const thick = long * 0.17;
    const sides = d.level ? 6 : 4;
    const parts = [
      cyl({ c: [0, long * 0.33, 0], r: thick * 0.8, top: thick, len: long * 0.66, sides }, HUES[hue]),
      cyl({ c: [0, long * 0.83, 0], r: thick, top: 0.002, len: long * 0.34, sides }, HUES[hue]),
    ];
    return parts.map((g) => brighter(g, SHINE)
      .rotateX(pitch).rotateZ(roll)
      .translate(x + Math.abs(ox) * size * (lean || Math.sign(ox)), y, z + oz * size));
  });
}

/** Where the rocks with crystals stand beside a level: [x, z, size]. All outside the swimmers' room. */
export function rockSpots(plan) {
  const room = keepOut(plan);
  const [hx, hz] = plan.half;
  return /** @type {[number, number, number][]} */ ([
    [-hx * 0.8 - 0.2, room.minZ - 0.42, 1.05], [hx * 0.55 + 0.4, room.minZ - 0.5, 0.85],
    [hx + 1.2, room.minZ - 0.3, 0.7],
    [room.maxX + 0.55, -hz * 0.45, 1], [room.minX - 0.55, hz * 0.25, 0.9],
    [room.maxX + 0.7, hz * 0.9, 0.7], [room.minX - 0.6, -hz * 0.9, 0.75],
  ]);
}

/** Where drops fall: [x, z, seconds from one drop to the next, when the first one falls]. */
export function dropSpots(plan) {
  const room = keepOut(plan);
  const [hx] = plan.half;
  const back = room.minZ - 0.12;
  return /** @type {[number, number, number, number][]} */ ([
    [-hx * 0.35, back, 3.4, 0.2], [hx * 1.15, back - 0.15, 4.6, 1.9],
    [room.maxX + 0.1, 0.9, 5.2, 3.1], [room.minX - 0.1, -0.7, 4.1, 2.4],
  ]);
}

/** A dark rock that stands in the water, with its crystals and their light on the sea. */
function rock(d, size) {
  const stone = { dark: '#1c2d68', light: '#40609f' };
  const streak = (x, z, wide) => {
    // A flat stroke of light on the water, pointed at both ends.
    const geometry = new BufferGeometry();
    const half = wide / 2;
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([
      x - half, 0.012, z, x, 0.012, z + 0.035, x + half, 0.012, z, x, 0.012, z - 0.035,
    ]), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    return brighter(paint(geometry, '#5fdcff'), 1.2);
  };
  return [
    blob({ c: [0, 0, 0], r: [size * 0.42, size * 0.24, size * 0.3], seg: d.small }, stone),
    blob({ c: [size * 0.3, -0.02, size * 0.1], r: [size * 0.2, size * 0.15, size * 0.18], seg: d.tiny }, stone),
    ...crystals(d, null, -size * 0.06, size * 0.16, -size * 0.02, size * 0.72),
    streak(-size * 0.1, size * 0.42, size * 0.55),
    streak(size * 0.16, size * 0.58, size * 0.32),
  ];
}

/** A falling drop, its bottom at [0, 0, 0]. */
function drop() {
  return merge([
    blob({ c: [0, 0.055, 0], r: [0.052, 0.058, 0.052], seg: [7, 5] }, '#d6f7ff'),
    cyl({ c: [0, 0.135, 0], r: 0.04, top: 0.002, len: 0.11, sides: 7 }, '#d6f7ff'),
  ]);
}

/** The ring a drop leaves, one unit wide. */
function ringShape(preset) {
  const geometry = new TorusGeometry(0.5, 0.028, 3, preset === 'saver' ? 10 : 16);
  geometry.deleteAttribute('uv');
  geometry.rotateX(Math.PI / 2);
  return paint(geometry, '#5fc4ee');
}

/** A star with four points that looks up and at the child. */
function star() {
  const geometry = new BufferGeometry();
  const long = 0.16;
  const thin = 0.028;
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([
    0, long, 0, thin, thin, 0, long, 0, 0, thin, -thin, 0,
    0, -long, 0, -thin, -thin, 0, -long, 0, 0, -thin, thin, 0,
  ]), 3));
  geometry.setIndex([0, 7, 1, 2, 1, 3, 4, 3, 5, 6, 5, 7, 1, 7, 3, 3, 7, 5]);
  // Towards the camera, which looks down at 56 degrees.
  geometry.rotateX(-0.98);
  geometry.computeVertexNormals();
  return brighter(paint(geometry, '#ffffff'), 2.4);
}

/** Made once for each quality and copied for every level; the rock is one unit large. */
const spares = new Map();
const MAKE = {
  rock: (preset) => merge(rock(DETAIL[preset], 1)), drop: () => drop(), ring: ringShape, star: () => star(),
};
function spare(preset, part) {
  let made = spares.get(preset);
  if (!made) spares.set(preset, made = {});
  made[part] ??= MAKE[part](preset);
  return made[part];
}

/** What to make ahead, a step for each. */
export const shineSteps = (preset) => Object.keys(MAKE).map((part) => () => { spare(preset, part); });

const FALL_S = 0.75;
const HEIGHT = 2.6;
const RING_S = 1.1;

/** How high a drop is and how wide its ring, `t` seconds after it let go. */
export function dripAt(t) {
  if (t < FALL_S) return { y: HEIGHT * (1 - (t / FALL_S) ** 2), ring: 0 };
  const k = (t - FALL_S) / RING_S;
  // The ring opens fast, and grows thin as it goes.
  return { y: null, ring: k < 1 ? 0.18 + 0.72 * Math.sqrt(k) : 0 };
}

/** How much of a glint shows: it flashes now and then, one after the other. */
export const glintAt = (t, n) => Math.max(0, Math.sin(t * 1.3 + n * 2.4)) ** 10;

/** Many of one shape, moved every picture and freed with its level. */
function swarm(shape, count, name) {
  const mesh = new InstancedMesh(shape, sceneryMaterial, count);
  mesh.name = name;
  mesh.frustumCulled = false;
  shape.addEventListener('dispose', () => mesh.dispose());
  return mesh;
}

/** The rocks, drops and glints of one level; `sea` is 0 high in the group. */
export function createShine(plan, preset) {
  const group = new Group();
  group.name = 'crystal shine';
  group.position.y = plan.water;

  const spots = rockSpots(plan);
  const rocks = inked(stamp(spare(preset, 'rock'), spots.map(([x, z, size]) => [x, 0, z, size])), 'rocks');
  const falls = dropSpots(plan);
  const drops = swarm(spare(preset, 'drop').clone(), falls.length, 'drops');
  const rings = swarm(spare(preset, 'ring').clone(), falls.length, 'rings');
  // A glint at the tip of the large crystal of each rock.
  const tips = spots.map(([x, z, size]) => [x - size * 0.06, size * 0.86, z - size * 0.02]);
  const glints = swarm(spare(preset, 'star').clone(), tips.length, 'glints');
  group.add(rocks, drops, rings, glints);

  const at = new Object3D();
  const put = (mesh, n, x, y, z, sx, sy = sx) => {
    at.position.set(x, y, z);
    at.scale.set(sx, sy, sx);
    at.updateMatrix();
    mesh.setMatrixAt(n, at.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  };
  const move = (resting) => {
    falls.forEach(([x, z, every, first], n) => {
      const drip = dripAt((sway.value + first) % every);
      put(drops, n, x, drip.y ?? 0, z, !resting && drip.y !== null ? 1 : 0);
      put(rings, n, x, 0.015, z, resting ? 0 : drip.ring, resting || !drip.ring ? 0 : 1 - drip.ring * 0.7);
    });
    tips.forEach(([x, y, z], n) => put(glints, n, x, y, z, resting ? 0.45 : glintAt(sway.value, n)));
  };
  move(false);
  const calm = calmWatch();
  drops.onBeforeRender = () => move(calm());
  return group;
}
