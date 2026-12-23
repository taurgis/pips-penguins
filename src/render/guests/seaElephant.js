/**
 * @file The sea elephant: a young southern elephant seal, grey-brown, with big
 * dark eyes and the drooping nose of a bull. It lies on its belly and moves as
 * they do on land, the body humping and reaching forward. It dozes, and at a tap
 * it throws snow over its back with its flippers, as they do with sand, and then
 * rears up and bellows. It comes out of the sea by heaving itself over the edge.
 * Sources: docs/progress/K2.md.
 */

import { blob, soft, tube } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';
import { during, ease, mix } from './stance.js';

/** @typedef {import('./rig.js').Kind} Kind */

const COAT = '#76716f';
const BELLY = '#a8a29c';

/** The coat, paler underneath. @param {number} from @param {number} to heights of the change */
const hide = (from, to) => ({
  ...soft(COAT),
  masks: [{ color: BELLY, w: (x, y) => 1 - Math.max(0, Math.min(1, (y - from) / (to - from))) }],
});

/** A blob whose underside lies flat on the ground. */
const lying = (c, r, seg, spec, shape = null) => blob({
  c, r, seg,
  shape: (v, u) => {
    shape?.(v, u);
    v.y = Math.max(v.y, 0.012 - c[1]);
  },
}, spec);

/** The snow it throws: each clump from beside a flipper to a place on its back. */
const CLUMPS = [
  { side: 1, at: 0.45, to: [0.1, 0.63, -0.12] },
  { side: -1, at: 1.0, to: [-0.15, 0.64, 0.04] },
  { side: 1, at: 1.55, to: [0.08, 0.53, -0.33] },
  { side: -1, at: 2.1, to: [-0.09, 0.49, -0.44] },
  { side: 1, at: 2.65, to: [0.22, 0.61, 0.06] },
];
/** Seconds a clump is in the air. */
const AIR = 0.6;

/** The body it lies on: rear, hind flippers, chest, and the fore flippers. */
function trunk(detail) {
  const flipper = (side) => blob({
    c: [0.39 * side, 0.072, 0.25], r: [0.16, 0.042, 0.11], seg: detail.big, rot: [0, -0.55 * side, -0.24 * side],
  }, soft('#6c625d'));
  const fin = (side) => blob({
    c: [0.09 * side, 0.06, -0.83], r: [0.07, 0.035, 0.17], seg: detail.mid, rot: [0, -0.45 * side, 0],
  }, soft('#6c625d'));
  return [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'hips', in: 'root', pivot: [0, 0.03, 0.04],
      shapes: [lying([0, 0.24, -0.3], [0.31, 0.27, 0.5], detail.big, hide(0.1, 0.3), (v, u) => {
        const taper = 1 - 0.62 * Math.max(0, -u.z) ** 1.4;
        v.x *= taper;
        v.y = v.y * taper - 0.13 * Math.max(0, -u.z) ** 1.4;
      })],
    },
    { name: 'tailfin', in: 'hips', pivot: [0, 0.08, -0.72], shapes: [fin(-1), fin(1)] },
    {
      name: 'chest', in: 'root', pivot: [0, 0.04, -0.14],
      shapes: [lying([0, 0.325, 0.1], [0.37, 0.33, 0.4], detail.big, hide(0.1, 0.34))],
    },
    { name: 'flipL', in: 'chest', pivot: [-0.3, 0.15, 0.22], shapes: [flipper(-1)] },
    { name: 'flipR', in: 'chest', pivot: [0.3, 0.15, 0.22], shapes: [flipper(1)] },
  ];
}

