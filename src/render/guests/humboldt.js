/**
 * @file The Humboldt penguin: one broad black band across the chest, a thin white
 * line from over the eye to under the chin, and bare pink skin round a heavy
 * bill. It stands leaning forward. At a tap it is too warm: it holds its
 * flippers out, pants, and its pink patches flush deeper. Sources:
 * docs/progress/K2.md.
 */

import { blob, soft, tube } from '../engine/geo.js';
import { joints, STANDING } from './bird.js';
import { both, during, penguinKind } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.91,
  profile: STANDING,
  neck: 0.66,
  coat: '#343b4a',
  belly: { half: 1.2, low: 0.06, high: 0.62 },
  eye: { y: 0.825, phi: 0.55, r: 0.048, iris: '#d4703c' },
  bill: { y: 0.748, long: 0.19, thick: 0.064, colour: '#4a4648', lower: '#5d5558', droop: 0.02 },
  feet: { colour: '#6d5a62' },
  tail: { long: 0.12 },
  marks(surface, detail, fine) {
    const cols = Math.max(10, Math.round(22 * fine));
    const rows = Math.max(4, Math.round(7 * fine));
    // A thin white line: a white face with a wide black mask laid back on it.
    const white = surface.patch({
      from: -1.75, to: 1.75, low: () => 0.6, high: (u) => 0.918 - 0.04 * Math.abs(2 * u - 1) ** 2,
      cols, rows, lift: 0.014,
    }, '#fbfdff');
    const mask = surface.patch({
      from: -1.48, to: 1.48,
      low: (u) => 0.655 + 0.05 * Math.abs(2 * u - 1) ** 2,
      high: (u) => 0.885 - 0.055 * Math.abs(2 * u - 1) ** 3,
      cols, rows, lift: 0.022,
    }, '#20283a');
    const middle = (u) => 0.5 - 0.3 * Math.abs(2 * u - 1) ** 2.6;
    const band = surface.patch({
      from: -1.36, to: 1.36, low: (u) => middle(u) - 0.06, high: (u) => middle(u) + 0.06,
      cols, rows: 2, lift: 0.022,
    }, '#20283a');
    const spots = [[-0.3, 0.3], [0.4, 0.22], [0.1, 0.36]].slice(0, fine > 0.5 ? 3 : 1).map(([phi, y]) => {
      const { p, n } = surface.at(phi, y * look.tall, 0.014 * look.tall);
      return blob({
        c: p, r: [0.016, 0.016, 0.008].map((v) => v * look.tall), seg: detail.tiny,
        rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0],
      }, '#20283a');
    });
    // Bare skin at the root of the bill, up to before the eyes.
    const skin = tube({
      path: [-1, -0.5, 0, 0.5, 1].map((k) => surface.at(k * 0.4, (0.778 - 0.052 * Math.abs(k)) * look.tall, 0.02 * look.tall).p),
      steps: Math.max(5, Math.round(8 * fine)), sides: 5, radius: (t) => (0.02 + 0.022 * Math.sin(Math.PI * t)) * look.tall,
      color: (t, theta, out) => out.set('#f4a3ae'),
    });
    return { body: { details: [white, mask, band, ...spots, skin] } };
  },
};

/** Where the flush sits at rest: hidden just under the skin, and how far it comes out. */
const OUT = 0.045;

function flush(detail) {
  const { surface, tall } = joints(look);
  const patches = [[-0.38, 0.765], [0.38, 0.765]].map(([phi, y]) => {
    const { p, n } = surface.at(phi, y * tall, -0.026 * tall);
    return blob({
      c: p, r: [0.062, 0.04, 0.02].map((v) => v * tall), seg: detail.small,
      rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0],
    }, soft('#f7567e'));
  });
  return [{ name: 'flush', in: 'head', pivot: [0, 0.765 * tall, 0], details: patches }];
}

function handle({ bone }, { what, t, calm }) {
  const much = what === 'act' && !calm ? during(0.6, 4.9, t, 0.9) : 0;
  // It comes out through the face, a little to the front and to the sides.
  bone.flush.position.z += OUT * look.tall * much;
  bone.flush.scale.set(1 + 0.3 * much, 1 + 0.15 * much, 1);
}

const stance = (p) => {
  p.lean += 0.1;
  p.pitch -= 0.08;
};

/** Too warm: it lets the heat out, pants, fans itself, and is cool again. */
function act(p, t) {
  const warm = during(0.2, 5.1, t, 0.55);
  p.lean -= 0.14 * warm;
  p.pitch -= 0.3 * warm;
  both(p, 'spread', p.spreadL + 1.0 * warm);
  both(p, 'sweep', 0.12 * warm);
  p.eyes *= 1 - 0.45 * warm;
  // Panting, with the bill open, the chest going quickly.
  const pant = during(0.8, 3.6, t, 0.35);
  p.jaw = pant * (0.6 + 0.4 * Math.sin(t * 17));
  p.stretch += 0.022 * Math.sin(t * 17) * pant;
  // It fans with its flippers, and then shakes itself.
  const fan = during(2.4, 4.3, t, 0.35);
  both(p, 'sweep', p.sweepL + Math.sin(t * 13) * 0.32 * fan);
  const shake = during(4.6, 5.5, t, 0.2);
  p.yaw += Math.sin(t * 24) * 0.36 * shake;
  p.tail += Math.sin(t * 24 + 1) * 0.5 * shake;
  p.sway += Math.sin(t * 24) * 0.04 * shake;
}

export const humboldt = penguinKind({
  look,
  seed: 5.9,
  long: 5.6,
  sounds: [[1.1, 'call'], [4.7, 'step']],
  doings: [['preen', 0.18], ['shuffle', 0.16], ['flap', 0.12], ['stretch', 0.14], ['shake', 0.14]],
  act,
  stance,
  props: flush,
  handle,
});
