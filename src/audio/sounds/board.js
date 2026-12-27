/**
 * @file What the board does: penguins, the floe and the sea. The form of a sound:
 *
 * - `plan(k, rng, detail)`: the steps (pips-engine's `audio/steps.js`); `k(index, octave)` is a note in the key.
 * - `trim`: a factor on the levels of the plan, set so that it lands on `target`.
 * - `target`: how loud its punch is in the mix, in LUFS (`tools/sound-levels.mjs`).
 * - `limits`: longest audible time in seconds, and the range of the dry peak on the effects bus.
 * - `forms`: details that change what it plays; the tests and the meter try each of them.
 * - `by`: the field of the detail that makes it another sound (two of them can play at once).
 * - `dip`: `[depth, seconds]`, how far the music steps back under it, and for how long.
 * - `telling`: it says what happened, so Pip does not talk through it.
 * - `lead`: seconds that it starts after the call.
 */
import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { note, noise, glide, whoosh, tone, bubble, bubbles } from 'pips-engine/audio/steps.js';

const hz = midiToFrequency;
const around = (rng, value, spread = 0.1) => value * (1 - spread + rng() * spread * 2);

/** A chain sounds one step higher with every row, up to the seventh. */
const stepOf = (row = 1) => Math.min(7, Math.max(1, Math.round(row))) - 1;
/** The octave that keeps a chime between bright and shrill in every key. */
const chimeOctave = (k) => (k(0) >= 79 ? -1 : 0);

/** Somebody comes down in the sea; `count`, how many dive in this group, makes it bigger. */
const splash = (k, rng, { row = 1, count = 3 } = {}) => {
  const size = Math.min(12, Math.max(1, count));
  const step = stepOf(row);
  return [
    noise(0, 0.08, 1800, 0.24),
    noise(0.02, 0.12 + size * 0.008, 900, 0.2 + size * 0.004),
    whoosh(0, 0.3 + size * 0.025, 2200, 620 - size * 15, 0.2),
    tone(0, 0.13, hz(k(step + 2, chimeOctave(k))), hz(k(step, chimeOctave(k) - 1)), 0.2),
    ...bubbles(rng, { at: 0.1, count: 2 + Math.round(size / 2), gap: 0.055, freq: hz(k(step, chimeOctave(k))), peak: 0.07 }),
  ];
};