/** Neck and head, with all that is in its face. */
function face(detail) {
  const eye = (side) => [
    blob({ c: [0.125 * side, 0.755, 0.605], r: [0.052, 0.058, 0.032], seg: detail.mid, rot: [0, 0.5 * side, 0] }, '#1d1518'),
    blob({ c: [0.125 * side + 0.022, 0.78, 0.636], r: [0.015, 0.016, 0.008], seg: detail.tiny }, '#ffffff'),
  ];
  const whiskers = [-1, 1].flatMap((side) => [[0.06, 0.645, 0.718], [0.095, 0.63, 0.695]].map(([x, y, z]) => blob({
    c: [x * side, y, z], r: [0.011, 0.011, 0.011], seg: detail.tiny,
  }, INK)));

  return [
    {
      name: 'neck', in: 'chest', pivot: [0, 0.34, 0.24],
      shapes: [blob({ c: [0, 0.5, 0.33], r: [0.25, 0.27, 0.23], seg: detail.big }, hide(0.2, 0.55))],
    },
    {
      name: 'head', in: 'neck', pivot: [0, 0.62, 0.38],
      shapes: [blob({ c: [0, 0.71, 0.45], r: [0.21, 0.19, 0.2], seg: detail.big }, soft(COAT))],
      details: [
        blob({ c: [0, 0.645, 0.6], r: [0.15, 0.1, 0.12], seg: detail.mid }, soft('#988e86')),
        ...whiskers,
      ],
    },
    { name: 'eyes', in: 'head', pivot: [0, 0.755, 0.6], details: [...eye(-1), ...eye(1)] },
    {
      name: 'nose', in: 'head', pivot: [0, 0.7, 0.64],
      shapes: [tube({
        path: [[0, 0.71, 0.61], [0, 0.73, 0.73], [0, 0.69, 0.805], [0, 0.61, 0.825]],
        steps: detail.tube[0] - 1, sides: detail.sides, radius: (t) => 0.082 - 0.026 * t + 0.012 * Math.sin(Math.PI * t),
        color: (t, theta, out) => out.set('#6f625f'),
      })],
      details: [-1, 1].map((side) => blob({
        c: [0.022 * side, 0.562, 0.836], r: [0.016, 0.012, 0.016], seg: detail.tiny,
      }, '#2a2023')),
    },
    {
      name: 'jaw', in: 'head', pivot: [0, 0.62, 0.52],
      details: [
        blob({ c: [0, 0.578, 0.6], r: [0.095, 0.034, 0.1], seg: detail.mid }, soft('#988e86')),
        blob({ c: [0, 0.6, 0.61], r: [0.06, 0.016, 0.075], seg: detail.small }, '#8c2f3c'),
      ],
    },
  ];
}

/** The snow that it throws; each clump is a part of its own. */
function snowClumps(detail) {
  return [
    ...CLUMPS.map((clump, i) => ({
      name: `snow${i}`, in: 'root', pivot: [0, 0.05, 0],
      shapes: [[0, 0, 0, 0.088], [0.075, -0.01, 0.03, 0.058], [-0.06, -0.015, -0.055, 0.05]].map(([x, y, z, r]) => blob({
        c: [x, 0.05 + y, z], r: [r, r * 0.75, r], seg: detail.tiny,
      }, '#f4fbff')),
    })),
  ];
}

/** Lying at an angle to the child, so that its length shows. */
const ANGLE = 0.78;

const rest = () => ({
  x: 0, y: 0, z: 0, turn: ANGLE, tip: 0, breath: 0, hips: 0, chest: 0, forward: 0,
  neck: 0, pitch: 0, yaw: -0.3, roll: 0, jaw: 0, eyes: 1, nose: 0, tail: 0,
  flipL: 0, flipR: 0, sweepL: 0, sweepR: 0,
});

function apply(bone, p) {
  bone.root.position.set(p.x, p.y, p.z);
  bone.root.rotation.set(p.tip, p.turn, 0, 'YXZ');
  bone.hips.rotation.x = p.hips;
  bone.chest.rotation.x = -p.chest;
  bone.chest.position.z += p.forward;
  bone.chest.scale.set(1 + p.breath * 0.6, 1 + p.breath, 1);
  bone.neck.rotation.x = -p.neck;
  bone.head.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ');
  bone.eyes.scale.y = Math.max(0.12, p.eyes);
  bone.nose.rotation.x = p.nose;
  bone.nose.scale.set(1 + Math.abs(p.nose) * 0.2, 1 + Math.abs(p.nose) * 0.2, 1);
  bone.jaw.rotation.x = p.jaw * 0.75;
  bone.tailfin.rotation.y = p.tail;
  // A flipper lifts at its side and sweeps to the back.
  bone.flipL.rotation.set(0, -p.sweepL, -p.flipL);
  bone.flipR.rotation.set(0, p.sweepR, p.flipR);
}

