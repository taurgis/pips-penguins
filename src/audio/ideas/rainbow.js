/**
 * @file The rainbow hat helps a row: a quick run of glass notes up the scale, one for each colour of
 * the band. The form of a sound is at the top of `audio/sounds/board.js`.
 */

import { note, noise } from 'pips-engine/audio/steps.js';

export default {
  rainbow: {
    telling: true, trim: 0.88, target: -23, limits: [1.4, 0.04, 0.5],
    plan: (k, rng) => [
      // after the chime of the row, and above it
      ...[0, 1, 2, 3, 4, 5].map((s, n) => note(n % 2 ? 'kalimba' : 'bell', k(s + 3), 0.2 + n * 0.05, 0.14, 0.2, rng)),
      noise(0.2, 0.06, 5200, 0.05),
      noise(0.45, 0.08, 4400, 0.06),
    ],
  },
};
