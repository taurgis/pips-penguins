/**
 * @file The Galápagos penguin: small, with a thin white line that curls from
 * behind the eye round the cheek to the throat, two black bands over its breast
 * and a bill that is pink below. It lives on the equator: at a tap the sun comes
 * out, and it bends over and holds its flippers out to shade its feet, panting.
 * Sources: docs/progress/K3.md.
 */

import { blob, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { surfaceOf } from './shapes.js';
import { both, during, penguinKind, REST } from './stance.js';
import { onSkin, pair, strand } from './tufts.js';

const BLACK = '#232a36';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.68,
  profile: STANDING,
  neck: 0.66,
  coat: BLACK,
  belly: { half: 1.15, low: 0.06, high: 0.65 },
  eye: { y: 0.82, phi: 0.52, r: 0.05, iris: '#a9603a' },
  bill: { y: 0.752, long: 0.2, thick: 0.052, colour: '#2a2430', lower: '#f0a8a0' },
  feet: { colour: '#4a4049' },
};

/** Its markings lie over the white of its belly, so they are laid on a little higher. */
function marks(surface, detail) {
  const s = surface.tall;
  // From behind the eye round the black cheek and under the chin to the throat.
  const face = pair(surface, detail,
    [[0.72, 0.86, 0.01], [1.25, 0.855, 0.012], [1.5, 0.78, 0.012], [1.2, 0.69, 0.016], [0.65, 0.655, 0.022], [0.05, 0.645, 0.024]],
    0.015, '#ffffff', { end: 0.75, root: 0.5, steps: detail.sides > 6 ? 12 : 7 });
  const band = (points, thick) => strand(detail, onSkin(surface, points), thick * s, BLACK, { end: 1, steps: detail.sides > 6 ? 12 : 8 });
  const upper = band([-1.55, -1.0, -0.5, 0, 0.5, 1.0, 1.55].map((phi) => [phi, 0.55 + 0.03 * (phi / 1.55) ** 2, 0.016]), 0.026);
  // The second runs over the breast and down both flanks to the legs.
  const lower = band([
    [-1.12, 0.13, 0.014], [-0.98, 0.27, 0.016], [-0.86, 0.4, 0.016], [-0.5, 0.465, 0.018], [0, 0.48, 0.018],
    [0.5, 0.465, 0.018], [0.86, 0.4, 0.016], [0.98, 0.27, 0.016], [1.12, 0.13, 0.014],
  ], 0.017);
  return { face, bands: [upper, lower] };
}

const SUN = [0.62, 1.25, -0.25];

function things(detail) {
  const s = look.tall;
  const surface = surfaceOf(look.profile, s);
  const { face, bands } = marks(surface, detail);
  const rock = (x, z, r) => blob({ c: [x * s, r * 0.4 * s, z * s], r: [r * s, r * 0.5 * s, r * 0.8 * s], seg: detail.small, rot: [0, x * 3, 0] }, soft('#4b454c'));
  const sun = blob({ c: SUN.map((v) => v * s), r: [0.13 * s, 0.13 * s, 0.05 * s], seg: detail.mid }, '#ffd53a');
  const rays = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i * Math.PI) / 3;
    return blob({
      c: [(SUN[0] + Math.cos(a) * 0.2) * s, (SUN[1] + Math.sin(a) * 0.2) * s, SUN[2] * s],
      r: [0.042 * s, 0.015 * s, 0.015 * s], seg: detail.tiny, rot: [0, 0, a],
    }, '#ffb62e');
  });
  return [
    { name: 'face', in: 'head', pivot: [0, 0.75 * s, 0], details: face },
    { name: 'bands', in: 'body', pivot: [0, 0.16 * s, 0.1 * s], details: bands },
    { name: 'rocks', pivot: [0, 0, 0], shapes: [rock(-0.62, -0.2, 0.24), rock(-0.82, 0.05, 0.13), rock(0.66, -0.3, 0.16)] },
    { name: 'sun', pivot: SUN.map((v) => v * s), details: [sun, ...rays] },
  ];
}

/** It bends over its feet, holds its flippers out and forward, and pants. */
function act(p, t) {
  const hot = during(0.5, 4.6, t, 0.8);
  p.lean += 0.5 * hot;
  p.pitch -= 0.15 * hot;
  both(p, 'spread', REST.spreadL + 0.55 * hot);
  both(p, 'sweep', -1.05 * hot);
  p.eyes *= 1 - 0.5 * hot;
  const pant = during(1.2, 4.3, t, 0.4);
  p.jaw = pant * (0.55 + 0.45 * Math.sin(t * 17));
  p.stretch += 0.014 * Math.sin(t * 17) * pant;
  p.yaw += 0.3 * Math.sin(t * 1.9) * pant;
  // Cooler again: a good shake.
  const shake = during(4.6, 5.5, t, 0.2);
  p.yaw += Math.sin(t * 27) * 0.4 * shake;
  p.tail += Math.sin(t * 27 + 1) * 0.5 * shake;
  p.sway += Math.sin(t * 27) * 0.04 * shake;
}

function handle({ bone }, { what, t, calm }) {
  const out = what === 'act' && !calm ? during(0.1, 5.2, t, 0.7) : 0;
  bone.sun.scale.setScalar(out);
  bone.sun.rotation.z = out * t * 0.5;
}

export const galapagos = penguinKind({
  look,
  seed: 7.2,
  long: 5.6,
  sounds: [[1.3, 'grunt'], [4.7, 'call']],
  doings: [['flap', 0.2], ['preen', 0.2], ['shake', 0.12], ['shuffle', 0.14], ['stretch', 0.08]],
  act,
  props: things,
  handle,
});
