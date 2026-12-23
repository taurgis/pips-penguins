/**
 * @file The sea elephant that lies on a floe: where it is comes from a pose, how
 * it moves is here. One skinned mesh and one ink line.
 *
 * How the real one moves (docs/progress/I4.md, with sources). On land it humps
 * like a caterpillar: the hips are drawn up, the hump runs forward, the chest
 * rises on the fore flippers as on crutches and falls forward on to the
 * breastbone, and the hind flippers are only dragged. At rest it breathes,
 * dozes, yawns, snorts its nostrils open and scratches with the claws of a fore
 * flipper. So it does here: it humps head first the way it goes, and at rest it
 * lies turned towards the middle of the floe.
 */

import { Bone, Group, Matrix4, Skeleton, SkinnedMesh } from 'three';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { ELEPHANT_BONES, elephantShape } from './elephant-shape.js';

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** A hair smaller than its bones are drawn, so that it stays inside its spot in every pose. */
const SIZE = 0.905;
/** Broader and higher than the shape is modelled: it has to look far too heavy beside a penguin. */
const BULK = /** @type {const} */ ([1.34, 1.4, 1.0]);
/** Seconds of a yawn. */
export const YAWN_S = 1.8;
/** How far the neck is raised, always. */
const HELD_UP = 0.32;
/** How far it is turned to the side at rest, so that the child sees it from the side as well. */
const REST_WAY = 0.62;
/** A place that moves this fast is crawled to; one that moves faster has jumped. */
const CRAWLS = [0.12, 7];
/** World units for one hump. */
const STRIDE = 0.42;
/** Seconds of one stretch of lying, in which at most one small thing happens. */
const SLOT = 4.4;

const ramp = (from, to, t) => { const q = Math.max(0, Math.min(1, (t - from) / (to - from))); return q * q * (3 - 2 * q); };
/** Up from `a` to `b`, held, and down from `c` to `d`. */
const during = (t, a, b, c, d) => ramp(a, b, t) * (1 - ramp(c, d, t));
/** A swell from `from` to `to` and back. */
const swell = (k, from, to) => (k > from && k < to ? Math.sin((Math.PI * (k - from)) / (to - from)) ** 2 : 0);
const round = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const chance = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Everything that moves it, at rest. */
const rest = () => ({
  up: 1, breath: 0, hump: 0, chest: 0, lift: 0, stretch: 0, neck: 0, pitch: 0, yaw: 0, roll: 0, jaw: 0, shut: 0, nose: 0, tail: 0,
  flipL: 0, flipR: 0, sweepL: 0, sweepR: 0, hind: 0,
});

/** One hump of the way, `k` from 0 to 1 through it, as strong as `much`. */
function crawl(p, k, much) {
  p.hump += 0.27 * swell(k, -0.05, 0.55) * much;
  p.lift += 0.035 * swell(k, 0.1, 0.65) * much;
  p.chest += 0.16 * swell(k, 0.3, 0.85) * much;
  p.stretch += 0.02 * swell(k, 0.35, 0.9) * much;
  p.neck -= 0.1 * swell(k, 0.35, 0.9) * much;
  // the fore flippers reach ahead, then push back and down
  const reach = swell(k, 0, 0.5) - swell(k, 0.45, 1);
  p.sweepL -= 0.05 * reach * much;
  p.sweepR -= 0.05 * reach * much;
  p.flipL += 0.3 * swell(k, 0.05, 0.4) * much;
  p.flipR += 0.3 * swell(k, 0.05, 0.4) * much;
  p.tail += 0.1 * Math.sin(k * Math.PI * 2) * much;
}

/** The great yawn: the head up, the mouth wide open, the eyes squeezed shut. */
function yawn(p, t) {
  const up = during(t, 0, 0.45, 1.25, 1.7);
  const open = during(t, 0.2, 0.6, 1.1, 1.4);
  p.neck += 0.3 * up;
  p.pitch -= 0.26 * up;
  p.chest += 0.1 * up;
  p.breath += 0.05 * up;
  p.jaw = Math.max(p.jaw, open);
  p.nose -= 0.55 * open;
  p.shut = Math.max(p.shut, open > 0.25 ? 1 : 0);
  p.flipL += 0.12 * up;
  p.flipR += 0.12 * up;
  p.roll += Math.sin(t * 24) * 0.09 * during(t, 1.35, 1.45, 1.65, 1.8);
}

