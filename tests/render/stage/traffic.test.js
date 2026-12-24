/**
 * The penguin that swims past on the start screen: how it moves, one at a time,
 * how Pip looks after it, and that nothing is built at the moment it appears.
 * Counted from the scene, without a renderer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene } from 'three';
import { createStageScene } from '../../../src/render/stage/stageScene.js';
import { createTraffic, PASSAGE, porpoise, swimming } from '../../../src/render/stage/traffic.js';

const DT = 1 / 30;
/** A phone held upright, in Pip's units from the middle of his room. */
const ROOM = { left: -2.2, right: 2.2, look: 0.9 };

/** Dice that give the same game every time. */
function dice(seed = 1) {
  let n = seed;
  return () => {
    n = (n * 48271) % 2147483647;
    return n / 2147483647;
  };
}

/** A penguin that writes down how it was placed. */
function figures(log = { made: [], poses: [], updates: 0 }) {
  const make = (crew) => {
    log.made.push(crew[0].hat);
    const object = new Group();
    object.add(new Mesh(new BoxGeometry(), new MeshBasicMaterial()));
    return { object, set: (_id, pose) => log.poses.push(pose), update() { log.updates += 1; }, dispose() {} };
  };
  return { make, log };
}

/** A Pip that writes down what he is asked. */
function watcher() {
  const log = [];
  return {
    log,
    pose: 'idle',
    look(at) { log.push(['look', at]); },
    perk() { log.push(['perk']); },
    hop() { log.push(['hop']); },
    setPose(mood) { log.push(['pose', mood]); },
  };
}

function run(traffic, pip, seconds, each = () => {}) {
  for (let t = 0; t < seconds; t += DT) {
    traffic.update(DT, pip);
    each(traffic.passing, t);
  }
}

function setup(seed = 1) {
  const scene = new Scene();
  const { make, log } = figures();
  const traffic = createTraffic(scene, { random: dice(seed), penguins: make });
  traffic.setRoom(ROOM);
  return { scene, traffic, log };
}

test('it porpoises: it swims, leaps out and comes down again, without a jump in height', () => {
  let last = 0;
  let leaps = 0;
  for (let t = 0; t < 12; t += DT) {
    const now = porpoise(t);
    assert.ok(now.height >= 0 && now.height <= PASSAGE.high + 1e-9);
    assert.ok(Math.abs(now.height - last) < 0.15, `at ${t}`);
    assert.equal(now.how === 'swim', now.height === 0 && now.how !== 'leap');
    last = now.height;
    leaps = now.leaps;
  }
  assert.ok(leaps >= 6);
});

test('it swims head first and flat, nose up as it leaps and down as it dives, without a jerk', () => {
  for (const dir of /** @type {const} */ ([1, -1])) {
    let last = swimming(0, dir);
    let low = Infinity;
    let high = 0;
    for (let t = DT; t < 8; t += DT) {
      const now = swimming(t, dir);
      assert.equal(Math.sign(now.turn), dir);
      assert.ok(Math.abs(now.tilt[0] - last.tilt[0]) < 0.2, `pitch at ${t}`);
      assert.ok(Math.abs(now.y - last.y) < 0.2, `height at ${t}`);
      low = Math.min(low, now.tilt[0]);
      high = Math.max(high, now.tilt[0]);
      last = now;
    }
    assert.ok(low < 0.8 && high > 1.6);
  }
});

test('one penguin at a time, from both sides, with quiet between, and it leaves', () => {
  const { traffic } = setup(5);
  const pip = watcher();
  const dirs = new Set();
  let passing = false;
  let visits = 0;
  let quiet = 0;
  run(traffic, pip, 300, (passer) => {
    if (passer) {
      dirs.add(passer.dir);
      if (!passing) visits += 1;
      assert.ok(Math.abs(passer.u) < 4);
    } else quiet += DT;
    passing = Boolean(passer);
  });
  assert.ok(visits >= 10, `${visits} visits`);
  assert.deepEqual([...dirs].sort(), [-1, 1]);
  assert.ok(quiet > 100);
});

test('each hat is made once, before it first swims, off the canvas', () => {
  const { scene, traffic, log } = setup(3);
  // The shapes come first, one step a frame, then the penguin.
  traffic.update(DT, watcher());
  assert.equal(log.made.length, 0);
  run(traffic, watcher(), 0.5);
  assert.equal(log.made.length, 1);
  assert.equal(traffic.passing, null);
  assert.ok(scene.children.some((node) => node.name.startsWith('passer') && node.position.x < -100));
  run(traffic, watcher(), 600);
  assert.equal(new Set(log.made).size, log.made.length);
  assert.ok(log.made.length <= 4);
});

test('its flippers move: the passer is brought up to date in every frame', () => {
  const { traffic, log } = setup(5);
  let frames = 0;
  let before = 0;
  run(traffic, watcher(), 40, (passer) => {
    if (passer && passer.how && log.updates === before + 1) frames += 1;
    before = log.updates;
  });
  assert.ok(frames > 60, `${frames} frames`);
});

test('Pip follows it with his eyes and looks away when it is gone', () => {
  const { traffic } = setup(2);
  const pip = watcher();
  run(traffic, pip, 60);
  const looks = pip.log.filter(([what]) => what === 'look');
  assert.ok(looks.length > 30);
  assert.ok(pip.log.some(([what]) => what === 'perk'));
  assert.ok(looks.some(([, at]) => at === null));
});

test('calm motion and no open water keep it away', () => {
  const calm = setup();
  calm.traffic.setCalm(true);
  run(calm.traffic, watcher(), 60, (passer) => assert.equal(passer, null));
  assert.equal(calm.log.made.length, 0);
  const none = setup();
  none.traffic.setRoom(null);
  run(none.traffic, watcher(), 60, (passer) => assert.equal(passer, null));
});

test('a change of quality makes them anew', () => {
  const { traffic, log } = setup();
  run(traffic, watcher(), 1);
  traffic.setPreset('saver');
  run(traffic, watcher(), 1);
  assert.equal(log.made.length, 2);
  traffic.dispose();
});

test('on the start screen a penguin passes once Pip is in, and not before', () => {
  const content = createStageScene({ random: dice(4) });
  content.resize(375, 667, { x: 16, y: 180, width: 343, height: 260 });
  content.showPip('floe', []);
  let passed = false;
  for (let i = 0; i < 900; i++) {
    content.update(DT);
    if (content.passing) {
      passed = true;
      assert.equal(content.settled, true);
    }
  }
  assert.ok(passed);
  content.dispose();
});

test('a swimmer takes a patch of sea along that hides what is under water', () => {
  const { scene, traffic } = setup();
  run(traffic, null, 4);
  const holder = scene.children.find((node) => node.name.startsWith('passer'));
  const patch = /** @type {any} */ (holder.getObjectByName('waterline'));
  assert.equal(patch.material.colorWrite, false, 'unseen');
  assert.ok(patch.renderOrder < 0 && !patch.material.transparent, 'and drawn before the penguin');
  patch.geometry.computeBoundingBox();
  const { min, max } = patch.geometry.boundingBox;
  assert.ok(max.y - min.y < 1e-9 && Math.abs(max.y) < 1e-9, 'flat on the water');
  assert.ok(min.x <= -0.8 && max.x >= 0.8 && max.z >= 1.5, 'and well past the penguin, towards the child');
  traffic.dispose();
});
