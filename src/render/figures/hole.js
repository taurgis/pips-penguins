/**
 * @file The holes of a level: dark water in a raised lip of ice, with the far
 * wall of the ice showing inside, so that it is deep and not a painted dot.
 * Rings and bubbles live in it, drops fly when somebody plunges in, it twinkles
 * when it is tapped, and a ring glows round it when somebody will be left
 * behind. Every hole leans with its floe. All holes share their drawings: one
 * for the ice, one for the rings, one for the drops.
 *
 * In grey it reads by shape and lightness: nearly black inside a white lip.
 */

import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Euler, Group, IcosahedronGeometry, InstancedMesh, Matrix4,
  MeshBasicMaterial, Quaternion, RingGeometry, Vector3,
} from 'three';
import { plainMaterial, sceneInk } from '../engine/materials.js';
import { merge } from '../engine/geo.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** A hole where it is on a level floe, and the floe it is in. */
/** @typedef {{ x: number, z: number, middle: number, floe: number }} Spot */
/** @typedef {import('../../contracts.js').Lean} Lean */

/** The water, and the lip round it. All of it stays inside the spot. */
export const WATER_R = 0.36;
export const LIP_R = 0.475;
const LIP_HIGH = 0.055;
/** The water lies just above the ice, so that what goes under it is gone. */
const LEVEL = 0.014;
const SIDES = { high: 26, balanced: 18, saver: 12 };
const DARK = '#082238';
const GLOW = new Color('#ffc531');
const GLOW_EDGE = new Color('#8a4f00');
/** Drops of a plunge, sparks of a tap and the bubbles that come up by themselves. */
const BITS = 40;

/** A lip is not round: it is where ice broke off. */
const rough = (a) => 1 + 0.055 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7 + 2.7);

/**
 * Rings of vertices round the hole, from the outside in. Each: radius, height, colour, and how far
 * it is moved to the front (which lets the far wall show).
 */
function bowl(sides, rings) {
  const position = [];
  const colors = [];
  const index = [];
  for (const { r, y, colour, near = 0, ragged = 1 } of rings) {
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2;
      const out = r * (1 + (rough(a) - 1) * ragged);
      position.push(Math.cos(a) * out, y, Math.sin(a) * out + near);
      colors.push(colour.r, colour.g, colour.b);
    }
  }
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    for (let i = 0; i < sides; i += 1) {
      const a = ring * sides + i;
      const b = ring * sides + ((i + 1) % sides);
      index.push(a, a + sides, b + sides, a, b + sides, b);
    }
  }
  // the middle of the water
  const centre = position.length / 3;
  const last = rings[rings.length - 1];
  position.push(0, last.y, last.near ?? 0);
  const deep = new Color(DARK);
  colors.push(deep.r, deep.g, deep.b);
  const inner = (rings.length - 1) * sides;
  for (let i = 0; i < sides; i += 1) index.push(centre, inner + ((i + 1) % sides), inner + i);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(position.length / 3), 1));
  return geometry;
}

/** The shape of a hole in the ice of a place. */
function hollow(sides, ice, sea) {
  const lit = (hex) => new Color(hex).multiplyScalar(ice.glow);
  const top = lit(ice.top);
  const rim = lit(ice.rim);
  const water = new Color(sea.deep).lerp(new Color(DARK), 0.55);
  return merge([bowl(sides, [
    { r: LIP_R - 0.012, y: 0.004, colour: top },
    { r: WATER_R + 0.07, y: LIP_HIGH, colour: rim },
    { r: WATER_R + 0.025, y: LIP_HIGH * 0.8, colour: rim },
    // down the inside of the ice: it shows at the back, where the water lies lower in the hole
    { r: WATER_R, y: LEVEL, colour: lit(ice.wall), ragged: 0.6 },
    { r: WATER_R - 0.012, y: LEVEL, colour: new Color(ice.foot), near: 0.028, ragged: 0.5 },
    { r: WATER_R - 0.04, y: LEVEL, colour: water, near: 0.05, ragged: 0.4 },
    { r: WATER_R * 0.52, y: LEVEL, colour: new Color(DARK), near: 0.035, ragged: 0 },
  ])]);
}

const matrix = new Matrix4();
const floor = new Matrix4();
const back = new Matrix4();
const still = new Quaternion();
const tip = new Euler();
const place = new Vector3();
const size = new Vector3();

