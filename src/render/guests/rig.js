/**
 * @file How a guest of the colony is made. Its parts are glued into one skinned
 * mesh, so that it costs one picture and one ink line however many parts move;
 * each part is a bone, and no geometry changes while it moves. The method comes
 * from the animals of an earlier Pip game (THIRD_PARTY_NOTICES.txt), made here for
 * somebody who stands on the ground.
 *
 * A kind of guest is `{ long, sounds, arrive, build(detail), moves(rig) }`:
 * - `build` gives a few functions that each make some of the parts, so that no
 *   picture has to make them all: `{ name, in?, pivot, shapes?, details?, blend? }`.
 *   Shapes and pivots are in the guest's own coordinates, its feet on [0, 0, 0]
 *   and facing +z. `in` is the part it sits on, listed before it. `shapes` get
 *   the ink line, `details` do not. `blend: [other, from, to]`: between these
 *   heights the vertices go over to the bone `other`, so that a neck bends.
 *   The guest itself hangs from a part named `root`; what it has with it does not.
 * - `moves` gives `(bone, moment)`, which places the bones, at rest each time,
 *   from the moment alone. `moment.what` is 'live', 'act' or 'arrive'.
 */

import {
  Bone, BufferAttribute, Group, Matrix4, Quaternion, Skeleton, SkinnedMesh, Vector3,
} from 'three';
import { merge } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** @typedef {import('../../contracts.js').Guest} Guest */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {{ name: string, in?: string, pivot: number[], shapes?: any[], details?: any[],
 *              blend?: [string, number, number] }} Part */
/** @typedef {{ what: 'live'|'act'|'arrive', t: number, calm: boolean }} Moment */
/** @typedef {(bone: Record<string, any>, moment: Moment) => void} Move */
/** @typedef {{ long: number, sounds: Guest['sounds'], arrive: NonNullable<Guest['arrive']>,
 *              build(detail: any, preset: QualityPreset): (() => Part[])[],
 *              moves(rig: { bone: Record<string, any>,
 *                where(name: string, point: number[]): number[] }): Move }} Kind */

/** Seconds in which the last pose goes over into the next thing a guest does. */
export const BLEND_S = 0.3;
/**
 * The ink line of the figures keeps above the ground for whoever stands on it. A
 * guest comes out of the sea, so its line rests far below, where nothing is held.
 */
const INK_REST = 100;

