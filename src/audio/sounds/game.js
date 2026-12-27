/** @file The moments around the board: solved, the colony, a treasure, and the buttons. */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, whoosh, pop, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;

export const GAME_SOUNDS = {
  // Everybody swims: a run up and a warm chord. It waits for the last splash.
  solved: {
    telling: true, trim: 1.08, target: -18, limits: [2, 0.2, 0.75], dip: [0.4, 1.5], lead: 0.35,
    plan: (k, rng) => [
      ...[0, 1, 2, 3, 4, 5].map((s, n) => note(n % 2 ? 'bell' : 'kalimba', k(s, -1), n * 0.09, 0.2, 0.42, rng)),
      note('bell', k(5, -1), 0.6, 0.8, 0.36, rng),
      note('bell', k(2, -1), 0.6, 0.8, 0.24, rng),
      note('marimba', k(0, -1), 0.6, 0.6, 0.36, rng),
    ],
  },
  // A guest climbs out of the sea on to the island: water and a little welcome.
  colony: {
    telling: true, trim: 1.01, target: -19, limits: [2, 0.15, 0.7], dip: [0.45, 1.6],
    plan: (k, rng) => [
      noise(0, 0.12, 1800, 0.22),
      whoosh(0, 0.45, 1900, 520, 0.2),
      ...bubbles(rng, { at: 0.12, count: 4, gap: 0.08, freq: hz(k(0)), rise: 1.12, peak: 0.08 }),
      ...[[2, 0.45], [4, 0.6], [3, 0.75], [5, 0.92]].map(([s, at]) => note('marimba', k(s, -1), at, 0.16, 0.42, rng)),
      note('bell', k(5), 0.94, 0.6, 0.26, rng),
      note('kalimba', k(2, -1), 0.95, 0.4, 0.22, rng),
    ],
  },
  // A treasure for a clever moment: glass-bright sparks.
  treasure: {
    telling: true, trim: 1.12, target: -19, limits: [2, 0.15, 0.7], dip: [0.5, 1.3],
    plan: (k, rng) => [
      ...[0, 2, 3, 5, 7].map((s, n) => note('bell', k(s), n * 0.11, 0.3, 0.3, rng)),
      ...[0, 2, 4].map((n) => noise(0.06 + n * 0.11, 0.07, 4800, 0.09)),
      note('marimba', k(0, -1), 0.55, 0.5, 0.36, rng),
      note('kalimba', k(8), 0.62, 0.4, 0.24, rng),
    ],
  },
  // Step back: three quick notes down and a soft sweep.
  undo: {
    trim: 0.58, target: -20, limits: [0.75, 0.15, 0.5],
    plan: (k, rng) => [
      ...[4, 2, 0].map((s, n) => note('kalimba', k(s, -1), n * 0.06, 0.1, 0.45, rng)),
      note('kalimba', k(2), 0.12, 0.08, 0.36, rng),
      whoosh(0, 0.24, 2900, 900, 0.34),
    ],
  },
  // A touch that has no sound of its own: one very quiet wooden tap, never more than ten a second.
  tick: {
    gap: 0.09, trim: 0.78, target: -33, limits: [0.25, 0.01, 0.2],
    plan: (k, rng) => [
      note('marimba', k(5), 0, 0.03, 0.14, rng),
      noise(0, 0.012, 2400, 0.06),
    ],
  },
  // Any other button: one soft wooden note, on either of two bars.
  button: {
    trim: 1.07, target: -23, limits: [0.45, 0.07, 0.4],
    plan: (k, rng) => [
      note(rng() < 0.5 ? 'marimba' : 'kalimba', k([0, 1, 2][Math.floor(rng() * 3)]), 0, 0.1, 0.34, rng),
      pop(0, 760, 0.03),
    ],
  },
};
