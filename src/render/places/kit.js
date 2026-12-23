/**
 * @file How every place is built. A place is a recipe: the colours of its ice,
 * sea and light, the edge of its floes, what stands far away and what floats
 * close by. The kit makes the floe of a level out of it in any size and shape,
 * with its marks, the small floes for Pip and the foam, and frees it all again.
 *
 * A recipe (floe.js shows one):
 *
 *   name, sea      as `Place` in contracts.js
 *   light          { from, sun, sky, ground }: where the sun stands, its colour, and the colours of
 *                  the sky from above and below
 *   ice            { glow, top, rim, wall, foot, middle, spot, spotMiddle, line, round,
 *                  edge(outline, seed) }: how much the colours are turned up, colours of the floe; `middle` is the darker column or row that no side owns,
 *                  `spot` the round marks, `line` the dashes where two columns share the middle;
 *                  `round` the corners and `edge` the shape of its rim
 *   far            [(d, rnd) => shapes]: what stands far off, each part built in a step of its
 *                  own, all of it outside `FAR` (anchors.js)
 *   drift          { at, shape(d, rnd, size, tall) => shapes }: what bobs round the lane of a
 *                  level, `at` as [side, how far along it, size, tall]; a shape stands around
 *                  [0, 0] on a sea that is 0 high
 *
 * `d` is the detail of the quality (`DETAIL` of engine/geo.js).
 */

