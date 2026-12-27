/**
 * @file What a place adds on top of the kit (kit.js) when it has more than still
 * scenery: something at the back corners of the floes, something close by that
 * belongs to the level, rest in calm motion, and a spot for it that the camera
 * sees. slide.js and crystal.js are built on it.
 */

import { Mesh, Vector3 } from 'three';
import { DETAIL } from '../engine/geo.js';
import { sceneInk, sceneryMaterial } from '../engine/materials.js';
import { now, sway } from '../water/clock.js';
import { createPlace } from './kit.js';
import { addToIce } from './moving.js';

/** Turns the colours of a shape up, as the kit does with ice (kit.js). */
export function brighter(geometry, glow) {
  const colours = geometry.attributes.color.array;
  for (let i = 0; i < colours.length; i += 1) colours[i] *= glow;
  return geometry;
}

/** A still mesh with its ink line, which only High draws. */
export function inked(geometry, name, ink = true) {
  const mesh = new Mesh(geometry, sceneryMaterial);
  mesh.name = name;
  mesh.receiveShadow = true;
  if (ink) {
    const line = new Mesh(geometry, sceneInk);
    line.name = `${name} ink`;
    line.userData.ink = true;
    mesh.add(line);
  }
  return mesh;
}

/**
 * A watch on calm motion. Call what it returns once per picture: the water's clock
 * of what tells goes on, and the one of what only sways stands still (water/clock.js).
 * @returns {() => boolean}
 */
export function calmWatch() {
  let seenNow = now.value;
  let seenSway = sway.value;
  let calm = false;
  return () => {
    if (now.value !== seenNow) {
      calm = sway.value === seenSway;
      seenNow = now.value;
      seenSway = sway.value;
    }
    return calm;
  };
}

/**
 * The points of the top of a floe that lie furthest to the back left and to the
 * back right, in the floe's own x and z. They are on a corner, well clear of
 * whoever stands on the corner spot, also when corners are bitten out.
 */
export function backCorners(ice) {
  const at = ice.geometry.attributes.position;
  const found = [null, null];
  const least = [Infinity, Infinity];
  for (let i = 0; i < at.count; i += 1) {
    if (Math.abs(at.getY(i)) > 1e-6) continue;
    const x = at.getX(i);
    const z = at.getZ(i);
    [x + z, z - x].forEach((score, side) => {
      if (score < least[side]) [least[side], found[side]] = [score, [x, z]];
    });
  }
  return found;
}

const probe = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Where something may stand: its place, how large it is there and how far it is turned. */
/** @typedef {{ x: number, y: number, z: number, size: number, turn: number }} Spot */

/**
 * Moves `group` to the first of `spots` from which the camera sees most of
 * `points` (in the group's own measures). It looks again only when the camera has
 * changed: a phone held upright sees behind the floe, a tablet on its side sees
 * beside it.
 * @param {Spot[]} spots
 * @param {[number, number, number][]} points
 */
export function seenSpot(group, spots, points) {
  let seen = '';
  return (camera) => {
    const e = camera.projectionMatrix.elements;
    const key = `${e[0]} ${e[5]} ${e[8]} ${e[9]} ${camera.position.y} ${camera.position.z}`;
    if (key === seen) return;
    seen = key;
    let best = spots[0];
    let most = -1;
    for (const spot of spots) {
      const { x, y, z, size, turn } = spot;
      const inView = points.filter((point) => {
        probe.set(...point).multiplyScalar(size).applyAxisAngle(UP, turn);
        probe.set(probe.x + x, probe.y + y, probe.z + z).project(camera);
        return Math.abs(probe.x) <= 1 && probe.y >= -1 && probe.y <= 0.88;
      }).length;
      if (inView > most) [best, most] = [spot, inView];
    }
    group.position.set(best.x, best.y, best.z);
    group.scale.setScalar(best.size);
    group.rotation.y = best.turn;
    group.updateMatrixWorld(true);
  };
}

/**
 * A place of the kit with more on each level.
 * @param {Parameters<typeof createPlace>[0]} recipe
 * @param {Object} more
 * @param {(d: any, side: number, x: number, z: number) => any[]} more.corner shapes on the ice at a back
 *   corner, `side` -1 left and 1 right
 * @param {(plan: import('../../contracts.js').FloePlan, preset: import('../../contracts.js').QualityPreset) => any} more.near
 *   what stands close to this level
 * @param {(preset: import('../../contracts.js').QualityPreset) => (() => void)[]} [more.prepare] what to make
 *   ahead, a step for each
 * @returns {import('../../contracts.js').Place}
 */
export function livingPlace(recipe, { corner, near, prepare = () => [] }) {
  const base = createPlace(recipe);
  return {
    ...base,
    *steps(preset) {
      yield* base.steps(preset);
      yield* prepare(preset);
    },
    front(level, plan, preset) {
      const made = base.front(level, plan, preset);
      const d = DETAIL[preset];
      const ends = made.floes.length > 1 ? [[made.floes[0], 0], [made.floes[made.floes.length - 1], 1]]
        : [[made.floes[0], 0], [made.floes[0], 1]];
      for (const [floe, side] of ends) {
        const [x, z] = backCorners(floe.children.find((child) => child.name === 'ice'))[side];
        // Part of the ice itself, so that it leans with the floe at no extra call.
        addToIce(floe, corner(d, side ? 1 : -1, x, z), 1);
      }
      made.object.add(near(plan, preset));
      return made;
    },
  };
}
