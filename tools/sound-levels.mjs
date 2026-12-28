/**
 * How loud the game sounds, measured on its own mix in Chromium by pips-engine's meter
 * (`pips-engine/sound/levels.mjs`), with this game's themes, effects and targets.
 *
 * Run: node tools/sound-levels.mjs   (ends with status 1 when a target is missed)
 *
 * - Loudness is K-weighted as in ITU-R BS.1770, in LUFS; 10 lower sounds about
 *   half as loud. The bed is the gated loudness of 24 s of music over 4 seeds,
 *   the punch is the loudest 0.1 s of an effect or a line of Pip.
 * - "Small" is the punch after a steep cut below 500 Hz, a rough stand-in for a
 *   phone speaker. Every effect has to get through it.
 * - Effects are pitched in the key of the place, so each is also measured in
 *   every theme. A sound with `forms` (a row further on in a chain, a bigger
 *   splash) is measured in each of them.
 * - What an effect has to measure stands with the sound itself (`target` in
 *   `src/audio/sounds/` and `src/audio/ideas/`).
 * - Figures say what is loud. Whether it sounds good, only an ear can tell.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { effectForms, soundLevels } from 'pips-engine/sound/levels.mjs';
import { THEMES } from '../src/audio/music/themes.js';
import { SOUNDS } from '../src/audio/effects.js';

const missed = await soundLevels({
  root: join(dirname(fileURLToPath(import.meta.url)), '..'),
  themes: Object.keys(THEMES),
  effects: effectForms(SOUNDS),
  lines: [
    { name: 'pip line', text: 'Veeg de pinguïn naar beneden!', mood: 'talk', target: -27 },
    { name: 'pip cheer', text: 'Drie dezelfde mutsen, en plons!', mood: 'cheer', target: -21.5 },
    { name: 'pip oops', text: 'Zo lukt het niet meer. Eén stap terug!', mood: 'oops', target: -29 },
  ],
  // The tunes stay as the owner approved them; this one is a shade above the range.
  bed: { extra: { bay: 0.1 } },
});
process.exitCode = missed ? 1 : 0;
