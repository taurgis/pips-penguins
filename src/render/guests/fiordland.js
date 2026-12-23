/**
 * @file The Fiordland penguin: a broad yellow brow that runs from the bill past
 * the eye and hangs down the neck, and white stripes on its cheeks that show
 * when it is excited. It nests in the rain forest: at a tap it slips behind its
 * fern, looks both ways, peeks out and shows its cheeks. Sources:
 * docs/progress/K3.md.
 */

import { Color } from 'three';
import { blob, cyl, soft, tube } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { surfaceOf } from './shapes.js';
import { both, during, ease, penguinKind, REST, waddle } from './stance.js';
import { onSkin, pair, strand } from './tufts.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.8,
  wide: 1.06,
  profile: STANDING,
  neck: 0.66,
  coat: '#333f55',
  belly: { half: 1.1, low: 0.06, high: 0.63 },
  eye: { y: 0.812, phi: 0.5, r: 0.048, iris: '#8c3b2a' },
  bill: { y: 0.75, long: 0.17, thick: 0.068, colour: '#f7861f', lower: '#dc6a14' },
  feet: { colour: '#f2d3c8' },
  marks(surface, detail) {
    // A thin line of black skin where the bill begins.
    const skin = surface.patch({
      from: -0.45, to: 0.45, lift: 0.016, cols: 6, rows: 1,
      low: (u) => 0.71 + 0.01 * (2 * u - 1) ** 2, high: (u) => 0.795 - 0.02 * (2 * u - 1) ** 2,
    }, '#10141d');
    const brow = pair(surface, detail, [[0.2, 0.8], [0.5, 0.878, 0.014], [1.15, 0.89, 0.016], [1.75, 0.82, 0.022], [2.0, 0.7, 0.03]],
      0.026, '#ffd21f', { end: 0.45, root: 0.45 });
    return { head: { shapes: brow, details: [skin] } };
  },
};

/** The stripes lie in the skin, and come out when they are shown. */
function cheeks(detail, surface) {
  const lines = [[0.775, 0.0], [0.737, 0.05], [0.7, 0.1]].flatMap(([y, shorter]) => [-1, 1].map((side) => (
    strand(detail, onSkin(surface, [[0.62 + shorter, y, 0.01], [1.0, y - 0.008, 0.012], [1.45 - shorter, y - 0.022, 0.01]], side),
      0.011 * surface.tall, '#ffffff', { end: 0.5, steps: 3 }))));
  return { name: 'cheeks', in: 'head', pivot: [0, 0.74 * surface.tall, 0], details: lines };
}

const FERN = [-0.55, 0, 0.5];

/** A fern: fronds that rise from one spot and bend over, their edges notched. */
function fern(detail) {
  const s = look.tall;
  const [fx, , fz] = FERN;
  const frond = (angle, reach, high, colour) => {
    const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
    const at = (k, y) => [(fx + dx * reach * k) * s, y * s, (fz + dz * reach * k * 0.55) * s];
    const paint = new Color(colour);
    const cut = detail.sides > 8 ? [4, 10] : detail.sides > 6 ? [4, 7] : [3, 4];
    return tube({
      path: [at(0, 0.02), at(0.4, high), at(1, high * 0.72)], sides: cut[0], steps: cut[1],
      radius: (t) => s * 0.085 * (1 - t * 0.85) * (t * 10 % 2 < 1 ? 1.15 : 0.6),
      color: (t, theta, out) => out.copy(paint),
    });
  };
  return {
    name: 'fern', pivot: [0, 0, 0],
    shapes: [
      frond(-1.55, 0.34, 0.4, '#3f7d4a'), frond(-1.0, 0.28, 0.6, '#4f9457'), frond(1.05, 0.3, 0.56, '#3f7d4a'),
      frond(1.6, 0.38, 0.36, '#4f9457'),
    ],
  };
}

/** A fallen trunk with moss on it, behind: under such things it makes its nest. */
function log(detail) {
  const s = look.tall;
  const moss = (x, r) => blob({ c: [x * s, 0.19 * s, -0.56 * s], r: [r * s, 0.05 * s, 0.1 * s], seg: detail.small }, soft('#6aa04f'));
  return {
    name: 'log', pivot: [0, 0, 0],
    shapes: [
      cyl({ c: [0.2 * s, 0.105 * s, -0.56 * s], r: 0.105 * s, len: 0.66 * s, axis: 'x', sides: detail.sides }, soft('#7a5a42')),
      moss(0.04, 0.12), moss(0.36, 0.09),
    ],
  };
}

/** Behind its fern, a look to each side, a peek out, and the cheeks. */
function act(p, t) {
  const there = ease(0.1, 1.2, t) * (1 - ease(5.0, 6.0, t));
  p.x = -0.52 * there;
  p.z = -0.02 * there;
  p.turn = -Math.PI / 2 * during(0.05, 1.3, t, 0.35) + Math.PI / 2 * during(4.95, 6.1, t, 0.35);
  waddle(p, t * 10, during(0.1, 1.2, t, 0.2) + during(5.0, 6.0, t, 0.2));
  // It ducks and looks: this way, that way.
  const duck = during(1.25, 2.75, t, 0.35);
  p.lean += 0.2 * duck;
  p.stretch -= 0.1 * duck;
  p.yaw += 0.95 * (during(1.45, 2.15, t, 0.3) - during(2.1, 2.8, t, 0.3));
  // Out comes its head, beside the fern.
  const peek = during(2.75, 4.95, t, 0.45);
  p.sway -= 0.26 * peek;
  p.stretch += 0.04 * peek;
  p.roll += 0.2 * during(2.8, 3.6, t, 0.3);
  const show = during(3.45, 4.85, t, 0.25);
  p.yaw += Math.sin(t * 19) * 0.3 * show;
  p.jaw = show * (0.6 + 0.4 * Math.sin(t * 23));
  p.pitch -= 0.3 * show;
  both(p, 'spread', p.spreadL + (0.4 - REST.spreadL) * show);
}

function handle({ bone }, { what, t, calm }) {
  const shown = what === 'act' && !calm ? during(3.35, 4.95, t, 0.25) : 0;
  const size = 0.88 + 0.13 * shown;
  bone.cheeks.scale.set(size, 1, size);
}

export const fiordland = penguinKind({
  look,
  seed: 2.9,
  long: 6.2,
  sounds: [[0.3, 'step'], [0.75, 'step'], [3.5, 'call'], [5.2, 'step'], [5.65, 'step']],
  doings: [['preen', 0.22], ['shake', 0.16], ['shuffle', 0.14], ['flap', 0.1], ['stretch', 0.1]],
  act,
  props: (detail) => [cheeks(detail, surfaceOf(look.profile, look.tall, look.wide)), fern(detail), log(detail)],
  handle,
});
