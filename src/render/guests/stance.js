/**
 * @file How a penguin of the colony holds itself: a few numbers, how they are put
 * on its bones, and what every species does with them. It lives its day (stands,
 * looks about, preens, shuffles, flaps) and comes out of the sea; what only its
 * species does is in its own file, as more numbers on top of these.
 */

import { birdLimbs, birdTrunk } from './bird.js';

/** @typedef {import('./bird.js').Look} Look */
/** @typedef {import('./rig.js').Kind} Kind */

/**
 * Turns in radians, lengths as parts of its height. `x y z`, `turn`: where it
 * stands and where it faces. `tip`: the whole of it leans forward, `drop`: and
 * goes down with it. `lean`: the body bends at the hips. `pitch`: the head looks
 * down. `spread`: a flipper away from the body, `sweep`: to the back. `crest` is
 * for those that have one.
 */
export const REST = Object.freeze({
  x: 0, y: 0, z: 0, turn: 0, tip: 0, drop: 0, lean: 0, sway: 0, stretch: 0,
  yaw: 0, pitch: 0, roll: 0, jaw: 0, eyes: 1, tail: 0, crest: 0,
  spreadL: 0.16, spreadR: 0.16, sweepL: 0, sweepR: 0, footL: 0, footR: 0, backL: 0, backR: 0,
});
/** @typedef {{ -readonly [K in keyof typeof REST]: number }} Pose */

export const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const mix = (a, b, k) => a + (b - a) * k;
/** 0 before `from`, 1 after `to`, smooth between. */
export const ease = (from, to, x) => {
  const k = clamp((x - from) / (to - from));
  return k * k * (3 - 2 * k);
};
/** Up at `from`, held, and down again by `to`, each way in `ramp` seconds. */
export const during = (from, to, x, ramp = 0.3) => ease(from, from + ramp, x) * (1 - ease(to - ramp, to, x));
/** Up and down again between `from` and `to`. */
export const arch = (from, to, x) => Math.sin(Math.PI * clamp((x - from) / (to - from)));

/** Both flippers at once. @param {Pose} p @param {'spread'|'sweep'} what */
export function both(p, what, value) {
  p[`${what}L`] = value;
  p[`${what}R`] = value;
}

/** A crouch, a leap with both feet together and a give at the knees, from `a` to `b` seconds. */
export function hop(p, t, a, b, { from = [0, 0], to = from, high }) {
  const k = clamp((t - a) / (b - a));
  if (t >= a && t <= b) {
    p.x = mix(from[0], to[0], k);
    p.y = mix(from[1], to[1], k) + 4 * high * k * (1 - k);
    both(p, 'sweep', 0.45 * arch(a, b, t));
    both(p, 'spread', REST.spreadL + 0.7 * arch(a, b, t));
  }
  p.stretch += 0.08 * arch(a - 0.02, a + 0.3, t) - 0.11 * (arch(a - 0.28, a + 0.04, t) + arch(b - 0.04, b + 0.3, t));
}

/** Rocking from foot to foot, the tail sweeping along: how a penguin walks. */
export function waddle(p, phase, much = 1) {
  const wave = Math.sin(phase);
  p.sway += wave * 0.1 * much;
  p.footL += Math.max(0, wave) * 0.07 * much;
  p.footR += Math.max(0, -wave) * 0.07 * much;
  p.y += Math.abs(wave) * 0.012 * much;
  p.spreadL += 0.18 * much;
  p.spreadR += 0.18 * much;
  p.tail += wave * 0.45 * much;
  p.pitch += 0.1 * much;
}

