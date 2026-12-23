/**
 * @file The royal penguin: a white face under a black cap, a big orange bill with
 * pink skin at its root, and golden plumes that meet on its forehead and fly
 * about when it moves. At a tap it bows, swings its head from side to side and
 * trumpets. Sources: docs/progress/K2.md.
 */

import { tube } from '../engine/geo.js';
import { joints, STANDING } from './bird.js';
import { both, during, penguinKind } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.93,
  wide: 1.08,
  profile: STANDING,
  neck: 0.66,
  coat: '#26304d',
  belly: { half: 1.2, low: 0.06, high: 0.66 },
  eye: { y: 0.82, phi: 0.56, r: 0.046, iris: '#a83a24' },
  bill: { y: 0.748, long: 0.18, thick: 0.078, colour: '#e8701f', lower: '#c85a16', droop: 0.025 },
  feet: { colour: '#ffb0a0', wide: 0.095 },
  tail: { long: 0.14 },
  marks(surface, detail, fine) {
    const cols = Math.max(10, Math.round(22 * fine));
    // White to over the eyes and far round the cheeks, pale grey towards the crown.
    const face = surface.patch({
      from: -1.95, to: 1.95, low: () => 0.62,
      high: (u) => 0.885 - 0.05 * Math.exp(-(((2 * u - 1) / 0.14) ** 2)) - 0.03 * Math.abs(2 * u - 1) ** 3,
      cols, rows: Math.max(4, Math.round(8 * fine)), lift: 0.014,
    }, '#f4f6f8');
    const skin = tube({
      path: [-1, -0.5, 0, 0.5, 1].map((k) => surface.at(k * 0.36, (0.778 - 0.06 * Math.abs(k)) * look.tall, 0.02 * look.tall).p),
      steps: 8, sides: 5, radius: (t) => (0.01 + 0.016 * Math.sin(Math.PI * t)) * look.tall,
      color: (t, theta, out) => out.set('#f4a3ae'),
    });
    return { body: { details: [face, skin] } };
  },
};

/** Each plume: how far round it ends, how high, and how far it sticks out. */
const PLUMES = [
  { phi: 1.15, y: 0.945, out: 0.095, thick: 0.038, colour: '#ffcb1f' },
  { phi: 1.65, y: 0.895, out: 0.14, thick: 0.035, colour: '#ffb300' },
  { phi: 1.95, y: 0.82, out: 0.125, thick: 0.026, colour: '#ffdf4a' },
];

/** Two tufts that start together on the forehead and hang back over the eyes. */
function plumes(detail) {
  const { surface, tall } = joints(look);
  return [-1, 1].map((side) => {
    const root = surface.at(0.06 * side, 0.92 * tall, 0.012 * tall).p;
    const shapes = PLUMES.map(({ phi, y, out, thick, colour }) => {
      const along = surface.at(phi * 0.45 * side, 0.945 * tall, 0.045 * tall).p;
      const end = surface.at(phi * side, y * tall, out * tall).p;
      return tube({
        path: [root, along, end], steps: detail.tube[0] - 2, sides: 5,
        radius: (t) => thick * tall * (1 - 0.85 * t) * Math.min(1, 0.45 + 2.5 * t),
        color: (t, theta, c) => c.set(colour),
      });
    });
    return { name: side < 0 ? 'crestL' : 'crestR', in: 'head', pivot: [0.03 * side * tall, 0.93 * tall, 0.17 * tall], shapes };
  });
}

/** The plumes lag behind the head, and bounce. */
function handle({ bone }, { what, t, calm }, p) {
  const busy = what === 'act' && !calm ? during(1.1, 4.9, t, 0.4) : 0;
  // Out of the sea it shakes its head hard: the long plumes drag behind.
  const drag = what === 'arrive' ? -p.yaw * 0.5 : 0;
  const swing = Math.sin(t * 8 - 0.9) * 0.14 * busy + drag + p.crest;
  const sway = calm ? 0 : Math.sin(t * 2.3) * 0.02;
  bone.crestL.rotation.set(0, swing, sway - swing * 0.3);
  bone.crestR.rotation.set(0, swing, -sway - swing * 0.3);
}

const stance = (p) => {
  both(p, 'spread', 0.22);
};

/** A deep bow, the head swinging ever wider as it comes up, and a trumpet. */
function act(p, t) {
  const bow = during(0.15, 1.9, t, 0.55);
  p.lean = 0.7 * bow;
  p.pitch += 0.55 * bow;
  const swing = during(0.9, 3.8, t, 0.6);
  const beat = Math.sin((t - 0.9) * 8);
  p.yaw += beat * 0.85 * swing;
  p.roll -= beat * 0.2 * swing;
  p.sway += beat * 0.05 * swing;
  const call = during(2.0, 4.9, t, 0.45);
  p.pitch -= 0.6 * call;
  p.stretch += 0.045 * call;
  p.jaw = call * (0.6 + 0.4 * Math.sin(t * 16));
  both(p, 'spread', p.spreadL + 0.5 * call);
  both(p, 'sweep', 0.35 * call + beat * 0.12 * swing);
  p.eyes *= 1 - 0.4 * call;
  const shake = during(4.8, 5.5, t, 0.18);
  p.yaw += Math.sin(t * 24) * 0.3 * shake;
  p.tail += Math.sin(t * 24 + 1) * 0.5 * shake;
}

export const royal = penguinKind({
  look,
  seed: 8.8,
  long: 5.6,
  sounds: [[0.6, 'step'], [2.1, 'call'], [3.3, 'call']],
  doings: [['preen', 0.2], ['shuffle', 0.16], ['flap', 0.14], ['stretch', 0.1], ['shake', 0.16]],
  act,
  stance,
  props: plumes,
  handle,
});
