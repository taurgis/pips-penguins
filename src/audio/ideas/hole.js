/**
 * @file A penguin drops through the hole: a round "plunk", a little water and
 * bubbles that come up after it. The form of a sound is at the top of
 * `audio/sounds/board.js`.
 */

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { noise, whoosh, tone, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export default {
  hole: {
    trim: 1, target: -24, limits: [1, 0.05, 0.55],
    plan: (k, rng) => [
      tone(0, 0.17, hz(k(3)), hz(k(0, -1)), 0.22, 'sine', 0.006),
      tone(0.012, 0.09, hz(k(5)), hz(k(2)), 0.07, 'triangle', 0.006),
      noise(0.01, 0.06, 1400, 0.2),
      whoosh(0.03, 0.28, 1900, 550, 0.14, 1.4),
      // the hollow ring of the water in the ice
      tone(0.14, 0.2, hz(k(1)), hz(k(1)) * 1.12, 0.07, 'sine', 0.02),
      ...bubbles(rng, { at: 0.24, count: 4, gap: 0.085, freq: hz(k(1)), peak: 0.06 }),
    ],
  },
};
