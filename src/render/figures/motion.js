/**
 * @file How a penguin moves its limbs in every `how` of contracts.js, from the
 * time, `k`, the lean of the pose and whether it wobbles or is dizzy, alone. The body is placed by the pose
 * (package SW); here are flippers, feet, head, face and eyes, and a rock of a
 * few hundredths that stays inside the balls of `render/swim/body.js`. How the
 * real one moves, with sources: docs/progress/F1.md.
 */

/** @typedef {import('../../contracts.js').Pose['how']} How */

/**
 * Turns in radians, lengths in world units. `sway`: the body rocks, `stretch`: it
 * gets longer. `facePitch`: eyes and beak go down (positive) or up over the head,
 * which keeps its hat where it is. `spread`: a flipper away from the body,
 * `sweep`: to the back (positive) or front. `L` is at -x, `R` at +x.
 */
const REST = {
  sway: 0, bob: 0, stretch: 0, headYaw: 0, headPitch: 0, facePitch: 0, beak: 0, eyes: 1, tail: 0,
  spreadL: 0.22, spreadR: 0.22, sweepL: 0, sweepR: 0, footL: 0, footR: 0, footBack: 0,
};

/** @typedef {typeof REST} Shape */

export const NEUTRAL = /** @type {Readonly<Shape>} */ (Object.freeze(REST));
export const KEYS = /** @type {(keyof Shape)[]} */ (Object.keys(REST));

