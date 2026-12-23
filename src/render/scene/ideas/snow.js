/**
 * @file Fresh snow on the board. Each heap is pressed flat by whoever comes into it and stays a
 * little down under whoever stands there, and somebody who slides or swaps into it throws up a puff
 * of flakes with a soft thud. What presses is read from the picture, so it is right after a step back
 * or a finger that did not wait.
 */

import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Vector3 } from 'three';
import { DETAIL } from '../../engine/geo.js';
import { plainMaterial, sceneInk } from '../../engine/materials.js';
import { createSpots, spotsOf } from '../../figures/on-floe.js';
import { flakeShape, snowShapes, snowSteps } from '../../figures/snow.js';

/** @typedef {import('../../../contracts.js').Level} Level */

const FLOOR = '~';
/** Somebody this near the middle of the spot presses it as flat as it gets, this far and further not. */
const NEAR = 0.25;
const REACH = 0.85;
/** How much lower and wider a pressed heap is. */
const LOW = 0.36;
const WIDE = 0.1;
/** How fast it goes down and comes up, per second. */
const DOWN = 14;
const UP = 3;
/** Nobody presses from above this far over the ice, such as somebody carried across on a step back. */
const OVER = 0.5;

const FLAKES = 9;
const PUFF_S = 0.55;

/** @type {Map<string, ReturnType<typeof snowShapes>>} */
const made = new Map();
const flake = { geometry: /** @type {any} */ (null), material: /** @type {any} */ (null) };
const shapesFor = (/** @type {import('../../../contracts.js').QualityPreset} */ preset) => {
  let kept = made.get(preset);
  if (!kept) made.set(preset, (kept = snowShapes(DETAIL[preset])));
  flake.geometry ??= flakeShape();
  flake.material ??= new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  return kept;
};

function instances(name, geometry, material, count) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

/** The heaps of one level, with their ink. */
function heaps(shapes, count) {
  const mesh = instances('snow heaps', shapes.heap, plainMaterial, count);
  mesh.receiveShadow = true;
  const ink = instances('snow ink', shapes.ink, sceneInk, count);
  ink.userData.ink = true;
  ink.instanceMatrix = mesh.instanceMatrix;
  mesh.add(ink);
  return mesh;
}

const flakes = (/** @type {number} */ spots) => instances('snow flakes', flake.geometry, flake.material, spots * FLAKES);

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** How hard the nearest in the picture presses on the middle of a spot, 0 to 1, and who it is. */
function weight(picture, centre) {
  let press = 0;
  let who = -1;
  for (const [id, pose] of picture.poses) {
    if (!pose || pose.under !== undefined || pose.how === 'dive') continue;
    // one that is carried presses no snow, one that only stands ready does
    if (pose.how === 'held' && pose.y - centre.y > 0.1) continue;
    if (Math.abs(pose.y - centre.y) > OVER) continue;
    const near = Math.hypot(pose.x - centre.x, pose.z - centre.z);
    const k = Math.min(1, Math.max(0, (REACH - near) / (REACH - NEAR)));
    if (k > press) [press, who] = [k, id];
  }
  return { press, who };
}

