/**
 * @file The chinstrap: a white face under a black cap, and the thin black line
 * from ear to ear under its chin. It is a climber: at a tap it hops on to a
 * block of ice and calls there, flippers out and its raised head swaying from
 * side to side. Sources: docs/progress/K2.md.
 */

import { box, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { both, during, ease, mix, penguinKind, REST, waddle } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.9,
  profile: STANDING,
  neck: 0.66,
  coat: '#222b42',
  belly: { half: 1.2, low: 0.06, high: 0.66 },
  eye: { y: 0.815, phi: 0.52, r: 0.046, iris: '#a4552f' },
  bill: { y: 0.752, long: 0.14, thick: 0.048, colour: '#20242f', lower: '#333a48' },
  feet: { colour: '#f6aaa0' },
  tail: { long: 0.15 },
  marks(surface, detail, fine) {
    const cols = Math.max(10, Math.round(22 * fine));
    // White up to over the eyes; the black cap comes down to the bill.
    const face = surface.patch({
      from: -1.8, to: 1.8,
      low: () => 0.62,
      high: (u) => 0.875 - 0.035 * Math.exp(-(((2 * u - 1) / 0.16) ** 2)),
      cols, rows: Math.max(4, Math.round(8 * fine)), lift: 0.014,
    }, '#fbfdff');
    const chin = (u) => 0.685 + 0.175 * Math.abs(2 * u - 1) ** 2.4;
    const strap = surface.patch({
      from: -1.82, to: 1.82, low: chin, high: (u) => chin(u) + 0.028,
      cols, rows: 1, lift: 0.024,
    }, '#1b2236');
    return { body: { details: [face, strap] } };
  },
};

/** The block of ice beside it: how high, where its middle is, and how wide. */
const HIGH = 0.19;
const AT = [0.62, 0, 0];
const WIDE = 0.5;

function block(detail) {
  const tall = look.tall;
  return [{
    name: 'block', pivot: [0, 0, 0],
    shapes: [box({
      c: [AT[0] * tall, (HIGH / 2) * tall, AT[2] * tall], size: [WIDE * tall, HIGH * tall, WIDE * tall],
      radius: 0.04 * tall, detail,
    }, soft('#bfe3f5'))],
  }];
}

const UP = [0.55, 1.15];
const CALL = [1.55, 3.9];
const DOWN = [4.3, 4.9];

/** It turns to the block, hops up, calls with its head swaying, and hops down. */
function act(p, t) {
  const up = ease(UP[0], UP[1], t);
  const down = ease(DOWN[0], DOWN[1], t);
  const on = up * (1 - down);
  // Over the edge and down on to the top: higher than the block on the way.
  const hop = (from, to) => {
    const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return 4 * 0.19 * k * (1 - k);
  };
  p.x = AT[0] * on;
  p.y = HIGH * on + hop(UP[0], UP[1]) + hop(DOWN[0], DOWN[1]);
  // To the block, round to the child, back to where it came from, and round again.
  const side = Math.PI / 2;
  p.turn = mix(0, side, ease(0.05, 0.4, t));
  p.turn = mix(p.turn, 0, ease(1.15, 1.55, t));
  p.turn = mix(p.turn, -side, ease(3.9, 4.3, t));
  p.turn = mix(p.turn, 0, ease(4.95, 5.4, t));
  const flying = during(UP[0], UP[1], t, 0.2) + during(DOWN[0], DOWN[1], t, 0.2);
  both(p, 'spread', REST.spreadL + 0.55 * flying);
  p.stretch -= 0.08 * during(0.35, 0.65, t, 0.14) + 0.08 * during(1.05, 1.4, t, 0.15)
    + 0.08 * during(4.1, 4.4, t, 0.14) + 0.08 * during(4.8, 5.15, t, 0.15);
  waddle(p, t * 12, during(3.9, 4.3, t, 0.12) + during(4.95, 5.4, t, 0.12));
  // The call: bill to the sky, flippers out, the head from side to side.
  const call = during(CALL[0], CALL[1], t, 0.35);
  p.pitch -= 0.85 * call;
  p.stretch += 0.04 * call;
  p.yaw += Math.sin((t - CALL[0]) * 6.5) * 0.62 * call;
  p.sway += Math.sin((t - CALL[0]) * 6.5) * 0.05 * call;
  p.jaw = call * (0.55 + 0.45 * Math.abs(Math.sin(t * 13)));
  both(p, 'spread', p.spreadL + 0.72 * call);
  both(p, 'sweep', 0.25 * call);
  p.eyes *= 1 - 0.55 * call;
}

export const chinstrap = penguinKind({
  look,
  seed: 3.1,
  long: 5.6,
  sounds: [[UP[0], 'hop'], [1.6, 'call'], [2.8, 'call'], [DOWN[0], 'hop']],
  doings: [['preen', 0.18], ['shuffle', 0.2], ['flap', 0.18], ['stretch', 0.08], ['shake', 0.1]],
  act,
  props: block,
});
