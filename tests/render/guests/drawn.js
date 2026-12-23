/** What the tests of the guests share: one guest, where its vertices are, and where a point of it went. */
import { Matrix4, Vector3 } from 'three';
import { createGuest, KINDS } from '../../../src/render/guests/index.js';

export const MADE = Object.keys(KINDS);
export const FRAME = 1 / 60;

export function one(name, preset = 'saver') {
  const guest = createGuest(/** @type {any} */ (name), { preset });
  const mesh = /** @type {any} */ (guest.object.getObjectByName('guest'));
  const { skeleton } = mesh;
  const index = mesh.geometry.getAttribute('skinIndex');
  const count = mesh.geometry.getAttribute('position').count;
  const back = new Matrix4();
  /** For each vertex, whether it is the guest itself and not something it has with it. */
  const own = Array.from({ length: count }, (_, i) => {
    let at = skeleton.bones[index.getX(i)];
    while (at && at.name !== 'root') at = at.parent;
    return Boolean(at);
  });
  /** Every vertex, or null where its bone has shrunk it to nothing. */
  function vertices() {
    guest.object.updateMatrixWorld(true);
    return Array.from({ length: count }, (_, i) => (skeleton.bones[index.getX(i)].scale.x < 0.05
      ? null : mesh.getVertexPosition(i, new Vector3())));
  }
  const bone = (part) => skeleton.bones.find((b) => b.name === part);
  /** Where a point at rest on `part` is now, in the guest's own coordinates, or in those of `within` at rest. */
  function where(part, point, within = null) {
    guest.object.updateMatrixWorld(true);
    const at = new Vector3().fromArray(point)
      .applyMatrix4(skeleton.boneInverses[skeleton.bones.indexOf(bone(part))]).applyMatrix4(bone(part).matrixWorld);
    if (within) {
      const b = bone(within);
      back.multiplyMatrices(b.matrixWorld, skeleton.boneInverses[skeleton.bones.indexOf(b)]).invert();
      at.applyMatrix4(back);
    }
    return at;
  }
  return { guest, mesh, vertices, where, bone, own };
}

/** The furthest any vertex went from one picture to the next, of those seen in both. */
export const furthest = (a, b) => a.reduce((most, v, i) => (v && b[i] ? Math.max(most, v.distanceTo(b[i])) : most), 0);

/** The lowest vertex of a picture. */
export const lowest = (vertices) => vertices.reduce((low, v) => (v ? Math.min(low, v.y) : low), Infinity);