/** Lying: breathing, blinking, and now and then one small thing. */
function lie(p, t, calm, seed) {
  p.breath = Math.sin(t * 1.5 + seed) * 0.022;
  if (calm) return;
  p.shut = (t + seed * 1.7) % 4.3 < 0.13 ? 1 : 0;
  p.nose += Math.sin(t * 1.5 + seed - 0.6) * 0.04;
  const at = t / SLOT + seed * 0.37;
  const n = Math.floor(at);
  const e = during(at - n, 0.08, 0.28, 0.68, 0.88);
  const pick = Math.floor(chance(3.3 + seed, n) * 6);
  const side = chance(8.1 + seed, n) < 0.5 ? -1 : 1;
  if (pick === 0) {
    // looks round
    p.yaw += side * 0.5 * e;
    p.neck += 0.1 * e;
  } else if (pick === 1) {
    // dozes off, the head sinking
    p.neck -= 0.2 * e;
    p.pitch += 0.22 * e;
    if (e > 0.35) p.shut = 1;
  } else if (pick === 2) {
    // snorts its nostrils open
    const snort = during(at - n, 0.2, 0.25, 0.45, 0.55);
    p.nose += Math.sin(t * 30) * 0.22 * snort;
    p.pitch += 0.1 * snort;
  } else if (pick === 3) {
    // scratches its side with its claws
    const key = side < 0 ? 'L' : 'R';
    p[`flip${key}`] += (0.55 + Math.sin(t * 17) * 0.22) * e;
    p[`sweep${key}`] += (0.45 + Math.cos(t * 17) * 0.18) * e;
    p.yaw += side * 0.2 * e;
    if (e > 0.6) p.shut = 1;
  } else if (pick === 4) {
    // stirs its hind end
    p.hump += 0.1 * e;
    p.hind += Math.sin(t * 6) * 0.3 * e;
  }
}

/** @param {Record<string, any>} bone */
function apply(bone, p, way, rests) {
  for (const [name, , at] of ELEPHANT_BONES) {
    const b = bone[name];
    b.rotation.set(0, 0, 0);
    b.scale.set(1, 1, 1);
    b.position.fromArray(rests[name] ?? at);
  }
  bone.root.rotation.y = way;
  bone.root.scale.set(...BULK);
  bone.mid.position.y += p.lift;
  bone.hips.rotation.x = p.hump;
  bone.tail.rotation.set(-p.hump * 0.75, p.tail, 0);
  bone.chest.rotation.x = -p.chest;
  bone.chest.position.z += p.stretch;
  bone.chest.scale.set(1 + p.breath * 0.7, 1 + p.breath, 1);
  // it holds its head up off the ice, and level: the face is what a child looks for
  bone.neck.rotation.x = -HELD_UP * p.up - p.neck;
  bone.head.rotation.set(HELD_UP * 0.85 * p.up + p.pitch + p.chest * 0.6, p.yaw, p.roll, 'YXZ');
  const open = 1 - p.shut;
  bone.eyes.scale.set(1, Math.max(0.04, open), Math.max(0.3, open));
  bone.lids.scale.setScalar(p.shut > 0.5 ? 1 : 0.001);
  bone.nose.rotation.x = p.nose;
  bone.jaw.rotation.x = p.jaw * 0.85;
  bone.flipL.rotation.set(0, -p.sweepL, -p.flipL);
  bone.flipR.rotation.set(0, p.sweepR, p.flipR);
  bone.hindL.rotation.y = p.hind;
  bone.hindR.rotation.y = p.hind;
}

/**
 * @param {{ preset?: QualityPreset, seed?: number }} [options] `seed`: two of them do not move as one
 */
