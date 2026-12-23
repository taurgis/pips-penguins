/**
 * @file The southern rockhopper: small, slate-grey, with red eyes, pink feet and
 * yellow eyebrows that end in long plumes sticking out to the sides. It does not
 * slide: it hops over rocks with both feet together, and at a tap it hops from
 * one stone to the other and back. Sources: docs/progress/K1.md.
 */

import { blob, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { plume } from './plume.js';
import { during, ease, hop, mix, penguinKind } from './stance.js';

const TALL = 0.72;

/** @type {import('./bird.js').Look} */
const look = {
  tall: TALL,
  wide: 1.04,
  profile: STANDING,
  neck: 0.66,
  coat: '#46526a',
  belly: { half: 1.05, low: 0.06, high: 0.61 },
  eye: { y: 0.805, phi: 0.52, r: 0.056, iris: '#ff4a32' },
  bill: { y: 0.735, long: 0.16, thick: 0.064, colour: '#e8602c', lower: '#c84a20', droop: 0.02 },
  feet: { colour: '#ff9d9c' },
  tail: { long: 0.14 },
};

const k = (x, y, z) => [x * TALL, y * TALL, z * TALL];
const YELLOW = '#ffd91f';

/** The eyebrow of one side: from beside the bill, over the eye, and out. */
function brow(detail, side) {
  const x = (v) => v * side;
  const root = k(x(0.04), 0.86, 0.2);
  return {
    name: side < 0 ? 'crestL' : 'crestR', in: 'head', pivot: k(x(0.14), 0.87, 0.1),
    shapes: [
      plume(detail, [root, k(x(0.14), 0.885, 0.15), k(x(0.2), 0.885, 0.04), k(x(0.29), 0.86, -0.03)], 0.028 * TALL, YELLOW),
      // The long ones behind the eye, which droop.
      ...[[0.42, 0.88, -0.02, 0.77], [0.38, 0.98, -0.1, 0.91], [0.4, 0.8, -0.13, 0.66]].map(([out, up, back, end]) => plume(
        detail, [k(x(0.16), 0.885, 0.08), k(x(0.29), up, back * 0.5), k(x(out), end, back)], 0.024 * TALL, YELLOW)),
    ],
  };
}

/** Short black feathers stand up between the two, at the back of its head. */
function tuft(detail) {
  return {
    name: 'tuft', in: 'head', pivot: k(0, 0.97, -0.05),
    shapes: [-0.08, 0, 0.08].map((x) => plume(
      detail, [k(x * 0.7, 0.95, -0.04), k(x, 1.04, -0.07), k(x * 1.35, 1.08, -0.14)], 0.028 * TALL, '#1d2433')),
  };
}

const STONE = 0.55;
/** How high its feet are on a stone. */
const TOP = 0.14;

const stones = (detail) => ({
  name: 'stones', pivot: [0, 0, 0],
  shapes: [-1, 1].map((side) => blob({
    c: k(STONE * side, 0.075, 0.02), r: k(0.19, 0.075, 0.17), seg: detail.small, rot: [0, 0.4 * side, 0],
  }, soft(side < 0 ? '#9a9088' : '#a79e93'))),
});

/** Onto the right stone, over to the left one, and back to the middle. */
function act(p, t) {
  const right = [STONE, TOP];
  const left = [-STONE, TOP];
  const face = (from, to, a) => mix(from, to, ease(a, a + 0.45, t));
  p.turn = face(0, Math.PI / 2, 0.02) + face(0, -Math.PI, 1.15) + face(0, Math.PI, 2.4) + face(0, -Math.PI / 2, 3.65);
  if (t >= 0.95) [p.x, p.y] = right;
  if (t >= 2.25) [p.x, p.y] = left;
  if (t >= 3.5) [p.x, p.y] = [0, 0];
  hop(p, t, 0.45, 0.95, { to: right, high: 0.34 });
  hop(p, t, 1.75, 2.25, { from: right, to: left, high: 0.5 });
  hop(p, t, 3.0, 3.5, { from: left, to: [0, 0], high: 0.34 });
  // Pleased with itself: it shakes its head, and the plumes fly.
  const shake = during(4.1, 5.2, t, 0.25);
  p.yaw += Math.sin(t * 24) * 0.45 * shake;
  p.crest += Math.sin(t * 24 + 1.2) * shake;
  p.jaw = shake * 0.7;
  p.pitch -= 0.35 * shake;
}

function handle({ bone }, { what, t, calm }, p) {
  // The plumes lag a little behind whatever the head does.
  const flick = calm ? 0 : p.crest * 0.22 + p.y * 0.25 + (what === 'live' ? Math.sin(t * 1.7) * 0.03 : 0);
  bone.crestL.rotation.set(0, 0, -flick);
  bone.crestR.rotation.set(0, 0, flick);
}

export const rockhopper = penguinKind({
  look,
  seed: 4.3,
  long: 5.4,
  sounds: [[0.45, 'hop'], [1.75, 'hop'], [3.0, 'hop'], [4.2, 'call']],
  doings: [
    ['preen', 0.18],
    [(p, t, much) => {
      p.y += Math.abs(Math.sin(t * 7.5)) * 0.09 * much;
      both(p, much);
    }, 0.18],
    ['flap', 0.14],
    [(p, t, much) => {
      p.yaw += Math.sin(t * 22) * 0.4 * much;
      p.crest += Math.sin(t * 22 + 1.2) * much;
    }, 0.16],
    ['shuffle', 0.1],
  ],
  act,
  props: (detail) => [brow(detail, -1), brow(detail, 1), tuft(detail), stones(detail)],
  handle,
});

/** Its flippers go out while it hops on the spot. */
function both(p, much) {
  p.spreadL += 0.45 * much;
  p.spreadR += 0.45 * much;
}
