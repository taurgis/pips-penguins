/**
 * @file The camera: it looks down on the floe at 56 degrees, keeps the room of the buttons free and
 * glides there when that room changes, as when a card comes up. It turns a finger into a point of the
 * ice and back.
 *
 * The floe comes first. While playing, the floe, Pip and the water where the divers come down set how
 * near the camera is: always on a large screen, so that the penguins fill it, and on a phone whenever
 * all of the lane would make the step too small for a finger. It eases out to the whole lane for the
 * party at the end; a large screen then has room to spare, and shows more water behind and beside,
 * where the places have their scenery.
 */

import { PerspectiveCamera, Vector3 } from 'three';
import { COLUMN } from '../../shared/floe.js';
import { createLane, OFF_SIDE } from '../../shared/lane.js';
import { toward } from './motion.js';

const DOWN = (56 * Math.PI) / 180;
/** A finger aims at the middle of a figure, not at its feet. */
export const AIM = 0.36;
/** How high a penguin with its hat reaches, and Pip. */
const TALL = 1.4;
const PIP_TALL = 1.6;
/** Round the lane: the half width of a swimmer. */
const SWIMMER = 0.45;
/** Under this many CSS pixels kept free at the bottom there is no sea to spare under Pip. */
const LOW = 20;
/** The floe keeps this far from the sides of the screen (a swipe from the edge is the browser's). */
const EDGE = 16;
/** From this short side on a screen has room to spare: at the party more sea, in world units, beside
 *  and behind. */
const ROOMY = 600;
const MORE = Object.freeze({ side: 0.8, back: 1 });
/** Of the height that is left over, this share goes above the floe. */
const ABOVE = 0.62;
/** How fast the camera closes in on where it should be, and how slowly it eases out for the party. */
const GLIDE = 9;
const PARTY_GLIDE = 2.2;

/** The step in CSS pixels that a finger wants: about 9 mm on a phone. A tablet has it anyway. */
const WANTED = 60;
/** What of the sea stays in view behind and in front of the ice when the floe sets how near the
 *  camera comes. Beside it: the lane and `beyond` it, so that whoever dives off is seen to splash. */
const CLOSE = Object.freeze({ beyond: 0.05, back: 0.1, front: 0.3 });

/**
 * The corners of what has to be seen, on the ice and above it.
 * @param {import('../../contracts.js').FloePlan} plan
 * @param {{ close: boolean, roomy: boolean, low?: boolean, cheer?: boolean }} how `close`: the floe
 *   and Pip, not all of the lane; `cheer`: the lane as they swim it round Pip's cheer
 */
function cornersOf(plan, { close, roomy, low = false, cheer = false }) {
  const [hx, hz] = plan.half;
  const box = { minX: -hx, maxX: hx, minZ: -hz, maxZ: hz };
  if (close) {
    // as far out as the lane runs: near the ice on a phone, further from it on a large screen
    const side = (plan.aside ?? OFF_SIDE) + CLOSE.beyond;
    box.minX -= side;
    box.maxX += side;
    box.minZ -= CLOSE.back;
    box.maxZ += CLOSE.front;
  } else {
    const lane = createLane(plan);
    for (let s = 0; s < lane.length; s += 0.4) {
      const { x, z } = lane.ride(s, cheer ? 1 : 0);
      box.minX = Math.min(box.minX, x - SWIMMER);
      box.maxX = Math.max(box.maxX, x + SWIMMER);
      box.minZ = Math.min(box.minZ, z - SWIMMER);
      box.maxZ = Math.max(box.maxZ, z + SWIMMER);
    }
  }
  if (roomy) {
    box.minX -= MORE.side;
    box.maxX += MORE.side;
    box.minZ -= MORE.back;
  }
  const points = [];
  const add = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => points.push(new Vector3(x, y, z));
  for (const x of [box.minX, box.maxX]) for (const z of [box.minZ, box.maxZ]) add(x, 0, z);
  for (const x of [-hx, hx]) for (const z of [-hz, hz]) add(x, TALL, z);
  // Pip and his small floe are always whole. Close by, where next to no room is left under them,
  // `low` also asks for the side of his floe down to the water.
  const foot = close && low ? plan.water : 0;
  for (const [x, z] of Object.values(plan.seats)) {
    add(x, PIP_TALL, z);
    for (const sx of [-1, 1]) add(x + sx * (plan.seat?.[0] ?? 1), foot, z + (plan.seat?.[1] ?? 0.6));
  }
  return points;
}

