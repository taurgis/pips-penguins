/**
 * @file All penguins of a level in one mesh: one picture, one ink line and one
 * shadow, however many there are. Each has bones of its own, so that placing and
 * moving it is setting a few numbers; no geometry changes while they move.
 *
 * As in the other Pip games the geometry is stored `AWAY` under where it
 * belongs, and the bones put it back: the ink line of the figures keeps what
 * starts above 0 from going under it, which a penguin on its belly or in the
 * water has to.
 */

import {
  Bone, BufferAttribute, Group, Matrix4, Skeleton, SkinnedMesh,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { ease, inIce, KEYS, NEUTRAL, shapeOf } from './motion.js';
import { penguinBase, penguinShape } from './penguin-shape.js';
import { bend, createJoints, JOINTS, REST, PARENT } from './skeleton.js';

/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Hat} Hat */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

const AWAY = 50;
/** Seconds in which one way of holding itself goes over into another. */
const BLEND_S = 0.16;
/** A place that moves this fast is walked to; one that moves faster has jumped. */
const WALKS = [0.15, 6];
const HATS = /** @type {Hat[]} */ (['bobble', 'party', 'muffs', 'top', 'rainbow']);
/** Ear muffs stand out to the sides: who wears them turns its head less far. */
const MUFFLED = 0.25;

/** One penguin of each hat at each quality, made once for the whole visit. */
const shapes = new Map();

/** @returns {any} what `make` gave the first time it was asked for under this name */
function once(key, make) {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
}

const baseFor = (preset) => once(preset, () => penguinBase(preset));
const shapeFor = (hat, preset) => once(`${preset} ${hat}`, () => penguinShape(hat, preset, baseFor(preset)));

/** The shapes of a quality, made ahead in small steps: the body, then each hat. @param {QualityPreset} preset */
export const penguinSteps = (preset) => [
  () => { baseFor(preset); },
  ...HATS.map((hat) => () => { shapeFor(hat, preset); }),
];

/** A copy of one penguin's shape whose vertices follow the bones of penguin `n`. */
function copy(geometry, n) {
  const own = geometry.clone();
  const joints = own.getAttribute('skinIndex').array;
  own.setAttribute('skinIndex', new BufferAttribute(joints.map((joint) => joint + n * JOINTS.length), 4));
  return own.translate(0, -AWAY, 0);
}

/** The bones of `count` penguins, each at rest at [0, 0, 0]. */
function bonesFor(count) {
  const bones = [];
  const roots = [];
  for (let n = 0; n < count; n += 1) {
    const own = JOINTS.map(() => new Bone());
    own.forEach((bone, i) => {
      if (i === 0) return;
      const under = PARENT[i];
      bone.position.set(REST[i][0] - REST[under][0], REST[i][1] - REST[under][1], REST[i][2] - REST[under][2]);
      own[under].add(bone);
    });
    roots.push(own[0]);
    bones.push(...own);
  }
  return { bones, roots };
}

/** @param {number} from @param {number} to the shorter way round */
const round = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/**
 * @param {readonly Figure[]} crew everybody of the level; only penguins are drawn here
 * @param {{ preset?: QualityPreset }} [options]
 */
