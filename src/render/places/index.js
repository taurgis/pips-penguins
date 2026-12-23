/**
 * @file The seven places of the journey. Stand-ins from package A0: a slab of ice
 * in one colour and the colour of each sea. Package G1 makes the kit and the first
 * place, G2 to G4 the others (docs/plan.md).
 */

import { BoxGeometry, CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { spotAt } from '../../shared/floe.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

const SEAS = {
  floe: 0x3f86bf, slide: 0x4d8fc4, crystal: 0x1f3f78, bay: 0x2b7f86,
  aurora: 0x14264d, storm: 0x46647f, party: 0x6f4a7a,
};

/** Frees the meshes of an object that leaves the scene. @param {any} object */
export function freeScenery(object) {
  object?.traverse((node) => {
    node.geometry?.dispose();
    node.material?.dispose?.();
  });
}

function slab(width, depth, x, z, color, height = 0.3) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), new MeshBasicMaterial({ color }));
  mesh.position.set(x, -height / 2, z);
  return mesh;
}

/** The plain stand-in of an idea that lies in the floor: a grey block, a heap of snow, a dark hole. */
function lying(letter, x, z) {
  if (letter === '#') return slab(0.7, 0.7, x, z, 0x6d7a86, 0.5).translateY(0.5);
  if (letter !== '~' && letter !== 'o') return null;
  const color = letter === 'o' ? 0x1d3f56 : 0xffffff;
  const disc = new Mesh(new CircleGeometry(0.4, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color }));
  disc.position.set(x, 0.01, z);
  return disc;
}

/** One floe object for each floe of the level, so that each can lean. */
function front(level, plan) {
  const object = new Group();
  const floes = plan.floes.map(({ middle }) => {
    const floe = new Group();
    floe.position.x = middle;
    object.add(floe);
    return floe;
  });
  const width = level.rows[0].length;
  const floor = level.floor?.join('') ?? '';
  for (let spot = 0; spot < width * level.rows.length; spot += 1) {
    if (floor[spot] === 'x') continue;
    const [x, z] = spotAt(level, spot);
    const at = level.floes && spot % width >= width / 2 ? 1 : 0;
    const middleColumn = width % 2 === 1 && spot % width === (width - 1) / 2;
    floes[at].add(slab(0.98, 1.18, x - plan.floes[at].middle, z, middleColumn ? 0xd3e8f5 : 0xf3fbff));
    const thing = lying(floor[spot], x - plan.floes[at].middle, z);
    if (thing) floes[at].add(thing);
  }
  // Pip's small floes.
  for (const seat of Object.values(plan.seats)) object.add(slab(1.2, 1.2, seat[0], seat[1], 0xe2f2fb));
  return { object, floes };
}

/** @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return {
    name,
    build: () => new Group(),
    front,
    sea: { deep: SEAS[name] ?? SEAS.floe, shallow: 0x8fd0c2, light: 0xfffbf1 },
  };
}
