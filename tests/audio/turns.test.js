/** Music, effects and Pip each have their turn. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeWindow } from 'pips-engine/testing/fake-audio.js';
import { turnRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { effectPlan } from '../../src/audio/effects.js';
import { THEMES } from '../../src/audio/music/themes.js';

turnRules({
  createAudio, effectPlan, themes: THEMES, effects: ['row', 'solved', 'colony', 'treasure'], quiet: ['bump'],
  lines: { short: 'Drie dezelfde mutsen.', long: 'Hallo daar, kijk eens goed welke pinguïn mag springen!', read: 'Schuif een pinguïn.' },
});

test('the win waits until the last splash has been heard', () => {
  const win = fakeWindow();
  const audio = createAudio({ window: win, document: { hidden: false }, seed: 1 });
  audio.setVolumes({ music: 0 });
  audio.unlock();
  const sources = () => win.contexts[0].nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise');
  const startOf = (effect, detail) => {
    const before = sources().length;
    audio.sfx(effect, detail);
    return Math.min(...sources().slice(before).map((node) => node.startTime));
  };
  const splash = startOf('splash', { count: 3 });
  assert.ok(startOf('solved') - splash >= 0.3);
});
