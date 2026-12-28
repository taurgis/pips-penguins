/**
 * @file One penguin of the colony at rest, in parts, from a description of how its
 * species looks. Every length of the description is a part of how tall it is, so
 * that species differ in size by one number, and in shape by the others.
 */

import { blob, cyl, soft, tube } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';
import { FLAT, surfaceOf } from './shapes.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('./rig.js').Part} Part */
/** @typedef {ReturnType<typeof surfaceOf>} Surface */
/**
 * How a species looks: heights and lengths as parts of how tall it is.
 * @typedef {object} Look
 * @property {number} tall in world units; a penguin of the board is 0.9
 * @property {number} [wide] a factor on every radius
 * @property {number[][]} profile height and radius of the body and head, from under to over
 * @property {number} neck the height the head turns about
 * @property {string} coat the colour of back and head
 * @property {string} [front] the colour of the belly
 * @property {{ from: number, colour: string }} [hood] a head of another colour, from this height up
 * @property {{ half: number, low: number, high: number }} belly half its angle, and where it starts and ends
 * @property {{ y: number, phi: number, r: number, iris: string, ring?: string, soft?: boolean }} eye height, angle from the
 *   front, size and colour, and the colour of a ring round it; `soft` leaves only a
 *   thin ring of the colour round a large pupil, so that it does not stare
 * @property {{ y: number, long: number, thick: number, colour: string, lower?: string, droop?: number }} bill its root and shape; `droop` bends its tip down
 * @property {{ colour: string, long?: number, wide?: number }} feet each of three toes
 * @property {{ colour?: string, long?: number, wide?: number }} [flipper] the coat's colour when left out
 * @property {{ long: number }} [tail] how far it sticks out
 * @property {(surface: Surface, detail: any, fine: number) => Partial<Record<'body'|'head'|'eyes', { shapes?: any[], details?: any[] }>>} [marks]
 *   what only this species wears, for the parts it sits on
 */

/** How finely each quality turns a body and lays a marking on it. */
export const SIDES = Object.freeze({ high: 16, balanced: 12, saver: 8 });
export const FINE = Object.freeze({ high: 1, balanced: 0.7, saver: 0.45 });
export const count = (n, fine) => Math.max(2, Math.round(n * fine));

/** The general shape of a penguin that stands: height and radius, as parts of its height. */
export const STANDING = [
  [0.02, 0], [0.035, 0.14], [0.08, 0.235], [0.17, 0.295], [0.3, 0.31], [0.43, 0.29], [0.55, 0.245],
  [0.63, 0.205], [0.7, 0.195], [0.78, 0.213], [0.86, 0.203], [0.93, 0.166], [0.975, 0.103], [1, 0],
];

/** Where the joints of a penguin are, in world units. @param {Look} look */
export function joints(look) {
  const { tall, neck } = look;
  const surface = surfaceOf(look.profile, tall, look.wide ?? 1);
  const shoulder = [surface.radius(0.54 * tall) * 0.93, 0.54 * tall, 0];
  const billRoot = [0, look.bill.y * tall, surface.radius(look.bill.y * tall) * FLAT - 0.02 * tall];
  return {
    surface,
    tall,
    /** The middle that it tips over about when it lies down. */
    tip: [0, 0.45 * tall, 0],
    // A little to the front, so that a bow lifts the rear and puts no belly into the ice.
    hips: [0, 0.16 * tall, 0.1 * tall],
    neck: [0, neck * tall, 0],
    shoulder,
    billRoot,
    billTip: [0, billRoot[1] - (look.bill.droop ?? 0) * tall, billRoot[2] + look.bill.long * tall],
    ankle: [surface.radius(0.1 * tall) * 0.42, 0.05 * tall, 0.02 * tall],
    tailRoot: [0, 0.19 * tall, -surface.radius(0.19 * tall) * FLAT * 0.86],
  };
}

function eyes(look, j, detail) {
  const { tall, surface } = j;
  const r = look.eye.r * tall;
  const out = [];
  for (const side of [-1, 1]) {
    const { p, n } = surface.at(look.eye.phi * side, look.eye.y * tall, 0.006 * tall);
    const ball = (size, lift, colour, dx = 0, dy = 0, seg = detail.mid) => blob({
      c: [p[0] + n[0] * lift + dx, p[1] + n[1] * lift + dy, p[2] + n[2] * lift],
      r: [size, size * 1.08, size * 0.5], seg, rot: [0, look.eye.phi * side, 0],
    }, colour);
    if (look.eye.ring) out.push(ball(r * 1.5, -r * 0.2, look.eye.ring));
    out.push(ball(r, 0, look.eye.iris));
    const { soft } = look.eye;
    out.push(ball(r * (soft ? 0.82 : 0.66), r * 0.3, INK, 0, 0, detail.small));
    out.push(ball(r * (soft ? 0.32 : 0.25), r * 0.66, '#ffffff', r * 0.24, r * 0.34, detail.tiny));
  }
  return out;
}

