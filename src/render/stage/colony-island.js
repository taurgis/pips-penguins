/**
 * @file Pip's island itself: the snow that everybody stands on, a beach of
 * pebbles round it, the sea, and snow and stones where nobody is. Made to fit
 * what is there (colony-layout.js). Only Three.js objects.
 */

import {
  BufferAttribute, CircleGeometry, Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Shape, Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { blob, merge, paint, soft } from '../engine/geo.js';
import { plainMaterial, sceneInk } from '../engine/materials.js';
import { rectOf } from './colony-layout.js';
import { WATER } from './layout.js';

const NEAR = '#3f86bf';
const FAR = '#86c4e8';

/** A slab with this outline [x, z], from `top` down, rounded at its upper edge. */
function slab(points, top, height, colour) {
  const bevel = Math.min(0.05, height / 3);
  const shape = new Shape(points.map(([x, z]) => new Vector2(x, -z)));
  const geometry = new ExtrudeGeometry(shape, {
    depth: height - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2,
  });
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, top - height + bevel, 0);
  return paint(geometry, colour);
}

/** How square the outline of the island is, and how much larger that makes it than what it holds. */
const ROUND = { power: 0.36, grow: 2 ** (0.36 / 2) };
const bent = (v) => Math.sign(v) * Math.abs(v) ** ROUND.power;

/**
 * A rounded outline that holds the whole of `land`, `more` beyond it, with a
 * wavy edge that only ever goes out.
 */
function roundAbout({ x0, x1, z0, z1 }, more) {
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  // With this power a corner of the box still lies inside.
  const [a, b] = [((x1 - x0) / 2) * ROUND.grow + more, ((z1 - z0) / 2) * ROUND.grow + more];
  return Array.from({ length: 64 }, (_, i) => {
    const angle = (i / 64) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const wave = 1 + 0.025 + 0.018 * Math.sin(angle * 7 + 1) + 0.007 * Math.sin(angle * 13);
    return [cx + bent(cos) * a * wave, cz + bent(sin) * b * wave];
  });
}

/** Points round a quarter of a circle about [x, z], from angle `from`, turning with `turn` (1 or -1). */
const corner = (x, z, r, from, turn = 1) => Array.from({ length: 7 }, (_, i) => {
  const a = from + turn * (i / 6) * (Math.PI / 2);
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
});

/**
 * The shore that a guest climbs on to: straight where the sea is, so that land
 * begins nowhere left of `shore`, and round elsewhere.
 */
function shoreAt(shore, { x1, z0, z1 }, more) {
  const [back, front, right] = [z0 - more, z1 + more, x1 + more];
  const round = Math.min(0.7, (front - back) / 2);
  const tip = 0.3;
  const points = corner(shore + tip, back + tip, tip, Math.PI * 1.5, -1);
  for (let i = 1; i < 14; i += 1) points.push([shore + 0.012 * (1 + Math.sin(i * 2.4)), back + tip + ((front - back - tip * 2) * i) / 14]);
  points.push(
    ...corner(shore + tip, front - tip, tip, Math.PI, -1), ...corner(right - round, front - round, round, Math.PI / 2, -1),
    ...corner(right - round, back + round, round, 0, -1),
  );
  return points;
}

/** Whether a round thing of radius `r` and height `high` at [x, z] is out of everybody's way. */
export function isFree(x, z, r, high, boxes) {
  const own = rectOf([-r, r, -r, r, high], { x, z });
  return boxes.every(({ box, spot }) => {
    const onGround = x + r > spot.x + box[0] - 0.05 && x - r < spot.x + box[1] + 0.05 && z + r > spot.z + box[2] - 0.05 && z - r < spot.z + box[3] + 0.05;
    if (onGround) return false;
    const theirs = rectOf(box, spot);
    const onScreen = own.u1 > theirs.u0 && own.u0 < theirs.u1 && own.v1 > theirs.v0 && own.v0 < theirs.v1;
    // Behind them it may show past their heads; in front of them it may not.
    return !onScreen || z + r < spot.z + box[2];
  });
}