/** The furthest a flipper stands out from the body, and the furthest it strokes. */
const SPREAD = 0.42;
const STROKE = 0.6;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 before `from`, 1 after `to`, smooth between. */
export const ease = (from, to, x) => {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** Up and down again between `from` and `to`. */
const arch = (from, to, x) => Math.sin(Math.PI * clamp01((x - from) / (to - from)));

/** A number from 0 to 1 that stays the same for the same two. */
function chance(a, b) {
  const v = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Flippers both ways at once. @param {Shape} s @param {'spread'|'sweep'} what @param {number} value */
function both(s, what, value) {
  s[`${what}L`] = value;
  s[`${what}R`] = value;
}

/** Feet that step one after the other. @param {Shape} s */
function step(s, wave, height) {
  s.footL = Math.max(0, wave) * height;
  s.footR = Math.max(0, -wave) * height;
}

/** Where the head turns by itself: held for a while, then quickly somewhere else. */
function gaze(t, seed) {
  const every = 1.9;
  const at = t / every + seed * 0.37;
  const n = Math.floor(at);
  const move = ease(0, 0.2, at - n);
  const to = (i, k) => (chance(seed + k, i) - 0.5);
  return {
    yaw: (to(n - 1, 0) * (1 - move) + to(n, 0) * move) * 1.5,
    pitch: (to(n - 1, 5) * (1 - move) + to(n, 5) * move) * 0.35,
  };
}

/** How far up the face of a standing penguin goes at most. */
const FACE_UP = -0.05;
/** Seconds of one stretch of standing, in which at most one small thing happens. */
const SLOT = 3.4;

/** What a standing penguin does now and then, the one it does most first. */
const DOINGS = /** @type {[string, number][]} */ ([
  ['preen', 0.2], ['shuffle', 0.13], ['flap', 0.12], ['shake', 0.1], ['tail', 0.08], ['call', 0.07],
]);

/** @returns {{ what: string|null, much: number, side: number }} */
function doing(t, seed) {
  const at = t / SLOT + seed * 0.618;
  const n = Math.floor(at);
  let pick = chance(seed, n);
  const what = DOINGS.find(([, share]) => (pick -= share) < 0)?.[0] ?? null;
  const much = ease(0.12, 0.26, at - n) * (1 - ease(0.62, 0.8, at - n));
  return { what, much: what ? much : 0, side: chance(seed + 9, n) < 0.5 ? -1 : 1 };
}

/** @type {Record<string, (s: Shape, t: number, e: number, side: number) => void>} */
const FIDGET = {
  // Nibbling its own side: what penguins do most of all while they stand.
  preen(s, t, e, side) {
    s.facePitch += (0.34 + Math.sin(t * 17) * 0.08) * e;
    s.headYaw = s.headYaw * (1 - e) + side * 1.15 * e;
    const flip = side < 0 ? 'spreadL' : 'spreadR';
    s[flip] += (SPREAD - s[flip]) * e;
    s.beak = Math.abs(Math.sin(t * 9)) * 0.6 * e;
    s.eyes *= 1 - 0.5 * e;
  },
  shuffle(s, t, e) {
    const wave = Math.sin(t * 8) * e;
    s.sway = wave * 0.028;
    step(s, wave, 0.05);
  },
  // Up on its toes, clapping its flippers.
  flap(s, t, e) {
    both(s, 'spread', REST.spreadL + (SPREAD - REST.spreadL) * e);
    both(s, 'sweep', Math.sin(t * 16) * STROKE * 0.8 * e);
    s.stretch = 0.045 * e;
    s.facePitch -= 0.3 * e;
  },
  shake(s, t, e) {
    s.headYaw += Math.sin(t * 27) * 0.45 * e;
    s.eyes = 1 - 0.85 * e;
    s.tail = Math.sin(t * 27 + 1) * 0.3 * e;
  },
  tail(s, t, e) {
    s.tail = Math.sin(t * 21) * 0.8 * e;
  },
  call(s, t, e) {
    s.facePitch -= 0.4 * e;
    s.beak = (0.7 + Math.sin(t * 13) * 0.3) * e;
    s.stretch = 0.04 * e;
  },
};

/** @param {Shape} s */
function blink(s, t, seed) {
  const at = t / 2.9 + chance(seed, 3);
  const closed = arch(0, 0.05, at - Math.floor(at));
  s.eyes *= 1 - 0.9 * closed;
}

/**
 * In a cube of ice: flippers tight, not a feather moves. Only its eyes still blink, and in calm
 * motion not even those.
 * @param {Shape} s @param {number} t @param {number} seed @param {boolean} calm
 */
export function inIce(s, t, seed, calm) {
  Object.assign(s, REST);
  both(s, 'spread', 0.06);
  if (!calm) blink(s, t, seed);
  return s;
}

/** How far the head tips back at most while the body leans forward. */
const HEAD_UP = 0.8;
/** It looks where it goes: the further its body leans, the further its head tips back. */
const lookAhead = (lean) => -Math.min(HEAD_UP, Math.max(0, lean) * 0.55);

/** @type {Record<How, (s: Shape, k: number, t: number, seed: number, calm: boolean, lean: number) => void>} */
const POSES = {
  stand(s, k, t, seed, calm) {
    s.stretch = Math.sin(t * 2.1 + seed * 2) * 0.012;
    if (calm) return;
    const look = gaze(t, seed);
    s.headYaw = look.yaw;
    s.facePitch = look.pitch;
    // From foot to foot, slowly.
    s.sway = Math.sin(t * 1.3 + seed) * 0.018;
    const { what, much, side } = doing(t, seed);
    if (what) FIDGET[what](s, t, much, side);
    // The beak tip is the first thing to stick out of its balls when the face goes up.
    s.facePitch = Math.max(FACE_UP, s.facePitch);
    blink(s, t, seed);
  },

  // Lifted by a finger: flippers out for balance, feet paddling in the air, looking down.
  held(s, k, t, seed, calm) {
    both(s, 'spread', REST.spreadL + (SPREAD - REST.spreadL) * k);
    s.facePitch = 0.4 * k;
    s.eyes = 1 + 0.2 * k;
    s.footBack = 0.3 * k;
    if (calm) return;
    s.sweepL = Math.sin(t * 13 + seed) * 0.32 * k;
    s.sweepR = -s.sweepL;
    step(s, Math.sin(t * 11 + seed) * k, 0.07);
    s.sway = Math.sin(t * 4.3 + seed) * 0.05 * k;
    s.beak = Math.max(0, Math.sin(t * 5 + seed)) * 0.6 * k;
    blink(s, t, seed);
  },

  // Flops down, toboggans with its flippers out and pushing feet, and gets up.
  belly(s, k, t, seed, calm, lean) {
    const lie = ease(0, 0.18, k) * (1 - ease(0.82, 1, k));
    s.headPitch = lookAhead(lean);
    // And its face slides up over its head, so that its eyes and beak are seen.
    s.facePitch = -0.34 * Math.min(1, Math.max(0, lean));
    s.footBack = lie;
    both(s, 'spread', REST.spreadL + (SPREAD - REST.spreadL) * lie);
    both(s, 'sweep', 0.4 * lie);
    if (calm) return;
    // Pushing with one foot and then the other, and rowing a little with the flippers.
    const push = ease(0.16, 0.28, k) * (1 - ease(0.68, 0.8, k));
    const wave = Math.sin(k * 24 + seed) * push;
    step(s, wave, 0.085);
    // the flippers paddle hard, one forward while the other goes back
    const row = Math.sin(k * 15 + seed) * 0.3 * push;
    s.sweepL = s.sweepL * (1 - 0.4 * push) + row;
    s.sweepR = s.sweepR * (1 - 0.4 * push) - row;
    s.tail = Math.sin(k * 20 + seed) * 0.6 * push;
    s.sway = wave * 0.03;
    // It flaps once to get back on its feet.
    both(s, 'sweep', s.sweepL - arch(0.8, 1, k) * STROKE);
    s.stretch = -arch(0.86, 1, k) * 0.07;
  },

  // Peers over the edge, then goes in head first, as smooth as it can.
  dive(s, k, t, seed, calm) {
    const peek = arch(0, 0.3, k);
    const flat = ease(0.25, 0.75, k);
    s.stretch = -0.09 * peek + 0.05 * flat;
    s.facePitch = 0.45 * peek - 0.15 * flat;
    both(s, 'spread', REST.spreadL + (SPREAD - REST.spreadL) * peek * (1 - flat) - 0.08 * flat);
    both(s, 'sweep', STROKE * 0.66 * flat);
    s.footBack = flat;
    if (!calm) s.beak = 0.5 * peek;
  },

  // Flies under water with its flippers, feet behind to steer.
  swim(s, k, t, seed, calm, lean) {
    const stroke = calm ? Math.sin(t * 3 + seed) * 0.12 : Math.sin(t * 8.5 + seed) * STROKE;
    s.headPitch = lookAhead(lean);
    // And its face slides up over its head, so that its eyes and beak are seen.
    s.facePitch = -0.34 * Math.min(1, Math.max(0, lean));
    s.footBack = 1;
    both(s, 'spread', SPREAD);
    both(s, 'sweep', stroke);
    if (calm) return;
    s.tail = Math.sin(t * 3 + seed) * 0.25;
    s.headYaw = Math.sin(t * 0.9 + seed * 3) * 0.25;
    blink(s, t, seed);
  },

  // Porpoising: one bow out of the water and in again, flippers flat along its sides.
  leap(s, k, t, seed, calm, lean) {
    s.headPitch = lookAhead(lean);
    s.footBack = 1;
    both(s, 'spread', 0.3);
    both(s, 'sweep', 0.35 + 0.25 * ease(0, 0.4, k));
    s.eyes = 1 - 0.6 * arch(0.2, 0.8, k);
    if (!calm) s.beak = 0.5 * arch(0, 0.5, k);
  },
};

/**
 * Keeping its balance on ice that tips: flippers out and rowing, one forward while the other goes
 * back, small quick steps and wide eyes, as penguins do on a slippery slope.
 * @param {Shape} s @param {number} much 0 to 1
 */
function wobbling(s, much, t, seed) {
  const out = REST.spreadL + (SPREAD - REST.spreadL) * (0.75 + 0.25 * Math.sin(t * 6 + seed));
  s.spreadL += (out - s.spreadL) * much;
  s.spreadR += (out - s.spreadR) * much;
  const row = Math.sin(t * (9 + chance(seed, 5) * 2) + seed * 4) * STROKE * 0.85;
  s.sweepL += (row - s.sweepL) * much;
  s.sweepR += (-row - s.sweepR) * much;
  const wave = Math.sin(t * 10 + seed) * much;
  s.footL = Math.max(0, wave) * 0.06 + s.footL * (1 - much);
  s.footR = Math.max(0, -wave) * 0.06 + s.footR * (1 - much);
  s.tail = Math.sin(t * 8 + seed) * 0.5 * much + s.tail * (1 - much);
  s.sway = Math.sin(t * 8 + seed * 2) * 0.03 * much + s.sway * (1 - much);
  s.headYaw *= 1 - much;
  s.facePitch *= 1 - much;
  s.eyes += (1.2 - s.eyes) * much;
  s.beak = Math.max(s.beak, 0.6 * much);
}

/** After a fall: the head goes round and the eyes are half shut. @param {Shape} s @param {number} much 0 to 1 */
function dazed(s, much, t) {
  s.headYaw += (Math.sin(t * 4) * 0.4 - s.headYaw) * much;
  s.facePitch += (Math.max(FACE_UP, Math.cos(t * 4) * 0.16) - s.facePitch) * much;
  s.eyes += (0.35 - s.eyes) * much;
  s.beak += (0.25 - s.beak) * much;
}

/**
 * @param {Shape} out
 * @param {How} how @param {number} k @param {number} t seconds @param {number} seed who
 * @param {boolean} [calm] @param {number} [lean] the pitch of the pose
 * @param {{ wobble?: number, dizzy?: number }} [pose] what else the pose says; calm motion has neither
 * @returns {Shape} `out`
 */
export function shapeOf(out, how, k, t, seed, calm = false, lean = 0, { wobble = 0, dizzy = 0 } = {}) {
  Object.assign(out, NEUTRAL);
  POSES[how](out, clamp01(k), t, seed, calm, lean);
  if (!calm && wobble > 0) wobbling(out, clamp01(wobble), t, seed);
  if (!calm && dizzy > 0) dazed(out, clamp01(dizzy), t);
  return out;
}