/** @param {import('../../contracts.js').Engine} engine */
export function createFit(engine) {
  const { camera, canvas } = engine;
  /** A camera that already stands where this one is going. */
  const goal = new PerspectiveCamera(camera.fov, 1, camera.near, camera.far);
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  /** @type {import('../../contracts.js').FloePlan|null} */
  let plan = null;
  /** Where the camera looks, how far off it is, and how the picture is shifted in CSS pixels. */
  const to = { x: 0, z: 0, far: 20, dx: 0, dy: 0 };
  const now = { ...to };
  let fitted = '';
  let moving = false;
  /** The level is solved and the whole sea comes into view. `calm`: without movement. */
  let party = /** @type {{ calm: boolean }|null} */ (null);
  const point = new Vector3();

  /** @param {PerspectiveCamera} cam @param {typeof to} at */
  function put(cam, at, shift = true) {
    const { width, height } = engine;
    cam.aspect = width / Math.max(1, height);
    cam.position.set(at.x, Math.sin(DOWN) * at.far, at.z + Math.cos(DOWN) * at.far);
    cam.lookAt(at.x, 0, at.z);
    if (shift) cam.setViewOffset(width, height, at.dx, at.dy, width, height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }

  /** The box of these points on the screen, in CSS pixels, without any shift. */
  function spread(/** @type {Vector3[]} */ points) {
    const found = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (const corner of points) {
      point.copy(corner).project(goal);
      const x = ((point.x + 1) / 2) * engine.width;
      const y = ((1 - point.y) / 2) * engine.height;
      found.x0 = Math.min(found.x0, x);
      found.x1 = Math.max(found.x1, x);
      found.y0 = Math.min(found.y0, y);
      found.y1 = Math.max(found.y1, y);
    }
    return found;
  }

  /** The nearest the camera can stand with these points in the free room. */
  function nearest(/** @type {Vector3[]} */ points, roomX, roomY) {
    const xs = points.map((p) => p.x);
    const zs = points.map((p) => p.z);
    const at = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2, far: 0, dx: 0, dy: 0 };
    let near = 4;
    let far = 190;
    for (let i = 0; i < 24; i += 1) {
      at.far = (near + far) / 2;
      put(goal, at, false);
      const box = spread(points);
      if (box.x1 - box.x0 <= roomX && box.y1 - box.y0 <= roomY) far = at.far;
      else near = at.far;
    }
    at.far = far;
    return at;
  }

  /** CSS pixels from one column to the next, at the middle of the floe. */
  function stepOf(/** @type {typeof to} */ at) {
    put(goal, at, false);
    const x = (/** @type {number} */ v) => ((point.set(v, AIM, 0).project(goal).x + 1) / 2) * engine.width;
    return x(COLUMN) - x(0);
  }

  function aim() {
    const { width, height } = engine;
    if (!plan) return;
    const { top, right, bottom, left } = insets;
    const freeX = Math.max(40, width - left - right);
    const freeY = Math.max(40, height - top - bottom);
    const roomX = freeX - 4;
    const roomY = freeY - 4;
    const roomy = Math.min(width, height) >= ROOMY;
    let points = cornersOf(plan, { close: false, roomy, cheer: Boolean(party) });
    let at = nearest(points, roomX, roomY);
    // on a large screen the camera always comes near while playing: the penguins fill it
    if (!party && (roomy || stepOf(at) < WANTED)) {
      points = cornersOf(plan, { close: true, roomy: false, low: bottom < LOW });
      at = nearest(points, roomX, roomY);
    }
    // never closer to the sides than a finger's width of the floe itself
    const [hx, hz] = plan.half;
    const ice = [new Vector3(-hx, 0, hz), new Vector3(hx, 0, hz)];
    put(goal, at, false);
    let wide = spread(ice);
    while (wide.x1 - wide.x0 > freeX - 2 * EDGE && at.far < 190) {
      at.far *= 1.04;
      put(goal, at, false);
      wide = spread(ice);
    }
    put(goal, at, false);
    const box = spread(points);
    at.dx = (box.x0 + box.x1) / 2 - (left + freeX / 2);
    at.dy = box.y0 - (top + Math.max(0, freeY - (box.y1 - box.y0)) * ABOVE);
    Object.assign(to, at);
    put(goal, to);
  }

  const size = () => `${engine.width}x${engine.height}`;

  /** The camera sets off to where it should be; for a calm party it is there at once. */
  function go() {
    aim();
    if (!fitted) return;
    moving = !party?.calm;
    if (moving) return;
    Object.assign(now, to);
    put(camera, now);
  }

  function snap() {
    aim();
    Object.assign(now, to);
    moving = false;
    put(camera, now);
    fitted = size();
  }

  /** The point of `v` on the screen as `cam` sees it, in viewport CSS pixels. */
  function screen(cam, x, y, z) {
    const rect = canvas.getBoundingClientRect();
    point.set(x, y, z).project(cam);
    return { x: rect.left + ((point.x + 1) / 2) * engine.width, y: rect.top + ((1 - point.y) / 2) * engine.height };
  }

  return {
    get moving() { return moving; },
    /** A screen as narrow as a phone's: the swimmers keep closer to the ice on it. */
    get near() { return Math.min(engine.width, engine.height) < ROOMY; },
    /** CSS pixels from one column to the next, once the camera has arrived. */
    get step() { return plan ? screen(goal, COLUMN, AIM, 0).x - screen(goal, 0, AIM, 0).x : 0; },
    /** A new level. @param {import('../../contracts.js').FloePlan} next */
    frame(next) {
      plan = next;
      party = null;
      snap();
    },
    /** The party at the end: all who swim come into view. @param {boolean} calm */
    wide(calm) {
      party = { calm };
      go();
    },
    /** @param {import('../../contracts.js').Insets} next */
    setInsets(next) {
      if (next.top === insets.top && next.right === insets.right && next.bottom === insets.bottom && next.left === insets.left) return;
      insets = { ...next };
      go();
    },
    /** Fit again after a resize, at once. */
    check() {
      if (plan && fitted !== size()) snap();
    },
    /** @param {number} dt */
    update(dt) {
      if (!moving) return;
      const rate = party ? PARTY_GLIDE : GLIDE;
      for (const key of /** @type {const} */ (['x', 'z', 'far', 'dx', 'dy'])) now[key] = toward(now[key], to[key], rate, dt);
      if (Math.abs(now.far - to.far) < 0.01 && Math.abs(now.dy - to.dy) < 0.3 && Math.abs(now.dx - to.dx) < 0.3) {
        Object.assign(now, to);
        moving = false;
      }
      put(camera, now);
    },
    /**
     * A finger on the glass as a point of the ice, at the height of `AIM`, as it is seen now.
     * @returns {[number, number]|null} x and z
     */
    toFloe(x, y) {
      const rect = canvas.getBoundingClientRect();
      point.set(((x - rect.left) / engine.width) * 2 - 1, 1 - ((y - rect.top) / engine.height) * 2, 0.5)
        .unproject(camera).sub(camera.position);
      if (point.y >= 0) return null;
      const reach = (AIM - camera.position.y) / point.y;
      return [camera.position.x + point.x * reach, camera.position.z + point.z * reach];
    },
    /** Where a point of the world is on the screen, once the camera has arrived.
     * @returns {import('../../contracts.js').ScreenPoint} */
    toScreen: (x, y, z) => screen(goal, x, y, z),
  };
}
