/**
 * @file The gentoo: a white bonnet over the top of its head, an orange-red bill
 * and the longest tail of all penguins, which sweeps as it walks. At a tap it
 * picks a pebble from a heap, lays it on its nest and calls with its head thrown
 * back. Sources: docs/progress/K1.md.
 */

import { blob, soft } from '../engine/geo.js';
import { joints, STANDING } from './bird.js';
import { both, during, ease, mix, penguinKind, REST, waddle } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.98,
  profile: STANDING,
  neck: 0.66,
  coat: '#2b3854',
  belly: { half: 1.12, low: 0.06, high: 0.66 },
  eye: { y: 0.815, phi: 0.5, r: 0.052, iris: '#8f6248', soft: true },
  bill: { y: 0.755, long: 0.17, thick: 0.054, colour: '#ff6a2b', lower: '#e8531c' },
  feet: { colour: '#ffbda0' },
  tail: { long: 0.2 },
  marks(surface, detail, fine) {
    // The bonnet: from above one eye over the crown to above the other.
    const bonnet = surface.crown({
      cy: 0.81,
      across: (u) => -1.36 + 2.72 * u,
      back: (u) => 0.02 + 0.5 * Math.abs(2 * u - 1) ** 3,
      front: (u) => 0.4 + 0.62 * Math.abs(2 * u - 1) ** 2,
      cols: Math.max(8, Math.round(18 * fine)), rows: 2,
    }, '#fbfdff');
    return { head: { details: [bonnet] } };
  },
};

const STONES = ['#b7aea2', '#948b80', '#cfc7ba'];
/** Where the heap and the nest lie: as far as its bill reaches when it bows. */
const HEAP = [-0.47, 0.06, 0.06];
const NEST = [0.47, 0.035, 0.06];

const pebble = (detail, [x, y, z], size, colour) => blob({
  c: [x * look.tall, y * look.tall, z * look.tall], r: [size * 1.15, size * 0.75, size].map((v) => v * look.tall), seg: detail.small,
}, soft(colour));

function stones(detail) {
  const heap = [[0, -0.028, 0], [-0.075, -0.03, 0.04], [0.03, -0.032, -0.08], [-0.05, -0.032, -0.06], [0.05, -0.032, 0.065], [-0.015, 0.012, -0.015]];
  const nest = [0, 1, 2, 3, 4, 5, 6].map((i) => [Math.cos(i * 0.9) * 0.1, -0.005, Math.sin(i * 0.9) * 0.1]);
  const at = (spot, [x, y, z]) => [spot[0] + x, spot[1] + y, spot[2] + z];
  return [
    {
      name: 'stones', pivot: [0, 0, 0],
      shapes: [
        ...heap.map((p, i) => pebble(detail, at(HEAP, p), 0.042, STONES[i % 3])),
        ...nest.map((p, i) => pebble(detail, at(NEST, p), 0.038, STONES[(i + 1) % 3])),
      ],
    },
    // The one it carries; it is nowhere until the bill takes it.
    { name: 'pebble', pivot: HEAP.map((v) => v * look.tall), shapes: [pebble(detail, HEAP, 0.045, '#e3ddd2')] },
  ];
}

const TAKE = 1.05;
const PUT = 3.3;

/** It turns to its heap, bows, takes one, walks it over to the nest and calls. */
function act(p, t) {
  const toHeap = ease(0.05, 0.5, t);
  const toNest = ease(1.65, 2.35, t);
  const toChild = ease(3.75, 4.15, t);
  p.turn = mix(mix(0, -Math.PI / 2, toHeap), Math.PI / 2, toNest) * (1 - toChild);
  waddle(p, t * 12, during(0.05, 0.55, t, 0.12) + during(1.65, 2.4, t, 0.15) + during(3.75, 4.2, t, 0.12));
  const bow = during(0.5, 1.7, t, 0.5) + during(2.45, 3.85, t, 0.55);
  p.lean = 1.02 * bow;
  p.pitch += 0.85 * bow;
  p.tail *= 1 - bow;
  both(p, 'sweep', p.sweepL + 0.7 * bow);
  // The call, its head thrown back.
  const call = during(4.15, 5.25, t, 0.3);
  p.pitch -= 0.75 * call;
  p.stretch += 0.045 * call;
  p.jaw = call * (0.75 + 0.25 * Math.sin(t * 24));
  both(p, 'spread', REST.spreadL + 0.55 * call);
}

const BILL_TIP = joints(look).billTip;

function handle({ bone, where }, { what, t, calm }) {
  const stone = bone.pebble;
  if (what !== 'act' || calm || t < TAKE - 0.12) {
    stone.scale.setScalar(0);
    return;
  }
  const put = NEST.map((v, i) => (v + (i === 1 ? 0.035 : 0)) * look.tall);
  const let_go = ease(PUT - 0.1, PUT + 0.1, t);
  if (let_go >= 1) stone.position.fromArray(put);
  else {
    const held = where('bill', BILL_TIP);
    const taken = ease(TAKE - 0.05, TAKE + 0.12, t);
    const from = HEAP.map((v) => v * look.tall);
    stone.position.fromArray(held.map((v, i) => mix(mix(from[i], v, taken), put[i], let_go)));
  }
  // It grows where it is taken, and sinks among the others at the end.
  stone.scale.setScalar(ease(TAKE - 0.12, TAKE, t) * (1 - ease(4.6, 5.2, t)));
}

export const gentoo = penguinKind({
  look,
  seed: 1.7,
  long: 5.4,
  sounds: [[0.15, 'step'], [0.4, 'step'], [1.85, 'step'], [2.1, 'step'], [4.25, 'call']],
  doings: [['preen', 0.2], ['shuffle', 0.16], ['flap', 0.14], ['stretch', 0.1], ['shake', 0.1]],
  act,
  props: stones,
  handle,
});
