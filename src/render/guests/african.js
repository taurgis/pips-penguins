/**
 * @file The African penguin: a white horseshoe round a black face, pink skin over
 * its eyes, one black horseshoe across the chest and black spots under it. It
 * stands very upright with its flippers held off its body. At a tap it brays like
 * a donkey: its chest heaves, bill to the sky, three times. Sources:
 * docs/progress/K2.md.
 */

import { blob, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { both, during, penguinKind } from './stance.js';

/** Its spots, each at an angle from the front and a height: its own, like a fingerprint. */
const SPOTS = [[-0.42, 0.33], [0.18, 0.39], [0.5, 0.27], [-0.12, 0.22], [-0.62, 0.19], [0.36, 0.15], [-0.28, 0.42]];

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.82,
  wide: 0.94,
  profile: STANDING,
  neck: 0.66,
  coat: '#252e47',
  belly: { half: 1.2, low: 0.06, high: 0.62 },
  eye: { y: 0.815, phi: 0.52, r: 0.048, iris: '#d07a48' },
  bill: { y: 0.745, long: 0.16, thick: 0.056, colour: '#22262f', lower: '#353c4a' },
  feet: { colour: '#3d3f4c' },
  tail: { long: 0.11 },
  marks(surface, detail, fine) {
    const cols = Math.max(10, Math.round(22 * fine));
    const rows = Math.max(4, Math.round(7 * fine));
    // The white horseshoe: a white face with the black mask laid back on it.
    const white = surface.patch({
      from: -1.65, to: 1.65, low: () => 0.6, high: (u) => 0.93 - 0.05 * Math.abs(2 * u - 1) ** 2,
      cols, rows, lift: 0.014,
    }, '#fbfdff');
    const mask = surface.patch({
      from: -1.16, to: 1.16,
      low: (u) => 0.6 + 0.1 * Math.abs(2 * u - 1) ** 2,
      high: (u) => 0.868 - 0.075 * Math.abs(2 * u - 1) ** 3,
      cols, rows, lift: 0.022,
    }, '#1d2539');
    // The band across the chest, down along both sides.
    const middle = (u) => 0.5 - 0.3 * Math.abs(2 * u - 1) ** 2.6;
    const band = surface.patch({
      from: -1.34, to: 1.34, low: (u) => middle(u) - 0.033, high: (u) => middle(u) + 0.033,
      cols, rows: 2, lift: 0.022,
    }, '#1d2539');
    const spots = SPOTS.slice(0, fine > 0.5 ? SPOTS.length : 4).map(([phi, y]) => {
      const { p, n } = surface.at(phi, y * look.tall, 0.014 * look.tall);
      return blob({
        c: p, r: [0.019, 0.019, 0.008].map((v) => v * look.tall), seg: detail.tiny,
        rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0],
      }, '#1d2539');
    });
    // The bare pink skin over each eye.
    const pink = [-1, 1].map((side) => {
      const { p, n } = surface.at(0.5 * side, 0.875 * look.tall, 0.022 * look.tall);
      return blob({
        c: p, r: [0.055, 0.024, 0.012].map((v) => v * look.tall), seg: detail.small,
        rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0],
      }, soft('#ff8fa3'));
    });
    return { body: { details: [white, mask, band, ...spots, ...pink] } };
  },
};

const stance = (p) => {
  both(p, 'spread', 0.3);
  p.stretch += 0.015;
};

/** When each bray starts and ends, the last one the longest. */
const BRAYS = [[0.6, 1.5], [1.65, 2.6], [2.8, 4.3]];

/** It feels its bray coming, and brays: in with the chest, then out with the sound. */
function act(p, t) {
  const whole = during(0.15, 4.7, t, 0.45);
  p.pitch -= 0.32 * whole;
  both(p, 'spread', p.spreadL + 0.45 * whole);
  both(p, 'sweep', 0.22 * whole);
  p.footL += 0.05 * during(0.1, 0.45, t, 0.15);
  p.footR += 0.05 * during(0.4, 0.75, t, 0.15);
  for (const [from, to] of BRAYS) {
    const breath = during(from - 0.3, from + 0.1, t, 0.18);
    const out = during(from, to, t, 0.22);
    p.stretch += 0.075 * breath - 0.03 * out;
    p.pitch -= 0.4 * out;
    p.lean -= 0.1 * out;
    p.jaw += out * (0.8 + 0.2 * Math.sin(t * 30));
    p.roll += Math.sin(t * 28) * 0.035 * out;
    both(p, 'spread', p.spreadL + 0.25 * out);
    p.eyes *= 1 - 0.7 * out;
  }
  // Done: it shakes its head.
  const shake = during(4.6, 5.25, t, 0.18);
  p.yaw += Math.sin(t * 24) * 0.34 * shake;
  p.tail += Math.sin(t * 24 + 1) * 0.5 * shake;
}

export const african = penguinKind({
  look,
  seed: 4.3,
  long: 5.4,
  sounds: [[BRAYS[0][0], 'call'], [BRAYS[1][0], 'call'], [BRAYS[2][0], 'call']],
  doings: [['preen', 0.22], ['shuffle', 0.14], ['flap', 0.12], ['stretch', 0.14], ['shake', 0.12]],
  act,
  stance,
});
