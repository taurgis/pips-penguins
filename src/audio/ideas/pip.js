/**
 * @file Pip leaps to his other floe. The form of a sound is at the top of `audio/sounds/board.js`;
 * the leap itself takes `WALK` in `render/scene/host.js`.
 */

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, whoosh, tone } from 'pips-engine/audio/steps.js';

/** Seconds from the push off to the landing. */
const LANDS = 0.62;

export default {
  // A small push off the ice, the air past his ears going up and down, and two paws in the snow.
  walk: {
    trim: 1, target: -26, limits: [1.1, 0.03, 0.45],
    plan: (k, rng) => [
      noise(0, 0.035, 1100, 0.2),
      tone(0, 0.14, midiToFrequency(k(0)), midiToFrequency(k(3)), 0.1, 'triangle', 0.012),
      whoosh(0.05, 0.3, 800, 2600, 0.12, 1.4),
      whoosh(0.34, 0.26, 2400, 900, 0.1, 1.4),
      noise(LANDS, 0.07, 800, 0.34),
      noise(LANDS + 0.07, 0.05, 1500, 0.2),
      note('marimba', k(0), LANDS + 0.01, 0.1, 0.22, rng),
    ],
  },
};
