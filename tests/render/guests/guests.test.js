/**
 * The guests of the colony (docs/plan.md, K1 to K3). Every kind in `KINDS` is
 * held to the same rules, so a new one needs no test of its own for these.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGuest, guestSteps, KINDS } from '../../../src/render/guests/index.js';
import { SOUNDS } from '../../../src/audio/effects.js';
import { GUESTS } from '../../../src/shared/guests.js';
import { FRAME, furthest, lowest, MADE, one } from './drawn.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

/**
 * One guest's share: two calls (itself and its ink line) and these triangles, ink
 * included. Twenty of them then take 40 of the calls of a frame, and leave the
 * island room for itself and Pip (docs/architecture.md section 5).
 */
const BUDGET = { high: 5600, balanced: 3600, saver: 1300 };
/** What the whole island may take of the triangles of a frame. */
const ISLAND = { high: 120_000, balanced: 75_000, saver: 26_000 };
const PRESETS = /** @type {(keyof typeof BUDGET)[]} */ (['high', 'balanced', 'saver']);

/** Nobody goes further than this from one picture to the next: a hop at full speed. */
const STEP = 0.08;

test('every kind is a guest of a part', () => {
  const names = GUESTS.map((guest) => guest.name);
  for (const name of MADE) assert.ok(names.includes(name), name);
});

test('a guest says how long its tap and its arrival take, and only sounds that there are', () => {
  for (const name of MADE) {
    const { guest } = one(name);
    for (const { long, sounds } of [guest, guest.arrive]) {
      assert.ok(long > 1 && long <= 8, `${name}: ${long} s`);
      assert.ok(sounds.length, name);
      for (const [at, sound] of sounds) {
        assert.ok(at >= 0 && at < long, `${name}: ${sound} at ${at}`);
        assert.ok(SOUNDS[`guest-${sound}`], `${name}: ${sound}`);
      }
    }
    assert.equal(guest.arrive.from.length, 3);
  }
});

test('each guest, and the whole island together, stays within its budget in all three qualities', (t) => {
  for (const preset of PRESETS) {
    let dearest = 0;
    for (const name of MADE) {
      const guest = createGuest(/** @type {any} */ (name), { preset });
      const meshes = guest.object.children;
      assert.equal(meshes.length, 2, `${name}: itself and its ink line`);
      let triangles = 0;
      for (const mesh of /** @type {any[]} */ (meshes)) {
        assert.equal(mesh.castShadow, false, `${name}: a soft shade lies under a guest instead`);
        // Without ink lines the engine leaves the line out.
        if (!mesh.userData.ink || preset !== 'saver') triangles += mesh.geometry.index.count / 3;
      }
      t.diagnostic(`${name} ${preset}: ${triangles}`);
      assert.ok(triangles <= BUDGET[preset], `${name}, ${preset}: ${triangles} triangles`);
      dearest = Math.max(dearest, triangles);
      guest.dispose();
    }
    assert.ok(dearest * GUESTS.length <= ISLAND[preset], `${preset}: ${dearest} times ${GUESTS.length}`);
  }
});

test('its shape can be made ahead in steps', () => {
  for (const name of MADE) {
    const steps = guestSteps(/** @type {any} */ (name), 'balanced');
    assert.equal(steps.length, 5);
    for (const step of steps) step();
    assert.equal(guestSteps(/** @type {any} */ (name), 'balanced').length, 0, 'made once');
    createGuest(/** @type {any} */ (name)).dispose();
  }
});

/** Every picture of one thing, at 60 a second. */
function film(name, what, seconds, look) {
  const { guest, vertices, ...rest } = one(name);
  guest.pose(what, 0);
  let before = vertices();
  for (let i = 1; i <= seconds * 60; i += 1) {
    guest.pose(what, i * FRAME);
    const now = vertices();
    look(before, now, i * FRAME, rest);
    before = now;
  }
}

/** Each thing a guest does, and for how long it is watched. */
const whole = (name) => {
  const { guest } = one(name);
  return /** @type {['live'|'act'|'arrive', number][]} */ ([['live', 45], ['act', guest.long + 0.2], ['arrive', guest.arrive.long + 0.2]]);
};

