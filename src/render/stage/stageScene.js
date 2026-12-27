/**
 * @file What the canvas of the start screen shows: Pip on a small floe, with up
 * to three guests of the colony beside him, the sea to the horizon
 * (scenery.js) and a penguin that swims past now and then (traffic.js). Only
 * Three.js objects, so tests can count them; StageView.js draws them.
 *
 * Every figure is made ahead, far off the canvas and one mesh an update: making a
 * program and sending a shape then never fall together in one picture. Pip comes
 * first; the guests show together when all of them are ready.
 */

import { Box3, CircleGeometry, Group, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector3 } from 'three';
import { INK } from '../../shared/colors.js';
import { addLights } from '../engine/lights.js';
import { actorInk, installFreshShade, installToonShading, sceneInk } from '../engine/materials.js';
import { createGuest, guestSteps } from '../guests/index.js';
import { createPip, pipSteps } from '../pip/Pip.js';
import { besidePip } from './colony-beside.js';
import { framing, slotAt, SLOTS, TILT } from './layout.js';
import { createScenery } from './scenery.js';
import { createTraffic } from './traffic.js';

installToonShading();
// These screens draw before there is a board: they ask for the fresh shade and the lines in
// the hue of their figure themselves (engine `createEngine({ fresh: true })`).
installFreshShade();
for (const line of [actorInk, sceneInk]) line.uniforms.uOwn.value = 1;

/** How long a figure takes to come in. */
const ARRIVE_S = 0.45;
const JUMP_S = 1.3;
/** Updates with nothing to do, so that the screen is up before the first figure is made. */
const WAIT = 2;
/** Far to the left of every screen: drawn, and not seen. */
const AWAY = -1e4;

const clamp = (x) => Math.min(1, Math.max(0, x));
/** Past its size and back, for something that pops up. */
const pop = (x) => {
  const k = clamp(x) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};

/**
 * @param {Object} [options] a test passes its own dice and figures
 * @param {() => number} [options.random]
 * @param {typeof createGuest} [options.guest]
 * @param {typeof import('../figures/index.js').createPenguins} [options.penguins]
 */
