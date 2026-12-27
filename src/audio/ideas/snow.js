/**
 * @file Somebody comes down in fresh snow. The form of a sound is at the top of
 * `audio/sounds/board.js`.
 */

import { noise, tone, whoosh } from 'pips-engine/audio/steps.js';

export default {
  // A soft, dull "poff" with the small crunches of new snow being pressed. No note: snow is quiet.
  snow: {
    trim: 1.38, target: -25, limits: [0.6, 0.04, 0.5],
    plan: (k, rng) => {
      const around = (value) => value * (0.9 + rng() * 0.2);
      return [
        tone(0, 0.13, around(230), 140, 0.14, 'sine', 0.012),
        noise(0, 0.09, around(650), 0.34),
        whoosh(0.005, 0.3, 1900, 520, 0.2, 0.7),
        noise(0.035, 0.025, around(2600), 0.16),
        noise(0.08, 0.02, around(3300), 0.13),
        noise(0.125, 0.025, around(2100), 0.1),
      ];
    },
  },
};