export const BOARD_SOUNDS = {
  // A penguin is picked up: "hup", and a light note.
  pick: {
    trim: 0.8, target: -25, limits: [0.5, 0.04, 0.4],
    plan: (k, rng) => [
      tone(0, 0.09, around(rng, 560), around(rng, 880), 0.14, 'sine', 0.012),
      note('kalimba', k(2), 0.04, 0.08, 0.3, rng),
    ],
  },
  // Two change places: two little flipper steps.
  swap: {
    trim: 0.8, target: -25, limits: [0.6, 0.05, 0.45],
    plan: (k, rng) => [
      note('marimba', k(1), 0, 0.1, 0.32, rng),
      noise(0, 0.03, around(rng, 1400), 0.24),
      note('marimba', k(3), 0.14, 0.1, 0.32, rng),
      noise(0.14, 0.03, around(rng, 1800), 0.22),
    ],
  },
  // Three in a row: one note for each, and the whole chime a step higher for every row of a chain.
  row: {
    by: 'row', forms: [{ row: 1 }, { row: 3 }, { row: 5 }], telling: true, dip: [0.55, 0.9],
    trim: 1.02, target: -20, limits: [1.4, 0.1, 0.6],
    plan: (k, rng, { row = 1 } = {}) => {
      const step = stepOf(row);
      const octave = chimeOctave(k);
      return [
        note('marimba', k(step, octave), 0, 0.14, 0.4, rng),
        note('kalimba', k(step + 2, octave), 0.07, 0.12, 0.34, rng),
        note('bell', k(step + 4, octave), 0.14, 0.3, 0.3, rng),
      ];
    },
  },
  // One pushes off: a short whistle up and a flap. Quiet, since they come in rows.
  dive: {
    trim: 1.09, target: -27, limits: [0.4, 0.03, 0.4],
    plan: (k, rng) => [
      tone(0, 0.13, around(rng, 520), around(rng, 1050), 0.13, 'sine', 0.025),
      whoosh(0.01, 0.2, 700, around(rng, 2100), 0.2, 1.4),
    ],
  },
  splash: {
    by: 'row', forms: [{ count: 3 }, { count: 9 }, { count: 3, row: 4 }],
    trim: 1.69, target: -22, limits: [1, 0.08, 0.6],
    plan: splash,
  },
  // The floe leans: the ice creaks and the water runs off the side that comes up.
  tip: {
    trim: 1.53, target: -24, limits: [1, 0.05, 0.5],
    plan: (k, rng) => [
      glide(0, 0.4, hz(k(0, -1)), hz(k(0, -1)) * 0.9, 0.09, 'triangle'),
      noise(0.02, 0.03, 700, 0.18),
      noise(0.13, 0.025, 1000, 0.14),
      noise(0.21, 0.03, 620, 0.16),
      whoosh(0.08, 0.55, 2400, 650, 0.2, 0.9),
      ...bubbles(rng, { at: 0.34, count: 3, gap: 0.09, freq: hz(k(2)), rise: 0.9, peak: 0.05 }),
    ],
  },
  // Bellies on the ice: a long smooth hiss. Where it ends is `bump`.
  slide: {
    trim: 0.86, target: -25, limits: [1.1, 0.02, 0.4],
    plan: (k, rng) => [
      whoosh(0, 0.75, around(rng, 3400), 1600, 0.22, 0.9),
      whoosh(0.04, 0.65, 1500, around(rng, 950), 0.14, 1.6),
      glide(0.02, 0.5, hz(k(3)), hz(k(1)), 0.025),
    ],
  },
  // Somebody comes to rest: a soft bump of a round belly.
  bump: {
    trim: 1.21, target: -24, limits: [0.45, 0.08, 0.55],
    plan: (k, rng) => [
      tone(0, 0.12, around(rng, 320, 0.06), 190, 0.1),
      noise(0, 0.07, around(rng, 900), 0.4),
      note('marimba', k(0), 0.005, 0.1, 0.24, rng),
      noise(0.004, 0.035, 2200, 0.3),
    ],
  },
  // As many from both sides: the floe stays level and hums.
  level: {
    trim: 0.96, target: -23, limits: [1.1, 0.06, 0.45], dip: [0.65, 0.9],
    plan: (k) => [
      glide(0, 0.8, hz(k(0, -1)), hz(k(0, -1)), 0.09, 'triangle'),
      glide(0.01, 0.78, hz(k(0)), hz(k(0)) * 1.006, 0.09, 'triangle'),
      glide(0.03, 0.75, hz(k(3)), hz(k(3)) * 0.995, 0.05),
    ],
  },
  // A swimmer leaps: a small "plip" up and down again.
  leap: {
    trim: 1.44, target: -28, limits: [0.5, 0.02, 0.35],
    plan: (k, rng) => [
      tone(0, 0.1, hz(k(3)), hz(k(3)) * 1.5, 0.11, 'sine', 0.02),
      noise(0.19, 0.06, around(rng, 1900), 0.14),
      bubble(0.21, hz(k(1)), 0.07),
    ],
  },
  // A swap that cannot be done: one soft wooden "bom", never a buzzer.
  no: {
    trim: 1.22, target: -24, limits: [0.55, 0.07, 0.45],
    plan: (k, rng) => [
      note('marimba', k(1, -1), 0, 0.16, 0.22, rng),
      tone(0, 0.16, hz(k(1)), hz(k(0)), 0.14, 'triangle', 0.012),
      tone(0.004, 0.12, hz(k(3)), hz(k(2)), 0.05, 'sine', 0.012),
      noise(0.002, 0.04, 1200, 0.08),
    ],
  },
  // It cannot be won any more: a small "hmm?" that goes up, like a question.
  stuck: {
    trim: 0.63, target: -23, limits: [1.1, 0.05, 0.4], dip: [0.6, 0.9], lead: 0.15,
    plan: (k, rng) => [
      note('flute', k(2, -1), 0, 0.2, 0.34, rng),
      note('flute', k(3, -1), 0.28, 0.4, 0.36, rng),
      note('kalimba', k(5), 0.3, 0.1, 0.16, rng),
    ],
  },
};