/** A number from 0 to 1 that is the same every time. */
const dice = (i) => {
  const v = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * A bit of the island that reaches out into the sea: under what a guest has
 * standing past the shore as it climbs out. Its top is at height 0.
 */
export function createLedge({ x0, x1, z0, z1 }) {
  const outline = (more) => [
    ...corner(x0 + 0.16, z0 + 0.16, 0.16 + more, Math.PI, 1), [x1, z0 - more], [x1, z1 + more],
    ...corner(x0 + 0.16, z1 - 0.16, 0.16 + more, Math.PI / 2, 1),
  ];
  return merge([slab(outline(0), 0, 0.14, '#f6fcff'), slab(outline(0.02), -0.1, 0.34, '#a9dcf1')]);
}

/** Behind a guest that climbs out of the sea: a few snow banks and stones, so that it is clearly the island. */
function backdrop({ x1, z0 }, shore, boxes, detail) {
  const found = [];
  for (let i = 0; i < 12; i += 1) {
    const size = 0.55 + dice(i + 40) * 0.35;
    const x = shore + 0.35 + i * 0.52 + dice(i + 7) * 0.2;
    const z = z0 + dice(i + 3) * 0.2;
    if (x > x1 + 0.4 || dice(i + 80) < 0.3 || !isFree(x, z, 0.3 * size, 0.24 * size, boxes)) continue;
    if (i % 3 === 2) found.push(...stone(x, z, size, i, detail));
    else found.push(...bank(x, z, size, detail));
  }
  return found;
}

/* Each shape is a step of its own: it is made when its turn comes (`createIsland`). */
const bank = (x, z, size, detail) => [
  () => blob({ c: [x, 0, z], r: [0.34 * size, 0.24 * size, 0.24 * size], seg: detail.mid }, soft('#eef8ff')),
  () => blob({ c: [x + 0.22 * size, -0.01, z + 0.04], r: [0.2 * size, 0.14 * size, 0.18 * size], seg: detail.small }, soft('#f8fcff')),
];

const stone = (x, z, size, i, detail) => [
  () => blob({ c: [x, 0.03, z], r: [0.18 * size, 0.14 * size, 0.15 * size], seg: detail.small, rot: [0, dice(i) * 3, 0.15] }, soft('#8d939c')),
  () => blob({ c: [x + 0.15 * size, 0, z + 0.07], r: [0.09 * size, 0.07 * size, 0.08 * size], seg: detail.tiny }, soft('#a9aeb4')),
];

/** Snow banks at the back, stones at the sides and on the beach: only where nobody is. */
function things(land, boxes, detail) {
  const [cx, cz] = [(land.x0 + land.x1) / 2, (land.z0 + land.z1) / 2];
  const [a, b] = [(land.x1 - land.x0) / 2, (land.z1 - land.z0) / 2];
  const found = [];
  const taken = [];
  const place = (x, z, r, high, make) => {
    // Not in anybody's way, and not in a heap on what lies there already.
    if (!isFree(x, z, r, high, boxes) || taken.some((each) => Math.hypot(x - each.x, z - each.z) < (r + each.r) * 1.25)) return;
    taken.push({ x, z, r });
    found.push(...make());
  };
  for (let i = 0; i < 34; i += 1) {
    // Here two together, there a gap: not a row of stones.
    if (dice(i + 80) < 0.3) continue;
    const angle = ((i + (dice(i) - 0.5) * 1.4) / 34) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const out = 0.02 + dice(i + 20) * 0.16;
    const x = cx + bent(cos) * (a * ROUND.grow + out);
    const z = cz + bent(sin) * (b * ROUND.grow + out);
    const size = 0.75 + dice(i + 40) * 0.5;
    if (sin < -0.35 && i % 2 === 0) {
      // A bank of snow behind.
      place(x, z, 0.3 * size, 0.24 * size, () => bank(x, z, size, detail));
    } else if (sin < 0.5) {
      place(x, z, 0.19 * size, 0.2 * size, () => stone(x, z, size, i, detail));
    } else {
      // Pebbles on the beach in front, too low to hide a foot.
      const zz = z + 0.16;
      place(x, zz, 0.1, 0.05, () => [0, 1, 2].map((n) => () => blob({
        c: [x + (dice(i * 3 + n) - 0.5) * 0.24, -0.05, zz + (dice(i * 5 + n) - 0.5) * 0.1], r: [0.055, 0.035, 0.045], seg: detail.tiny,
      }, soft(['#b7aea2', '#948b80', '#cfc7ba'][(i + n) % 3]))));
    }
  }
  return found;
}

/**
 * The island as it has to be, made in small steps: run `steps` in order, then it is all there.
 *
 * @param {Object} options
 * @param {{ x0: number, x1: number, z0: number, z1: number }} options.land what stands on it
 * @param {{ box: import('./colony-rooms.js').Box, spot: { x: number, z: number } }[]} options.boxes who is where
 * @param {number|null} [options.shore] land begins here: the sea is left of it
 * @param {any} options.detail of geo.js
 */
export function createIsland({ land, boxes, shore = null, detail }) {
  const group = new Group();
  const meshes = [];
  let line = null;
  let inked = true;
  const add = (geometry, material = plainMaterial) => {
    const mesh = new Mesh(geometry, material);
    meshes.push(mesh);
    group.add(mesh);
    return mesh;
  };
  const ground = () => {
    const outline = (more) => (shore === null ? roundAbout(land, more) : shoreAt(shore, land, more));
    const snow = slab(outline(0.28), 0, 0.14, '#f6fcff');
    const ice = slab(outline(0.3), -0.1, 0.34, '#a9dcf1');
    // The beach shows round the snow, lower down. At a shore the sea comes to the ice itself.
    const beach = shore === null ? slab(roundAbout({ ...land, z1: land.z1 + 0.22 }, 0.46), -0.11, 0.2, '#d8cbb0') : null;
    add(merge([snow, ice, ...(beach ? [beach] : [])]));
  };
  const shapes = shore === null ? things(land, boxes, detail) : backdrop(land, shore, boxes, detail);
  const extra = [];
  const rest = () => {
    if (!extra.length) return;
    const solid = merge(extra.splice(0));
    add(solid);
    line = add(solid, sceneInk);
    line.visible = inked;
  };
  return {
    group,
    steps: [ground, ...shapes.map((shape) => () => extra.push(shape())), rest],
    /** The ink line round the stones, which only High has. */
    setInk(wanted) {
      inked = wanted;
      if (line) line.visible = wanted;
    },
    dispose() {
      group.removeFromParent();
      for (const mesh of meshes) mesh.geometry.dispose();
      for (const geometry of extra.splice(0)) geometry.dispose();
    },
  };
}

/** The sea all round, deeper near the child, with glints and a few bits of ice far off. */
export function createOpenSea() {
  const group = new Group();
  const sheet = new PlaneGeometry(120, 120, 1, 12).rotateX(-Math.PI / 2).translate(0, WATER, 0);
  const colours = new Float32Array(sheet.attributes.position.count * 3);
  const mix = new Color();
  for (let i = 0; i < sheet.attributes.position.count; i += 1) {
    const k = Math.min(1, Math.max(0, (sheet.attributes.position.getZ(i) + 10) / 20));
    mix.set(FAR).lerp(new Color(NEAR), k);
    colours.set([mix.r, mix.g, mix.b], i * 3);
  }
  sheet.setAttribute('color', new BufferAttribute(colours, 3));
  const sea = new Mesh(sheet, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const streaks = Array.from({ length: 90 }, (_, i) => new CircleGeometry(1, 8).rotateX(-Math.PI / 2)
    .scale(0.14 + dice(i) * 0.14, 1, 0.024)
    .translate((dice(i + 100) - 0.5) * 26, WATER + 0.008, (dice(i + 200) - 0.5) * 22));
  const glints = new Mesh(mergeGeometries(streaks, false), new MeshBasicMaterial({
    color: '#eaf8ff', toneMapped: false, transparent: true, opacity: 0.32, depthWrite: false,
  }));
  for (const each of streaks) each.dispose();
  group.add(sea, glints);
  let time = 0;
  return {
    group,
    /** The light drifts; in calm motion it lies still. */
    update(dt, calm) {
      time = calm ? 0 : time + dt;
      glints.position.x = calm ? 0 : Math.sin(time * 0.3) * 0.4;
    },
    dispose() {
      for (const mesh of [sea, glints]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}
