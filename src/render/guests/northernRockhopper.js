/**
 * @file The northern rockhopper: the longest head plumes of the rockhoppers,
 * that hang well below its chin, black spikes on its crown, red eyes and pink
 * feet. At a tap it hops with both feet together, shakes its head until the
 * plumes fly, and nods and trumpets. Sources: docs/progress/K3.md.
 */

import { cyl, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { surfaceOf } from './shapes.js';
import { arch, both, during, penguinKind, REST } from './stance.js';
import { onSkin, pair, strand } from './tufts.js';

const GOLD = '#ffd21f';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.77,
  profile: STANDING,
  neck: 0.66,
  coat: '#2c3343',
  belly: { half: 1.1, low: 0.06, high: 0.62 },
  eye: { y: 0.815, phi: 0.5, r: 0.052, iris: '#e2261c' },
  bill: { y: 0.752, long: 0.16, thick: 0.068, colour: '#b4492c', lower: '#96381f' },
  feet: { colour: '#ff9fa8' },
  marks(surface, detail) {
    const s = surface.tall;
    const brow = pair(surface, detail, [[0.24, 0.805], [0.55, 0.878, 0.014], [0.95, 0.895, 0.02]], 0.017, GOLD, { end: 0.9, root: 0.5 });
    // Black feathers that stick up on the crown.
    const spikes = [[-0.07, 0.04], [0, -0.04], [0.07, 0.02], [-0.045, -0.09], [0.05, -0.08]].map(([x, z]) => cyl({
      c: [x * s, 0.99 * s, z * s], r: 0.03 * s, top: 0.004 * s, len: 0.1 * s, sides: detail.sides > 8 ? 6 : 4,
      rot: null,
    }, soft('#1b202d')));
    return { head: { shapes: spikes, details: brow } };
  },
};

/** The long plumes of one side, from the end of the brow, down past the chin. */
function plumes(detail, surface, side) {
  const s = surface.tall;
  const root = [0.95, 0.895, 0.02];
  const feathers = [
    [root, [1.15, 0.88, 0.06], [1.12, 0.77, 0.075], [1.06, 0.56, 0.075]],
    [root, [1.25, 0.89, 0.075], [1.28, 0.78, 0.095], [1.22, 0.59, 0.095]],
    [root, [1.4, 0.9, 0.08], [1.48, 0.8, 0.11], [1.42, 0.62, 0.105]],
    [root, [1.55, 0.91, 0.07], [1.75, 0.84, 0.095], [1.72, 0.68, 0.1]],
    [root, [1.6, 0.93, 0.05], [2.0, 0.9, 0.075], [2.15, 0.79, 0.085]],
  ].map((points) => strand(detail, onSkin(surface, points, side), 0.016 * s, GOLD, { end: 0.3, steps: detail.sides > 8 ? 6 : 3 }));
  const [pivot] = onSkin(surface, [root], side);
  return { name: side < 0 ? 'plumeL' : 'plumeR', in: 'head', pivot, shapes: feathers };
}

const HOPS = [[0.3, 0.75], [0.95, 1.4]];

/** Two hops, a head shake that lets the plumes fly, three nods and a trumpet. */
function act(p, t) {
  for (const [from, to] of HOPS) {
    const air = arch(from, to, t);
    p.y += 0.2 * air;
    both(p, 'spread', p.spreadL + 0.6 * air);
    both(p, 'sweep', p.sweepL + 0.5 * air);
    p.stretch -= 0.1 * (arch(from - 0.2, from + 0.05, t) + arch(to - 0.05, to + 0.2, t));
    p.lean += 0.12 * during(from - 0.2, to + 0.2, t, 0.2);
  }
  const shake = during(1.7, 3.4, t, 0.3);
  p.yaw += Math.sin(t * 13) * 0.75 * shake;
  p.sway += Math.sin(t * 13 - 0.7) * 0.05 * shake;
  p.eyes *= 1 - 0.5 * shake;
  // Nods, and then the head up and out it comes.
  const nod = during(3.45, 4.55, t, 0.2);
  p.pitch += (0.35 + 0.35 * Math.sin((t - 3.45) * 17)) * nod;
  p.lean += 0.16 * nod;
  const call = during(4.55, 5.65, t, 0.25);
  p.pitch -= 0.8 * call;
  p.stretch += 0.05 * call;
  p.jaw = call * (0.65 + 0.35 * Math.sin(t * 27));
  both(p, 'spread', p.spreadL + (0.6 - REST.spreadL) * call);
}

function handle({ bone }, { what, t, calm }, p) {
  // The plumes fly out as far as the head is thrown about, and a moment behind it.
  const thrown = what === 'act' && !calm ? during(1.75, 3.55, t, 0.35) : 0;
  const out = thrown * (0.75 + 0.45 * Math.abs(Math.sin(t * 13 - 1.1)));
  const hop = HOPS.reduce((sum, [from, to]) => sum + (what === 'act' && !calm ? arch(from + 0.12, to + 0.2, t) : 0), 0);
  const idle = calm ? 0 : Math.abs(p.yaw) * 0.08;
  bone.plumeL.rotation.z = -(out + 0.45 * hop + idle);
  bone.plumeR.rotation.z = out + 0.45 * hop + idle;
}

export const northernRockhopper = penguinKind({
  look,
  seed: 6.4,
  long: 6,
  sounds: [[HOPS[0][0], 'hop'], [HOPS[0][1], 'step'], [HOPS[1][0], 'hop'], [HOPS[1][1], 'step'], [4.65, 'call']],
  doings: [['shake', 0.24], ['preen', 0.2], ['flap', 0.14], ['shuffle', 0.14], ['stretch', 0.08]],
  act,
  props: (detail) => {
    const surface = surfaceOf(look.profile, look.tall, look.wide);
    return [plumes(detail, surface, -1), plumes(detail, surface, 1)];
  },
  handle,
});
