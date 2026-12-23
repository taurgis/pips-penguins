/**
 * @file The emperor penguin, the largest of them all: a black head with golden
 * ear patches, a slim bill with an orange stripe, and its chick on its feet,
 * tucked under the fold of its belly. It stands still for it and never flops
 * about. At a tap it bows, the chick whistles and is fed, and the emperor
 * trumpets. Sources: docs/progress/K3.md.
 */

import { blob, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { downy } from './down.js';
import { surfaceOf } from './shapes.js';
import { both, during, ease, mix, penguinKind, REST } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 1.34,
  profile: STANDING,
  neck: 0.67,
  coat: '#121824',
  belly: { half: 1.15, low: 0.06, high: 0.665 },
  eye: { y: 0.825, phi: 0.52, r: 0.034, iris: '#4a2c1c' },
  bill: { y: 0.775, long: 0.15, thick: 0.038, colour: '#232630', lower: '#f08a55', droop: 0.022 },
  feet: { colour: '#3a3a44' },
  flipper: { long: 0.33, wide: 0.07 },
  marks(surface, detail, fine) {
    const cols = Math.max(5, Math.round(10 * fine));
    // The golden patch behind each eye, running down the side of the neck.
    const ears = [-1, 1].map((side) => surface.patch({
      from: side * 0.85, to: side * 1.8, lift: 0.01, cols, rows: 3,
      low: (u) => 0.655 + 0.1 * u * u,
      high: (u) => 0.71 + 0.14 * Math.sin(Math.PI * (0.12 + 0.78 * u)),
    }, '#ffc62b'));
    // Its breast is pale yellow under the chin, and white further down.
    const breast = surface.patch({
      from: -0.95, to: 0.95, lift: 0.018, cols, rows: 3,
      low: (u) => 0.56 + 0.1 * (2 * u - 1) ** 2, high: (u) => 0.668 - 0.006 * (2 * u - 1) ** 2,
    }, '#fff0bd');
    // A patch from left to right is seen from outside; the mirrored one is turned over.
    const left = ears[0].index.array;
    for (let i = 0; i < left.length; i += 3) [left[i + 1], left[i + 2]] = [left[i + 2], left[i + 1]];
    return { head: { details: ears }, body: { details: [breast] } };
  },
};

/** Where the chick stands, on the parent's toes, and how tall it is. */
const SEAT = [0, 0.085, 0.43];
const CHICK = 0.44;

function things(detail) {
  const surface = surfaceOf(look.profile, look.tall);
  // The fold of its belly that hangs over the chick's feet.
  const low = surface.radius(0.17);
  const fold = blob({ c: [0, 0.115, low * 0.93 + 0.085], r: [0.16, 0.05, 0.095], seg: detail.mid }, soft('#fbfdff'));
  return [
    ...downy(detail, 'chick', 'tip', SEAT, CHICK),
    { name: 'fold', in: 'tip', pivot: [0, 0.115, low * 0.93], shapes: [fold] },
  ];
}

/** Its chick calls, it bows and feeds it, then it lifts its head and trumpets. */
function act(p, t) {
  const bow = during(1.0, 3.6, t, 0.7);
  // Half turned away, so that the two bills are seen.
  p.turn = 0.75 * during(0.3, 3.9, t, 0.8);
  p.lean += 0.2 * bow;
  p.pitch += 0.86 * bow;
  // Bill to bill: little pushes, its bill a bit open.
  const feed = during(1.9, 3.1, t, 0.25);
  p.pitch += 0.045 * Math.sin(t * 13) * feed;
  p.jaw = 0.7 * feed * (0.7 + 0.3 * Math.sin(t * 13 + 1));
  const call = during(3.9, 5.6, t, 0.35);
  p.pitch -= 0.82 * call;
  p.stretch += 0.04 * call;
  p.jaw += call * (0.65 + 0.35 * Math.sin(t * 24));
  both(p, 'spread', REST.spreadL + 0.3 * call);
}

function handle({ bone }, { what, t, calm }) {
  const { chick, fold } = bone;
  const head = bone.chickHead;
  if (calm) return;
  if (what === 'arrive' && t < 3) {
    // It travels tucked in, and peeks out when its parent stands.
    const out = ease(1.9, 2.6, t);
    chick.scale.setScalar(Math.max(0.001, out));
    chick.position.z -= 0.12 * (1 - out);
    fold.scale.setScalar(Math.max(0.001, out));
    fold.position.z -= 0.14 * (1 - out);
    return;
  }
  head.rotation.y = 0.45 * Math.sin(t * 0.8) * Math.sin(t * 0.33);
  chick.scale.y = 1 + 0.025 * Math.sin(t * 3.1);
  // Now and then it looks up and whistles on its own.
  let whistle = what === 'live' ? during(5.2, 6.4, t % 9, 0.25) : 0;
  let up = whistle;
  if (what === 'act') {
    whistle = during(0.15, 1.7, t, 0.25) + during(4.5, 5.6, t, 0.25);
    up = during(0.2, 3.4, t, 0.4) + during(4.5, 5.6, t, 0.3);
    head.rotation.y = mix(head.rotation.y, 0, during(0.1, 3.6, t, 0.5));
  }
  // It stretches up to be fed.
  chick.position.y += 0.035 * up;
  head.position.y += 0.045 * up;
  head.rotation.x = -0.75 * up;
  bone.chickJaw.rotation.x = whistle * (0.45 + 0.25 * Math.sin(t * 27));
  bone.chickL.rotation.z = -0.35 * whistle * (0.6 + 0.4 * Math.sin(t * 18));
  bone.chickR.rotation.z = -bone.chickL.rotation.z;
}

const penguin = penguinKind({
  look,
  seed: 8.8,
  long: 6,
  sounds: [[0.25, 'chick'], [1.0, 'chick'], [2.1, 'grunt'], [4.05, 'call'], [4.75, 'chick']],
  // No shuffling and no flapping: it has its chick to keep.
  doings: [['preen', 0.22], ['shake', 0.16], ['stretch', 0.14]],
  act,
  props: things,
  handle,
});

/** It is half as tall again as the others and heavy, so it takes its time out of the sea. */
const SLOWER = 0.7;

/** @type {typeof penguin} */
export const emperor = {
  ...penguin,
  arrive: {
    ...penguin.arrive,
    long: penguin.arrive.long / SLOWER,
    sounds: penguin.arrive.sounds.map(([at, sound]) => [at / SLOWER, sound]),
  },
  moves: (rig) => {
    const move = penguin.moves(rig);
    return (bone, moment) => move(bone, moment.what === 'arrive' ? { ...moment, t: moment.t * SLOWER } : moment);
  },
};
