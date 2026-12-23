/**
 * @file A guest climbing out of the sea on to the island: its way in, the splash,
 * and what it has with it (stones, a burrow, a branch). Those come once it has
 * landed, or it could leap through them. Where one of them stands left of the
 * shore, a piece of ice comes up under it.
 */

import { InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { blob, DETAIL, soft } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { createLedge } from './colony-island.js';
import { WATER } from './layout.js';

/** A guest's things are there once it has landed: at this part of its way in. */
const LANDED = 0.67;
const SET_DOWN_S = 0.3;
/** Seconds after which a splash is over. */
const SPLASH_S = 0.9;
const DROPS = 14;

const clamp01 = (x) => Math.min(1, Math.max(0, x));

/** The bones of a guest that are not the guest: everything but `root` and what hangs from it. */
export function propsOf(guest) {
  const bones = guest.object.children[0]?.skeleton?.bones ?? [];
  return bones.filter((bone) => bone.name !== 'root' && !bone.parent?.isBone);
}

/** Whether this bone is one of `props` or hangs from one. */
function isProp(bone, props) {
  for (let each = bone; each?.isBone; each = each.parent) if (props.includes(each)) return true;
  return false;
}

/**
 * The ledge of ice under what a guest has standing left of `shore`, or null when
 * there is nothing there. `set(k)` brings it up out of the sea, 0 to 1.
 * @param {any} guest posed as it is when it has arrived @param {any[]} props
 * @param {number} shore
 */
function createPedestals(guest, props, shore) {
  const mesh = guest.object.children[0];
  guest.pose('live', 0, true);
  mesh.updateMatrixWorld(true);
  mesh.skeleton.update();
  const at = mesh.geometry.attributes.position;
  const index = mesh.geometry.attributes.skinIndex;
  const point = new Vector3();
  const own = mesh.matrixWorld.clone().invert();
  let [x0, z0, z1] = [Infinity, Infinity, -Infinity];
  for (let i = 0; i < at.count; i += 1) {
    if (!isProp(mesh.skeleton.bones[index.getX(i)], props)) continue;
    point.fromBufferAttribute(at, i);
    mesh.applyBoneTransform(i, point);
    point.applyMatrix4(mesh.matrixWorld).applyMatrix4(own);
    // Only what stands low: a branch that reaches out over the water needs nothing.
    if (point.y > 0.06 || point.x > shore + 0.02) continue;
    x0 = Math.min(x0, point.x);
    z0 = Math.min(z0, point.z);
    z1 = Math.max(z1, point.z);
  }
  if (!Number.isFinite(x0)) return null;
  const geometry = createLedge({ x0: x0 - 0.12, x1: shore + 0.12, z0: z0 - 0.14, z1: z1 + 0.14 });
  const object = new Mesh(geometry, plainMaterial);
  object.position.copy(guest.object.position).setY(0);
  object.visible = false;
  return {
    object,
    set(k) {
      object.visible = k > 0;
      // Up out of the sea, just under the top of the island.
      object.position.y = -0.004 - (1 - k) * 0.4;
    },
    dispose() {
      object.removeFromParent();
      geometry.dispose();
    },
  };
}

/**
 * The way of one guest at a time. `start` poses it under the sea, `update` moves
 * it on and answers true when it has arrived, `stop(done)` puts its things there.
 * @param {import('three').Scene} scene
 * @param {(name: import('../../contracts.js').GuestSound) => void} sound what it is heard doing
 */
export function createArrival(scene, sound) {
  const drop = blob({ c: [0, 0, 0], r: [0.032, 0.05, 0.032], seg: DETAIL.saver.tiny }, soft('#e4f5ff'));
  const splash = new InstancedMesh(drop, plainMaterial, DROPS);
  splash.frustumCulled = false;
  splash.visible = false;
  scene.add(splash);
  let pedestals = null;
  /** @type {{ item: { figure: any, props: any[], spot: { x: number, z: number } }, at: number }|null} */
  let going = null;

  /** The guest on its way, and its things set down once it has landed. */
  function pose(at) {
    const { figure, props } = going.item;
    figure.pose('arrive', at);
    const k = clamp01((at - figure.arrive.long * LANDED) / SET_DOWN_S);
    for (const bone of props) {
      // Up from the ground where it stands, so that it never sweeps through anybody.
      if (k) {
        bone.scale.y *= k;
        bone.position.y *= k;
      } else bone.scale.set(0, 0, 0);
    }
    pedestals?.set(k);
  }

  /** Drops that fly up where somebody comes out of the sea. */
  function splashAt(at) {
    const { figure, spot } = going.item;
    const { from, sounds } = figure.arrive;
    const start = sounds.find(([, name]) => name === 'splash')?.[0] ?? 0;
    const k = (at - start + 0.1) / SPLASH_S;
    splash.visible = from[1] < -0.5 && k > 0 && k < 1;
    if (!splash.visible) return;
    const matrix = new Matrix4();
    for (let i = 0; i < DROPS; i += 1) {
      const angle = (i / DROPS) * Math.PI * 2;
      const out = 0.18 + k * (0.35 + (i % 3) * 0.14);
      const up = 4 * k * (1 - k) * (0.3 + (i % 4) * 0.13);
      const big = 1 - k * 0.7;
      // Where its leap crosses the water.
      matrix.compose(
        new Vector3(spot.x + from[0] * 0.72 + Math.cos(angle) * out, WATER + up, spot.z + from[2] * 0.72 + Math.sin(angle) * out * 0.6),
        new Quaternion(), new Vector3(big, big, big),
      );
      splash.setMatrixAt(i, matrix);
    }
    splash.instanceMatrix.needsUpdate = true;
  }

  function stop(done = false) {
    splash.visible = false;
    if (done) pedestals?.set(1);
    else {
      pedestals?.dispose();
      pedestals = null;
    }
    going = null;
  }

  return {
    /** Who is on the way, or null. */
    get item() { return going?.item ?? null; },
    /** @param {NonNullable<typeof going>['item']} item @param {number|null} shore */
    start(item, shore) {
      stop();
      going = { item, at: 0 };
      if (shore !== null) {
        pedestals = createPedestals(item.figure, item.props, shore);
        if (pedestals) scene.add(pedestals.object);
      }
      pose(0);
    },
    /** @param {number} dt @returns {boolean} it has arrived */
    update(dt) {
      const { arrive } = going.item.figure;
      const from = going.at;
      going.at += dt;
      for (const [at, name] of arrive.sounds) if (at >= from && at < going.at) sound(name);
      pose(Math.min(going.at, arrive.long));
      splashAt(going.at);
      if (going.at < arrive.long) return false;
      stop(true);
      return true;
    },
    stop,
    dispose() {
      stop();
      drop.dispose();
      splash.dispose();
    },
  };
}
