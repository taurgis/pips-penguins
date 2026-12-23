/**
 * @file Small things that come and go: drops where somebody comes down, snow that sliders and those
 * who come down kick up, and confetti for a feast.
 * One draw call of small flat squares that face the camera. Calm motion has none of them.
 */

import { Color, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three';

const MOST = 96;
/** Somebody who goes faster than this over the ice kicks up snow, this often, and no more than this. */
const SKIDS = 0.6;
const EVERY_S = 0.035;
/** Who was carried and is this much lower in one picture, came down. */
const DROP = 0.015;
const PAPER = ['#ff6f61', '#19b8d0', '#ffc531', '#a27be8', '#5fbf4d'];
/** The camera looks down at 56 degrees. */
const FACING = -(56 * Math.PI) / 180;

const matrix = new Matrix4();
const turn = new Quaternion();
const euler = new Euler();
const spot = new Vector3();
const size = new Vector3();
const colour = new Color();

export function createEffects() {
  const square = new PlaneGeometry(1, 1);
  const material = new MeshBasicMaterial({ toneMapped: false, side: 2 });
  const object = new InstancedMesh(square, material, MOST);
  object.name = 'effects';
  object.instanceMatrix.setUsage(DynamicDrawUsage);
  object.frustumCulled = false;
  object.setColorAt(0, colour.set('#ffffff'));
  object.count = 0;
  object.visible = false;
  /** @type {{ x: number, y: number, z: number, vx: number, vy: number, vz: number, pull: number,
   *           long: number, t: number, r: number, spin: number, flat: number, floor: number, colour: string }[]} */
  let parts = [];
  let calm = false;
  /** How high each who is carried was. @type {Map<number, number>} */
  const carried = new Map();
  /** Where the sliders were, and how long since their last puff. @type {Map<number, { x: number, z: number, t: number }>} */
  const slid = new Map();

  const between = (/** @type {number} */ a, /** @type {number} */ b) => a + Math.random() * (b - a);

  function add(part) {
    if (parts.length >= MOST) parts.shift();
    parts.push({ vx: 0, vy: 0, vz: 0, pull: 0, t: 0, spin: 0, flat: 1, floor: -Infinity, ...part });
  }

  function write() {
    parts.forEach((p, i) => {
      const grow = Math.min(1, p.t * 12) * Math.min(1, (p.long - p.t) / (p.long * 0.3));
      const flutter = p.spin ? Math.abs(Math.cos(p.t * p.spin)) * 0.85 + 0.15 : 1;
      turn.setFromEuler(euler.set(FACING, 0, p.spin ? Math.sin(p.t * p.spin * 0.6 + i) : Math.PI / 4));
      matrix.compose(spot.set(p.x, Math.max(p.floor, p.y), p.z), turn, size.set(p.r * 2 * grow * flutter, p.r * 2 * grow * p.flat, 1));
      object.setMatrixAt(i, matrix);
      object.setColorAt(i, colour.set(p.colour));
    });
    object.count = parts.length;
    object.visible = parts.length > 0;
    object.instanceMatrix.needsUpdate = true;
    object.instanceColor.needsUpdate = true;
  }

  return {
    object,
    get busy() { return parts.length > 0; },
    /** @param {boolean} next */
    setCalm(next) {
      calm = next;
      if (calm) this.clear();
    },
    clear() {
      parts = [];
      write();
    },
    /** Drops where somebody comes down, on the sea at height `y`. */
    splash(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) {
      if (calm) return;
      for (let i = 0; i < 9; i += 1) {
        const way = (i / 9) * Math.PI * 2 + between(-0.3, 0.3);
        const far = between(0.6, 1.4);
        add({
          x, y: y + 0.05, z, vx: Math.cos(way) * far, vy: between(1.8, 3.2), vz: Math.sin(way) * far * 0.8, pull: -11,
          long: between(0.4, 0.6), r: between(0.04, 0.08), floor: y, colour: i % 3 ? '#ffffff' : '#d8f4ff',
        });
      }
    },
    /**
     * Snow behind everybody who slides, on its belly or its back, so that it is seen to go fast.
     * @param {Map<number, import('../../contracts.js').Pose|null>} poses @param {number} dt
     */
    skid(poses, dt) {
      for (const [id, pose] of poses) {
        const low = pose && (pose.how === 'belly' || (pose.how === 'held' && (pose.tilt?.[0] ?? 0) < -0.8)) && pose.under === undefined;
        const was = slid.get(id);
        if (!pose || !low) {
          slid.delete(id);
          continue;
        }
        const now = { x: pose.x, z: pose.z, t: (was?.t ?? EVERY_S) + dt };
        slid.set(id, now);
        if (calm || !was || dt <= 0) continue;
        const [vx, vz] = [(pose.x - was.x) / dt, (pose.z - was.z) / dt];
        const speed = Math.hypot(vx, vz);
        if (speed < SKIDS || now.t < EVERY_S) continue;
        now.t = 0;
        const side = between(-1, 1);
        add({
          x: pose.x + (vz / speed) * side * 0.25, y: pose.y + 0.1, z: pose.z - (vx / speed) * side * 0.25,
          vx: -vx * 0.15 + (vz / speed) * side * 0.8, vy: between(0.7, 1.5), vz: -vz * 0.15 - (vx / speed) * side * 0.8, pull: -6,
          long: between(0.3, 0.5), r: between(0.05, 0.09), floor: pose.y, colour: Math.random() < 0.5 ? '#a9dcf2' : '#d8f4ff',
        });
      }
    },
    /**
     * A ring of snow round somebody who was carried and comes down on the ice.
     * @param {Map<number, import('../../contracts.js').Pose|null>} poses
     */
    land(poses) {
      for (const [id, pose] of poses) {
        const was = carried.get(id);
        if (pose?.how === 'held') carried.set(id, pose.y);
        else if (was !== undefined) {
          carried.delete(id);
          if (calm || !pose || pose.how !== 'stand' || was - pose.y < DROP) continue;
          for (let i = 0; i < 8; i += 1) {
            const way = (i / 8) * Math.PI * 2 + between(-0.25, 0.25);
            const far = between(0.9, 1.5);
            add({
              x: pose.x + Math.cos(way) * 0.3, y: pose.y + 0.05, z: pose.z + Math.sin(way) * 0.25,
              vx: Math.cos(way) * far, vy: between(0.6, 1.2), vz: Math.sin(way) * far * 0.8, pull: -5,
              long: between(0.3, 0.45), r: between(0.05, 0.09), floor: pose.y, colour: i % 2 ? '#a9dcf2' : '#d8f4ff',
            });
          }
        }
      }
    },
    /** Paper from above the floe. */
    confetti(/** @type {number} */ half, /** @type {number} */ deep) {
      if (calm) return;
      for (let i = 0; i < MOST; i += 1) {
        add({
          x: between(-half - 1, half + 1), y: between(2.5, 6), z: between(-deep - 0.5, deep + 1.5), vx: between(-0.3, 0.3),
          vy: between(-1.9, -1), long: 3.2, r: between(0.07, 0.12), spin: between(3, 8), flat: 0.6, floor: 0.02, colour: PAPER[i % PAPER.length],
        });
      }
    },
    /** @param {number} dt */
    update(dt) {
      if (!parts.length) return;
      for (const p of parts) {
        p.t += dt;
        p.vy += p.pull * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      parts = parts.filter((p) => p.t < p.long);
      write();
    },
    dispose() {
      square.dispose();
      material.dispose();
      object.dispose();
    },
  };
}
