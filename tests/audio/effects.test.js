/** Every sound: how long it lasts, how loud it gets, that it stays in key and keeps out of its own way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SOUNDS, SOUND_NAMES, effectPlan } from '../../src/audio/effects.js';
import { planLength, playEffect } from 'pips-engine/audio/effects.js';
import { IDEA_SOUNDS } from '../../src/audio/ideas/index.js';
import { keyNote } from 'pips-engine/audio/steps.js';
import { THEMES } from '../../src/audio/music/themes.js';
import { SCALES, mulberry32 } from 'pips-engine/audio/music/theory.js';
import { harmonyTonic } from 'pips-engine/audio/music/composer.js';
import { SFX_BUS_GAIN, MASTER_GAIN, busGains, volumeGain } from 'pips-engine/audio/mixer.js';
import { DEFAULT_VOLUMES } from '../../src/shared/settings.js';
import { VoiceBudget } from 'pips-engine/audio/music/sequencer.js';
import { root } from '../helpers/files.mjs';
import { FakeContext } from 'pips-engine/testing/fake-audio.js';

/** Sounds of ideas that are still to be built, each by the package of its idea. */
const STILL_TO_COME = [];

const themes = Object.values(THEMES);
/** The ways a sound can be asked for that change what it plays. */
const detailsFor = (name) => SOUNDS[name].forms ?? [{}];
const plan = (name, theme, detail, seed = 7) => effectPlan(name, theme, mulberry32(seed), detail);

function measure(name, theme, detail = {}, seed = 7) {
  const ctx = new FakeContext();
  playEffect(ctx, ctx.destination, plan(name, theme, detail, seed), 0);
  return ctx.measure();
}

