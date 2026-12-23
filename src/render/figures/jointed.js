/**
 * @file Parts that move on their own and are drawn as one: a skinned mesh with a bone for each part.
 * A part costs no drawing of its own that way, and its bone moves as a mesh of it would.
 */

import { Bone, BufferAttribute, Group, Skeleton, SkinnedMesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * @param {import('three').BufferGeometry[]} parts one geometry for each bone, all with the same
 *   attributes. They are used up.
 * @param {import('three').Material} material
 * @param {string} name
 */
export function createJointed(parts, material, name) {
  parts.forEach((part, bone) => {
    const count = part.getAttribute('position').count;
    const index = new Uint16Array(count * 4);
    const weight = new Float32Array(count * 4);
    for (let i = 0; i < count; i += 1) {
      index[i * 4] = bone;
      weight[i * 4] = 1;
    }
    part.setAttribute('skinIndex', new BufferAttribute(index, 4));
    part.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  });
  const geometry = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();

  const object = new Group();
  const mesh = new SkinnedMesh(geometry, material);
  mesh.name = name;
  // It may reach outside where it rests.
  mesh.frustumCulled = false;
  const bones = parts.map(() => new Bone());
  object.add(mesh, ...bones);
  object.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  mesh.bind(skeleton);

  return {
    object,
    mesh,
    bones,
    /** The same shape again, on the same bones: an ink line. */
    also(/** @type {import('three').Material} */ other, /** @type {string} */ called) {
      const line = new SkinnedMesh(geometry, other);
      line.name = called;
      line.frustumCulled = false;
      line.bind(skeleton, mesh.bindMatrix);
      mesh.add(line);
      return line;
    },
    dispose() {
      geometry.dispose();
      skeleton.dispose();
    },
  };
}