/** A number from 0 to 1 that stays the same for the same two. */
function chance(a, b) {
  const v = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Where the head turns by itself: held for a while, then quickly somewhere else. */
function gaze(p, t, seed) {
  const at = t / 2.2 + seed * 0.37;
  const n = Math.floor(at);
  const move = ease(0, 0.2, at - n);
  const to = (i, k) => chance(seed + k, i) - 0.5;
  p.yaw += mix(to(n - 1, 0), to(n, 0), move) * 1.3;
  p.pitch += mix(to(n - 1, 5), to(n, 5), move) * 0.25;
}

/** @typedef {(p: Pose, t: number, much: number, side: number) => void} Fidget */

/** What any penguin does now and then while it stands. @type {Record<string, Fidget>} */
const FIDGETS = {
  preen(p, t, e, side) {
    p.pitch += (0.55 + Math.sin(t * 17) * 0.07) * e;
    p.yaw = mix(p.yaw, side * 1.1, e);
    p[side < 0 ? 'spreadL' : 'spreadR'] += 0.34 * e;
    p.jaw += Math.abs(Math.sin(t * 9)) * 0.35 * e;
    p.eyes *= 1 - 0.55 * e;
  },
  flap(p, t, e) {
    both(p, 'spread', REST.spreadL + 0.75 * e);
    both(p, 'sweep', Math.sin(t * 15) * 0.45 * e);
    p.stretch += 0.04 * e;
    p.pitch -= 0.2 * e;
  },
  shake(p, t, e) {
    p.yaw += Math.sin(t * 26) * 0.35 * e;
    p.tail += Math.sin(t * 26 + 1) * 0.4 * e;
    p.eyes *= 1 - 0.8 * e;
  },
  // A few steps on the spot, turning a little.
  shuffle(p, t, e, side) {
    waddle(p, t * 9, e * 0.75);
    p.turn += side * 0.45 * e;
  },
  stretch(p, t, e) {
    p.stretch += 0.05 * e;
    p.pitch -= 0.45 * e;
    both(p, 'sweep', 0.5 * e);
    both(p, 'spread', REST.spreadL + 0.35 * e);
  },
};

/** Seconds of one stretch of standing, in which at most one small thing happens. */
const SLOT = 3.6;

/**
 * Its day. @param {Pose} p @param {number} t @param {boolean} calm only a breath is left
 * @param {number} seed who @param {[string|Fidget, number][]} doings what, and in which share of the slots
 */
export function live(p, t, calm, seed, doings) {
  p.stretch += Math.sin(t * 2.1 + seed) * 0.011;
  if (calm) return;
  gaze(p, t, seed);
  p.sway += Math.sin(t * 1.3 + seed) * 0.014;
  const at = t / SLOT + seed * 0.618;
  const n = Math.floor(at);
  let pick = chance(seed, n);
  const what = doings.find(([, share]) => (pick -= share) < 0)?.[0];
  if (what) {
    const much = during(0.12, 0.82, at - n, 0.16);
    const side = chance(seed + 9, n) < 0.5 ? -1 : 1;
    (typeof what === 'string' ? FIDGETS[what] : what)(p, t, much, side);
  }
  const blink = t / 2.9 + chance(seed, 3);
  p.eyes *= 1 - 0.9 * arch(0, 0.06, blink - Math.floor(blink));
}

/** Seconds of the way out of the sea on to the island. */
export const ARRIVE_S = 3;
const LEAP = [0.3, 1.55];

/** Where the sea is for somebody who arrives: beside its place, a little to the front, and deep
 *  enough that no crest shows above water that stands a little below the ice. */
export const seaBeside = (tall) => [-1.7 * tall, -1.2 * tall - 0.35, 0.55 * tall];

/**
 * It leaps out of the sea, lands on its feet, shakes the water off and turns to
 * the child. @param {Pose} p @param {number} t @param {number} tall
 */
export function arrive(p, t, tall) {
  const [fx, fy, fz] = seaBeside(tall).map((v) => v / tall);
  const k = clamp((t - LEAP[0]) / (LEAP[1] - LEAP[0]));
  const flying = 1 - ease(0.7, 1, k);
  p.x = fx * (1 - k);
  p.z = fz * (1 - k);
  // Out of the water and down on to the ice.
  p.y = fy * (1 - k) + 2.6 * k * (1 - k);
  p.turn = Math.atan2(-fx, -fz) * (1 - ease(1.9, 2.5, t));
  p.tip = 0.95 * flying;
  both(p, 'sweep', 0.5 * flying);
  both(p, 'spread', REST.spreadL + 0.7 * during(1.1, 2.05, t, 0.2));
  p.backL = 0.12 * flying;
  p.backR = p.backL;
  // Down it gives at the knees, then it shakes itself.
  p.stretch -= 0.13 * arch(LEAP[1] - 0.05, LEAP[1] + 0.35, t);
  const shake = during(1.8, 2.65, t, 0.15);
  p.yaw += Math.sin(t * 22) * 0.38 * shake;
  p.tail += Math.sin(t * 22 + 1) * 0.6 * shake;
  p.sway += Math.sin(t * 22) * 0.05 * shake;
  p.eyes *= 1 - 0.85 * shake;
}

/**
 * Put a pose on the bones of one penguin.
 * @param {Record<string, any>} bone @param {Pose} p @param {number} tall
 */
export function apply(bone, p, tall) {
  bone.root.position.set(p.x * tall, p.y * tall, p.z * tall);
  bone.root.rotation.y = p.turn;
  bone.tip.rotation.x = p.tip;
  bone.tip.position.y -= p.drop * tall;
  bone.body.rotation.set(p.lean, 0, p.sway);
  const thin = 1 - p.stretch * 0.4;
  bone.body.scale.set(thin, 1 + p.stretch, thin);
  bone.head.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ');
  bone.eyes.scale.y = Math.max(0.1, p.eyes);
  bone.bill.rotation.x = -p.jaw * 0.14;
  bone.jaw.rotation.x = p.jaw * 0.5;
  bone.flipL.rotation.set(p.sweepL, 0, -p.spreadL);
  bone.flipR.rotation.set(p.sweepR, 0, p.spreadR);
  bone.tail.rotation.y = p.tail;
  for (const side of ['L', 'R']) {
    const foot = bone[`foot${side}`];
    const up = p[`foot${side}`];
    foot.position.y += up * tall;
    foot.position.z -= p[`back${side}`] * tall;
    foot.rotation.x = -up * 2.5 + p[`back${side}`] * 2;
  }
}

/**
 * A kind of penguin from how it looks and what only it does.
 * @param {object} spec
 * @param {Look} spec.look
 * @param {number} spec.seed
 * @param {number} spec.long seconds of its act
 * @param {Kind['sounds']} spec.sounds of its act
 * @param {[string|Fidget, number][]} spec.doings of its day
 * @param {(p: Pose, t: number) => void} spec.act what it does at a tap; it ends as it began
 * @param {(p: Pose) => void} [spec.stance] how this species always holds itself
 * @param {(detail: any, preset: import('../../contracts.js').QualityPreset) => import('./rig.js').Part[]} [spec.props]
 *   what it has with it
 * @param {(rig: Parameters<Kind['moves']>[0], moment: import('./rig.js').Moment, p: Pose) => void} [spec.handle]
 *   moves what it has with it, after its own bones
 * @returns {Kind & { look: Look }}
 */
export function penguinKind({ look, seed, long, sounds, doings, act, stance, props, handle }) {
  return {
    look,
    long,
    sounds,
    arrive: {
      long: ARRIVE_S,
      from: seaBeside(look.tall),
      sounds: [[LEAP[0], 'splash'], [LEAP[1], 'hop'], [1.9, 'splash']],
    },
    build: (detail, preset) => [
      () => birdTrunk(look, detail, preset),
      () => birdLimbs(look, detail),
      () => props?.(detail, preset) ?? [],
    ],
    moves: (rig) => (bone, moment) => {
      const { what, t, calm } = moment;
      const p = { ...REST };
      stance?.(p);
      if (what === 'act') act(p, t);
      else if (what === 'arrive' && t < ARRIVE_S) arrive(p, t, look.tall);
      else live(p, what === 'arrive' ? 0 : t, calm || what === 'arrive', seed, doings);
      apply(bone, p, look.tall);
      handle?.(rig, moment, p);
    },
  };
}
