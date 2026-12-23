/**
 * @file Plain things for what a package of an idea makes later, so that its
 * levels can be played: a box with a letter for a sea elephant and a fish
 * basket, and a cube of ice round who is frozen.
 */

import {
  BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, SRGBColorSpace,
} from 'three';

/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Pose} Pose */

const LOOKS = { elephant: ['E', '#a98f86'], basket: ['F', '#d59a4e'] };

/** A square face with its letter; a plain colour without a page. */
function face(letter, color) {
  if (typeof document === 'undefined') return new MeshBasicMaterial({ color });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const draw = canvas.getContext('2d');
  draw.fillStyle = color;
  draw.fillRect(0, 0, 64, 64);
  draw.fillStyle = '#173f45';
  draw.font = 'bold 44px sans-serif';
  draw.textAlign = 'center';
  draw.textBaseline = 'middle';
  draw.fillText(letter, 32, 36);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return new MeshBasicMaterial({ map });
}

/** @param {readonly Figure[]} crew */
export function createStandIns(crew) {
  const object = new Group();
  const box = new BoxGeometry(0.62, 0.72, 0.62);
  const ice = new BoxGeometry(0.82, 1.02, 0.78);
  const iceLook = new MeshBasicMaterial({ color: 0x9bdcf5, transparent: true, opacity: 0.45, depthWrite: false });
  const materials = [];
  /** @type {Map<number, Mesh>} */
  const things = new Map();
  /** @type {Map<number, Mesh>} */
  const cubes = new Map();

  crew.forEach((figure, id) => {
    const look = LOOKS[figure.kind];
    if (!look) return;
    const material = face(look[0], look[1]);
    materials.push(material);
    const mesh = new Mesh(box, material);
    mesh.visible = false;
    things.set(id, mesh);
    object.add(mesh);
  });

  return {
    object,
    /** @param {number} id @param {Pose} pose */
    set(id, pose) {
      const mesh = things.get(id);
      if (mesh) {
        mesh.visible = true;
        mesh.position.set(pose.x, pose.y + 0.36, pose.z);
        mesh.rotation.y = pose.turn;
      }
      cubes.get(id)?.position.set(pose.x, pose.y + 0.51, pose.z);
    },
    /** @param {number} id @param {boolean} frozen */
    freeze(id, frozen) {
      if (!cubes.has(id)) {
        if (!frozen) return;
        const cube = new Mesh(ice, iceLook);
        cubes.set(id, cube);
        object.add(cube);
      }
      cubes.get(id).visible = frozen;
    },
    dispose() {
      box.dispose();
      ice.dispose();
      iceLook.dispose();
      for (const material of materials) {
        material.map?.dispose();
        material.dispose();
      }
    },
  };
}