export function createStageScene({ random, guest: makeGuest = createGuest, penguins } = {}) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  addLights(scene);

  const scenery = createScenery();
  scene.add(scenery.group);
  const traffic = createTraffic(scene, { random, penguins });
  let frame = framing(300, 300);
  /** Where Pip's room lies in the canvas: the whole of it, unless the canvas is the open water. */
  let corner = { x: 0, y: 0 };
  let canvas = { width: 300, height: 300 };
  /** @type {string[]} the guests that should be there, in the order of the slots */
  let wanted = [];
  /** Where each of them stands; null for one without measured room. */
  let places = [];
  let calm = false;
  let dirty = true;
  let time = 0;
  let jumping = 0;
  /** @type {Map<string, number>} guest -> seconds since it began its act */
  const acting = new Map();
  /** @type {(() => unknown)[]} what is still to be made */
  let queue = [];
  /** @type {Map<string, any>} 'pip' and every guest that was asked for */
  const figures = new Map();

  const flat = new CircleGeometry(1, 32).rotateX(-Math.PI / 2);
  const shade = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false });

  /** A figure's own group, with a soft shade under it that shows when it does. */
  function holderFor(wide) {
    const holder = new Group();
    const shadow = new Mesh(flat, shade);
    shadow.scale.set(wide * 0.5, 1, wide * 0.3);
    shadow.position.set(AWAY, 0.008, 0);
    holder.position.set(AWAY, 0, 0);
    scenery.floe.add(holder, shadow);
    return { holder, shadow };
  }

  /**
   * Show the meshes of a figure one by one while it is off the canvas, so that
   * each update makes one program and sends one shape, and then call it ready.
   * @param {any} figure
   */
  function oneByOne(figure) {
    const meshes = [];
    figure.holder.traverse((node) => {
      if (node.isMesh && node.visible) meshes.push({ node, culled: node.frustumCulled });
    });
    for (const { node } of meshes) node.visible = false;
    queue.unshift(...meshes.map(({ node }) => () => {
      node.visible = true;
      node.frustumCulled = false;
    }), () => {
      for (const { node, culled } of meshes) node.frustumCulled = culled;
      figure.ready = true;
    });
  }

  function makePip(figure) {
    const pip = createPip({ preset: 'high', chin: 0.05 });
    pip.setCalm(calm);
    pip.group.rotation.y = 0.15;
    figure.figure = pip;
    figure.holder.add(pip.group);
    oneByOne(figure);
  }

  function makeFriend(name, figure) {
    const friend = makeGuest(name, { preset: 'balanced' });
    // Measured as it sits, so that every guest fits its place whatever its size.
    friend.pose('live', 0, true);
    friend.object.updateMatrixWorld(true);
    const box = new Box3().setFromObject(friend.object);
    // A guest whose package is not done yet has no shape: it takes its place unseen.
    const size = box.isEmpty() ? new Vector3(1, 1, 1) : box.getSize(new Vector3());
    figure.figure = friend;
    figure.size = size;
    // Nobody to see: no shade of them either, and nothing for a finger.
    figure.unseen = box.isEmpty();
    figure.foot = box.isEmpty() ? new Vector3() : new Vector3((box.min.x + box.max.x) / 2, box.min.y, (box.min.z + box.max.z) / 2);
    figure.holder.add(friend.object);
    oneByOne(figure);
  }

  /** Put the steps that make a figure in the queue, once. */
  function prepare(name) {
    if (figures.has(name)) return;
    const figure = { ...holderFor(name === 'pip' ? 1.3 : 0.9), name, ready: false, since: null };
    figures.set(name, figure);
    if (name === 'pip') queue.push(...pipSteps('high'), () => makePip(figure));
    else queue.push(...guestSteps(name, 'balanced'), () => makeFriend(name, figure));
  }

  /** Which figures may be seen now: Pip when he is ready, the guests only all at once. */
  function reveal() {
    const together = wanted.every((name) => figures.get(name)?.ready);
    for (const figure of figures.values()) {
      const slot = figure.name === 'pip' ? null : wanted.indexOf(figure.name);
      const seen = figure.ready && (figure.name === 'pip' || (together && slot >= 0));
      if (seen && figure.since === null) figure.since = calm ? ARRIVE_S : 0;
      else if (!seen) figure.since = null;
    }
  }

  /** Every figure where it belongs, as it stands now. */
  function write() {
    reveal();
    for (const figure of figures.values()) {
      const { holder, shadow, name, since } = figure;
      // Being made: it waits off the canvas. Ready and not wanted: not drawn at all.
      const making = !figure.ready;
      holder.visible = making || since !== null;
      shadow.visible = since !== null && !figure.unseen;
      if (since === null) {
        holder.position.set(AWAY, 0, 0);
        continue;
      }
      const grow = pop(since / ARRIVE_S);
      if (name === 'pip') {
        holder.position.set(0, 0, 0);
        holder.scale.setScalar(grow);
        shadow.position.set(0, 0.008, 0.05);
        continue;
      }
      const place = places[wanted.indexOf(name)];
      if (place) {
        // Measured by itself, so that what it has with it does not make it small.
        holder.scale.setScalar(place.fit * grow);
        holder.position.set(place.spot.x, place.y, place.spot.z);
        shadow.position.set(place.x, 0.008, place.z);
        shadow.scale.set(place.wide * 0.55, 1, place.wide * 0.34);
        continue;
      }
      const slot = SLOTS[wanted.indexOf(name)];
      const fit = Math.min(1.6, slot.wide / figure.size.x, slot.tall / figure.size.y) * grow;
      holder.scale.setScalar(fit);
      holder.position.set(slot.x - figure.foot.x * fit, slot.y - figure.foot.y * fit, slot.z - figure.foot.z * fit);
      shadow.position.set(slot.x, 0.008, slot.z);
    }
    dirty = true;
  }

  /** The edges of the canvas, in Pip's units from the middle of his room. */
  function edges() {
    const middle = { x: corner.x + frame.width / 2, y: corner.y + frame.height / 2 };
    return {
      left: -middle.x / frame.unit,
      right: (canvas.width - middle.x) / frame.unit,
      top: middle.y / frame.unit,
      bottom: (middle.y - canvas.height) / frame.unit,
    };
  }

  function aim() {
    Object.assign(camera, edges());
    camera.position.set(0, frame.look + Math.sin(TILT) * 20, Math.cos(TILT) * 20);
    camera.lookAt(0, frame.look, 0);
    camera.updateProjectionMatrix();
  }

  const arriving = () => [...figures.values()].some((figure) => figure.since !== null && figure.since < ARRIVE_S);

  /** Everybody lives their day, and a guest that was tapped does its own thing. */
  function live(dt) {
    time += dt;
    for (const { name, figure, since } of figures.values()) {
      if (since === null) continue;
      if (name === 'pip') {
        figure.update(dt);
        continue;
      }
      const at = acting.get(name);
      if (at === undefined) figure.pose('live', time, false);
      else if (at < figure.long) {
        figure.pose('act', at, false);
        acting.set(name, at + dt);
      } else acting.delete(name);
    }
    dirty = true;
  }

  aim();

  return {
    scene,
    camera,
    /** Something is still being made, comes in, jumps or swims past, or Pip asks for every frame. */
    get lively() {
      return queue.length > 0 || arriving() || jumping > 0 || acting.size > 0 || traffic.lively
        || Boolean(figures.get('pip')?.figure?.busy);
    },
    /** Everything that should be there has come in. */
    get settled() {
      return queue.length === 0 && !arriving() && ['pip', ...wanted].every((name) => figures.get(name)?.since != null);
    },
    /** For tests: who swims past now. */
    get passing() { return traffic.passing; },
    /**
     * @param {number} width @param {number} height of the canvas, in CSS pixels
     * @param {{ x: number, y: number, width: number, height: number }|null} [room]
     *   where Pip's part of it lies, when the rest is open water for passers-by
     */
    resize(width, height, room = null) {
      canvas = { width: Math.max(1, width), height: Math.max(1, height) };
      const own = room ?? { x: 0, y: 0, ...canvas };
      corner = { x: own.x, y: own.y };
      frame = framing(Math.max(1, own.width), Math.max(1, own.height));
      aim();
      traffic.setRoom(room && { ...edges(), look: frame.look });
      write();
    },
    /** @param {import('../../contracts.js').PlaceName} [place] @param {string[]} [guests] */
    showPip(place = 'floe', guests = []) {
      scenery.look(place);
      wanted = guests.slice(0, SLOTS.length);
      places = besidePip(wanted);
      acting.clear();
      jumping = 0;
      figures.get('pip')?.figure?.setPose(null);
      if (!figures.size) queue.push(...Array.from({ length: WAIT }, () => () => {}));
      for (const each of ['pip', ...wanted]) prepare(each);
      write();
    },
    /** The guest under a finger. @param {number} x @param {number} y in the canvas */
    at(x, y) {
      const found = SLOTS.map((slot, i) => places[i] ?? slot);
      const name = wanted[slotAt(frame, wanted.length, x - corner.x, y - corner.y, found)];
      const figure = figures.get(name);
      return figure?.since != null && !figure.unseen ? name : null;
    },
    /** A guest does its own thing; without a key Pip jumps. Nothing moves in calm motion. */
    act(key) {
      const pip = figures.get('pip');
      if (calm) return;
      if (key) {
        if (figures.get(key)?.since != null) acting.set(key, 0);
      } else if (pip?.ready) {
        jumping = JUMP_S;
        pip.figure.setPose('cheer');
      }
      write();
    },
    /** @param {import('../../contracts.js').QualityPreset} preset */
    setQuality(preset) {
      scenery.setFine(preset !== 'saver');
      traffic.setPreset(preset);
    },
    setCalm(next) {
      calm = Boolean(next);
      traffic.setCalm(calm);
      figures.get('pip')?.figure?.setCalm(calm);
      if (calm) {
        jumping = 0;
        acting.clear();
        scenery.update(0, true);
        for (const figure of figures.values()) if (figure.since !== null) figure.since = ARRIVE_S;
        for (const { name, figure } of figures.values()) if (figure && name !== 'pip') figure.pose('live', 0, true);
      }
      write();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt) {
      if (dt > 0 && queue.length) {
        queue.shift()();
        write();
      } else if (dt > 0) {
        for (const figure of figures.values()) {
          if (figure.since !== null && figure.since < ARRIVE_S) {
            figure.since = Math.min(ARRIVE_S, figure.since + dt);
            dirty = true;
          }
        }
        if (jumping > 0) {
          jumping = Math.max(0, jumping - dt);
          if (!jumping) figures.get('pip')?.figure?.setPose(null);
        }
        if (!calm) {
          live(dt);
          scenery.update(dt, false);
        }
        // Only when everyone is there: making a passer may not hold them up.
        if (this.settled && traffic.update(dt, figures.get('pip')?.figure)) dirty = true;
        if (dirty) write();
      }
      const changed = dirty;
      dirty = false;
      return changed;
    },
    dispose() {
      traffic.dispose();
      for (const { figure, holder, shadow } of figures.values()) {
        figure?.dispose();
        holder.removeFromParent();
        shadow.removeFromParent();
      }
      figures.clear();
      queue = [];
      scenery.dispose();
      flat.dispose();
      shade.dispose();
    },
  };
}