/** The upper or lower half of the bill: a cone from the face, forward. */
function billHalf(look, j, detail, upper) {
  const { bill } = look;
  const [, y, z] = j.billRoot;
  const long = bill.long * j.tall * (upper ? 1 : 0.8);
  const thick = bill.thick * j.tall * (upper ? 1 : 0.62);
  const drop = (bill.droop ?? 0) * j.tall;
  const dy = upper ? 0 : -bill.thick * j.tall * 0.8;
  const colour = soft(upper ? bill.colour : bill.lower ?? bill.colour);
  if (!drop) {
    return cyl({ c: [0, y + dy, z + long / 2], r: thick, top: thick * 0.14, len: long, axis: 'z', sides: detail.sides }, colour);
  }
  return tube({
    path: [[0, y + dy, z], [0, y + dy - drop * 0.15, z + long * 0.55], [0, y + dy - drop * (upper ? 1 : 0.7), z + long]],
    steps: 4, sides: detail.sides, radius: (t) => thick * (1 - t * 0.82),
    color: (t, theta, out) => out.set(upper ? bill.colour : bill.lower ?? bill.colour),
  });
}

function flipper(look, j, detail, side) {
  const long = (look.flipper?.long ?? 0.36) * j.tall;
  const wide = (look.flipper?.wide ?? 0.085) * j.tall;
  const [x, y] = j.shoulder;
  const narrow = (v, u) => { v.z *= 1 - 0.5 * Math.max(0, -u.y); };
  return blob({
    c: [(x + 0.012 * j.tall) * side, y - long * 0.44, 0], r: [0.04 * j.tall, long * 0.52, wide], seg: detail.big,
    shape: narrow,
  }, soft(look.flipper?.colour ?? look.coat));
}

function foot(look, j, detail, side) {
  const long = (look.feet.long ?? 0.13) * j.tall;
  const wide = (look.feet.wide ?? 0.085) * j.tall;
  const [x, , z] = j.ankle;
  return [-1, 0, 1].map((toe) => blob({
    c: [x * side + toe * wide * 0.62, 0.03 * j.tall, z + long * 0.66 - Math.abs(toe) * long * 0.2],
    r: [wide * 0.46, 0.03 * j.tall, long * 0.72], seg: detail.small, rot: null,
  }, soft(look.feet.colour)));
}

function tail(look, j, detail) {
  const long = (look.tail?.long ?? 0.12) * j.tall;
  const [, y, z] = j.tailRoot;
  // Down and back, its tip a hair above the ground.
  const end = [0, Math.max(0.035 * j.tall, y - long * 0.75), z - long * 0.75];
  return tube({
    path: [[0, y, z], [0, (y + end[1]) / 2, (z + end[2]) / 2 - long * 0.08], end],
    steps: 3, sides: detail.sides, radius: (t) => 0.06 * j.tall * (1 - t * 0.75),
    color: (t, theta, out) => out.set(look.coat),
  });
}

/**
 * What one penguin is built of first: `root` carries everything, `tip` leans or
 * lies down, `body` rocks on the hips, then its head and eyes.
 * @param {Look} look @param {any} detail of `DETAIL` @param {QualityPreset} preset
 * @returns {Part[]}
 */
export function birdTrunk(look, detail, preset) {
  const j = joints(look);
  const { surface, tall } = j;
  const fine = FINE[preset];
  const marks = look.marks?.(surface, detail, fine) ?? {};
  const own = (name, shapes = [], details = []) => ({
    shapes: [...shapes, ...(marks[name]?.shapes ?? [])], details: [...details, ...(marks[name]?.details ?? [])],
  });
  const neck = /** @type {[string, number, number]} */ (['head', j.neck[1] - 0.06 * tall, j.neck[1] + 0.06 * tall]);
  const { belly } = look;
  const front = surface.patch({
    from: -belly.half, to: belly.half,
    low: (u) => belly.low + 0.13 * (2 * u - 1) ** 4,
    high: (u) => belly.high - 0.1 * (2 * u - 1) ** 2,
    cols: count(12, fine), rows: count(10, fine),
  }, soft(look.front ?? '#fbfdff'));

  const { hood } = look;
  const trunk = hood
    ? [surface.body(SIDES[preset], soft(look.coat), 0, hood.from), surface.body(SIDES[preset], soft(hood.colour), hood.from, 1)]
    : [surface.body(SIDES[preset], soft(look.coat))];

  return [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'tip', in: 'root', pivot: j.tip },
    { name: 'body', in: 'tip', pivot: j.hips, blend: neck, ...own('body', trunk, [front]) },
    { name: 'head', in: 'body', pivot: j.neck, ...own('head') },
    { name: 'eyes', in: 'head', pivot: [0, look.eye.y * tall, 0], ...own('eyes', [], eyes(look, j, detail)) },
  ];
}

/**
 * The rest of it, which comes after its trunk: bill, flippers, tail and feet.
 * @param {Look} look @param {any} detail
 * @returns {Part[]}
 */
export function birdLimbs(look, detail) {
  const j = joints(look);
  return [
    { name: 'bill', in: 'head', pivot: j.billRoot, shapes: [billHalf(look, j, detail, true)] },
    { name: 'jaw', in: 'head', pivot: j.billRoot, details: [billHalf(look, j, detail, false)] },
    ...[-1, 1].map((side) => ({
      name: side < 0 ? 'flipL' : 'flipR', in: 'body',
      pivot: [j.shoulder[0] * side, j.shoulder[1], 0], shapes: [flipper(look, j, detail, side)],
    })),
    { name: 'tail', in: 'body', pivot: j.tailRoot, shapes: [tail(look, j, detail)] },
    ...[-1, 1].map((side) => ({
      name: side < 0 ? 'footL' : 'footR', in: 'tip',
      pivot: [j.ankle[0] * side, j.ankle[1], j.ankle[2]], shapes: foot(look, j, detail, side),
    })),
  ];
}