/** The names of the contract, the guests' ones written out. */
function contractNames() {
  const contract = readFileSync(join(root, 'src/contracts.js'), 'utf8');
  const listOf = (type) => {
    const end = contract.indexOf(`} ${type}`);
    return [...contract.slice(contract.lastIndexOf('@typedef {', end), end).matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  };
  return [...listOf('Cue'), ...listOf('SoundName'), ...listOf('GuestSound').map((sound) => `guest-${sound}`)];
}

test('every sound name of the contract has a sound, but for ideas that are still to come', () => {
  const names = contractNames();
  assert.ok(names.includes('splash') && names.includes('undo') && names.includes('guest-call'), 'the contract was read');
  assert.deepEqual(SOUND_NAMES.filter((name) => !names.includes(name)), [], 'no sound without a name in the contract');
  const missing = names.filter((name) => !SOUND_NAMES.includes(name));
  assert.deepEqual(missing.filter((name) => !STILL_TO_COME.includes(name)), []);
});

test('every file of an idea is in the list, and no two give one name', () => {
  const files = readdirSync(join(root, 'src/audio/ideas')).filter((file) => file !== 'index.js');
  assert.equal(IDEA_SOUNDS.length, files.length);
  const own = IDEA_SOUNDS.flatMap((sounds) => Object.keys(sounds));
  assert.equal(new Set(SOUND_NAMES).size, SOUND_NAMES.length);
  assert.ok(own.every((name) => SOUND_NAMES.includes(name)));
});

for (const name of SOUND_NAMES) {
  const [seconds, low, high] = SOUNDS[name].limits;
  test(`${name}: at most ${seconds} s, peak between ${low} and ${high}, in every theme`, () => {
    for (const theme of themes) {
      for (const detail of detailsFor(name)) {
        for (const seed of [7, 99]) {
          const what = `${theme.id} ${JSON.stringify(detail)} seed ${seed}`;
          const heard = measure(name, theme, detail, seed);
          assert.ok(heard.seconds > 0.02 && heard.seconds <= seconds, `${what}: ${heard.seconds.toFixed(2)} s`);
          assert.ok(heard.peak >= low && heard.peak <= high, `${what}: peak ${heard.peak.toFixed(3)}`);
          assert.ok(planLength(plan(name, theme, detail, seed)) <= 2.2, `${what}: short enough to be waited for`);
        }
      }
    }
  });
}

test('at the default volumes no effect comes near clipping, and none is lost', () => {
  const gain = busGains(DEFAULT_VOLUMES);
  assert.equal(gain.sfx, SFX_BUS_GAIN * volumeGain(0.8));
  assert.equal(gain.master, MASTER_GAIN);
  for (const name of SOUND_NAMES) {
    const out = measure(name, THEMES.menu, detailsFor(name)[0]).peak * gain.sfx * gain.master;
    assert.ok(out > 0.01 && out < 0.45, `${name}: ${out.toFixed(3)}`);
  }
});

test('every note of every effect is in the key of the music', () => {
  for (const theme of themes) {
    const allowed = new Set(SCALES.pentatonic.map((s) => (harmonyTonic(theme) + s) % 12));
    for (const name of SOUND_NAMES) {
      for (const detail of detailsFor(name)) {
        for (const step of plan(name, theme, detail, 3).filter((s) => s.type === 'note')) {
          assert.ok(allowed.has(step.midi % 12), `${theme.id} ${name}: ${step.midi}`);
        }
      }
    }
  }
});

test('no two voices of an effect start on one pitch at the same moment', () => {
  for (const name of SOUND_NAMES) {
    for (const detail of detailsFor(name)) {
      const notes = plan(name, THEMES.menu, detail).filter((step) => step.type === 'note');
      for (const [i, one] of notes.entries()) {
        for (const other of notes.slice(i + 1)) {
          assert.ok(one.midi !== other.midi || Math.abs(one.at - other.at) >= 0.08, `${name}: ${one.midi} twice at ${one.at}`);
        }
      }
    }
  }
});

/** The pitched notes of a plan, in the order they sound. */
const tune = (name, theme, detail) => plan(name, theme, detail).filter((step) => step.type === 'note')
  .sort((one, other) => one.at - other.at).map((step) => step.midi);

test('every row of a chain sounds one step of the scale higher, five times over, in every theme', () => {
  for (const theme of themes) {
    const scale = Array.from({ length: 20 }, (_, i) => keyNote(theme, i, -1));
    const rows = [1, 2, 3, 4, 5].map((row) => tune('row', theme, { row }));
    for (let row = 1; row < rows.length; row++) {
      rows[row].forEach((midi, i) => {
        assert.equal(scale.indexOf(midi), scale.indexOf(rows[row - 1][i]) + 1, `${theme.id} row ${row + 1}`);
      });
    }
    assert.ok(rows[0].every((midi) => scale.includes(midi)) && rows[4].at(-1) <= 100, `${theme.id}: not shrill`);
  }
});

test('a chain that goes on past the seventh row stays where it is, and odd rows are safe', () => {
  assert.deepEqual(tune('row', THEMES.menu, { row: 12 }), tune('row', THEMES.menu, { row: 7 }));
  assert.deepEqual(tune('row', THEMES.menu, {}), tune('row', THEMES.menu, { row: 1 }));
  assert.deepEqual(tune('row', THEMES.menu, { row: 0 }), tune('row', THEMES.menu, { row: 1 }));
});

test('a chain stays in key with the written tune of every theme', () => {
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  for (const theme of themes) {
    const key = new Set(MAJOR.map((s) => (theme.tonic + s) % 12));
    for (const [, midi] of theme.song.tune) assert.ok(key.has(midi % 12), `${theme.id}: the tune leaves the key`);
    for (const row of [1, 2, 3, 4, 5]) {
      for (const midi of tune('row', theme, { row })) assert.ok(key.has(midi % 12), `${theme.id} row ${row}`);
    }
  }
});

test('a splash grows with the size of the group, and each row lifts it', () => {
  const small = plan('splash', THEMES.menu, { count: 3 });
  const big = plan('splash', THEMES.menu, { count: 9 });
  assert.ok(big.length > small.length && planLength(big) > planLength(small));
  const pitch = (row) => plan('splash', THEMES.menu, { row }).find((step) => step.type === 'tone').from;
  assert.ok(pitch(2) > pitch(1) && pitch(3) > pitch(2));
  assert.deepEqual(plan('splash', THEMES.menu, { count: 40 }), plan('splash', THEMES.menu, { count: 12 }));
});

test('a swap that cannot be done, and a lost level, are never a punishment', () => {
  const stuck = plan('stuck', THEMES.menu, {}).filter((step) => step.type === 'note');
  assert.ok(stuck[1].midi > stuck[0].midi, 'it goes up, like a question');
  // How loud each really is in the mix is measured against its target: tools/sound-levels.mjs.
  for (const name of ['no', 'stuck']) assert.ok(SOUNDS[name].target <= SOUNDS.solved.target - 5, name);
});

test('the key note of the theme lies around C5', () => {
  for (const theme of themes) assert.ok(keyNote(theme, 0) >= 72 && keyNote(theme, 0) < 84, theme.id);
});

test('an unknown name makes no sound, and a flurry of effects stays bounded', () => {
  assert.deepEqual(effectPlan('nope', THEMES.menu, mulberry32(1)), []);
  assert.deepEqual(effectPlan('toString', THEMES.menu, mulberry32(1)), []);
  const ctx = new FakeContext();
  const budget = new VoiceBudget(4, 0);
  for (let i = 0; i < 20; i++) playEffect(ctx, ctx.destination, effectPlan('solved', THEMES.menu, mulberry32(i)), 0, budget);
  assert.ok(budget.denied > 0);
});
