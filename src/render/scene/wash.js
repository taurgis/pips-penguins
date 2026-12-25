/**
 * @file Water over the low edge of a floe: a thin film with a line of foam, as far up the ice as the
 * floe is under water and a little further. It runs on fast and off slowly. In calm motion it has no
 * ripple and no more water than the edge is under.
 */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial } from 'three';
import { WATER } from '../../shared/floe.js';

/** Pieces of the film along the edge. */
const PIECES = 28;
/** How far the water runs up beyond where the ice goes under. */
const FILM = 0.16;
/** How fast the film follows: on the way up, and on the way back. */
const UP = 12;
const OFF = 3;

/** @typedef {{ sea: any, foam: any, run: number, clock: number }} Wet `run`: how far the film is up the ice */
/** @type {WeakMap<object, Wet>} */
const wet = new WeakMap();

function strip(/** @type {number} */ color, /** @type {number} */ opacity, /** @type {number} */ order) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array((PIECES + 1) * 6), 3));
  geometry.setIndex(Array.from({ length: PIECES }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  // both sides: which way round it is depends on the edge that it lies on
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ color, transparent: true, opacity, side: 2, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  return mesh;
}

function wetOf(/** @type {any} */ object) {
  let own = wet.get(object);
  if (!own) {
    own = { sea: strip(0x7cc9e8, 0.85, 3), foam: strip(0xffffff, 0.9, 4), run: 0, clock: 0 };
    object.add(own.sea, own.foam);
    wet.set(object, own);
  }
  return own;
}

/** The low edge: along which axis the floe leans furthest, to which side, and how far that edge is. */
function lowEdge(/** @type {import('../../contracts.js').FloePlan} */ plan, /** @type {number} */ floe,
  /** @type {import('../../contracts.js').Lean} */ lean) {
  const width = plan.floes.length > 1 ? plan.floes[floe].half : plan.half[0];
  const depth = plan.half[1];
  const across = Math.abs(lean.z) >= Math.abs(lean.x);
  return {
    across,
    sign: across ? -Math.sign(lean.z) || 1 : Math.sign(lean.x) || 1,
    reach: across ? width : depth,
    long: (across ? depth : width) - 0.12,
    slope: Math.sin(Math.abs(across ? lean.z : lean.x)),
  };
}

/**
 * @param {any} object the floe, which the water goes along with
 * @param {{ plan: import('../../contracts.js').FloePlan, floe: number, lean: import('../../contracts.js').Lean,
 *          clock: number, calm: boolean }} how
 */
export function wash(object, { plan, floe, lean, clock, calm }) {
  const own = wetOf(object);
  const { across, sign, reach, long, slope } = lowEdge(plan, floe, lean);
  const under = slope > 0.01 ? reach - ((lean.y ?? 0) - WATER) / slope : -1;
  const goal = under > 0 ? under + (calm ? 0 : FILM) : 0;
  const dt = Math.max(0, Math.min(0.1, clock - own.clock));
  own.clock = clock;
  own.run += (goal - own.run) * (1 - Math.exp(-dt * (goal > own.run ? UP : OFF)));
  const on = own.run > 0.03;
  own.sea.visible = on;
  own.foam.visible = on;
  if (!on) return;
  const { middle } = plan.floes[floe];
  /** A strip between two lines up the ice; `outer` null: the edge itself. */
  const lay = (/** @type {any} */ mesh, /** @type {number} */ inner, /** @type {number|null} */ outer, /** @type {number} */ y) => {
    const position = mesh.geometry.attributes.position;
    for (let k = 0; k <= PIECES; k += 1) {
      const u = -1 + (2 * k) / PIECES;
      const ripple = calm ? 0 : 0.05 * Math.sin(u * 9 + clock * 2.2) + 0.035 * Math.sin(u * 17 - clock * 3.1);
      // less at the corners
      const up = own.run * (1 - 0.5 * u ** 8) + ripple * Math.min(1, own.run * 5);
      const lines = [reach - Math.max(0, up + inner), outer === null ? reach - 0.02 : reach - Math.max(0, up + outer)];
      lines.forEach((v, j) => {
        if (across) position.setXYZ(k * 2 + j, middle + sign * v, y, u * long);
        else position.setXYZ(k * 2 + j, middle + u * long, y, sign * v);
      });
    }
    position.needsUpdate = true;
  };
  lay(own.sea, 0, null, 0.012);
  lay(own.foam, 0.05, -0.02, 0.016);
}