export function createDrawing(crew, { preset = 'balanced' } = {}) {
  const object = new Group();
  object.name = 'penguins';
  const who = crew.map((figure, id) => ({ figure, id })).filter(({ figure }) => figure.kind === 'penguin');
  const { bones, roots } = bonesFor(who.length);
  const geometries = [];
  let skeleton = null;

  if (who.length) {
    object.add(...roots);
    object.updateMatrixWorld(true);
    const back = new Matrix4().makeTranslation(0, AWAY, 0);
    skeleton = new Skeleton(bones, bones.map((bone) => bone.matrixWorld.clone().invert().multiply(back)));
    for (const [which, material] of /** @type {const} */ ([['solid', plainMaterial], ['line', actorInk]])) {
      const parts = who.map(({ figure }, n) => copy(shapeFor(figure.hat ?? 'bobble', preset)[which], n));
      const geometry = mergeGeometries(parts, false);
      for (const part of parts) part.dispose();
      geometries.push(geometry);
      const mesh = new SkinnedMesh(geometry, material);
      mesh.name = which === 'solid' ? 'penguins' : 'penguins ink';
      mesh.frustumCulled = false;
      if (which === 'solid') mesh.castShadow = true;
      else mesh.userData.ink = true;
      mesh.bind(skeleton, new Matrix4());
      object.add(mesh);
    }
  }
  // Nobody is seen before it has a place.
  for (const root of roots) root.scale.setScalar(0);

  const joints = createJoints();
  const target = { ...NEUTRAL };
  const byId = new Map(who.map(({ id, figure }, n) => [id, {
    turns: figure.hat === 'muffs' ? MUFFLED : 1,
    bones: bones.slice(n * JOINTS.length, (n + 1) * JOINTS.length),
    seed: id * 2.39 + 0.7,
    /** @type {Pose|null} */
    pose: null,
    shown: { ...NEUTRAL },
    from: { ...NEUTRAL },
    blend: 1,
    walk: 0,
    stride: 0,
    look: 0,
    lookYaw: 0,
    ice: false,
    last: /** @type {[number, number]|null} */ (null),
  }]));
  let time = 0;
  let calm = false;
  /** Without `update` there is no clock to blend by. */
  let ticking = false;

  /** A penguin that moves over the ice rocks from foot to foot. */
  function waddle(shape, p) {
    if (p.walk < 0.01) return;
    const wave = Math.sin(p.stride);
    const much = calm ? p.walk * 0.3 : p.walk;
    shape.sway = shape.sway * (1 - much) + wave * 0.065 * much;
    shape.footL = Math.max(0, wave) * 0.075 * much;
    shape.footR = Math.max(0, -wave) * 0.075 * much;
    shape.bob += Math.abs(wave) * 0.022 * much;
    shape.spreadL += 0.14 * much;
    shape.spreadR += 0.14 * much;
    shape.facePitch += 0.15 * much;
  }

  function apply(p) {
    const { pose, shown, from } = p;
    if (p.ice) inIce(target, time + p.seed, p.seed, calm);
    else {
      shapeOf(target, pose.how, pose.k, time + p.seed, p.seed, calm, pose.tilt?.[0] ?? 0, pose);
      if (pose.how === 'stand') waddle(target, p);
      if (p.look > 0.01) target.headYaw = target.headYaw * (1 - p.look) + p.lookYaw * p.look;
      target.headYaw *= p.turns;
    }
    const mix = ease(0, 1, p.blend);
    for (const key of KEYS) shown[key] = from[key] + (target[key] - from[key]) * mix;

    bend(joints, shown);
    for (let i = 1; i < joints.length; i += 1) {
      const bone = p.bones[i];
      bone.position.fromArray(joints[i].at);
      bone.quaternion.fromArray(joints[i].turn);
      bone.scale.fromArray(joints[i].size);
    }
    const root = p.bones[0];
    root.position.set(pose.x, pose.y, pose.z);
    root.rotation.set(pose.tilt?.[0] ?? 0, pose.turn, pose.tilt?.[1] ?? 0, 'YXZ');
    root.scale.setScalar(1);
  }

  /** Where the head would be turned to look at `pose.look`, or null. */
  function toLook(/** @type {Pose} */ { look, x, z, turn, how }) {
    if (!look || (how !== 'stand' && how !== 'held')) return null;
    return Math.max(-1.3, Math.min(1.3, round(turn, Math.atan2(look[0] - x, look[1] - z))));
  }

  return {
    object,
    /** @param {number} id @param {Pose} pose */
    set(id, pose) {
      const p = byId.get(id);
      if (!p) return;
      if (ticking && p.pose && p.pose.how !== pose.how) {
        Object.assign(p.from, p.shown);
        p.blend = 0;
      }
      p.pose = { ...pose };
      if (!ticking) {
        const yaw = toLook(pose);
        p.look = yaw === null ? 0 : 1;
        p.lookYaw = yaw ?? 0;
      }
      apply(p);
    },
    /** It is in a cube of ice, or out of it: it holds still until it is free.
     * @param {number} id @param {boolean} frozen */
    freeze(id, frozen) {
      const p = byId.get(id);
      if (!p || p.ice === frozen) return;
      p.ice = frozen;
      if (ticking && p.pose) {
        Object.assign(p.from, p.shown);
        p.blend = 0;
      }
    },
    /** @param {number} dt seconds @param {boolean} still calm motion */
    update(dt, still) {
      ticking = true;
      calm = still;
      time += dt;
      for (const p of byId.values()) {
        const { pose } = p;
        if (!pose) continue;
        p.blend = Math.min(1, p.blend + dt / BLEND_S);

        const gone = p.last ? Math.hypot(pose.x - p.last[0], pose.z - p.last[1]) : 0;
        p.last = [pose.x, pose.z];
        const speed = dt > 0 ? gone / dt : 0;
        const walking = pose.how === 'stand' && speed > WALKS[0] && speed < WALKS[1];
        p.walk += ((walking ? 1 : 0) - p.walk) * Math.min(1, dt * 9);
        if (walking) p.stride += gone * 13;

        const yaw = toLook(pose);
        const near = Math.min(1, dt * 10);
        p.look += ((yaw === null ? 0 : 1) - p.look) * near;
        if (yaw !== null) p.lookYaw += (yaw - p.lookYaw) * near;
        apply(p);
      }
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
      skeleton?.dispose();
      object.clear();
    },
  };
}