import {
  BufferAttribute, Group, Mesh, MeshStandardMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { readLevel } from '../../core/board.js';
import { spotAt } from '../../shared/floe.js';
import { createLane } from '../../shared/lane.js';
import { DETAIL, merge } from '../engine/geo.js';
import { actorInk, plainMaterial, sceneInk, tintedMaterial } from '../engine/materials.js';
import { sway } from '../water/clock.js';
import { createFoam, FOAM_MATERIALS } from '../water/foam.js';
import { CLEAR, KEEL, ROOM, SQUARE } from './anchors.js';
import {
  disc, floeOutline, iceSlab, patch, random, rectOutline, STAND_INS, wobble,
} from './shapes.js';

/** What bobs on the sea: `drift` holds each point's own time and how far it goes. */
export const driftMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
driftMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uSway = sway;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 drift;\nuniform float uSway;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
	transformed.x += drift.y * sin( uSway * 0.23 + drift.x );
	transformed.z += drift.y * 0.5 * sin( uSway * 0.17 + drift.x * 1.7 );
	transformed.y += 0.035 * sin( uSway * 0.9 + drift.x * 2.3 );`);
};
driftMaterial.customProgramCacheKey = () => 'pip-drift';

/** How far a drifting floe goes to each side. */
export const DRIFT = 0.25;

const SHARED = new Set([plainMaterial, tintedMaterial, actorInk, sceneInk, driftMaterial, ...FOAM_MATERIALS]);

/** Sets the lights of the scene to those of a place (engine/lights.js made them). */
export function lightScene(scene, light) {
  const sun = scene.children.find((child) => child.isDirectionalLight && child.userData.sky);
  if (!sun) return;
  sun.color.set(light.sun);
  sun.position.set(...light.from);
  sun.userData.sky.color.set(light.sky);
  sun.userData.sky.groundColor.set(light.ground);
}

/** Ice is white as nothing else is: its colours are turned up, which the film
 *  curve of the game (engine/tone.js) would otherwise turn down to grey. */
function bright(geometry, glow) {
  const colours = geometry.attributes.color.array;
  for (let i = 0; i < colours.length; i += 1) colours[i] *= glow;
  return geometry;
}

/** Glues shapes that have their ink directions already, or need none: much the
 *  quicker way (engine/geo.js, `merge`, works those out again for every point). */
function join(parts) {
  const list = parts.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  if (list.some((g) => g.attributes.inkNormal)) {
    for (const g of list) {
      if (!g.attributes.inkNormal) g.setAttribute('inkNormal', new BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    }
  }
  const joined = mergeGeometries(list, false);
  for (const part of list) part.dispose();
  return joined;
}

/** The stand-ins of one quality, each made once around [0, 0] and then copied where it lies. */
const spares = new Map();
function standIn(kind, d) {
  const key = `${kind} ${d.level}`;
  let made = spares.get(key);
  if (!made) {
    const parts = STAND_INS[kind](d, 0, 0);
    made = kind === 'block' ? merge(parts) : join(parts);
    spares.set(key, made);
  }
  return made.clone();
}

/** A mesh that keeps its own colours and takes shadows, with its ink line. */
function solid(geometry, name, { material = plainMaterial, ink = true } = {}) {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.receiveShadow = true;
  if (ink) {
    const line = new Mesh(geometry, sceneInk);
    line.name = `${name} ink`;
    line.userData.ink = true;
    mesh.add(line);
  }
  return mesh;
}

/** The marks on one floe, in the floe's own x. `columns` and `rows` are counted within it. */
function marks(ice, level, { from, to, middle }, d) {
  const { width, height, floor, four } = readLevel(level);
  const columns = to - from;
  const parts = [];
  const local = (spot) => {
    const [x, z] = spotAt(level, spot);
    return [x - middle, z];
  };
  const centre = (from + to - 1) / 2;
  const back = (height - 1) / 2;
  const sides = d.sides + 8;
  for (let row = 0; row < height; row += 1) {
    for (let column = from; column < to; column += 1) {
      const spot = row * width + column;
      if (floor[spot] === 'x') continue;
      const [x, z] = local(spot);
      const inMiddle = column === centre || (four && row === back);
      if (inMiddle) parts.push(patch(x, z, column === centre ? SQUARE.x * 2 - 0.04 : SQUARE.x * 2 + 0.01, row === back && four ? SQUARE.z * 2 - 0.04 : SQUARE.z * 2 + 0.01, ice.middle, 0.004));
      if (floor[spot] === '.') parts.push(disc(x, z, 0.34, 0.37, inMiddle ? ice.spotMiddle : ice.spot, 0.008, sides));
    }
  }
  // Two columns or rows share the middle: a dashed line between them.
  const present = (column, row) => floor[row * width + column] !== 'x';
  const dash = (x, z, along) => parts.push(patch(x, z, along ? 0.2 : 0.07, along ? 0.07 : 0.2, ice.line, 0.011));
  if (columns % 2 === 0) {
    const left = from + columns / 2 - 1;
    for (let row = 0; row < height; row += 1) {
      if (!present(left, row) || !present(left + 1, row)) continue;
      const x = (local(row * width + left)[0] + local(row * width + left + 1)[0]) / 2;
      for (const k of [-1, 0, 1]) dash(x, local(row * width + left)[1] + k * 0.4, false);
    }
  }
  if (four && height % 2 === 0) {
    const behind = height / 2 - 1;
    for (let column = from; column < to; column += 1) {
      if (!present(column, behind) || !present(column, behind + 1)) continue;
      const [x, z] = local(behind * width + column);
      const below = local((behind + 1) * width + column)[1];
      for (const k of [-1, 1]) dash(x + k * 0.24, (z + below) / 2, true);
    }
  }
  return parts;
}

/** The stand-ins of one floe, a mesh for each kind that lies on it. */
function standIns(level, { from, to, middle }, d, glow) {
  const { width, height, floor } = readLevel(level);
  const kinds = { '~': 'snow', '#': 'block' };
  return Object.entries(kinds).flatMap(([letter, kind]) => {
    const parts = [];
    for (let row = 0; row < height; row += 1) {
      for (let column = from; column < to; column += 1) {
        const spot = row * width + column;
        if (floor[spot] !== letter) continue;
        const [x, z] = spotAt(level, spot);
        parts.push(standIn(kind, d).translate(x - middle, 0, z));
      }
    }
    return parts.length ? [solid(bright(join(parts), glow), `stand-in ${kind}`, { ink: kind === 'block' })] : [];
  });
}

/** Battery saver makes do with fewer points round an edge. */
const edgeOf = (d) => (d.level ? {} : { step: 0.6, arc: 2 });

/** One floe of a level: its group, which can lean, and its outline in the world. */
function floeOf(recipe, level, plan, n, d) {
  const { width, height, floor, floes } = readLevel(level);
  const { from, to } = floes[n];
  const { middle } = plan.floes[n];
  const [x0, z0] = spotAt(level, from);
  const outline = recipe.ice.edge(floeOutline({
    columns: to - from,
    rows: height,
    bitten: (i, j) => floor[j * width + from + i] === 'x',
    corner: [x0 - SQUARE.x, z0 - SQUARE.z],
  }, { ...recipe.ice.round, ...edgeOf(d) }), n * 2.4 + width);
  const local = outline.map(([x, z, nx, nz]) => [x - middle, z, nx, nz]);
  const group = new Group();
  group.name = 'floe';
  group.position.x = middle;
  const about = { from, to, middle };
  group.add(
    solid(bright(join([merge(iceSlab(local, recipe.ice, KEEL)), ...marks(recipe.ice, level, about, d)]), recipe.ice.glow), 'ice'),
    ...standIns(level, about, d, recipe.ice.glow),
  );
  return { group, outline };
}

/** The small floes on which Pip stands, as one drawing. */
function pipFloes(recipe, plan, d) {
  const [halfX, halfZ] = plan.seat;
  const outlines = Object.values(plan.seats).map(([x, z], n) => recipe.ice.edge(rectOutline(x, z, halfX, halfZ, { out: 0.35, ...edgeOf(d) }), 7 + n));
  const mesh = solid(bright(merge(outlines.flatMap((outline) => iceSlab(outline, recipe.ice, KEEL))), recipe.ice.glow), 'pip floe');
  return { mesh, outlines };
}

/** The box that scenery of this floe stays out of: the room of the swimmers, and their lane. */
export function keepOut(plan) {
  const [x, z] = plan.half;
  const box = { minX: -x - ROOM.side, maxX: x + ROOM.side, minZ: -z - ROOM.back, maxZ: z + ROOM.front };
  const lane = createLane(plan);
  for (let place = 0; place < lane.places; place += 1) {
    for (let t = 0; t < 8; t += 0.5) {
      const at = lane.at(place, t);
      box.minX = Math.min(box.minX, at.x - CLEAR);
      box.maxX = Math.max(box.maxX, at.x + CLEAR);
      box.minZ = Math.min(box.minZ, at.z - CLEAR);
      box.maxZ = Math.max(box.maxZ, at.z + CLEAR);
    }
  }
  return box;
}

/** What floats on the sea, each made once around [0, 0]; `sea` is 0 high here. */
function floaters(recipe, d) {
  const rnd = random(31);
  return (recipe.drift?.at ?? []).map(([, , size, tall], n) => {
    const geometry = join([merge(recipe.drift.shape(d, rnd, size, tall))]);
    const count = geometry.attributes.position.count;
    const drift = new Float32Array(count * 2);
    for (let i = 0; i < count; i += 1) drift.set([n * 1.9 + 0.6, DRIFT], i * 2);
    geometry.setAttribute('drift', new BufferAttribute(drift, 2));
    return bright(geometry, recipe.ice.glow);
  });
}

/** What floats round the lane of this floe: one drawing that bobs. */
function drifting(recipe, plan, made) {
  if (!made.length) return null;
  const box = keepOut(plan);
  const parts = recipe.drift.at.map(([side, along, size], n) => {
    const out = size * 0.75 + DRIFT;
    const x = side === 'back' || side === 'front' ? along * box.maxX : (side === 'left' ? box.minX - out : box.maxX + out);
    const z = side === 'back' ? box.minZ - out : side === 'front' ? box.maxZ + out : along * box.maxZ;
    return made[n].clone().translate(x, plan.water, z);
  });
  const mesh = solid(join(parts), 'drift', { material: driftMaterial, ink: false });
  // It moves in the shader, a little beyond where it was built.
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.radius += DRIFT * 2;
  return mesh;
}

/** The floe of a level and all that belongs to it. */
function frontOf(recipe, level, plan, preset, floating) {
  const d = DETAIL[preset];
  const object = new Group();
  object.name = 'front';
  const made = plan.floes.map((_, n) => floeOf(recipe, level, plan, n, d));
  const floes = made.map((floe) => floe.group);
  const pip = pipFloes(recipe, plan, d);
  object.add(...floes, pip.mesh, createFoam([...made.map((floe) => floe.outline), ...pip.outlines], plan.water, preset));
  const drift = drifting(recipe, plan, floating);
  if (drift) object.add(drift);
  // The place lights the scene it is drawn in, so that no one has to be told.
  floes[0].children[0].onBeforeRender = (_renderer, scene) => lightScene(scene, recipe.light);
  return { object, floes };
}

/** @returns {import('../../contracts.js').Place} */
export function createPlace(recipe) {
  /** Scenery being made, per quality: what is still to do and what came out. */
  const jobs = new Map();
  /** What floats, per quality: made with the scenery and kept for every level. */
  const afloat = new Map();
  const floating = (preset) => {
    let made = afloat.get(preset);
    if (!made) afloat.set(preset, made = floaters(recipe, DETAIL[preset]));
    return made;
  };

  function jobFor(preset) {
    let job = jobs.get(preset);
    if (job) return job;
    const d = DETAIL[preset];
    const parts = [];
    job = { todo: [] };
    job.todo.push(
      ...recipe.far.map((part, n) => () => { parts.push(merge(part(d, random(5 + n)).flat())); }),
      () => { job.far = parts.length ? bright(join(parts), recipe.ice.glow) : null; },
      () => { floating(preset); },
    );
    jobs.set(preset, job);
    return job;
  }

  return {
    name: recipe.name,
    sea: recipe.sea,
    ice: recipe.ice,
    *steps(preset) {
      const job = jobFor(preset);
      for (let left = job.todo.length; left > 0; left -= 1) yield () => job.todo.shift()?.();
    },
    build(preset) {
      const job = jobFor(preset);
      while (job.todo.length) job.todo.shift()();
      jobs.delete(preset);
      const group = new Group();
      group.name = 'place';
      if (job.far) group.add(solid(job.far, 'far'));
      return group;
    },
    front: (level, plan, preset) => frontOf(recipe, level, plan, preset, floating(preset)),
  };
}

/**
 * Frees everything that `build` or `front` made. The shared materials stay.
 * @param {any} object
 */
export function freeScenery(object) {
  if (!object) return;
  const geometries = new Set();
  const materials = new Set();
  object.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material && !SHARED.has(node.material)) materials.add(node.material);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  object.removeFromParent();
}

/** A drifting floe: a small slab of the place's ice, lower than the one of the level. */
export function smallFloe(ice, size, seed) {
  const outline = wobble(rectOutline(0, 0, size * 0.6, size * 0.45, { out: size * 0.3, step: 0.22, arc: 2 }), seed, size * 0.11);
  return iceSlab(outline, ice, 0.6).map((geometry) => geometry.translate(0, 0.14, 0));
}