/** @type {import('./index.js').BoardIdea} */
export const snow = {
  name: 'snow',
  uses: (level) => Boolean(level.floor?.join('').includes(FLOOR)),

  *steps(preset, compile) {
    if (!made.has(preset)) {
      const out = /** @type {ReturnType<typeof snowShapes>} */ ({});
      yield* snowSteps(DETAIL[preset], out);
      yield () => { if (!made.has(preset)) made.set(preset, out); };
    }
    /** @type {Group|null} */
    let spare = null;
    yield () => {
      const shapes = shapesFor(preset);
      spare = new Group();
      spare.add(heaps(shapes, 1), flakes(1));
    };
    yield* compile(spare);
  },

  props(level, preset) {
    const shapes = shapesFor(preset);
    const where = spotsOf(level, FLOOR);
    const floe = createSpots(level);
    const mesh = heaps(shapes, where.length);
    const air = flakes(where.length);
    air.count = 0;
    air.visible = false;
    const object = new Group();
    object.name = 'snow';
    object.add(mesh, air);

    /** How far each heap is pressed, and who is on it. */
    const presses = where.map(() => ({ k: 0, who: -1 }));
    /** Who is on the way into which heap in this turn, and what to tell when they land. */
    const coming = new Set();
    let tell = /** @type {(() => void)|null} */ (null);
    /** @type {{ spot: number, t: number }[]} */
    let puffs = [];
    let first = true;
    let calmNow = false;
    const matrix = new Matrix4();
    const centre = new Vector3();

    /** One heap as it is now. */
    function place(i, leans) {
      const { k } = presses[i];
      mesh.setMatrixAt(i, floe.matrix(matrix, where[i], leans, 1 + WIDE * k, 1 - LOW * k, 1 + WIDE * k));
    }

    function writeFlakes(leans) {
      let n = 0;
      for (const puff of puffs) {
        const k = puff.t / PUFF_S;
        floe.world(centre, puff.spot, leans);
        for (let j = 0; j < FLAKES; j += 1, n += 1) {
          const way = (j / FLAKES) * Math.PI * 2 + puff.spot;
          const far = 0.3 + (0.28 + 0.1 * (j % 3)) * k;
          const high = 0.1 + (1.1 + 0.3 * (j % 2)) * k - 1.4 * k * k;
          const r = (0.045 + 0.015 * (j % 3)) * (1 - k * k);
          matrix.makeScale(r, r, r).setPosition(centre.x + Math.cos(way) * far, centre.y + high, centre.z + Math.sin(way) * far * 0.85);
          air.setMatrixAt(n, matrix);
        }
      }
      air.count = n;
      air.visible = n > 0;
      air.instanceMatrix.needsUpdate = true;
    }

    where.forEach((_, i) => place(i, []));

    const prop = {
      object,
      coming,
      /** A turn starts: `who` comes into the heap on `spot` in it. */
      expect(spot, who) {
        if (where.includes(spot)) coming.add(`${spot}:${who}`);
      },
      /** @param {(() => void)|null} next */
      told(next) { tell = next; },
      forget() {
        coming.clear();
        tell = null;
      },
      update(picture, _state, dt, calm) {
        calmNow = calm;
        const { leans } = picture;
        let moving = false;
        where.forEach((spot, i) => {
          const one = presses[i];
          floe.world(centre, spot, leans);
          const { press, who } = weight(picture, centre);
          if (press > 0.7 && coming.delete(`${spot}:${who}`)) {
            tell?.();
            if (!calmNow) puffs.push({ spot, t: 0 });
          }
          one.who = who;
          const rate = press > one.k ? DOWN : UP;
          const next = first || calm ? press : one.k + (press - one.k) * Math.min(1, dt * rate);
          moving ||= Math.abs(next - one.k) > 0.002;
          one.k = next;
          place(i, leans);
        });
        first = false;
        mesh.instanceMatrix.needsUpdate = true;
        for (const puff of puffs) puff.t += dt;
        const busy = puffs.length > 0;
        puffs = puffs.filter((puff) => puff.t < PUFF_S);
        writeFlakes(leans);
        return moving || busy;
      },
      dispose() {
        mesh.dispose();
        air.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    const { a, b } = turn.move;
    // the swap itself puts one of the two into a heap
    prop.expect(a, turn.before.spots[b]);
    prop.expect(b, turn.before.spots[a]);
    for (const link of turn.links) {
      for (const slide of link.slides) if (!slide.gone) prop.expect(slide.to, slide.id);
    }
    prop.told(() => story.cue('snow'));
    story.at(story.end, () => prop.forget(), { keep: true });
  },
};
