/**
 * @file The sea elephant: one great sleepy yawn that ends in a grunt, for when
 * it is too heavy. The form of a sound is at the top of `audio/sounds/board.js`.
 */

import { note, noise, glide, whoosh } from 'pips-engine/audio/steps.js';

export default {
  // Up and slowly down again, hollow with breath, two soft smacks of the lips, and a low note.
  heavy: {
    trim: 1.1, target: -25.5, limits: [1.4, 0.04, 0.5],
    plan: (k, rng) => {
      const pitch = 150 * (0.95 + rng() * 0.1);
      return [
        glide(0, 0.34, pitch, pitch * 1.55, 0.1, 'sawtooth'),
        glide(0.32, 0.6, pitch * 1.55, pitch * 0.66, 0.11, 'sawtooth'),
        glide(0.02, 0.8, pitch * 4.02, pitch * 3.1, 0.045, 'triangle'),
        whoosh(0.02, 0.5, 600, 1400, 0.16, 2.2),
        whoosh(0.46, 0.45, 1300, 520, 0.13, 2.2),
        noise(0.86, 0.035, 820, 0.2),
        noise(0.98, 0.03, 720, 0.16),
        note('marimba', k(0, -1), 0.9, 0.18, 0.2, rng),
      ];
    },
  },
};
