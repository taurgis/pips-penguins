/**
 * @file The signs round the figures: rings on the ice for who would jump or is
 * picked, the arrow of help over a head, and the paw that shows a swipe. A sign
 * never covers a face: a ring lies round the feet, the arrow hangs above the
 * hat, and the paw reaches up from below.
 */

import {
  BufferAttribute, Color, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Quaternion, RingGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { INK } from '../../shared/colors.js';
import { cyl, merge, soft } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { handGeometry, HAND_RAISE } from './hand-shape.js';
import { ease } from './motion.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').Marks} Marks */

const MOST = 24;
/** A little narrower front to back, so that the row in front hides none of it. */
const ROUND = [1, 1, 0.84];
const COLOURS = { jump: '#ffc53d', pick: '#ffffff', help: '#2fbf6a' };
/** Who is picked up has a double ring: a dark one this much wider, round the white one. */
const PICK_OUTER = 1.14;
const PICK_INNER = 0.93;
/** Where the arrow of help points to, above the highest hat and a little before it. */
const ARROW_Y = 1.75;
const ARROW_Z = 0.12;
const ARROW_SIZE = 1.25;
/** How far under its origin the tip of the arrow is built. */
const TIP = HAND_RAISE + 0.22;
/** Seconds of one swipe of the paw, and of one tap. */
const SWIPE = 1.9;
const HAND_SIZE = 1.6;
/** How far the paw is brought toward the camera: over everybody, at the same place on the screen. */
const HAND_NEAR = 1.4;
/** The camera looks down at 56 degrees: the paw and the arrow face it. */
const FACING = -(56 * Math.PI) / 180;

/** A broad band with ink at both edges. It reads in grey too. */
function ringShape() {
  const band = (from, to, colour) => {
    const geometry = new RingGeometry(from, to, 24).rotateX(-Math.PI / 2);
    geometry.deleteAttribute('uv');
    const c = new Color(colour);
    const colours = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colours.length; i += 3) colours.set([c.r, c.g, c.b], i);
    geometry.setAttribute('color', new BufferAttribute(colours, 3));
    return geometry;
  };
  const parts = [band(0.355, 0.385, INK), band(0.385, 0.475, '#ffffff'), band(0.475, 0.505, INK)];
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/** A fat arrow that points down, its tip at [0, -HAND_RAISE, 0]: under 0, as its ink line needs. */
function arrowShape() {
  const sides = 10;
  const green = soft(COLOURS.help);
  return merge([
    cyl({ c: [0, -HAND_RAISE + 0.085, 0], r: 0.008, top: 0.15, len: 0.17, sides }, green),
    cyl({ c: [0, -HAND_RAISE + 0.235, 0], r: 0.062, len: 0.14, sides }, green),
  ]).translate(0, -0.22, 0);
}

const matrix = new Matrix4();
const turned = new Quaternion();
const euler = new Euler();
const spot = new Vector3();
const size = new Vector3();
const colour = new Color();

