/**
 * @file Pip's island in the canvas of the start screen (docs/design.md sections 8
 * and 9): every guest and treasure that was earned, or one guest close up as it
 * climbs out of the sea. StageView.js draws it. Only Three.js objects.
 *
 * Who stands where follows from the boxes of colony-rooms.js and
 * colony-layout.js, so that nobody is in front of or reaches into anybody. The
 * guests are made one small step at a time and come as they are ready. One acts
 * at a time; the others go about their day.
 */

import { CircleGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Scene, Vector3 } from 'three';
import { FEATS } from '../../core/feats.js';
import { INK } from '../../shared/colors.js';
import { DETAIL } from '../engine/geo.js';
import { addLights } from '../engine/lights.js';
import { actorInk, installFreshShade, installToonShading, sceneInk } from '../engine/materials.js';
import { createGuest, guestSteps, KINDS } from '../guests/index.js';
import { createRigged, shaping } from '../guests/rig.js';
import { createArrival, propsOf } from './colony-arrival.js';
import { createColonyCamera } from './colony-camera.js';
import { createIsland, createOpenSea } from './colony-island.js';
import { colonyLayout, under } from './colony-layout.js';
import { ROOMS } from './colony-rooms.js';
import { POKE_S, TREASURES, treasureKind } from './colony-treasures.js';

installToonShading();
// These screens draw before there is a board: they ask for the fresh shade and the lines in
// the hue of their figure themselves (engine `createEngine({ fresh: true })`).
installFreshShade();
for (const line of [actorInk, sceneInk]) line.uniforms.uOwn.value = 1;

/** The milliseconds of a frame that go to making figures. */
const BUILD_MS = 8;
/** More than this many are built no finer than Balanced: they are small on the screen. */
const FEW = 8;
/** How long a figure takes to come in. */
const POP_S = 0.4;

/** A guest or treasure that has no room of its own yet takes this. */
const SPARE = /** @type {import('./colony-rooms.js').Box} */ ([-0.4, 0.4, -0.35, 0.35, 1]);
const roomOf = (name) => ROOMS[name] ?? { own: SPARE, reach: SPARE, way: SPARE, shore: null };

const clamp01 = (x) => Math.min(1, Math.max(0, x));
/** Past its size and back, for something that pops up. */
const pop = (x) => {
  const k = clamp01(x) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};

/** @typedef {import('../../contracts.js').Guest} Guest */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/**
 * @typedef {{ key: string, name: string, box: import('./colony-rooms.js').Box, spot: { x: number, z: number },
 *   treasure: boolean, figure: Guest|null, props: any[], since: number|null }} Item
 */

/**
 * @param {Object} [options] a test passes its own clock and figures
 * @param {() => number} [options.now] milliseconds
 * @param {typeof createGuest} [options.guest]
 */
