/**
 * @file The camera: near enough for a finger on a phone and near on a tablet too, whoever dives off is
 * still seen to splash, and for the party at the end everybody comes into view. Every level, on the
 * sizes of real phones and tablets.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PerspectiveCamera } from 'three';
import { createSession } from '../../../src/core/session.js';
import { LEVELS } from '../../../src/levels/index.js';
import { createFit } from '../../../src/render/scene/fit.js';
import { createSwim, planTurn, stageOf } from '../../../src/render/swim/index.js';
import { WATER } from '../../../src/shared/floe.js';

/** CSS pixels, and the room that the buttons and Pip's words take there (ui/play/play.css). */
const PHONES = [
  { name: '320x460', width: 320, height: 460, insets: { top: 114, bottom: 96, left: 0, right: 0 } },
  { name: '320x568', width: 320, height: 568, insets: { top: 130, bottom: 96, left: 0, right: 0 } },
  { name: '375x553', width: 375, height: 553, insets: { top: 134, bottom: 96, left: 0, right: 0 } },
  { name: '375x667', width: 375, height: 667, insets: { top: 134, bottom: 96, left: 0, right: 0 } },
  { name: '402x874', width: 402, height: 874, insets: { top: 196, bottom: 130, left: 0, right: 0 } },
  { name: '667x375', width: 667, height: 375, insets: { top: 26, bottom: 4, left: 124, right: 124 } },
];
/** The same for tablets. */
const TABLETS = [
  { name: '1024x768', width: 1024, height: 768, insets: { top: 26, bottom: 4, left: 188, right: 188 } },
  { name: '768x1024', width: 768, height: 1024, insets: { top: 92, bottom: 112, left: 0, right: 0 } },
];

function fitOn({ width, height, insets }) {
  const canvas = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };
  const fit = createFit(/** @type {any} */ ({ camera: new PerspectiveCamera(22, 1, 1, 200), canvas, width, height }));
  fit.setInsets(insets);
  return fit;
}

/** Where the penguins of the plan of a level splash down on a phone. */
function splashesOf(level) {
  const swim = createSwim(stageOf(level, true).lane);
  const found = [];
  const splash = swim.splash;
  swim.splash = (landing) => {
    found.push([landing.x, landing.z]);
    splash(landing);
  };
  const session = createSession(level);
  let t = 0;
  for (const move of level.plan) {
    if (move.pip && move.pip !== session.state.pip) session.walk(move.pip);
    const plan = planTurn(stageOf(level, true), session.play(move), { swim, t0: t });
    t += plan.end + 1;
  }
  return found;
}

const onScreen = (point, { width, height }) => point.x > 0 && point.x < width && point.y > 0 && point.y < height;

test('whoever dives off is seen to splash, in every level on every screen', () => {
  const splashes = LEVELS.map(splashesOf);
  assert.ok(splashes.flat().length > LEVELS.length);
  for (const phone of [...PHONES, ...TABLETS]) {
    const fit = fitOn(phone);
    LEVELS.forEach((level, i) => {
      fit.frame(stageOf(level, fit.near).plan);
      for (const [x, z] of splashes[i]) assert.ok(onScreen(fit.toScreen(x, WATER, z), phone), `level ${level.id} on ${phone.name}: ${x.toFixed(2)}, ${z.toFixed(2)}`);
    });
  }
});

test('on a phone upright the floe is near enough for a finger', () => {
  // half of the levels at least this far from one penguin to the next, in CSS pixels
  for (const [name, wanted] of [['375x667', 48], ['375x553', 43]]) {
    const phone = PHONES.find((one) => one.name === name);
    const fit = fitOn(phone);
    const steps = LEVELS.map((level) => {
      fit.frame(stageOf(level, fit.near).plan);
      return fit.step;
    }).sort((a, b) => a - b);
    assert.ok(steps[steps.length >> 1] >= wanted, `${name}: ${steps[steps.length >> 1].toFixed(1)}`);
  }
});

test('on a tablet the penguins fill the screen, and the party still eases out', () => {
  for (const [name, wanted] of [['1024x768', 80], ['768x1024', 80]]) {
    const tablet = TABLETS.find((one) => one.name === name);
    const fit = fitOn(tablet);
    const steps = LEVELS.map((level) => {
      fit.frame(stageOf(level, fit.near).plan);
      return fit.step;
    }).sort((a, b) => a - b);
    assert.ok(steps[steps.length >> 1] >= wanted, `${name}: ${steps[steps.length >> 1].toFixed(1)}`);
    fit.frame(stageOf(LEVELS[0], fit.near).plan);
    const near = fit.step;
    fit.wide(true);
    assert.ok(fit.step < near - 2, `${name}: ${fit.step} < ${near}`);
  }
});

test('for the party the camera eases out until the whole lane is in view', () => {
  const phone = PHONES.find((one) => one.name === '375x667');
  const fit = fitOn(phone);
  for (const level of [LEVELS[0], LEVELS[61], LEVELS[199]]) {
    const { plan, lane } = stageOf(level, fit.near);
    fit.frame(plan);
    fit.wide(false);
    assert.ok(fit.moving, `level ${level.id} sets off`);
    let seconds = 0;
    while (fit.moving && seconds < 10) {
      fit.update(1 / 60);
      seconds += 1 / 60;
    }
    assert.ok(seconds > 0.8 && seconds < 5, `level ${level.id}: ${seconds.toFixed(1)} s`);
    for (let s = 0; s < lane.length; s += 0.5) {
      // as they swim it round his cheer
      const { x, z } = lane.ride(s, 1);
      assert.ok(onScreen(fit.toScreen(x, WATER, z), phone), `level ${level.id}: ${x.toFixed(2)}, ${z.toFixed(2)}`);
    }
  }
});

test('with calm motion the camera is there at once, and a new level starts near again', () => {
  const fit = fitOn(PHONES.find((one) => one.name === '375x667'));
  const { plan } = stageOf(LEVELS[0], fit.near);
  fit.frame(plan);
  const near = fit.step;
  fit.wide(true);
  assert.equal(fit.moving, false);
  assert.ok(fit.step < near - 2, `${fit.step} < ${near}`);
  fit.frame(plan);
  assert.equal(fit.step, near);
});

test('on a phone on its side Pip\u2019s floe is whole, down to the water', () => {
  const phone = PHONES.find((one) => one.name === '667x375');
  const fit = fitOn(phone);
  for (const level of LEVELS) {
    const { plan } = stageOf(level, fit.near);
    fit.frame(plan);
    for (const [x, z] of Object.values(plan.seats)) {
      for (const side of [-1, 1]) {
        const corner = fit.toScreen(x + side * plan.seat[0], plan.water, z + plan.seat[1]);
        assert.ok(onScreen(corner, phone), `level ${level.id}: ${corner.y.toFixed(0)}`);
      }
    }
  }
});