export function createElephant({ preset = 'balanced', seed = 0 } = {}) {
  const shape = elephantShape(preset);
  const object = new Group();
  object.name = 'sea elephant';
  object.scale.setScalar(SIZE);
  /** Where each bone sits on its parent. */
  const rests = {};
  const bone = {};
  const bones = ELEPHANT_BONES.map(([name, parent, at]) => {
    const b = new Bone();
    b.name = name;
    const under = parent ? ELEPHANT_BONES.find(([n]) => n === parent)[2] : [0, 0, 0];
    rests[name] = at.map((v, i) => v - under[i]);
    b.position.fromArray(rests[name]);
    bone[name] = b;
    if (parent) bone[parent].add(b);
    return b;
  });
  const mesh = new SkinnedMesh(shape.solid, plainMaterial);
  mesh.name = 'sea elephant skin';
  mesh.castShadow = true;
  mesh.add(bone.root);
  mesh.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);
  mesh.bind(skeleton, new Matrix4());
  const ink = new SkinnedMesh(shape.line, actorInk);
  ink.name = 'sea elephant ink';
  ink.userData.ink = true;
  ink.bind(skeleton, new Matrix4());
  mesh.frustumCulled = false;
  ink.frustumCulled = false;
  object.add(mesh, ink);
  object.visible = false;

  let time = 0;
  /** Seconds into the yawn; past its end when it is not yawning. */
  let gape = YAWN_S;
  /** @type {Pose|null} */
  let pose = null;
  /** @type {[number, number]|null} */
  let last = null;
  let way = null;
  let phase = 0;
  let going = 0;

  /** The way it lies at rest: turned to the middle of the floe. */
  const lies = () => (pose && pose.x > 0.1 ? -REST_WAY : REST_WAY);

  function update(dt, calm) {
    if (!pose) return;
    time += dt;
    gape += dt;
    let speed = 0;
    let goes = null;
    if (last && dt > 0) {
      const [dx, dz] = [pose.x - last[0], pose.z - last[1]];
      speed = Math.hypot(dx, dz) / dt;
      // carried by a step back through the air it does not crawl
      if (speed > CRAWLS[0] && speed < CRAWLS[1] && pose.how !== 'held') {
        goes = Math.atan2(dx, dz) - pose.turn;
        if (!calm) phase += Math.hypot(dx, dz) / STRIDE;
      }
    }
    last = [pose.x, pose.z];
    going += ((goes !== null && !calm ? 1 : 0) - going) * Math.min(1, dt * 9);
    const aim = calm || goes === null ? lies() : goes;
    way = way === null ? aim : way + round(way, aim) * Math.min(1, dt * (goes === null ? 3.5 : 11));

    const p = rest();
    lie(p, calm ? 0 : time, calm, seed);
    if (calm) p.breath = Math.sin(time * 1.2) * 0.012;
    if (going > 0.02) {
      p.shut = 0;
      p.yaw *= 1 - going;
      p.neck *= 1 - going;
      p.pitch *= 1 - going;
      // the head comes down as it goes: held high, the skin of the nape would fold
      p.up = 1 - 0.75 * going;
      crawl(p, phase % 1, going);
    }
    // its eyes, and a little its head, go to where something happens
    if (pose.look && !calm && going < 0.3) {
      const to = round(way + pose.turn, Math.atan2(pose.look[0] - pose.x, pose.look[1] - pose.z));
      p.yaw += Math.max(-0.55, Math.min(0.55, to));
      p.shut = 0;
    }
    if (gape < YAWN_S) yawn(p, gape);
    apply(bone, p, way, rests);
  }

  return {
    object,
    bones: bone,
    /** @param {Pose|null} next */
    set(next) {
      pose = next;
      object.visible = Boolean(next);
      if (!next) return;
      object.position.set(next.x, next.y, next.z);
      const [pitch = 0, roll = 0] = next.tilt ?? [];
      object.rotation.set(pitch, next.turn, roll, 'YXZ');
    },
    update,
    yawn() {
      if (gape >= YAWN_S) gape = 0;
    },
    /** Whether it does something that needs every frame. */
    get busy() { return gape < YAWN_S || going > 0.02; },
    dispose() {
      skeleton.dispose();
      object.clear();
    },
  };
}
