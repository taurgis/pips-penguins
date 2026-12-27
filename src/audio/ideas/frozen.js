/**
 * @file A cube of ice cracks and melts, and whoever was in it is free. The form of a sound is at the
 * top of `audio/sounds/board.js`; the cube itself takes 0.3 s (`render/scene/ideas/frozen.js`).
 */

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, bubbles, whoosh, tone } from 'pips-engine/audio/steps.js';

const around = (rng, value) => value * (0.9 + rng() * 0.2);

export default {
  // Three dry cracks in the ice, water that runs off, two drops, and a small glad chime.
  thaw: {
    trim: 1, target: -24, limits: [1.4, 0.05, 0.5], telling: true,
    plan: (k, rng) => [
      noise(0, 0.025, around(rng, 3200), 0.3),
      tone(0, 0.05, around(rng, 1900), 700, 0.12),
      noise(0.07, 0.02, around(rng, 2400), 0.22),
      noise(0.11, 0.03, around(rng, 4200), 0.26),
      tone(0.11, 0.06, around(rng, 2500), 900, 0.1),
      whoosh(0.14, 0.34, 3600, 900, 0.12, 1.1),
      ...bubbles(rng, { at: 0.24, count: 3, gap: 0.1, freq: midiToFrequency(k(2)), rise: 1.12, peak: 0.07 }),
      note('kalimba', k(2), 0.34, 0.12, 0.24, rng),
      note('bell', k(4), 0.44, 0.3, 0.22, rng),
    ],
  },
};
