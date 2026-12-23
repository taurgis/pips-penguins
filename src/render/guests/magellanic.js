/**
 * @file The Magellanic penguin: two black bands across the chest, a broad white
 * band from over the eye to under the chin, and pink skin before the eyes. It
 * lives in a burrow. At a tap it turns to its own, digs with its feet so that
 * the earth flies, turns about and looks into it. Sources: docs/progress/K2.md.
 */

import { blob, soft } from '../engine/geo.js';
import { joints, STANDING } from './bird.js';
import { both, during, ease, mix, penguinKind, waddle } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.9,
  wide: 1.02,
  profile: STANDING,
  neck: 0.66,
  coat: '#2d2f3f',
  belly: { half: 1.2, low: 0.06, high: 0.65 },
  eye: { y: 0.822, phi: 0.56, r: 0.048, iris: '#c5653a' },
  bill: { y: 0.752, long: 0.16, thick: 0.055, colour: '#262a35', lower: '#3b4150' },
  feet: { colour: '#c9928e' },
  tail: { long: 0.13 },
  marks(surface, detail, fine) {
    const cols = Math.max(10, Math.round(22 * fine));
    const rows = Math.max(4, Math.round(7 * fine));
    // A broad white band: a white face with a narrow black mask on it.
    const white = surface.patch({
      from: -1.82, to: 1.82, low: () => 0.62, high: (u) => 0.945 - 0.045 * Math.abs(2 * u - 1) ** 2,
      cols, rows, lift: 0.014,
    }, '#fbfdff');
    const mask = surface.patch({
      from: -1.12, to: 1.12,
      low: (u) => 0.695 + 0.06 * Math.abs(2 * u - 1) ** 2,
      high: (u) => 0.87 - 0.06 * Math.abs(2 * u - 1) ** 3,
      cols, rows, lift: 0.022,
    }, '#1c2234');
    // One band about the throat, one as a horseshoe below it.
    const collar = surface.patch({
      from: -1.5, to: 1.5, low: () => 0.565, high: () => 0.645, cols, rows: 2, lift: 0.022,
    }, '#1c2234');
    const middle = (u) => 0.445 - 0.27 * Math.abs(2 * u - 1) ** 2.6;
    const band = surface.patch({
      from: -1.34, to: 1.34, low: (u) => middle(u) - 0.035, high: (u) => middle(u) + 0.035,
      cols, rows: 2, lift: 0.022,
    }, '#1c2234');
    const skin = [-1, 1].map((side) => {
      const { p, n } = surface.at(0.3 * side, 0.805 * look.tall, 0.026 * look.tall);
      return blob({
        c: p, r: [0.05, 0.026, 0.012].map((v) => v * look.tall), seg: detail.small,
        rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), side * 0.3],
      }, soft('#f6a0aa'));
    });
    return { body: { details: [white, mask, collar, band, ...skin] } };
  },
};

/** The mound of its burrow, beside it: where its middle is, and its radius. */
const BURROW = [0.94, 0, -0.1];
const ROUND = 0.34;
/** The clods, each thrown a little other than the last. */
const CLODS = 6;

function burrow(detail) {
  const { tall } = joints(look);
  const at = (x, y, z) => [(BURROW[0] + x) * tall, y * tall, (BURROW[2] + z) * tall];
  // Flat underneath: what would go into the ground is laid on it.
  const onGround = (lift) => (v) => { v.y = Math.max(v.y, -lift); };
  const mound = blob({
    c: at(0, 0.02, 0), r: [ROUND, 0.34, ROUND].map((v) => v * tall), seg: detail.mid, shape: onGround(0.015 * tall),
  }, soft('#9a7452'));
  const hole = blob({
    c: at(-0.13, 0.12, 0.27), r: [0.14, 0.12, 0.08].map((v) => v * tall), seg: detail.mid, shape: onGround(0.11 * tall),
    rot: [-0.3, -0.4, 0],
  }, '#2b1d14');
  // Battery saver has one tuft, and its clods are fewer.
  const few = detail.level === 0;
  const tuft = [[0.02, 0.34, -0.06], [-0.2, 0.28, 0.02], [0.2, 0.27, -0.1]].slice(0, few ? 1 : 3).map(([x, y, z]) => blob({
    c: at(x, y, z), r: [0.09, 0.07, 0.08].map((v) => v * tall), seg: detail.small,
  }, soft('#8a9a5b')));
  const clods = Array.from({ length: few ? 3 : CLODS }, (_, i) => ({
    name: `clod${i}`, pivot: [0, 0.04 * tall, 0],
    details: [blob({ c: [0, 0.04 * tall, 0], r: [0.06, 0.05, 0.06].map((v) => v * tall), seg: detail.tiny }, soft('#8a6444'))],
  }));
  return [{ name: 'burrow', pivot: [0, 0, 0], shapes: [mound, ...tuft], details: [hole] }, ...clods];
}