test('nothing jumps between two pictures, over the whole time of everything it does', (t) => {
  for (const name of casesOf(import.meta.url, MADE, 4)) {
    for (const [what, seconds] of whole(name)) {
      let worst = 0;
      let when = 0;
      film(name, what, seconds, (before, now, at) => {
        const moved = furthest(before, now);
        if (moved > worst) [worst, when] = [moved, at];
      });
      t.diagnostic(`${name} ${what}: ${worst.toFixed(3)} at ${when.toFixed(2)} s`);
      assert.ok(worst < STEP, `${name}, ${what}: ${worst.toFixed(3)} at ${when.toFixed(2)} s`);
    }
  }
});

test('a tap, a tap on top of it and the day that goes on after it begin without a jump', () => {
  for (const name of casesOf(import.meta.url, MADE, 4)) {
    const { guest, vertices } = one(name);
    let before = null;
    const next = (what, at, where) => {
      guest.pose(what, at);
      const now = vertices();
      if (before) assert.ok(furthest(before, now) < STEP * 1.5, `${name}: ${where}, ${furthest(before, now).toFixed(3)}`);
      before = now;
    };
    const run = (what, from, seconds, where) => {
      for (let i = 0; i < seconds * 60; i += 1) next(what, from + i * FRAME, where);
    };
    for (const clock of [0.4, 3.1, 7.7, 12.9, 21.3]) {
      before = null;
      run('live', clock, 0.5, 'its day');
      run('act', 0, 1.5, `a tap at ${clock}`);
      run('act', 0, guest.long, `a tap during a tap at ${clock}`);
      run('live', clock + guest.long + 2, 1, `after the tap at ${clock}`);
    }
    before = null;
    run('arrive', 0, guest.arrive.long, 'arriving');
    run('live', 50, 1, 'after arriving');
  }
});

test('a picture follows from the time alone', () => {
  for (const name of MADE) {
    const fresh = one(name);
    const used = one(name);
    for (const what of /** @type {const} */ (['act', 'arrive'])) {
      fresh.guest.pose(what, 1.9);
      for (let t = 0; t <= 1.9; t += FRAME) used.guest.pose(what, t);
      used.guest.pose(what, 1.9);
      assert.ok(furthest(fresh.vertices(), used.vertices()) < 1e-3, `${name}, ${what}`);
    }
  }
});

test('nobody goes into the ground, and it comes out of the sea beside its place', () => {
  for (const name of casesOf(import.meta.url, MADE, 4)) {
    for (const [what, seconds] of whole(name)) {
      const landed = what === 'arrive' ? 1.6 : 0;
      film(name, what, seconds, (_, now, at) => {
        if (at >= landed) assert.ok(lowest(now) > -0.02, `${name}, ${what} at ${at.toFixed(2)}: ${lowest(now).toFixed(3)}`);
      });
    }
    const { guest, vertices, own } = one(name);
    guest.pose('arrive', 0);
    assert.ok(Math.max(...vertices().filter((v, i) => v && own[i]).map((v) => v.y)) < 0, `${name} starts under the water`);
  }
});

test('in calm motion it is simply there and breathes, whatever it is asked', () => {
  for (const name of MADE) {
    const { guest, vertices } = one(name);
    guest.pose('live', 0, true);
    const first = vertices();
    let most = 0;
    for (const what of /** @type {const} */ (['live', 'act', 'arrive'])) {
      for (let t = 0; t <= 8; t += 0.25) {
        guest.pose(what, t, true);
        most = Math.max(most, furthest(first, vertices()));
      }
    }
    assert.ok(most > 0.002, `${name} breathes`);
    assert.ok(most < 0.04, `${name} holds still: ${most.toFixed(3)}`);
  }
});

test('about its day it moves, and at a tap it does more', () => {
  for (const name of MADE) {
    const { guest } = one(name);
    for (const [what, seconds] of /** @type {const} */ ([['live', 30], ['act', guest.long]])) {
      let far = 0;
      let first = null;
      film(name, what, seconds, (before, now) => {
        first ??= before;
        far = Math.max(far, furthest(first, now));
      });
      assert.ok(far > (what === 'act' ? 0.2 : 0.06), `${name}, ${what}: ${far.toFixed(3)}`);
    }
    assert.equal(typeof KINDS[name].moves, 'function');
  }
});