/**
 * One hump of the way over the land: the rear is drawn up, the front reaches
 * out, the belly comes down (kinematics of the northern kind, K2's report).
 * @param {ReturnType<typeof rest>} p @param {number} k 0 to 1 through the hump
 */
function hump(p, k) {
  if (k <= 0 || k >= 1) return;
  p.hips += Math.sin(Math.PI * Math.min(1, k * 1.5)) * 0.24;
  const reach = Math.sin(Math.PI * Math.max(0, (k - 0.25) / 0.75));
  p.chest += reach * 0.2;
  p.forward += reach * 0.09;
  p.neck -= reach * 0.14;
  p.flipL += reach * 0.2;
  p.flipR += reach * 0.2;
  p.sweepL -= reach * 0.35;
  p.sweepR -= reach * 0.35;
}

/** A flipper flicks: down and forward to gather, then up and back. @param {number} k 0 to 1 */
function flick(p, side, k) {
  if (k <= 0 || k >= 1) return;
  const name = side < 0 ? 'L' : 'R';
  const gather = Math.sin(Math.PI * Math.min(1, k / 0.45));
  const throwing = Math.sin(Math.PI * Math.max(0, (k - 0.3) / 0.7));
  p[`sweep${name}`] += -0.5 * gather + 0.85 * throwing;
  p[`flip${name}`] += 1.0 * throwing;
}

/** Seconds of one stretch of dozing, in which at most one small thing happens. */
const SLOT = 4.6;

const chance = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Dozing, and now and then a look round, a yawn, a snort or a scratch. */
function live(p, t, calm) {
  p.breath = Math.sin(t * 1.5) * 0.016;
  if (calm) return;
  p.eyes = 0.3;
  p.nose = Math.sin(t * 1.5 - 0.5) * 0.05;
  const at = t / SLOT + 0.55;
  const n = Math.floor(at);
  const e = during(0.1, 0.85, at - n, 0.2);
  const pick = Math.floor(chance(3.3, n) * 6);
  const side = chance(8.1, n) < 0.5 ? -1 : 1;
  if (pick === 0) {
    // It opens its eyes and looks round.
    p.eyes = mix(p.eyes, 1, e);
    p.neck += 0.14 * e;
    p.yaw += side * 0.55 * e;
  } else if (pick === 1) {
    // A great yawn.
    p.neck += 0.2 * e;
    p.pitch -= 0.35 * e;
    p.jaw += e * e;
    p.eyes *= 1 - 0.7 * e;
  } else if (pick === 2) {
    p.nose += Math.sin(t * 19) * 0.22 * e;
    p.pitch += 0.1 * e;
  } else if (pick === 3) {
    // It scratches its side.
    p[side < 0 ? 'flipL' : 'flipR'] += (0.35 + Math.sin(t * 13) * 0.25) * e;
    p[side < 0 ? 'sweepL' : 'sweepR'] += 0.55 * e;
    p.eyes *= 1 - 0.6 * e;
  } else if (pick === 4) {
    p.hips += 0.1 * e;
    p.tail += Math.sin(t * 7) * 0.5 * e;
  }
}

/** When the bellow begins and ends. */
const BELLOW = [3.55, 5.6];

/** Snow over its back, one flipper and the other, then up and a bellow. */
function act(p, t) {
  const busy = during(0.15, 3.5, t, 0.3);
  p.eyes = mix(0.3, 0.12, busy);
  p.pitch += 0.1 * busy;
  for (const clump of CLUMPS) {
    flick(p, clump.side, (t - clump.at + 0.2) / 0.65);
    p.chest += 0.03 * during(clump.at - 0.2, clump.at + 0.45, t, 0.3);
  }
  p.tail += Math.sin(t * 6) * 0.3 * busy;
  const up = during(BELLOW[0] - 0.3, BELLOW[1] + 0.35, t, 0.6);
  p.eyes = mix(p.eyes, 0.75, up);
  p.chest += 0.3 * up;
  p.neck += 0.42 * up;
  p.pitch -= 0.45 * up;
  p.yaw = mix(p.yaw, -0.45, up);
  p.flipL += 0.12 * up;
  p.flipR += 0.12 * up;
  for (const from of [BELLOW[0], BELLOW[0] + 1.05]) {
    const out = during(from, from + 0.9, t, 0.22);
    p.jaw += out;
    p.nose += (-0.45 + Math.sin(t * 34) * 0.09) * out;
    p.yaw += Math.sin(t * 9) * 0.1 * out;
    p.breath += 0.035 * out;
  }
}

