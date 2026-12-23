/**
 * @file The Adélie: all black and white, with a white ring round each eye, a bill
 * half hidden in feathers and a long stiff tail. On snow it lies down on its
 * belly and toboggans; at a tap it goes round a circle that way. Sources:
 * docs/progress/K1.md.
 */

import { STANDING } from './bird.js';
import { both, during, ease, mix, penguinKind, REST, waddle } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.86,
  profile: STANDING,
  neck: 0.66,
  coat: '#1f2638',
  belly: { half: 1.08, low: 0.06, high: 0.63 },
  eye: { y: 0.815, phi: 0.52, r: 0.046, iris: '#12161f', ring: '#ffffff' },
  bill: { y: 0.75, long: 0.11, thick: 0.058, colour: '#8c4638', lower: '#5a2f2b' },
  feet: { colour: '#f4aea0' },
  tail: { long: 0.22 },
};

/** How wide its circle is, as part of its height. */
const ROUND = 0.36;
/** How far it goes down to lie on its belly. */
const LOW = 0.15;

/** Flat on its belly, pushing with its feet, once round and up again. */
function act(p, t) {
  const down = ease(0.55, 1.05, t) * (1 - ease(3.55, 4.05, t));
  const angle = ease(0.95, 3.65, t) * Math.PI * 2;
  p.turn = -Math.PI / 2 * ease(0.05, 0.5, t) - angle + Math.PI / 2 * ease(4.15, 4.55, t);
  p.x = -Math.sin(angle) * ROUND;
  p.z = -(1 - Math.cos(angle)) * ROUND;
  p.tip = 1.5 * down;
  // On the way down and up it keeps its feet clear of the ice.
  p.drop = LOW * down ** 3 - 0.045 * Math.sin(Math.PI * down) - 0.012 * down;
  p.pitch = -1.05 * down;
  both(p, 'spread', REST.spreadL + 0.65 * down);
  const push = during(1.0, 3.5, t, 0.3);
  const wave = Math.sin(t * 11) * push;
  p.backL = -0.07 * down - Math.max(0, wave) * 0.04;
  p.backR = -0.07 * down - Math.max(0, -wave) * 0.04;
  both(p, 'sweep', 0.35 * down + Math.sin(t * 5.5) * 0.35 * push);
  p.sway = wave * 0.05;
  waddle(p, t * 12, during(0.05, 0.55, t, 0.12) + during(4.1, 4.6, t, 0.12));
  // Up again, it claps its flippers and calls.
  const proud = during(4.55, 5.55, t, 0.25);
  both(p, 'sweep', mix(p.sweepL, Math.sin(t * 16) * 0.5, proud));
  p.spreadL += 0.7 * proud;
  p.spreadR += 0.7 * proud;
  p.pitch -= 0.6 * proud;
  p.jaw = proud * (0.7 + 0.3 * Math.sin(t * 20));
  p.stretch += 0.04 * proud;
}

export const adelie = penguinKind({
  look,
  seed: 2.9,
  long: 5.7,
  sounds: [[0.75, 'hop'], [1.3, 'step'], [1.85, 'step'], [2.4, 'step'], [2.95, 'step'], [4.6, 'call']],
  doings: [['preen', 0.18], ['shuffle', 0.18], ['flap', 0.16], ['shake', 0.12], ['stretch', 0.1]],
  act,
});
