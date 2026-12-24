/**
 * @file What swims past Pip on the start screen: now and then one penguin, from
 * either side, nearer or further away, with quiet water in between. It
 * porpoises, as penguins that travel fast do: it swims, leaps out to breathe
 * and dives in again. Pip notices it, follows it with eyes and head, and now and
 * then waves or hops.
 *
 * The penguin is the one of the board (`render/figures`). All leaning of its
 * body is in the pose (contracts.js, `Pose`): flat on the water, head first,
 * nose up as it leaves and down as it comes back. The shapes are made one step a
 * frame (`penguinSteps`) and each hat during the quiet before its first turn,
 * then drawn once far off the canvas, so that nothing is built when it appears.
 *
 * Places here are places on the screen, in Pip's units: `u` to the right of him,
 * `v` up from the middle of the room he stands in. `z` only says what hides what.
 */

import {
  Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry,
} from 'three';
import { createPenguins, penguinSteps } from '../figures/index.js';
import { TILT, WATER } from './layout.js';

/**
 * How one passes. `speed`: units a second. `swim` and `leap`: seconds in the
 * water and in the air, one after the other. `high`: how far a leap rises.
 */
export const PASSAGE = Object.freeze({ speed: 1.15, swim: 1.25, leap: 0.62, high: 0.6 });
/** How far it lies forward in the water, in radians, and how much its nose goes up and down in a leap. */
const FLAT = 1.18;
const NOSE = 0.55;
/** The middle of its body above its feet, and how high that middle swims. */
const MIDDLE = 0.45;
const FLOAT = -0.06;
/** The hats that come by. */
const HATS = Object.freeze(/** @type {const} */ (['bobble', 'party', 'muffs', 'top']));
/** Both lanes are behind the floe (design.md section 9); the farther one is smaller.
 *  No ice of the coast stands in them (coast.js). */
export const DEPTHS = Object.freeze({
  far: { z: -3.2, size: 0.8 },
  mid: { z: -1.9, size: 1 },
});

/** Seconds of quiet before the first, and the shortest and longest between two. */
const FIRST_S = 2.5;
const QUIET_S = Object.freeze([5, 12]);
/** Room a penguin takes on either side of its middle. */
const HALF = 0.7;
/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;
/** Seconds before Pip notices what has come into view. */
const NOTICE_S = 0.5;
/** Further to a side than this he does not look after it. */
const WATCH = 3.6;
/** Seconds a ring of foam lasts where the penguin leaves the water or comes down. */
const RING_S = 0.7;

const cos = Math.cos(TILT);
const sin = Math.sin(TILT);

/**
 * Where in its porpoising a swimmer is after `t` seconds.
 * @returns {{ how: 'swim'|'leap', k: number, height: number, leaps: number }}
 *   `height` above the water, and how many leaps it has begun
 */
export function porpoise(t) {
  const { swim, leap, high } = PASSAGE;
  const round = Math.floor(t / (swim + leap));
  const phase = t - round * (swim + leap);
  if (phase < swim) return { how: 'swim', k: phase / swim, height: 0, leaps: round };
  const k = (phase - swim) / leap;
  return { how: 'leap', k, height: 4 * high * k * (1 - k), leaps: round + 1 };
}

/**
 * The pose of a swimmer after `t` seconds, its middle at [0, `height`, 0] above
 * the water line. @param {number} t @param {1|-1} dir to the right or the left
 */
export function swimming(t, dir) {
  const { how, k, height } = porpoise(t);
  const pitch = FLAT - (how === 'leap' ? NOSE * Math.sin(k * Math.PI * 2) : 0);
  return {
    x: -dir * Math.sin(pitch) * MIDDLE,
    y: FLOAT + height - Math.cos(pitch) * MIDDLE,
    z: 0,
    turn: (dir * Math.PI) / 2,
    tilt: /** @type {[number, number]} */ ([pitch, 0]),
    how,
    k,
  };
}

/**
 * @param {import('three').Scene} scene
 * @param {{ random?: () => number, penguins?: typeof createPenguins }} [options] a test passes its own
 */
