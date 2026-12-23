/**
 * @file A huddle of five emperor chicks. They press together against the cold,
 * look about and whistle, and now and then one from the front shuffles into the
 * warm middle while the one there goes out. At a tap they all whistle and change
 * places. They do not swim, so they come over the snow. Sources:
 * docs/progress/K3.md.
 */

import { downy } from './down.js';
import { arch, during, ease, mix } from './stance.js';

/** How far two of them stand apart, and how tall one is. */
const D = 0.36;
export const TALL = 0.52;

/** Where each stands, and how big it is. `mid` and `front` change places. */
export const HUDDLE = Object.freeze({
  mid: { at: [0, 0, 0], size: 1.02 },
  front: { at: [0, 0, D], size: 0.92 },
  left: { at: [-1.25 * D, 0, -0.2 * D], size: 0.96 },
  right: { at: [1.25 * D, 0, -0.2 * D], size: 0.9 },
  back: { at: [0, 0, -D], size: 1.07 },
});
const NAMES = /** @type {(keyof typeof HUDDLE)[]} */ (Object.keys(HUDDLE));

const ARRIVE_S = 3;
/** Where they come from: behind their place, over the snow. */
const FROM = [0, 0, -1.2];
/** Seconds between two changes of place while they stand. */
const EVERY = 9;

/** How far the pair has turned about each other, and how wide the others make room. */
function places(what, t, calm) {
  if (calm || what === 'arrive') return { turned: 0, room: 0 };
  if (what === 'act') {
    return { turned: Math.PI * (ease(0.7, 2.1, t) + ease(2.9, 4.3, t)), room: during(0.2, 4.8, t, 0.6) };
  }
  const n = Math.floor(t / EVERY);
  const at = t - n * EVERY;
  return { turned: Math.PI * ((n % 2) + ease(3.5, 5.5, at)), room: during(2.8, 6.2, at, 0.8) };
}

/** One chick at this moment, apart from where the pair takes it. */
function chick(bone, name, i, { what, t, calm }, turned, going) {
  const own = bone[name];
  const head = bone[`${name}Head`];
  own.scale.y = 1 + 0.02 * Math.sin(t * 2.6 + i * 1.7);
  if (calm) return;
  // Each looks about by itself, and leans in to the others.
  head.rotation.y = 0.55 * Math.sin(t * 0.7 + i * 2.1) * Math.sin(t * 0.31 + i);
  head.rotation.x = 0.12 * Math.sin(t * 0.9 + i * 1.3);
  own.rotation.z = 0.04 * Math.sin(t * 1.4 + i * 2.6);
  // Now and then one whistles: head up, bill open, flippers out.
  const at = (t + i * 2.3) % 11;
  let whistle = what === 'live' ? during(6.5, 7.6, at, 0.25) : 0;
  if (what === 'act') whistle = during(0.15 + 0.16 * i, 1.3 + 0.16 * i, t, 0.22) + during(4.2 + 0.08 * i, 5.1, t, 0.22);
  head.rotation.x -= 0.55 * whistle;
  bone[`${name}Jaw`].rotation.x = whistle * (0.45 + 0.25 * Math.sin(t * 26 + i));
  const flap = whistle * (0.6 + 0.4 * Math.sin(t * 17 + i));
  bone[`${name}L`].rotation.z = -0.55 * flap;
  bone[`${name}R`].rotation.z = 0.55 * flap;
  // The two on their way rock from foot to foot.
  own.rotation.z += 0.14 * Math.sin(turned * 9) * going;
}

const chickAt = (detail, name, parent) => downy(detail, name, parent, HUDDLE[name].at, TALL * HUDDLE[name].size);

function moves({ bone }) {
  return (_, moment) => {
    const { what, t, calm } = moment;
    const { turned, room } = places(what, t, calm);
    const going = Math.abs(Math.sin(turned));
    bone.pair.rotation.y = turned;
    NAMES.forEach((name, i) => {
      const paired = name === 'mid' || name === 'front';
      chick(bone, name, i, moment, turned, paired ? going : 0);
      // Whoever the pair carries round keeps facing the child.
      if (paired) bone[name].rotation.y = -turned;
    });
    bone.left.position.x -= 0.25 * D * room;
    bone.right.position.x += 0.25 * D * room;

    if (what === 'arrive' && t < ARRIVE_S && !calm) {
      const way = ease(0, 2.3, t);
      const size = Math.max(0.001, ease(0, 0.7, t));
      bone.root.scale.setScalar(size);
      bone.root.position.set(mix(FROM[0], 0, way), mix(-0.04, 0, ease(0, 0.4, t)), mix(FROM[2], 0, way));
      const walking = during(0, 2.5, t, 0.3);
      NAMES.forEach((name, i) => {
        const step = Math.sin(t * 12 + i * 1.9);
        bone[name].rotation.z += 0.14 * step * walking;
        bone[name].position.y += 0.02 * Math.abs(step) * walking;
      });
      // Arrived, they shake the snow off.
      const shake = arch(2.3, 2.95, t);
      NAMES.forEach((name, i) => { bone[`${name}Head`].rotation.y += 0.4 * Math.sin(t * 27 + i) * shake; });
    }
  };
}

/** @type {import('./rig.js').Kind} */
export const chicks = {
  long: 5.4,
  sounds: [[0.2, 'chick'], [0.75, 'step'], [1.1, 'chick'], [3, 'step'], [4.3, 'chick']],
  arrive: { long: ARRIVE_S, from: FROM, sounds: [[0.3, 'chick'], [1.1, 'step'], [2.4, 'chick']] },
  build(detail) {
    const { mid, front } = HUDDLE;
    const axis = mid.at.map((v, i) => (v + front.at[i]) / 2);
    return [
      () => [{ name: 'root', pivot: [0, 0, 0] }, { name: 'pair', in: 'root', pivot: axis }],
      // In two steps, so that no picture has to make them all.
      () => ['mid', 'front'].flatMap((name) => chickAt(detail, name, 'pair')),
      () => ['left', 'right', 'back'].flatMap((name) => chickAt(detail, name, 'root')),
    ];
  },
  moves,
};