function skin(geometry, pick) {
  const at = geometry.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i += 1) {
    const [a, b, k] = pick(at.getY(i));
    index.set([a, b], i * 4);
    weight.set([1 - k, k], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

/** Which bones each vertex of a part follows. */
function follower(part, self, names) {
  if (!part.blend) return () => [self, self, 0];
  const [other, from, to] = part.blend;
  const bone = names.indexOf(other);
  return (y) => [self, bone, Math.max(0, Math.min(1, (y - from) / (to - from)))];
}

/** The bones of the parts, and what is drawn of them and what gets a line. @param {Part[]} parts */
function sorted(parts) {
  const names = parts.map((part) => part.name);
  const bones = parts.map((part) => {
    const parent = part.in ? names.indexOf(part.in) : -1;
    const under = parent < 0 ? [0, 0, 0] : parts[parent].pivot;
    return { name: part.name, parent, at: part.pivot.map((v, i) => v - under[i]) };
  });
  const solid = [];
  const line = [];
  parts.forEach((part, self) => {
    const pick = follower(part, self, names);
    for (const geometry of part.shapes ?? []) {
      skin(geometry, pick);
      solid.push(geometry);
      line.push(geometry.clone());
    }
    for (const geometry of part.details ?? []) solid.push(skin(geometry, pick));
  });
  return { bones, solid, line };
}

/** @typedef {{ solid: any, line: any, bones: { name: string, parent: number, at: number[] }[] }} Shape */

/**
 * The making of one shape in small steps: its parts, then the solid glued, then
 * the ink line. `done` gets it when the last step has run.
 * @param {Kind} kind @param {any} detail @param {QualityPreset} preset
 * @param {(shape: Shape) => void} done
 * @returns {(() => void)[]}
 */
export function shaping(kind, detail, preset, done) {
  /** @type {Part[]} */
  const parts = [];
  let half;
  let solid;
  return [
    ...kind.build(detail, preset).map((make) => () => { parts.push(...make()); }),
    () => {
      half = sorted(parts);
      solid = merge(half.solid);
    },
    () => done({ solid, line: merge(half.line).translate(0, -INK_REST, 0), bones: half.bones }),
  ];
}

const smooth = (k) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};

/**
 * @param {Kind} kind @param {Shape} shape
 * @returns {Guest}
 */
export function createRigged(kind, shape) {
  const object = new Group();
  const mesh = new SkinnedMesh(shape.solid, plainMaterial);
  mesh.name = 'guest';
  const bones = shape.bones.map(({ name, at }) => {
    const bone = new Bone();
    bone.name = name;
    bone.position.fromArray(at);
    return bone;
  });
  shape.bones.forEach(({ parent }, i) => (parent < 0 ? mesh : bones[parent]).add(bones[i]));
  mesh.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  mesh.bind(skeleton);
  const ink = new SkinnedMesh(shape.line, actorInk);
  ink.name = 'guest ink';
  ink.userData.ink = true;
  ink.bind(skeleton, new Matrix4().makeTranslation(0, INK_REST, 0));
  object.add(mesh, ink);
  // It reaches outside where it rests: it may hop, lie down and come out of the sea.
  mesh.frustumCulled = false;
  ink.frustumCulled = false;

  const bone = Object.fromEntries(bones.map((b) => [b.name, b]));
  const inverse = new Matrix4();
  const point = new Vector3();
  /** Where a point of the guest at rest that sits on bone `name` is now. */
  function where(name, at) {
    mesh.updateWorldMatrix(true, true);
    const own = skeleton.bones.indexOf(bone[name]);
    point.fromArray(at).applyMatrix4(skeleton.boneInverses[own]).applyMatrix4(bone[name].matrixWorld);
    return point.applyMatrix4(inverse.copy(mesh.matrixWorld).invert()).toArray();
  }
  const move = kind.moves({ bone, where });

  const from = bones.map(() => ({ at: new Vector3(), turn: new Quaternion(), size: new Vector3() }));
  let last = { what: '', t: 0 };
  /** @type {number|null} when the going over began, on the clock of what is done now */
  let since = null;

  /** Remember how it stands, when something else begins and may not jump. */
  function note(what, t) {
    const begins = what !== last.what || (what === 'act' && t < last.t);
    if (begins) {
      // Coming out of the sea and calm motion begin at once; the rest goes over.
      const soft = (what === 'live' || what === 'act') && last.what !== '' && last.what !== 'calm';
      // A tap starts its own clock, so what it does is timed from there.
      since = soft ? (what === 'act' ? 0 : t) : null;
      if (soft) {
        bones.forEach((b, i) => {
          from[i].at.copy(b.position);
          from[i].turn.copy(b.quaternion);
          from[i].size.copy(b.scale);
        });
      }
    }
    last = { what, t };
  }

  function blend(t) {
    if (since === null) return;
    const k = smooth((t - since) / BLEND_S);
    if (t < since || k >= 1) {
      since = null;
      return;
    }
    bones.forEach((b, i) => {
      b.position.lerpVectors(from[i].at, b.position, k);
      // The other way about: a quaternion may not be told to go over into itself.
      b.quaternion.slerp(from[i].turn, 1 - k);
      b.scale.lerpVectors(from[i].size, b.scale, k);
    });
  }

  /** @type {Guest} */
  const guest = {
    object,
    long: kind.long,
    sounds: kind.sounds,
    arrive: kind.arrive,
    pose(what, t, calm = false) {
      const doing = what === 'act' || what === 'arrive' ? what : 'live';
      note(calm ? 'calm' : doing, t);
      bones.forEach((b, i) => {
        b.position.fromArray(shape.bones[i].at);
        b.quaternion.identity();
        b.scale.set(1, 1, 1);
      });
      // In calm motion it does not travel: it is simply there, and breathes.
      move(bone, { what: calm ? 'live' : doing, t: Math.max(0, t), calm });
      blend(t);
    },
    dispose() {
      shape.solid.dispose();
      shape.line.dispose();
      skeleton.dispose();
      object.clear();
    },
  };
  guest.pose('live', 0);
  return guest;
}
