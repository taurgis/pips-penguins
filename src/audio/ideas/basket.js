/**
 * @file The fish basket slides: wicker creaks, the plank of its bottom scrapes over the ice and the
 * fish flap against each other. The form of a sound is at the top of `audio/sounds/board.js`.
 */

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, whoosh, tone } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  basket: {
    trim: 1.48, target: -25, limits: [1, 0.04, 0.5],
    plan: (k, rng) => [
      // the creak of the weave, twice
      tone(0, 0.09, hz(k(0, -1)) * 0.94, hz(k(0, -1)) * 1.08, 0.12, 'sawtooth', 0.02),
      tone(0.17, 0.07, hz(k(1, -1)) * 1.05, hz(k(1, -1)) * 0.92, 0.09, 'sawtooth', 0.015),
      // over the ice
      whoosh(0, 0.4, 1500, 700, 0.14, 1.2),
      // three fish
      ...[0.07, 0.15, 0.27].map((at, n) => noise(at + rng() * 0.02, 0.03, 900 + n * 260, 0.22 - n * 0.03)),
      note('marimba', k(0), 0.3, 0.1, 0.18, rng),
    ],
  },
};
