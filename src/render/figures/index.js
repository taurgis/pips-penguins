/**
 * @file Everybody on a floe, and the signs that lie round them. Stand-ins from
 * package A0: boxes with a letter. The letter is the one of the level data, so a
 * hat is told apart by more than its colour. An idea has a plain stand-in too: an
 * ice cube round who is frozen, a brown box for a sea elephant and a basket.
 * Package F1 makes the penguins (docs/plan.md).
 */

import {
  BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, RingGeometry, SRGBColorSpace,
} from 'three';

/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Pose} Pose */

const LOOKS = {
  bobble: ['r', '#ff4f62'], party: ['y', '#ffc62e'], muffs: ['b', '#2a9be6'], top: ['g', '#3fae5c'],
  rainbow: ['*', '#ffffff'], elephant: ['E', '#a98f86'], basket: ['F', '#d59a4e'],
};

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

/**
 * @param {readonly Figure[]} crew
 * @param {{ preset?: import('../../contracts.js').QualityPreset }} [_options]
 */
export function createPenguins(crew, _options) {
  const object = new Group();
  const geometry = new BoxGeometry(0.62, 0.72, 0.62);
  const ice = new BoxGeometry(0.82, 0.9, 0.82);
  const iceLook = new MeshBasicMaterial({ color: 0x9bdcf5, transparent: true, opacity: 0.5, depthWrite: false });
  const materials = new Map();
  const meshes = crew.map((figure) => {
    const [letter, color] = LOOKS[figure.hat ?? figure.kind];
    if (!materials.has(letter)) materials.set(letter, face(letter, color));
    const mesh = new Mesh(geometry, materials.get(letter));
    object.add(mesh);
    return mesh;
  });
  /** @type {(Mesh|null)[]} */
  const cubes = crew.map(() => null);

  return {
    object,
    /** @param {number} id @param {Pose} pose */
    set(id, pose) {
      const mesh = meshes[id];
      mesh.position.set(pose.x, pose.y + 0.36, pose.z);
      mesh.rotation.y = pose.turn;
      mesh.scale.y = pose.how === 'swim' ? 0.5 : 1;
    },
    /** The stand-in of a frozen penguin. @param {number} id @param {boolean} frozen */
    freeze(id, frozen) {
      if (!cubes[id]) {
        if (!frozen) return;
        cubes[id] = new Mesh(ice, iceLook);
        meshes[id].add(cubes[id]);
      }
      cubes[id].visible = frozen;
    },
    /** @param {number} _dt @param {boolean} _calm */
    update(_dt, _calm) {},
    dispose() {
      geometry.dispose();
      ice.dispose();
      iceLook.dispose();
      for (const material of materials.values()) {
        material.map?.dispose();
        material.dispose();
      }
    },
  };
}

/** Rings round spots: who would jump, who is picked, where help points. */
export function createMarks() {
  const object = new Group();
  const geometry = new RingGeometry(0.42, 0.5, 28).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ color: 0xffc53d });
  const rings = [];
  return {
    object,
    /** @param {readonly [number, number][]} points */
    show(points) {
      while (rings.length < points.length) {
        const ring = new Mesh(geometry, material);
        rings.push(ring);
        object.add(ring);
      }
      rings.forEach((ring, i) => {
        ring.visible = i < points.length;
        if (ring.visible) ring.position.set(points[i][0], 0.02, points[i][1]);
      });
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