export function createColonyScene({ now = () => window.performance.now(), guest: makeGuest = createGuest } = {}) {
  const scene = new Scene();
  const lens = createColonyCamera();
  addLights(scene);
  const water = createOpenSea();
  scene.add(water.group);

  const flat = new CircleGeometry(1, 16).rotateX(-Math.PI / 2);
  const shadeInk = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false });
  const way = createArrival(scene, (name) => onSound(name));

  let preset = /** @type {QualityPreset} */ ('balanced');
  let size = { width: 300, height: 300 };
  let calm = false;
  let dirty = true;
  let time = 0;
  let frames = 0;
  /** What is shown, and what to tell what it sounds like. */
  let shown = { guests: /** @type {string[]} */ ([]), treasures: /** @type {string[]} */ ([]), arriving: /** @type {string|undefined} */ (undefined) };
  let onSound = /** @type {(name: import('../../contracts.js').GuestSound) => void} */ (() => {});
  /** @type {Item[]} */
  let items = [];
  /** @type {(() => unknown)[]} what is still to be made */
  let queue = [];
  /** The island that is in the picture, and the one that is being made for a canvas or a crowd that changed. */
  let island = null;
  let coming = null;
  let shade = null;
  /** The guest that does its own thing. The one on its way in is `way`'s. */
  let acting = /** @type {{ item: Item, at: number }|null} */ (null);
  /** Treasure -> seconds since its tap. */
  const poked = new Map();

  const close = () => Boolean(shown.arriving);
  const detail = () => (items.length > FEW && preset === 'high' ? 'balanced' : preset);

  function hideInk(object) {
    object.traverse((node) => {
      if (node.userData.ink) node.visible = preset !== 'saver';
    });
  }

  function clear() {
    queue = [];
    for (const item of items) {
      item.figure?.object.removeFromParent();
      // All treasures are one figure.
      if (!item.treasure) item.figure?.dispose();
    }
    const gold = items.find((item) => item.treasure)?.figure;
    gold?.object.removeFromParent();
    gold?.dispose();
    items = [];
    acting = null;
    poked.clear();
    way.stop();
    shade?.removeFromParent();
    shade?.dispose();
    shade = null;
    island?.dispose();
    coming?.dispose();
    island = coming = null;
  }

  /** The camera, the places and the ground for the canvas as it is. */
  function arrange() {
    const aspect = size.width / size.height;
    let land;
    let shore = null;
    if (close()) {
      const item = items[0];
      const room = roomOf(item?.name);
      const far = lens.closeUp(room, aspect);
      if (item) item.spot = { x: 0, z: 0 };
      const [x0, x1, z0, z1] = room.reach;
      ({ shore } = room);
      // Land all the way the chicks come over from behind, and on past the edge of
      // the screen: this is the coast of the island, not a raft.
      land = { x0, x1: Math.max(x1, far.middle.u + far.view.width / 2), z0: Math.min(z0, room.way[2]) - 0.8, z1: Math.max(z1, 0.6) };
    } else {
      const layout = colonyLayout(items.map(({ key, box }) => ({ key, box })), aspect);
      lens.whole(layout.view);
      land = layout.land;
      for (const item of items) item.spot = layout.spots.get(item.key);
    }
    // As it arrives, nothing may lie on its way in either.
    const boxes = close() && items[0] ? [...items, { box: roomOf(items[0].name).way, spot: items[0].spot }] : items;
    // The old one stays until the new one is whole.
    coming?.dispose();
    coming = createIsland({ land, boxes, shore, detail: DETAIL[preset] });
    coming.setInk(preset === 'high');

    placeAll();
  }

  /** A soft shade under everybody that is there; it stays where it is. */
  function shades() {
    if (!shade) return;
    const matrix = new Matrix4();
    items.forEach((item, i) => {
      const [x0, x1, z0, z1] = item.treasure ? item.box : roomOf(item.name).own;
      const there = item.since !== null && way.item !== item;
      const wide = there ? (x1 - x0) * (item.treasure ? 0.34 : 0.46) : 0;
      matrix.compose(
        new Vector3(item.spot.x + (x0 + x1) / 2, 0.006, item.spot.z + (z0 + z1) * 0.25), new Quaternion(),
        new Vector3(wide, 1, there ? Math.max(0.16, (z1 - z0) * 0.3) : 0),
      );
      shade.setMatrixAt(i, matrix);
    });
    shade.instanceMatrix.needsUpdate = true;
  }

  function placeAll() {
    for (const item of items) {
      if (item.treasure || !item.figure) continue;
      item.figure.object.position.set(item.spot.x, 0, item.spot.z);
    }
    shades();
    dirty = true;
  }

  function makeFriend(item) {
    const figure = makeGuest(/** @type {any} */ (item.name), { preset: detail() });
    item.figure = figure;
    item.props = propsOf(figure);
    hideInk(figure.object);
    figure.object.position.set(item.spot.x, 0, item.spot.z);
    scene.add(figure.object);
    if (close() && !calm && figure.arrive) way.start(item, roomOf(item.name).shore);
    else figure.pose('live', time, calm);
    item.since = calm || close() ? POP_S : 0;
    shades();
  }

  const treasureState = {
    spot: (feat) => items.find((item) => item.key === `treasure:${feat}`).spot,
    poked: (feat) => poked.get(feat) ?? null,
    calm: () => calm,
  };

  /** The steps that make all treasures. @param {Item[]} gold */
  function treasureWork(gold) {
    const kind = treasureKind(gold.map((item) => item.name), treasureState);
    const look = preset === 'saver' ? 'saver' : 'balanced';
    let shape;
    return [...shaping(kind, DETAIL[look], look, (made) => { shape = made; }), () => {
      const figure = createRigged(kind, shape);
      figure.pose('live', time, calm);
      hideInk(figure.object);
      scene.add(figure.object);
      for (const item of gold) {
        item.figure = figure;
        item.since = POP_S;
      }
      shades();
    }];
  }

  function build() {
    clear();
    const item = (name, treasure) => ({
      key: treasure ? `treasure:${name}` : name, name, treasure, spot: { x: 0, z: 0 }, figure: null, props: [], since: null,
      box: treasure ? TREASURES[name].foot : roomOf(name).reach,
    });
    // A guest whose package is not done yet, or an unknown name, holds nothing up.
    const guests = (close() ? [shown.arriving] : shown.guests).filter((name) => name in KINDS);
    const gold = close() ? [] : FEATS.filter((feat) => shown.treasures.includes(feat) && feat in TREASURES);
    items = [...guests.map((name) => item(name, false)), ...gold.map((name) => item(name, true))];
    lens.reset(calm);
    arrange();
    shade = new InstancedMesh(flat, shadeInk, Math.max(1, items.length));
    shade.frustumCulled = false;
    scene.add(shade);
    shades();
    for (const each of items.filter((one) => !one.treasure)) {
      queue.push(...guestSteps(/** @type {any} */ (each.name), detail()), () => makeFriend(each));
    }
    const treasures = items.filter((one) => one.treasure);
    if (treasures.length) queue.push(...treasureWork(treasures));
  }

  function live(dt) {
    time += dt;
    frames += 1;
    for (const [feat, at] of poked) {
      if (at >= POKE_S) poked.delete(feat);
      else poked.set(feat, at + dt);
    }
    items.forEach((item, i) => {
      const { figure, since } = item;
      if (!figure || item.treasure || since === null) return;
      if (way.item === item) {
        if (way.update(dt)) shades();
      } else if (acting?.item === item) {
        const from = acting.at;
        acting.at += dt;
        for (const [at, name] of figure.sounds) if (at >= from && at < acting.at) onSound(name);
        figure.pose('act', Math.min(acting.at, figure.long));
        if (acting.at >= figure.long) acting = null;
      } else if (calm) figure.pose('live', time, true);
      // A full island: half of them move each time, which nobody sees.
      else if (items.length <= FEW || (frames + i) % 2 === 0) figure.pose('live', time);
    });
    const gold = items.find((item) => item.treasure)?.figure;
    gold?.pose('live', time, calm);
    water.update(dt, calm);
    // Once it has arrived, nearer to the guest.
    if (!way.item && items[0]?.since != null) lens.come(dt);
    dirty = true;
  }

  /** One step of the island that is being made; with its last one it takes the place of the old. */
  function layGround() {
    coming.steps.shift()();
    if (coming.steps.length) return;
    island?.dispose();
    island = coming;
    coming = null;
    scene.add(island.group);
  }

  const making = () => coming !== null || queue.length > 0;

  /** Make what can be made in the time of one frame: the ground first. */
  function make() {
    const until = now() + BUILD_MS;
    do {
      if (coming) layGround();
      else queue.shift()();
    } while (making() && now() < until);
    dirty = true;
  }

  function popping(dt) {
    let any = false;
    for (const item of items) {
      if (item.treasure || item.since === null || item.since >= POP_S) continue;
      item.since = Math.min(POP_S, item.since + dt);
      item.figure.object.scale.setScalar(pop(item.since / POP_S));
      any = true;
    }
    return any;
  }

  return {
    scene,
    camera: lens.camera,
    /** Something is still being made, comes in, or does its own thing. */
    get lively() {
      return making() || Boolean(way.item) || Boolean(acting) || poked.size > 0 || lens.coming
        || items.some((item) => item.since !== null && item.since < POP_S);
    },
    /** Everything that should be there is there. */
    get settled() { return !making() && !way.item; },
    /** For tests: who stands where, and what the camera shows. */
    get placed() { return items; },
    get view() { return lens.view; },
    /**
     * @param {{ guests: string[], treasures: string[], arriving?: string }} colony
     * @param {(name: import('../../contracts.js').GuestSound) => void} [sound] hears what the guests do
     */
    show(colony, sound = () => {}) {
      shown = { guests: [...colony.guests], treasures: [...colony.treasures], arriving: colony.arriving };
      onSound = sound;
      time = 0;
      build();
    },
    /** @param {number} width @param {number} height of the canvas, in CSS pixels */
    resize(width, height) {
      const next = { width: Math.max(1, width), height: Math.max(1, height) };
      if (next.width === size.width && next.height === size.height) return;
      size = next;
      arrange();
    },
    /** The guest or `treasure:name` under a finger. @param {number} x @param {number} y in the canvas */
    at(x, y) {
      const unit = size.width / lens.view.width;
      const u = (x - size.width / 2) / unit;
      const v = (size.height / 2 - y) / unit;
      return under(items.filter((item) => item.since !== null), u, v, 22 / unit);
    },
    /** That one does something of its own. In calm motion it is only heard. @param {string} [key] */
    act(key) {
      const item = items.find((one) => one.key === key);
      if (!item?.figure || way.item) return;
      if (item.treasure) {
        if (!calm) poked.set(item.name, 0);
      } else if (calm) {
        const first = item.figure.sounds[0];
        if (first) onSound(first[1]);
      } else {
        acting = { item, at: 0 };
      }
      dirty = true;
    },
    /** @param {QualityPreset} next */
    setQuality(next) {
      if (next === preset) return;
      preset = next;
      if (items.length) build();
    },
    /** @param {boolean} next */
    setCalm(next) {
      calm = Boolean(next);
      if (calm) {
        acting = null;
        poked.clear();
        if (way.item) {
          way.item.figure.pose('live', 0, true);
          way.stop(true);
          shades();
        }
        lens.reset(true);
        if (items.length) arrange();
      }
      dirty = true;
    },
    /** @param {number} dt @returns {boolean} whether the picture changed */
    update(dt) {
      if (dt > 0) {
        if (making()) make();
        if (popping(dt)) dirty = true;
        live(dt);
      }
      const changed = dirty;
      dirty = false;
      return changed;
    },
    dispose() {
      clear();
      water.dispose();
      way.dispose();
      flat.dispose();
      shadeInk.dispose();
    },
  };
}
