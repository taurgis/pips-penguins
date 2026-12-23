/** What the tests of the figures share: the meshes of a crew, and where its vertices are. */
import { Matrix4, Vector3 } from 'three';
import { createPenguins } from '../../../src/render/figures/index.js';

export const HATS = /** @type {import('../../../src/contracts.js').Hat[]} */ (['bobble', 'party', 'muffs', 'top', 'rainbow']);
export const HOWS = /** @type {import('../../../src/contracts.js').Pose['how'][]} */ (['stand', 'held', 'belly', 'dive', 'swim', 'leap']);

export const crewOf = (hats) => hats.map((hat) => ({ kind: /** @type {const} */ ('penguin'), hat, at: 0 }));

export const stand = (more = {}) => ({ x: 0, y: 0, z: 0, turn: 0, how: /** @type {const} */ ('stand'), k: 0, ...more });

export function meshesOf(penguins) {
  const meshes = [];
  penguins.object.traverse((part) => { if (part.isMesh) meshes.push(part); });
  return meshes;
}

/** One penguin, and where each of its drawn vertices is, in its own coordinates. */
export function one(hat, preset = 'high') {
  const penguins = createPenguins(crewOf([hat]), { preset });
  const [mesh] = meshesOf(penguins);
  const root = mesh.skeleton.bones[0];
  const back = new Matrix4();
  const count = mesh.geometry.attributes.position.count;
  const vertices = () => {
    penguins.object.updateMatrixWorld(true);
    back.copy(root.matrixWorld).invert();
    return Array.from({ length: count }, (_, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(back));
  };
  return { penguins, mesh, vertices };
}

/** The furthest any vertex went from one picture to the other. */
export const furthest = (a, b) => a.reduce((most, v, i) => Math.max(most, v.distanceTo(b[i])), 0);