export function createTraffic(scene, { random = Math.random, penguins: make = createPenguins } = {}) {
  /** @type {{ left: number, right: number, look: number }|null} */
  let view = null;
  let preset = /** @type {'balanced'|'saver'} */ ('balanced');
  let calm = false;
  /** The shapes of this quality that are not made yet. */
  let shapes = penguinSteps(preset);
  /** Seconds until the next one may come. */
  let wait = FIRST_S;
  /** Who was made, by hat. */
  const made = new Map();
  /** @type {typeof HATS[number]|null} who comes next */
  let next = null;
  /** @type {any} the one that passes now */
  let passer = null;
  /** @type {any} Pip, as last seen */
  let pip = null;

  // The sea is in the picture behind (backdrop.js) and hides nothing. This patch of
  // it goes with each swimmer, unseen and drawn first: under it its belly is hidden.
  // It reaches forward, for what is deep shows lower down on the screen.
  const sheet = new PlaneGeometry(2, 2.1).rotateX(-Math.PI / 2).translate(0, 0, 0.65);
  const hides = new MeshBasicMaterial({ colorWrite: false });
  const flat = new RingGeometry(0.72, 1, 24).rotateX(-Math.PI / 2);
  const rings = [0, 1].map(() => {
    const mesh = new Mesh(flat, new MeshBasicMaterial({ color: '#eaf8ff', transparent: true, depthWrite: false, toneMapped: false }));
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, age: RING_S, size: 1 };
  });
  let ringTurn = 0;

  const between = (a, b) => a + random() * (b - a);

  /** Make the penguin of one hat and draw it once, off the canvas. */
  function build(hat) {
    const figure = make([{ kind: 'penguin', hat, at: 0 }], { preset });
    const holder = new Group();
    holder.name = `passer ${hat}`;
    holder.add(figure.object);
    const water = new Mesh(sheet, hides);
    water.name = 'waterline';
    water.renderOrder = -2;
    holder.add(water);
    figure.set(0, swimming(0, 1));
    holder.position.set(AWAY, 0, 0);
    holder.traverse((node) => { node.frustumCulled = false; });
    scene.add(holder);
    made.set(hat, { figure, holder });
  }

  function ring(x, z, size) {
    const each = rings[ringTurn = (ringTurn + 1) % rings.length];
    each.age = 0;
    each.size = size;
    each.mesh.position.set(x, WATER + 0.012, z);
    each.mesh.visible = true;
  }

  /** @returns {boolean} whether a ring is still spreading */
  function spread(dt) {
    let any = false;
    for (const each of rings) {
      if (each.age >= RING_S) continue;
      each.age += dt;
      const k = Math.min(1, each.age / RING_S);
      each.mesh.scale.setScalar((0.2 + 0.45 * k) * each.size);
      each.mesh.material.opacity = 0.75 * (1 - k);
      each.mesh.visible = k < 1;
      any = true;
    }
    return any;
  }

  /** Put the passer where it is now. @returns {boolean} false when it has left */
  function put() {
    const { entry, depth, dir, t, from, speed } = passer;
    const { z, size } = DEPTHS[depth];
    const far = speed * t;
    if (far > view.right - view.left + HALF * 2) return false;
    const u = from + dir * far;
    const { how, height, leaps } = porpoise(t);
    entry.figure.set(0, swimming(t, dir));
    entry.holder.position.set(u, WATER, z);
    // Foam where it breaks the surface, going up and coming down.
    if (how !== passer.how && leaps) ring(u, z, size);
    passer.how = how;
    passer.u = u;
    // Where it shows, for Pip's eyes and for tests.
    passer.at = (WATER + height * size) * cos - z * sin - view.look * cos;
    return true;
  }

  /** Send one off: which side, how deep and how fast. */
  function start() {
    const roll = random();
    const depth = roll < 0.4 ? 'far' : 'mid';
    const dir = random() < 0.5 ? 1 : -1;
    const entry = made.get(next);
    entry.holder.scale.setScalar(DEPTHS[depth].size);
    passer = {
      hat: next, entry, depth, dir, t: 0, seen: 0, how: 'swim', u: 0, at: 0,
      speed: PASSAGE.speed * between(0.85, 1.15) * (0.4 + 0.6 * DEPTHS[depth].size),
      from: dir > 0 ? view.left - HALF : view.right + HALF,
      react: random() < 0.6 ? (random() < 0.5 ? 'wave' : 'hop') : null,
    };
    next = null;
    put();
  }

  /** Pip follows it with his eyes and head, and may greet it. */
  function watch(dt) {
    if (!pip) return;
    const { u, at: v, dir } = passer;
    const inView = u > view.left && u < view.right && Math.abs(u) < WATCH;
    passer.seen = inView ? passer.seen + dt : 0;
    if (passer.seen < NOTICE_S) {
      release();
      return;
    }
    if (!passer.watched) {
      passer.watched = true;
      pip.perk();
    }
    passer.looking = true;
    // A point in front of him, so that he never turns his face away for what is behind.
    pip.look([u * 0.9, v / cos + view.look, 2.2]);
    // Just before it gets to him.
    if (passer.react && u * dir > -1.3 && pip.pose === 'idle') {
      if (passer.react === 'wave') pip.setPose('wave');
      else pip.hop();
      passer.react = null;
    }
  }

  function release() {
    if (passer?.looking) pip?.look(null);
    if (passer) passer.looking = false;
  }

  function leave() {
    release();
    passer.entry.holder.position.set(AWAY, 0, 0);
    passer = null;
    wait = between(...QUIET_S);
  }

  function clear() {
    if (passer) leave();
    for (const each of rings) {
      each.age = RING_S;
      each.mesh.visible = false;
    }
    wait = FIRST_S;
  }

  /** Forget everyone who was made. */
  function empty() {
    clear();
    for (const { figure, holder } of made.values()) {
      figure.dispose();
      holder.removeFromParent();
    }
    made.clear();
    next = null;
  }

  return {
    /** Something swims: it is worth every frame. */
    get lively() { return passer !== null || rings.some((each) => each.age < RING_S); },
    /** For tests: who passes now, and where on the screen. */
    get passing() {
      return passer && { hat: passer.hat, dir: passer.dir, depth: passer.depth, u: passer.u, v: passer.at, how: passer.how };
    },
    /**
     * The open water: the edges of the canvas, and the height that lies in the
     * middle of Pip's room. Null: none.
     * @param {{ left: number, right: number, look: number }|null} room
     */
    setRoom(room) {
      view = room;
      clear();
    },
    setPreset(quality) {
      const wanted = quality === 'saver' ? 'saver' : 'balanced';
      if (wanted === preset) return;
      empty();
      preset = wanted;
      shapes = penguinSteps(preset);
    },
    setCalm(value) {
      calm = Boolean(value);
      if (calm) clear();
    },
    /**
     * @param {number} dt
     * @param {any} figure Pip
     * @returns {boolean} whether something was made or moved
     */
    update(dt, figure) {
      pip = figure;
      if (!view || calm || !(dt > 0)) return false;
      const rippled = spread(dt);
      if (passer) {
        passer.t += dt;
        passer.entry.figure.update(dt, false);
        if (put()) watch(dt);
        else leave();
        return true;
      }
      wait -= dt;
      // One step a frame: a whole penguin at once would be a long one on an old iPad.
      if (shapes.length) {
        shapes.shift()();
        return rippled;
      }
      if (!next) next = HATS[Math.floor(random() * HATS.length)];
      if (!made.has(next)) {
        build(next);
        return true;
      }
      if (wait > 0) return rippled;
      start();
      return true;
    },
    dispose() {
      empty();
      sheet.dispose();
      hides.dispose();
      flat.dispose();
      for (const { mesh } of rings) {
        mesh.removeFromParent();
        mesh.material.dispose();
      }
    },
  };
}
