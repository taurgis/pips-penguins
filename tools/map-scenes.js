/**
 * @file What the map shows of each place, and Pip on it, for `npm run map` of
 * pips-engine (its docs/how-to.md, "A game's map walks through its places").
 * The pictures are the game's own drawing: a level of the place as it stands on
 * a tablet, with only its sea and what stands far off left in it.
 */

import { Box3, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { start } from '../src/core/rules.js';
import { LEVELS } from '../src/levels/index.js';
import { createEngine } from '../src/render/engine/Engine.js';
import { createPip } from '../src/render/pip/Pip.js';
import { placeFor } from '../src/render/places/index.js';
import { createBoard } from '../src/render/scene/BoardScene.js';

/** A level of each place: its light and what floats there stand for the whole stretch. */
const LEVEL_OF = { floe: 15, slide: 35, crystal: 65, bay: 95, aurora: 125, storm: 165, party: 185 };
/** What stays in a picture of a place (render/places/kit.js, render/water/). */
const LAND = new Set(['far', 'far ink', 'sheet']);

export const map = { folder: 'src/ui/home/places', places: Object.keys(LEVEL_OF) };

const drawn = (scene, seen) => scene.traverse((node) => {
  if (node.isMesh || node.isPoints || node.isLine || node.isSprite) node.visible = seen(node);
});

const hex = (colour) => `#${colour.toString(16).padStart(6, '0')}`;

/** The board is seen from above; a walk looks across the sea, to where it ends. */
const LOW = { down: 0.4, across: 17, ahead: -2.5 };
/** The sea of a picture: it ends in a low hill against the sky, farthest in the middle. */
function hill() {
  const [wide, near] = [30, 30];
  const corners = [[-wide, -8], [0, -11], [wide, -8], [wide, near], [-wide, near]];
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(corners.flatMap(([x, z]) => [x, 0, z]), 3));
  geometry.setIndex([0, 4, 1, 1, 4, 3, 1, 3, 2]);
  return geometry;
}

function look(camera, water) {
  const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
  const away = LOW.across / 2 / Math.tan(half);
  camera.position.set(0, water + Math.sin(LOW.down) * away, LOW.ahead + Math.cos(LOW.down) * away);
  camera.lookAt(0, water, LOW.ahead);
  camera.far = 200;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

/** @param {keyof typeof LEVEL_OF} name @param {HTMLCanvasElement} canvas */
export function place(name, canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const board = createBoard(engine);
  const level = LEVELS[LEVEL_OF[name] - 1];
  if (level.place !== name) throw new Error(`level ${level.id} is not in ${name}`);
  const where = placeFor(level.place);
  board.load(level, start(level), where);
  // Once with everything: the light is set as the board is drawn.
  board.update(0);
  engine.render(true);
  // No board is in the picture, so nothing has to step back for one.
  engine.setPlace?.(null);
  drawn(engine.scene, (node) => LAND.has(node.name));
  const { renderer, scene, camera } = engine;
  const sea = scene.getObjectByName('sheet');
  sea.geometry = hill();
  look(camera, sea.getWorldPosition(new Vector3()).y);
  return { renderer, scene, camera, sky: hex(where.sea.shallow), behind: hex(where.sea.deep) };
}

/** Pip sitting, as he waits beside the flag the child is at. @param {HTMLCanvasElement} canvas */
export function pip(canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const { renderer, scene, camera } = engine;
  const fox = createPip({ preset: 'high' });
  scene.add(fox.group);
  fox.update(0);
  fox.group.updateMatrixWorld(true);
  const box = new Box3().setFromObject(fox.group);
  const size = box.getSize(new Vector3());
  const middle = box.getCenter(new Vector3());
  // Far enough that all of him is in the picture, seen a little from above.
  const away = (Math.max(size.y, size.x) * 0.75) / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(middle.x, middle.y + away * 0.12, middle.z + away);
  camera.lookAt(middle);
  camera.updateProjectionMatrix();
  return { renderer, scene, camera };
}
