/**
 * The canvas of the start screen (docs/plan.md, H1): where things stand, and
 * that they are made one mesh at a time. Counted from the scene, without a
 * renderer. How long a step takes on a device is not measured here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { framing, onCanvas, SCENE, slotAt, SLOTS } from '../../../src/render/stage/layout.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';

const DT = 1 / 30;
/** The canvas at 375x667, 320x568, 667x375 and 1024x768, and two extremes. */
const CANVASES = [[343, 260], [304, 200], [340, 350], [540, 740], [200, 500], [900, 200]];

/** A guest of two meshes, which writes down how it was posed. */
function guestMaker(log = []) {
  return (name) => {
    const object = new Group();
    for (const y of [0.5, 1.2]) {
      const mesh = new Mesh(new BoxGeometry(0.6, 0.8, 0.4), new MeshBasicMaterial());
      mesh.position.y = y;
      object.add(mesh);
    }
    return { object, long: 1, sounds: [], pose: (what) => log.push([name, what]), dispose() {} };
  };
}

/** Every mesh that would be drawn, on or off the canvas. */
function drawn(scene) {
  const found = [];
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh) found.push(node);
    node.children.forEach(look);
  };
  look(scene);
  return found;
}

/** The meshes on the canvas: those far to the left are being made and not seen. */
function shown(scene) {
  scene.updateMatrixWorld(true);
  return drawn(scene).filter((mesh) => mesh.matrixWorld.elements[12] > -100);
}

/** Updates until the figures are in. */
function settle(content, each = () => {}) {
  for (let n = 1; n <= 300; n++) {
    content.update(DT);
    each(n);
    if (content.settled) return n;
  }
  throw new Error('never settled');
}

const stage = (log) => createStageScene({ guest: guestMaker(log), random: () => 0.5 });

test('Pip and the three guests fit on every canvas', () => {
  for (const [width, height] of CANVASES) {
    const frame = framing(width, height);
    assert.ok(frame.unit * SCENE.width <= width + 1e-9 && frame.unit * SCENE.height <= height + 1e-9);
    const feet = onCanvas(frame, 0, 0, 0);
    assert.ok(Math.abs(feet.x - width / 2) < 1e-9 && feet.y > height / 2 && feet.y < height, `${width}x${height}`);
    for (const slot of SLOTS) {
      for (const x of [slot.x - slot.wide / 2, slot.x + slot.wide / 2]) {
        for (const y of [slot.y, slot.y + slot.tall]) {
          const at = onCanvas(frame, x, y, slot.z);
          assert.ok(at.x >= 0 && at.x <= width && at.y >= 0 && at.y <= height, `${width}x${height} slot ${x} ${y}`);
        }
      }
    }
  }
});

test('a finger finds the guest it is on, and none where Pip sits', () => {
  for (const [width, height] of CANVASES.slice(0, 4)) {
    const frame = framing(width, height);
    SLOTS.forEach((slot, i) => {
      const at = onCanvas(frame, slot.x, slot.y + slot.tall / 2, slot.z);
      assert.equal(slotAt(frame, 3, at.x, at.y), i);
    });
    const face = onCanvas(frame, 0, 1.3, 0);
    assert.equal(slotAt(frame, 3, face.x, face.y), -1);
    assert.equal(slotAt(frame, 0, 10, 10), -1);
  }
});

test('Pip is made after the screen is up, one mesh a step, and then the guests show together', () => {
  const content = stage();
  content.resize(343, 260);
  content.showPip('crystal', ['gentoo', 'king']);
  assert.equal(content.settled, false);
  assert.equal(content.lively, true);
  const ground = drawn(content.scene).length;
  let before = ground;
  let seen = shown(content.scene).length;
  const arrivals = [];
  settle(content, (n) => {
    const all = drawn(content.scene).length;
    const visible = shown(content.scene).length;
    // A step sends at most one new mesh to the graphics chip, on or off the canvas.
    assert.ok(all - before <= 1 || visible > seen, `step ${n} makes ${all - before} meshes at once`);
    if (visible !== seen) arrivals.push([n, visible - seen]);
    before = all;
    seen = visible;
  });
  // Pip with his shade, and then both guests with theirs at once.
  assert.equal(arrivals.length, 2, JSON.stringify(arrivals));
  assert.ok(arrivals[0][0] > 3, 'the screen is up before the first figure is made');
  assert.equal(arrivals[1][1], 6, JSON.stringify(arrivals));
});

test('a guest whose package is not done yet holds nothing up', () => {
  const content = createStageScene({ random: () => 0.5 });
  content.resize(343, 260);
  content.showPip('floe', ['nobody']);
  settle(content);
  content.scene.updateMatrixWorld(true);
  for (const mesh of drawn(content.scene)) {
    assert.ok(mesh.matrixWorld.elements.every(Number.isFinite));
  }
  const alone = stage();
  alone.resize(343, 260);
  alone.showPip('floe', []);
  settle(alone);
  assert.equal(shown(content.scene).length, shown(alone.scene).length, 'no shade of somebody who cannot be seen');
  const slot = onCanvas(framing(343, 260), SLOTS[0].x, SLOTS[0].tall / 2, SLOTS[0].z);
  assert.equal(content.at(slot.x, slot.y), null);
});

test('a later visit shows everyone at once, and only who belongs there', () => {
  const content = stage();
  content.resize(343, 260);
  content.showPip('floe', ['gentoo']);
  settle(content);
  const one = shown(content.scene).length;
  content.showPip('floe', []);
  assert.ok(shown(content.scene).length < one);
  assert.equal(content.settled, true);
  content.showPip('floe', ['gentoo']);
  content.update(1);
  assert.equal(shown(content.scene).length, one);
});

test('a tap names the guest, which does its own thing and then lives on', () => {
  const log = [];
  const content = stage(log);
  content.resize(343, 260);
  content.showPip('floe', ['gentoo', 'king']);
  const frame = framing(343, 260);
  const second = onCanvas(frame, SLOTS[1].x, SLOTS[1].tall / 2, SLOTS[1].z);
  assert.equal(content.at(second.x, second.y), null, 'not before it is there');
  settle(content);
  assert.equal(content.at(second.x, second.y), 'king');
  content.act('king');
  log.length = 0;
  content.update(DT);
  assert.deepEqual(log.filter(([name]) => name === 'king'), [['king', 'act']]);
  for (let i = 0; i < 60; i++) content.update(DT);
  log.length = 0;
  content.update(DT);
  assert.deepEqual(log.filter(([name]) => name === 'king'), [['king', 'live']]);
  content.act();
  assert.equal(content.lively, true);
});

test('in calm motion everyone is there at once and the picture stands still', () => {
  const content = stage();
  content.resize(343, 260, { x: 0, y: 0, width: 343, height: 200 });
  content.setCalm(true);
  content.showPip('aurora', ['gentoo']);
  settle(content);
  content.update(DT);
  assert.equal(content.update(DT), false);
  content.act();
  content.act('gentoo');
  assert.equal(content.lively, false);
  for (let i = 0; i < 600; i++) assert.equal(content.update(DT), false);
  assert.equal(content.passing, null);
  content.dispose();
});

test('the floe and its sea are a handful of meshes, whatever the place', () => {
  const content = stage();
  content.resize(343, 260);
  assert.equal(drawn(content.scene).length, 10, 'sea, land, its soft light, glints, floes, clouds, floe, its ink line, its foam and the snow');
  content.setQuality('saver');
  assert.equal(drawn(content.scene).length, 5, 'no ink line and nothing see-through of the coast on Battery saver');
});
