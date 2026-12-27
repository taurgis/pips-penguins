/**
 * @file Somebody knocks against an ice block. The form of a sound is at the top of
 * `audio/sounds/board.js`.
 */

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, tone } from 'pips-engine/audio/steps.js';

export default {
  // A hard, hollow "tok" with a small glassy ring after it: ice, and not wood.
  block: {
    trim: 1, target: -24, limits: [0.8, 0.06, 0.55],
    plan: (k, rng) => [
      noise(0, 0.018, 3400, 0.3),
      tone(0, 0.11, midiToFrequency(k(0)) * 1.02, midiToFrequency(k(0)), 0.2, 'sine', 0.003),
      tone(0.002, 0.07, 2350, 2290, 0.08, 'sine', 0.003),
      tone(0.001, 0.1, 330, 260, 0.11, 'triangle', 0.006),
      note('bell', k(7), 0.015, 0.22, 0.16, rng),
    ],
  },
};