/** Seconds of the way out of the sea, and where it starts: beside its place and under. */
const ARRIVE_S = 3.6;
const SEA = [-1.9, -1.35, 0.3];
const LAND = [-0.55, 0.08];

/** Up out of the water and over the edge, two humps to its place, and a shake. */
function arrive(p, t) {
  const up = ease(0.2, 1.3, t);
  const on = ease(1.45, 2.75, t);
  p.x = mix(mix(SEA[0], LAND[0], up), 0, on);
  p.z = mix(mix(SEA[2], LAND[1], up), 0, on);
  p.y = SEA[1] * (1 - up);
  // It faces where it goes until it is there.
  const way = Math.atan2(-SEA[0], -SEA[2]);
  p.turn = mix(way, ANGLE, ease(2.5, 3.1, t));
  // Its front comes over the edge first.
  p.tip = -0.5 * (1 - ease(0.7, 1.3, t)) * ease(0.2, 0.7, t);
  p.chest += 0.25 * during(0.7, 1.45, t, 0.3);
  p.neck += 0.2 * during(0.6, 1.5, t, 0.3);
  hump(p, (t - 1.4) / 0.65);
  hump(p, (t - 2.05) / 0.65);
  const shake = during(2.8, 3.45, t, 0.15);
  p.yaw += Math.sin(t * 22) * 0.24 * shake;
  p.sweepL += Math.sin(t * 25) * 0.2 * shake;
  p.sweepR -= Math.sin(t * 25) * 0.2 * shake;
  p.tail += Math.sin(t * 25 + 1) * 0.5 * shake;
  p.eyes *= 1 - 0.85 * shake;
}

/** Where each clump of snow is. */
function throwSnow(bone, { what, t, calm }) {
  CLUMPS.forEach((clump, i) => {
    const snow = bone[`snow${i}`];
    const k = (t - clump.at) / AIR;
    if (what !== 'act' || calm || k <= -0.25 || t >= 3.75) {
      snow.scale.setScalar(0);
      return;
    }
    const fly = Math.max(0, Math.min(1, k));
    const from = [0.52 * clump.side, 0.08, 0.3];
    // Over the top: a curve with its handle high above where it began.
    const over = [0.52 * clump.side, 1.05, from[2] * 0.4 + clump.to[2] * 0.6];
    const at = [0, 1, 2].map((n) => (1 - fly) ** 2 * from[n] + 2 * fly * (1 - fly) * over[n] + fly ** 2 * clump.to[n]);
    snow.position.set(at[0], at[1], at[2]);
    // It is scooped up, lies on its back, and melts before it rears up.
    snow.scale.setScalar(ease(-0.25, 0.05, k) * (1 - ease(3.3, 3.75, t)));
  });
}

/** @type {Kind} */
export const seaElephant = {
  long: 6.2,
  sounds: [...CLUMPS.map(({ at }) => /** @type {[number, 'step']} */ ([at, 'step'])), [BELLOW[0], 'grunt'], [BELLOW[0] + 1.05, 'grunt']],
  arrive: { long: ARRIVE_S, from: SEA, sounds: [[0.45, 'splash'], [1.3, 'grunt'], [1.7, 'step'], [2.35, 'step']] },
  build: (detail) => [() => trunk(detail), () => face(detail), () => snowClumps(detail)],
  moves: ({ bone }) => (guest, moment) => {
    const { what, t, calm } = moment;
    const p = rest();
    if (what === 'act') act(p, t);
    else if (what === 'arrive' && t < ARRIVE_S) arrive(p, t);
    else {
      live(p, what === 'arrive' ? 0 : t, calm || what === 'arrive');
      // In calm motion its eyes are open.
      if (calm || what === 'arrive') p.eyes = 1;
    }
    apply(bone, p);
    throwSnow(bone, moment);
  },
};