/** @param {{ preset?: QualityPreset }} [options] */
export function createMarks({ preset = 'balanced' } = {}) {
  const object = new Group();
  object.name = 'marks';
  const ringGeometry = ringShape();
  const ringLook = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const rings = new InstancedMesh(ringGeometry, ringLook, MOST);
  rings.name = 'mark rings';
  rings.frustumCulled = false;
  rings.count = 0;
  rings.setColorAt(0, colour.set(COLOURS.jump));
  object.add(rings);

  /** A figure with its ink line, made at its first use. */
  function figure(name, shape) {
    let mesh = null;
    return {
      get mesh() { return mesh; },
      make() {
        if (mesh) return mesh;
        mesh = new Mesh(shape(), plainMaterial);
        mesh.name = name;
        const ink = new Mesh(mesh.geometry, actorInk);
        ink.name = `${name} ink`;
        ink.userData.ink = true;
        mesh.add(ink);
        mesh.visible = false;
        object.add(mesh);
        return mesh;
      },
      dispose() { mesh?.geometry.dispose(); },
    };
  }
  const arrow = figure('mark arrow', arrowShape);
  // Its round parts at the middle quality are round enough at the size it has, at half the triangles.
  const hand = figure('mark hand', () => handGeometry(preset === 'high' ? 'balanced' : preset));

  /** @type {Marks} */
  let marks = {};
  let time = 0;
  let swipe = 0;
  let calm = false;

  function writeRings() {
    let count = 0;
    for (const { x, z, y = 0, lean, kind = 'jump' } of marks.rings ?? []) {
      // What help points at and what is picked beats gently.
      const beat = calm || kind === 'jump' ? 1 : 1 + Math.sin(time * 5) * 0.06;
      // it lies on ice that leans, or half of it would sink in
      turned.setFromEuler(euler.set(lean?.x ?? 0, 0, lean?.z ?? 0));
      // one band in its colour; the pick has a dark one round a white one, to show on white ice
      const bands = kind === 'pick' ? [[PICK_OUTER, INK, 0.014], [PICK_INNER, COLOURS.pick, 0.018]] : [[1, COLOURS[kind], 0.014]];
      for (const [wide, tint, lift] of /** @type {[number, string, number][]} */ (bands)) {
        if (count === MOST) break;
        matrix.compose(spot.set(x, y + lift, z), turned, size.set(ROUND[0] * beat * wide, ROUND[1], ROUND[2] * beat * wide));
        rings.setMatrixAt(count, matrix);
        rings.setColorAt(count, colour.set(tint));
        count += 1;
      }
    }
    rings.count = count;
    rings.visible = count > 0;
    rings.instanceMatrix.needsUpdate = true;
    rings.instanceColor.needsUpdate = true;
  }

  function writeArrow() {
    const at = marks.arrow;
    if (!at) {
      if (arrow.mesh) arrow.mesh.visible = false;
      return;
    }
    const mesh = arrow.make();
    mesh.visible = true;
    const bounce = calm ? 0 : Math.abs(Math.sin(time * 3.4)) * 0.16;
    mesh.scale.setScalar(ARROW_SIZE);
    // Flat to the camera, so that it reads as an arrow and not as a knob.
    mesh.rotation.set(FACING, 0, 0);
    spot.set(0, TIP * ARROW_SIZE, 0).applyEuler(mesh.rotation);
    mesh.position.set(at.x + spot.x, (at.y ?? 0) + ARROW_Y + bounce + spot.y, at.z + ARROW_Z + spot.z);
  }

  function writeHand() {
    const at = marks.hand;
    if (!at) {
      if (hand.mesh) hand.mesh.visible = false;
      return;
    }
    const mesh = hand.make();
    mesh.visible = true;
    const [ax, az] = at.from;
    const [bx, bz] = at.to ?? at.from;
    // Down on the first, over to the second, up and away. In calm motion it rests halfway.
    const t = calm ? SWIPE * 0.4 : swipe;
    const down = ease(0, 0.3, t) * (1 - ease(1.35, 1.6, t));
    const over = ease(0.45, 1.2, t);
    const lift = (1 - down) * 0.35 + (at.to ? 0 : Math.max(0, Math.sin((t - 0.45) * 8)) * 0.1 * (t > 0.45 && t < 1.2 ? 1 : 0));
    mesh.scale.setScalar(HAND_SIZE * ease(0, 0.15, t) * (1 - ease(1.6, 1.85, t)));
    mesh.rotation.set(FACING, 0, 0);
    // The tip lies on the belly of the figure, a little in front of it; the rest hangs below.
    spot.set(0, HAND_RAISE * HAND_SIZE, 0).applyEuler(mesh.rotation);
    mesh.position.set(
      ax + (bx - ax) * over + spot.x,
      0.24 + lift + spot.y - HAND_NEAR * Math.sin(FACING),
      az + (bz - az) * over + 0.42 + lift * 0.4 + spot.z + HAND_NEAR * Math.cos(FACING),
    );
  }

  function write() {
    writeRings();
    writeArrow();
    writeHand();
  }

  /** @param {Marks} next */
  function set(next) {
    if (next.hand && !marks.hand) swipe = 0;
    marks = next;
    write();
  }

  return {
    object,
    set,
    /** Rings only, for who would jump. @param {readonly [number, number][]} points */
    show(points) {
      set({ ...marks, rings: points.map(([x, z]) => ({ x, z })) });
    },
    /** Build the arrow and the paw now, before their first use. */
    prepare() {
      arrow.make();
      hand.make();
    },
    /** @param {number} dt seconds @param {boolean} stillness calm motion */
    update(dt, stillness) {
      calm = stillness;
      if (!calm) time += dt;
      if (marks.hand) swipe = (swipe + dt) % SWIPE;
      write();
    },
    /** Whether anything here moves by itself. */
    get moving() {
      return !calm && Boolean(marks.hand || marks.arrow || marks.rings?.some(({ kind }) => kind && kind !== 'jump'));
    },
    dispose() {
      ringGeometry.dispose();
      ringLook.dispose();
      rings.dispose();
      arrow.dispose();
      hand.dispose();
      object.clear();
    },
  };
}