/**
 * @param {Spot[]} spots
 * @param {{ preset?: QualityPreset, ice: any, sea: any }} options the ice and the sea of the place
 */
export function createHoles(spots, { preset = 'balanced', ice, sea }) {
  const object = new Group();
  object.name = 'holes';
  const sides = SIDES[preset];
  const bowlShape = hollow(sides, ice, sea);
  const bowls = new InstancedMesh(bowlShape, plainMaterial, spots.length);
  bowls.name = 'hole';
  bowls.receiveShadow = true;
  const ink = new InstancedMesh(bowlShape, sceneInk, spots.length);
  ink.name = 'hole ink';
  ink.userData.ink = true;

  const glint = new Color(sea.shallow);
  const ringShape = new RingGeometry(0.86, 1, sides).rotateX(-Math.PI / 2);
  const ringLook = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  /** For each hole: a ripple, the glow and its dark edge. */
  const rings = new InstancedMesh(ringShape, ringLook, spots.length * 3);
  rings.name = 'hole rings';
  const bitShape = new IcosahedronGeometry(1, 0);
  const bitLook = new MeshBasicMaterial({ color: 0xeaf9ff, toneMapped: false });
  const bits = new InstancedMesh(bitShape, bitLook, BITS);
  bits.name = 'hole bubbles';
  for (const m of [bowls, ink, rings, bits]) {
    m.instanceMatrix.setUsage(DynamicDrawUsage);
    m.frustumCulled = false;
    object.add(m);
  }
  bits.count = 0;
  bits.visible = false;
  spots.forEach((_, i) => {
    rings.setColorAt(i * 3, glint);
    rings.setColorAt(i * 3 + 1, GLOW);
    rings.setColorAt(i * 3 + 2, GLOW_EDGE);
  });

  /** @type {{ at: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, pull: number, t: number, long: number, r: number }[]} */
  let parts = [];
  /** Seconds since somebody plunged into each hole. */
  const since = spots.map(() => 9);
  let time = 0;
  let glow = 0;
  let wanted = false;
  let next = 1;
  /** @type {Lean[]} */
  let leans = [];
  /** Which way the floes leaned when the ice was placed last. */
  let placed = '';

  const between = (a, b) => a + Math.random() * (b - a);
  /** A thing of hole `at`; `x` and `z` are counted from its middle. */
  function add(part) {
    if (parts.length >= BITS) parts.shift();
    parts.push({ vx: 0, vy: 0, vz: 0, pull: 0, t: 0, ...part });
  }

  /** Where `[x, y, z]` from the middle of hole `at` is, on its leaning floe. */
  function onFloe(at, x, y, z, scale) {
    const spot = spots[at];
    const lean = leans[spot.floe] ?? { x: 0, z: 0 };
    floor.makeRotationFromEuler(tip.set(lean.x, 0, lean.z)).setPosition(spot.middle, lean.y ?? 0, 0);
    back.compose(place.set(spot.x - spot.middle + x, y, spot.z + z), still, size.setScalar(scale));
    return matrix.multiplyMatrices(floor, back);
  }

  function writeIce() {
    const now = spots.map(({ floe }) => `${leans[floe]?.x ?? 0},${leans[floe]?.y ?? 0},${leans[floe]?.z ?? 0}`).join();
    if (now === placed) return;
    placed = now;
    spots.forEach((_, i) => {
      onFloe(i, 0, 0, 0, 1);
      bowls.setMatrixAt(i, matrix);
      ink.setMatrixAt(i, matrix);
    });
    bowls.instanceMatrix.needsUpdate = true;
    ink.instanceMatrix.needsUpdate = true;
  }

  function writeRings(calm) {
    const beat = calm || glow < 1 ? 1 : 1 + 0.035 * Math.sin(time * 4.2);
    const out = (0.6 + 0.4 * glow) * beat;
    // the battery saver draws no ripples, only the glow
    const ripples = preset !== 'saver';
    spots.forEach((_, i) => {
      // a ring runs out from the middle every few seconds, and fast after a plunge
      const plunge = since[i] / 0.7;
      const k = plunge < 1 ? plunge : ((time / 2.6 + i * 0.43) % 1);
      const r = calm ? WATER_R * 0.55 : 0.04 + k * (WATER_R - 0.08);
      const strong = calm || plunge < 1 || Math.sin(Math.PI * k) > 0.35;
      rings.setMatrixAt(i * 3, onFloe(i, 0, LEVEL + 0.003, 0.035, ripples && strong ? r : 0));
      rings.setMatrixAt(i * 3 + 1, onFloe(i, 0, LIP_HIGH + 0.012, 0, glow ? (LIP_R + 0.055) * out : 0));
      rings.setMatrixAt(i * 3 + 2, onFloe(i, 0, LIP_HIGH + 0.008, 0, glow ? (LIP_R + 0.095) * out : 0));
    });
    rings.instanceMatrix.needsUpdate = true;
    rings.visible = ripples || glow > 0;
  }

  function writeBits() {
    parts.forEach((p, i) => {
      const grow = p.t < 0 ? 0 : Math.min(1, p.t * 10) * Math.min(1, (p.long - p.t) / (p.long * 0.3));
      bits.setMatrixAt(i, onFloe(p.at, p.x, p.y, p.z, p.r * grow));
    });
    bits.count = parts.length;
    bits.visible = parts.length > 0;
    bits.instanceMatrix.needsUpdate = true;
  }

  writeIce();

  return {
    object,
    /** Somebody goes in at hole `i`. */
    splash(i) {
      since[i] = 0;
      for (let n = 0; n < 12; n += 1) {
        const way = (n / 12) * Math.PI * 2 + between(-0.25, 0.25);
        const far = between(0.25, 0.7);
        add({ at: i, x: Math.cos(way) * 0.2, y: 0.06, z: Math.sin(way) * 0.2, vx: Math.cos(way) * far, vy: between(1.4, 2.6), vz: Math.sin(way) * far, pull: -10, long: between(0.35, 0.5), r: between(0.035, 0.065) });
      }
      for (let n = 0; n < 6; n += 1) add({ at: i, x: between(-0.2, 0.2), y: 0.02, z: between(-0.18, 0.22), vy: 0.06, long: between(0.5, 1.1), r: between(0.025, 0.05), t: -between(0, 0.35) });
    },
    /** A tap on hole `i`: it twinkles and a big bubble comes up. */
    sparkle(i) {
      since[i] = 0;
      add({ at: i, x: 0, y: 0.03, z: 0.03, vy: 0.22, long: 0.8, r: 0.085 });
      for (let n = 0; n < 5; n += 1) {
        const way = (n / 5) * Math.PI * 2;
        add({ at: i, x: Math.cos(way) * 0.3, y: 0.1, z: Math.sin(way) * 0.3, vx: Math.cos(way) * 0.15, vy: 0.5, vz: Math.sin(way) * 0.15, long: 0.6, r: 0.04, t: -n * 0.05 });
      }
    },
    /** @param {boolean} on somebody will be left behind: this is why */
    glow(on) {
      wanted = on;
    },
    /**
     * @param {number} dt @param {boolean} calm @param {Lean[]} [floes] how each floe leans
     * @returns {boolean} whether it needs every frame
     */
    update(dt, calm, floes = []) {
      leans = floes;
      time += dt;
      for (let i = 0; i < since.length; i += 1) since[i] += dt;
      if (!calm && preset !== 'saver') {
        next -= dt;
        if (next <= 0) {
          next = between(0.8, 2.2);
          add({ at: Math.floor(Math.random() * spots.length), x: between(-0.18, 0.18), y: LEVEL, z: between(-0.12, 0.2), vy: 0.05, long: between(0.5, 0.9), r: between(0.02, 0.038) });
        }
      }
      for (const p of parts) {
        p.t += dt;
        if (p.t < 0) continue;
        p.vy += p.pull * dt;
        p.x += p.vx * dt;
        p.y = Math.max(LEVEL, p.y + p.vy * dt);
        p.z += p.vz * dt;
      }
      parts = parts.filter((p) => p.t < p.long);
      glow = Math.max(0, Math.min(1, glow + (wanted ? dt : -dt) * 3));
      writeIce();
      writeRings(calm);
      writeBits();
      return since.some((s) => s < 1) || parts.some((p) => p.pull !== 0) || (wanted && !calm) || (glow > 0 && glow < 1);
    },
    /** Whether the glow shows. */
    get glowing() { return glow > 0; },
    dispose() {
      for (const thing of [bowlShape, ringShape, ringLook, bitShape, bitLook, bowls, ink, rings, bits]) thing.dispose();
      object.clear();
    },
  };
}
