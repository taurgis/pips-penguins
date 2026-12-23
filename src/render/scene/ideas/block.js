/**
 * @file Ice blocks on the board. Who slides against one knocks: it gives a short shake and a sparkle.
 * A finger that tries one gets a sparkle and a bubble that rises out of it.
 */

import { DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3, Euler } from 'three';
import { DETAIL } from '../../engine/geo.js';
import { plainMaterial, sceneInk } from '../../engine/materials.js';
import { blockShapes, blockSteps, bubbleShape, sparkleShape } from '../../figures/block.js';
import { createSpots, spotsOf } from '../../figures/on-floe.js';

/** @typedef {import('../../../contracts.js').Level} Level */

const FLOOR = '#';
const WAYS = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };
/** Somebody this near the spot where they stop has knocked. */
const HIT = 0.12;
/** How far the block shakes, small enough that nobody could be touched. */
const SHAKE = 0.012;
const SHAKE_S = 0.28;
const SPARKLE_S = 0.6;
const BUBBLE_S = 0.9;
/** The sparkle sits on the corner at the top, the bubble comes out of the top. */
const SPARKLE_AT = new Vector3(0.24, 0.86, 0.2);
const BUBBLE_AT = 0.78;
/** The camera looks down at 56 degrees. */
const FACING = new Quaternion().setFromEuler(new Euler(-(56 * Math.PI) / 180, 0, 0));

/** @type {Map<string, ReturnType<typeof blockShapes>>} */
const made = new Map();
const small = { sparkle: /** @type {any} */ (null), bubble: /** @type {any} */ (null), material: /** @type {any} */ (null) };
const shapesFor = (/** @type {import('../../../contracts.js').QualityPreset} */ preset) => {
  let kept = made.get(preset);
  if (!kept) made.set(preset, (kept = blockShapes(DETAIL[preset])));
  small.sparkle ??= sparkleShape();
  small.bubble ??= bubbleShape();
  small.material ??= new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: 2 });
  return kept;
};

function instances(name, geometry, material, count) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

function cubes(shapes, count) {
  const mesh = instances('ice blocks', shapes.block, plainMaterial, count);
  mesh.receiveShadow = true;
  const ink = instances('ice block ink', shapes.ink, sceneInk, count);
  ink.userData.ink = true;
  ink.instanceMatrix = mesh.instanceMatrix;
  mesh.add(ink);
  return mesh;
}

