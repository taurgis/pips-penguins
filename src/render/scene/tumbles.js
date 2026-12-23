/**
 * @file Now and then somebody who slides slips and falls (`render/swim/slip.js`). Here is how
 * rarely that may be, and what is seen of it afterwards: a dazed face and three stars going round
 * over its head. One draw call, and only while there are stars.
 */

import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { placed } from '../swim/pose.js';

/** Turns since the last fall before the next one may be, and how likely it is then. */
const APART = 3;
const LIKELY = 0.75;
/** Seconds the stars stay after somebody hit the ice: lying, getting up, and a moment on its feet. */
export const STARS_S = 2.8;
const STARS = 3;
const ROUND = 0.3;
const SIZE = 0.12;
/** The head, in the space of a penguin, and how far over it the stars go round. */
const HEAD = /** @type {import('../../contracts.js').Balls} */ ([[0, 0.78, 0, 0]]);
const OVER = 0.6;
/** The camera looks down at 56 degrees. */
const FACING = -(56 * Math.PI) / 180;

const matrix = new Matrix4();
const turn = new Quaternion();
const euler = new Euler();
const spot = new Vector3();
const size = new Vector3();

/** A flat star with a darker rim, so that it is seen on snow and on the sea alike. */
function star() {
  const points = [];
  const colours = [];
  const add = (/** @type {number} */ outer, /** @type {number} */ z, /** @type {string} */ paint) => {
    const colour = new Color(paint);
    const tip = (/** @type {number} */ i) => {
      const r = i % 2 ? outer * 0.48 : outer;
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      return [Math.cos(a) * r, Math.sin(a) * r, z];
    };
    for (let i = 0; i < 10; i += 1) {
      for (const point of [[0, 0, z], tip(i), tip(i + 1)]) {
        points.push(...point);
        colours.push(colour.r, colour.g, colour.b);
      }
    }
  };
  add(1.32, 0, '#8a5200');
  add(1, 0.02, '#ffd23f');
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  return geometry;
}

/** @param {{ random?: () => number }} [options] */
export function createTumbles({ random = Math.random } = {}) {
  const geometry = star();
  const material = new MeshBasicMaterial({ toneMapped: false, vertexColors: true });
  const object = new InstancedMesh(geometry, material, STARS);
  object.name = 'stars';
  object.instanceMatrix.setUsage(DynamicDrawUsage);
  object.frustumCulled = false;
  object.visible = false;
  /** Turns since somebody fell. The very first turn of a visit never has a fall. */
  let since = 1;
  /** @type {{ id: number, at: number } | null} */
  let fallen = null;

  function clear() {
    fallen = null;
    object.visible = false;
  }

  return {
    object,
    clear,
    /** A turn begins. @returns {number|undefined} for `turnSteps`; undefined: nobody falls in it */
    next(/** @type {boolean} */ calm) {
      since += 1;
      if (calm || since < APART || random() >= LIKELY) return undefined;
      return 1 + Math.floor(random() * 997);
    },
    /** Somebody does fall, and hits the ice at `at` on the board's clock. */
    fell(/** @type {number} */ id, /** @type {number} */ at) {
      since = 0;
      fallen = { id, at };
    },
    /**
     * What is seen of it in this picture.
     * @param {import('./picture.js').Picture} picture @param {number} clock
     */
    show(picture, clock) {
      const age = fallen ? clock - fallen.at : -1;
      const pose = fallen && age >= 0 && age < STARS_S ? picture.poses.get(fallen.id) : null;
      // it has something else to do now: a row, or a swim
      const here = pose && (pose.how === 'stand' || pose.how === 'belly' || pose.how === 'held') && pose.under === undefined;
      object.visible = Boolean(here);
      if (!pose || !here || !fallen) {
        if (fallen && age >= 0) fallen = null;
        return;
      }
      const much = Math.min(1, age * 8, (STARS_S - age) * 4);
      picture.poses.set(fallen.id, { ...pose, dizzy: much, look: undefined });
      const [[x, y, z]] = placed(HEAD, pose);
      for (let i = 0; i < STARS; i += 1) {
        const a = age * 3 + (i * Math.PI * 2) / STARS;
        turn.setFromEuler(euler.set(FACING, 0, a * 0.6));
        matrix.compose(
          spot.set(x + Math.cos(a) * ROUND, y + OVER + Math.sin(a * 2) * 0.03, z + Math.sin(a) * ROUND * 0.6),
          turn,
          size.setScalar(SIZE * much),
        );
        object.setMatrixAt(i, matrix);
      }
      object.instanceMatrix.needsUpdate = true;
    },
    /** Whether there are stars to draw. */
    get busy() { return fallen !== null; },
    dispose() {
      geometry.dispose();
      material.dispose();
      object.dispose();
    },
  };
}
