/** How much room each guest takes while it lives, acts and arrives, measured on the real meshes. */
import { Vector3 } from 'three';
import { createGuest } from '../../../src/render/guests/index.js';

/** The ink line grows this far round what is drawn. */
export const INK = 0.025;

const point = new Vector3();

/** Every vertex of a skinned mesh as it stands now, with the bone it follows. */
export function eachPoint(mesh, fn) {
  mesh.updateMatrixWorld(true);
  mesh.skeleton.update();
  const at = mesh.geometry.attributes.position;
  const index = mesh.geometry.attributes.skinIndex;
  for (let i = 0; i < at.count; i += 1) {
    point.fromBufferAttribute(at, i);
    mesh.applyBoneTransform(i, point);
    fn(point, mesh.skeleton.bones[index.getX(i)]);
  }
}

/** The guest itself hangs from the bone `root`; what it has with it does not. */
export function isBody(bone) {
  for (let each = bone; each; each = each.parent) if (each.name === 'root') return true;
  return false;
}

export const empty = () => ({ x0: Infinity, x1: -Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity });
export const add = (box, p) => {
  box.x0 = Math.min(box.x0, p.x);
  box.x1 = Math.max(box.x1, p.x);
  box.y1 = Math.max(box.y1, p.y);
  box.z0 = Math.min(box.z0, p.z);
  box.z1 = Math.max(box.z1, p.z);
};

/**
 * `own`: the guest itself as it stands. `reach`: all that it and its things ever cover while it lives
 * and does its own thing. `way`: what shows above water on its way in. `shore`: how far right it gets
 * while it is under water, so that the land begins beyond that; null when it comes over the ice.
 * @param {string} name @param {{ fine?: number }} [options] how much finer than a test to step
 */
export function measure(name, { fine = 1 } = {}) {
  const guest = createGuest(/** @type {any} */ (name), { preset: 'high' });
  const mesh = guest.object.children[0];
  const own = empty();
  const reach = empty();
  const way = empty();
  let sunk = -Infinity;
  guest.pose('live', 0, true);
  eachPoint(mesh, (p, bone) => isBody(bone) && add(own, p));
  const take = () => eachPoint(mesh, (p) => add(reach, p));
  for (let t = 0; t <= 45; t += 0.4 / fine) {
    guest.pose('live', t);
    take();
  }
  guest.pose('live', 0, true);
  for (let t = 0; t <= guest.long + 0.05; t += 1 / (12 * fine)) {
    guest.pose('act', t);
    take();
  }
  guest.pose('live', 0, true);
  for (let t = 0; t <= guest.arrive.long; t += 1 / (30 * fine)) {
    guest.pose('arrive', t);
    eachPoint(mesh, (p, bone) => {
      if (p.y > -0.22 && isBody(bone)) add(way, p);
      if (p.y < -0.05 && isBody(bone)) sunk = Math.max(sunk, p.x);
    });
  }
  guest.dispose();
  return { own, reach, way, shore: guest.arrive.from[1] < -0.5 ? sunk : null };
}