/** One thing that comes and goes above a block. */
function passing(name, geometry) {
  const mesh = instances(name, geometry, small.material, 1);
  mesh.count = 0;
  mesh.visible = false;
  return mesh;
}

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** @type {import('./index.js').BoardIdea} */
export const block = {
  name: 'block',
  uses: (level) => Boolean(level.floor?.join('').includes(FLOOR)),

  *steps(preset, compile) {
    if (!made.has(preset)) {
      const out = /** @type {ReturnType<typeof blockShapes>} */ ({});
      yield* blockSteps(DETAIL[preset], out);
      yield () => { if (!made.has(preset)) made.set(preset, out); };
    }
    /** @type {Group|null} */
    let spare = null;
    yield () => {
      const shapes = shapesFor(preset);
      spare = new Group();
      spare.add(cubes(shapes, 1), instances('sparkle', small.sparkle, small.material, 1));
    };
    yield* compile(spare);
  },

  props(level, preset) {
    const shapes = shapesFor(preset);
    const where = spotsOf(level, FLOOR);
    const floe = createSpots(level);
    const width = level.rows[0].length;
    const mesh = cubes(shapes, where.length);
    const sparkle = passing('ice sparkle', small.sparkle);
    const bubble = passing('ice bubble', small.bubble);
    const object = new Group();
    object.name = 'block';
    object.add(mesh, sparkle, bubble);

    /** For each block: seconds since it shook and since it sparkled. */
    const state = where.map(() => ({ shake: SHAKE_S, sparkle: SPARKLE_S, bubble: BUBBLE_S }));
    /** Who is on the way to stop against which block, keyed `spot:id`, with that spot. */
    const coming = new Map();
    let tell = /** @type {(() => void)|null} */ (null);
    const matrix = new Matrix4();
    const at = new Vector3();
    const scale = new Vector3();

    /** The spot right beyond `from`, the way of `tip`, when it is on the same floe. */
    function beyond(from, tip) {
      const [dx, dz] = WAYS[tip];
      const next = from + dx + dz * width;
      const row = Math.floor(from / width);
      if (next < 0 || next >= width * level.rows.length) return -1;
      if (dx && (Math.floor(next / width) !== row || floe.floeOf(next) !== floe.floeOf(from))) return -1;
      return next;
    }

    function place(i, leans, calm) {
      const t = state[i].shake;
      const off = t < SHAKE_S && !calm ? Math.sin((t / SHAKE_S) * Math.PI * 4) * SHAKE * (1 - t / SHAKE_S) : 0;
      floe.matrix(matrix, where[i], leans);
      matrix.elements[12] += off;
      mesh.setMatrixAt(i, matrix);
    }

    /** The youngest of the blocks in `key`, for the one sparkle and bubble, or -1. */
    function youngest(key, long) {
      let best = -1;
      state.forEach((one, i) => { if (one[key] < long && (best < 0 || one[key] < state[best][key])) best = i; });
      return best;
    }

    function writeSigns(leans, calm) {
      const s = youngest('sparkle', SPARKLE_S);
      if (s >= 0) {
        const k = state[s].sparkle / SPARKLE_S;
        floe.matrix(matrix, where[s], leans);
        at.copy(SPARKLE_AT).applyMatrix4(matrix);
        // in calm motion it is simply there, and then gone
        const size = calm ? 0.17 : 0.24 * Math.sin(Math.PI * Math.min(1, k * 1.15));
        sparkle.setMatrixAt(0, matrix.compose(at, FACING, scale.setScalar(Math.max(0, size))));
        sparkle.instanceMatrix.needsUpdate = true;
      }
      sparkle.count = s >= 0 ? 1 : 0;
      sparkle.visible = s >= 0;

      const b = calm ? -1 : youngest('bubble', BUBBLE_S);
      if (b >= 0) {
        const k = state[b].bubble / BUBBLE_S;
        floe.world(at, where[b], leans, BUBBLE_AT + 0.55 * k);
        at.x += Math.sin(k * 9) * 0.04;
        const size = 0.075 * Math.min(1, k * 6) * (k > 0.9 ? (1 - k) * 10 : 1);
        bubble.setMatrixAt(0, matrix.compose(at, FACING, scale.setScalar(size)));
        bubble.instanceMatrix.needsUpdate = true;
      }
      bubble.count = b >= 0 ? 1 : 0;
      bubble.visible = b >= 0;
    }

    where.forEach((_, i) => place(i, [], true));

    const prop = {
      object,
      coming,
      /** A turn starts: whoever stops against a block in it, and what to tell when they do. */
      expect(turn, next) {
        coming.clear();
        tell = next;
        for (const link of turn.links) {
          for (const slide of link.slides) {
            const tip = link.tips[slide.floe];
            const spot = tip && !slide.gone ? beyond(slide.to, tip) : -1;
            const i = where.indexOf(spot);
            if (i >= 0) coming.set(`${slide.to}:${slide.id}`, i);
          }
        }
      },
      forget() {
        coming.clear();
        tell = null;
      },
      /** @param {{ a: number, b?: number, why: import('../../../contracts.js').Why }} what */
      refuse({ a, b, why }) {
        if (why !== 'block') return;
        const i = [a, b].map((spot) => where.indexOf(spot ?? -1)).find((found) => found >= 0);
        if (i === undefined) return;
        state[i].sparkle = 0;
        state[i].bubble = 0;
      },
      update(picture, _state, dt, calm) {
        const { leans } = picture;
        for (const [key, i] of coming) {
          const [to, id] = key.split(':').map(Number);
          const pose = picture.poses.get(id);
          if (!pose || pose.under !== undefined || pose.how === 'dive') continue;
          floe.world(at, to, leans);
          if (Math.hypot(pose.x - at.x, pose.z - at.z) > HIT) continue;
          coming.delete(key);
          state[i].shake = 0;
          state[i].sparkle = 0;
          tell?.();
        }
        let busy = false;
        state.forEach((one, i) => {
          busy ||= one.shake < SHAKE_S || one.sparkle < SPARKLE_S || (!calm && one.bubble < BUBBLE_S);
          place(i, leans, calm);
        });
        mesh.instanceMatrix.needsUpdate = true;
        writeSigns(leans, calm);
        for (const one of state) {
          one.shake += dt;
          one.sparkle += dt;
          one.bubble += dt;
        }
        return busy;
      },
      dispose() {
        mesh.dispose();
        sparkle.dispose();
        bubble.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    prop.expect(turn, () => story.cue('block'));
    story.at(story.end, () => prop.forget(), { keep: true });
  },
};