const DIG = [1.0, 3.0];
/** Where it stands to dig and to look in: before the mouth, and facing it. */
const FRONT = [0.34, 0.16];
const AWAY = Math.atan2(BURROW[0] - 0.13 - FRONT[0], BURROW[2] + 0.27 - FRONT[1]);

/** How often its feet have scraped by now, and each clod's share of it. */
function handle({ bone }, { what, t, calm }) {
  const tall = look.tall;
  for (let i = 0; i < CLODS; i += 1) {
    const clod = bone[`clod${i}`];
    if (!clod) continue;
    const k = (t - DIG[0] - 0.15 - i * 0.27) / 0.6;
    if (what !== 'act' || calm || k <= 0 || k >= 1.5) {
      clod.scale.setScalar(0);
      continue;
    }
    // From its feet, up and back, away from the burrow.
    const fly = Math.min(1, k);
    const side = (i % 2 ? 1 : -1) * 0.14;
    const from = [FRONT[0], 0, FRONT[1]];
    const back = [-Math.sin(AWAY), 0, -Math.cos(AWAY)];
    const x = from[0] + back[0] * (0.2 + 0.42 * fly) + back[2] * side;
    const z = from[2] + back[2] * (0.2 + 0.42 * fly) - back[0] * side;
    clod.position.set(x * tall, 0.04 * tall + 4 * 0.27 * tall * fly * (1 - fly), z * tall);
    clod.scale.setScalar(ease(0, 0.15, k) * (1 - ease(1.05, 1.5, k)));
  }
}

/** To the burrow, dig, look in, and home again. */
function act(p, t) {
  const go = ease(0.3, 1.0, t);
  const home = ease(5.0, 5.7, t);
  p.x = mix(0, FRONT[0], go) * (1 - home);
  p.z = mix(0, FRONT[1], go) * (1 - home);
  const there = ease(0.05, 0.45, t);
  p.turn = mix(0, AWAY, there);
  // Home it walks facing where it goes, and turns to the child at the end.
  p.turn = mix(p.turn, Math.atan2(-FRONT[0], -FRONT[1]), ease(4.45, 5.2, t));
  p.turn = mix(p.turn, 0, ease(5.65, 6.05, t));
  waddle(p, t * 12, during(0.1, 1.1, t, 0.15) + during(4.75, 5.95, t, 0.15));
  // Digging: bent over, one foot after the other kicked back.
  const dig = during(DIG[0], DIG[1], t, 0.3);
  p.lean += 0.45 * dig;
  p.pitch += 0.35 * dig;
  const kick = Math.sin((t - DIG[0]) * 11.6);
  p.backL += Math.max(0, kick) * 0.13 * dig;
  p.backR += Math.max(0, -kick) * 0.13 * dig;
  p.footL += Math.max(0, kick) * 0.07 * dig;
  p.footR += Math.max(0, -kick) * 0.07 * dig;
  p.sway += kick * 0.07 * dig;
  both(p, 'spread', p.spreadL + 0.45 * dig);
  // And a look inside, its head to one side and then the other.
  const peek = during(3.1, 4.75, t, 0.4);
  p.lean += 0.6 * peek;
  p.pitch += 0.15 * peek;
  p.roll += Math.sin((t - 3.3) * 4.2) * 0.45 * peek;
  p.tail += Math.sin(t * 16) * 0.4 * peek;
}

export const magellanic = penguinKind({
  look,
  seed: 7.4,
  long: 6.2,
  sounds: [[0.3, 'step'], [1.15, 'step'], [1.7, 'step'], [2.25, 'step'], [3.5, 'call'], [5.2, 'step']],
  doings: [['preen', 0.2], ['shuffle', 0.2], ['flap', 0.1], ['stretch', 0.1], ['shake', 0.14]],
  act,
  props: burrow,
  handle,
});
