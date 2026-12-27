/**
 * @file What a guest of the colony is heard doing (`GuestSound` in the contract). Small sounds:
 * the guest is what there is to see.
 */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { noise, whoosh, tone, glide, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;
const around = (rng, value, spread = 0.1) => value * (1 - spread + rng() * spread * 2);

export const GUEST_SOUNDS = {
  // A flat foot pats the snow.
  'guest-step': {
    trim: 2.46, target: -28, limits: [0.3, 0.03, 0.4],
    plan: (k, rng) => [
      noise(0, 0.07, around(rng, 1100), 0.3),
      noise(0.01, 0.05, around(rng, 2500), 0.2),
      tone(0, 0.08, around(rng, 640), 480, 0.06),
    ],
  },
  // A hop from stone to stone.
  'guest-hop': {
    trim: 1.23, target: -25, limits: [0.4, 0.05, 0.45],
    plan: (k, rng) => [
      tone(0, 0.15, around(rng, 560, 0.06), around(rng, 1100, 0.06), 0.18, 'sine', 0.012),
      noise(0, 0.025, 1500, 0.18),
    ],
  },
  // A penguin calls: a little honk up and a longer one down.
  'guest-call': {
    trim: 1.62, target: -22, limits: [0.9, 0.04, 0.5],
    plan: (k, rng) => {
      const pitch = around(rng, 560, 0.07);
      return [
        glide(0, 0.16, pitch, pitch * 1.35, 0.09, 'sawtooth'),
        glide(0.004, 0.155, pitch * 2.02, pitch * 2.7, 0.04, 'triangle'),
        glide(0.2, 0.36, pitch * 1.45, pitch * 0.95, 0.1, 'sawtooth'),
        glide(0.204, 0.355, pitch * 2.92, pitch * 1.92, 0.04, 'triangle'),
      ];
    },
  },
  // Water that is thrown about.
  'guest-splash': {
    trim: 2.06, target: -22, limits: [0.7, 0.06, 0.55],
    plan: (k, rng) => [
      noise(0, 0.1, 1700, 0.3),
      noise(0.05, 0.14, 900, 0.24),
      whoosh(0, 0.4, 2200, 600, 0.22),
      ...bubbles(rng, { at: 0.12, count: 3, gap: 0.08, freq: hz(k(2)), peak: 0.07 }),
    ],
  },
  // A sea elephant grunts, deep and rattling, with enough high in it for a phone.
  'guest-grunt': {
    trim: 1.12, target: -23, limits: [0.9, 0.05, 0.55],
    plan: (k, rng) => {
      const pitch = around(rng, 150, 0.08);
      return [
        glide(0, 0.5, pitch, pitch * 0.72, 0.13, 'sawtooth'),
        glide(0.01, 0.46, pitch * 4.03, pitch * 3, 0.07, 'sawtooth'),
        whoosh(0.02, 0.46, 950, 600, 0.16, 2.5),
        ...[0.08, 0.17, 0.25, 0.34].map((at) => noise(at, 0.035, around(rng, 800), 0.14)),
      ];
    },
  },
  // A chick peeps twice.
  'guest-chick': {
    trim: 1.02, target: -25, limits: [0.55, 0.04, 0.4],
    plan: (k, rng) => {
      const pitch = around(rng, 2100, 0.07);
      return [
        tone(0, 0.11, pitch, pitch * 1.35, 0.13, 'sine', 0.02),
        tone(0.17, 0.14, pitch * 1.12, pitch * 1.5, 0.12, 'sine', 0.025),
      ];
    },
  },
};
