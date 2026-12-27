/**
 * @file What the snowstorm and the penguin party share on top of the kit: one
 * drawing of everything that floats round a level and moves (lanterns that
 * swing, friends that take turns, flakes that fall), and decoration that is
 * part of the ice of a floe and leans with it.
 *
 * Everything moves in the shader on the clock of the water that sways
 * (water/clock.js), so it costs no time on the processor and rests in calm
 * motion. A shape says how it moves with `tag`. What it turns about is kept as
 * `lever`, the way from there to the vertex, so that a shape can be copied and
 * moved anywhere without the numbers changing.
 */

import {
  BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sway } from '../water/clock.js';
import { apart, createGlow } from './icebergs.js';
import { createPlace, keepOut } from './kit.js';
import { withMist } from '../engine/materials.js';

/** How a vertex moves. */
export const MOVE = Object.freeze({
  /** Bobs with its floe and nothing more. */
  none: 0,
  /** Swings to and fro about its pivot all the time; `phase` sets it apart. */
  swing: 1,
  /** Turns once, out and back, when it is its owner's turn. */
  act: 2,
  /** The same, beating while it is out: flippers in a display. */
  beat: 3,
  /** Jumps twice on the spot when it is its owner's turn; `amp` is how high. */
  hop: 4,
  /** Falls from `phase` above where it was built, `amp` a second, and starts again. */
  fall: 5,
});

/** How far a floe of these places drifts to each side. Less than the kit's own: on a tablet
 *  there is little room beside a wide floe, and they have to stay in view. */
export const DRIFT = 0.1;
/** Seconds one friend has for its turn. */
export const TURN = 3.5;
/** How far a flake falls before it starts again. */
export const FALL = 2.4;

export const stirMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
// Every level and both places draw with it: freeing a level must not throw its program away.
stirMaterial.dispose = () => {};
stirMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uSway = sway;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>
attribute vec2 drift;
attribute vec3 lever;
attribute float rock;
attribute vec3 axis;
attribute vec4 move;
uniform float uSway;
vec3 turnAbout( vec3 v, vec3 a, float angle ) {
	return v * cos( angle ) + cross( a, v ) * sin( angle ) + a * dot( a, v ) * ( 1.0 - cos( angle ) );
}
/* 0 to 1 and back while it is the turn of \`mine\` out of \`of\`, else 0. */
float ownTurn( float of, float mine ) {
	float t = uSway / ${TURN.toFixed(2)};
	if ( abs( mod( floor( t ), max( of, 1.0 ) ) - mine ) > 0.5 ) return 0.0;
	float k = fract( t );
	return smoothstep( 0.0, 0.2, k ) * ( 1.0 - smoothstep( 0.68, 0.9, k ) );
}
float stirAngle() {
	if ( move.x < 0.5 ) return 0.0;
	if ( move.x < 1.5 ) return move.z * sin( uSway * 1.7 + move.w );
	if ( move.x < 2.5 ) return move.z * ownTurn( move.w, move.y );
	if ( move.x < 3.5 ) return move.z * ownTurn( move.w, move.y ) * ( 0.65 + 0.35 * sin( uSway * 9.0 ) );
	return 0.0;
}`)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
	float angle = stirAngle();
	if ( angle != 0.0 ) objectNormal = turnAbout( objectNormal, axis, angle );`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
	if ( angle != 0.0 ) transformed += turnAbout( lever, axis, angle ) - lever;
	if ( move.x > 3.5 && move.x < 4.5 ) {
		transformed.y += move.z * ownTurn( move.w, move.y ) * abs( sin( fract( uSway / ${TURN.toFixed(2)} ) * 14.0 ) );
	}
	if ( move.x > 4.5 ) {
		transformed.y += mod( move.w - uSway * move.z, ${FALL.toFixed(2)} );
		transformed.x += 0.12 * sin( uSway * 1.3 + move.w * 5.0 );
	}
	transformed.x += rock * sin( uSway * 1.15 + move.y * 2.4 );
	transformed.x += drift.y * sin( uSway * 0.23 + drift.x );
	transformed.z += drift.y * 0.5 * sin( uSway * 0.17 + drift.x * 1.7 );
	transformed.y += 0.14 * drift.y * sin( uSway * 0.9 + drift.x * 2.3 );`);
};
stirMaterial.customProgramCacheKey = () => 'pip-stir';
withMist(stirMaterial);

/**
 * Says how the shapes move. Call it before they are turned or moved anywhere.
 * @param {any[]} parts geometries
 * @param {{ kind?: number, pivot?: number[], axis?: number[], amp?: number, turn?: number, of?: number,
 *   phase?: number, rock?: { feet: number, by: number } }} [how] `pivot` what it turns about and
 *   `axis` around which line; `turn` and `of` for `act`, `beat` and `hop`, `phase` for `swing` and
 *   `fall`; `rock` shifts the weight from one foot to the other, more the higher above `feet`
 */
export function tag(parts, { kind = MOVE.none, pivot = [0, 0, 0], axis = [0, 1, 0], amp = 0, turn = 0, of, phase = 0, rock } = {}) {
  for (const geometry of parts) {
    const at = geometry.attributes.position;
    const lever = new Float32Array(at.count * 3);
    const axes = new Float32Array(at.count * 3);
    const move = new Float32Array(at.count * 4);
    const rocks = new Float32Array(at.count);
    for (let i = 0; i < at.count; i += 1) {
      lever.set([at.getX(i) - pivot[0], at.getY(i) - pivot[1], at.getZ(i) - pivot[2]], i * 3);
      axes.set(axis, i * 3);
      move.set([kind, turn, amp, of ?? phase], i * 4);
      if (rock) rocks[i] = Math.max(0, at.getY(i) - rock.feet) * rock.by;
    }
    geometry.setAttribute('lever', new BufferAttribute(lever, 3));
    geometry.setAttribute('axis', new BufferAttribute(axes, 3));
    geometry.setAttribute('move', new BufferAttribute(move, 4));
    geometry.setAttribute('rock', new BufferAttribute(rocks, 1));
  }
  return parts;
}

/** Turns a tagged shape about the upright line through [0, 0], with what it turns about. */
function face(geometry, angle) {
  if (!angle) return geometry;
  geometry.rotateY(angle);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  for (const name of ['lever', 'axis']) {
    const list = geometry.attributes[name].array;
    for (let i = 0; i < list.length; i += 3) {
      const [x, z] = [list[i], list[i + 2]];
      list[i] = x * c + z * s;
      list[i + 2] = z * c - x * s;
    }
  }
  return geometry;
}

/**
 * Copies of one shape, one at each of `at`: [x, y, z, size]. Far quicker than
 * building or cloning each of them, which a level with hundreds needs.
 */
export function stamp(shape, at) {
  const geometry = new BufferGeometry();
  const count = shape.attributes.position.count;
  for (const [name, source] of Object.entries(shape.attributes)) {
    const size = source.itemSize;
    const list = new Float32Array(count * size * at.length);
    for (let n = 0; n < at.length; n += 1) list.set(source.array, n * count * size);
    geometry.setAttribute(name, new BufferAttribute(list, size));
  }
  const position = geometry.attributes.position.array;
  const index = shape.index ? shape.index.array : Array.from({ length: count }, (_, i) => i);
  const indices = new Uint32Array(index.length * at.length);
  at.forEach(([x, y, z, k = 1], n) => {
    for (let i = n * count * 3; i < (n + 1) * count * 3; i += 3) {
      position[i] = position[i] * k + x;
      position[i + 1] = position[i + 1] * k + y;
      position[i + 2] = position[i + 2] * k + z;
    }
    for (let i = 0; i < index.length; i += 1) indices[n * index.length + i] = index[i] + n * count;
  });
  geometry.setIndex(new BufferAttribute(indices, 1));
  return geometry;
}

/** Glues shapes into one. */
function join(parts) {
  const list = parts.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  const joined = mergeGeometries(list, false);
  for (const part of list) part.dispose();
  return joined;
}

/** One thing of the same quality, ready to be copied to any level. Ice is turned up, as in the kit. */
export function prepare(parts, glow) {
  const geometry = join(parts);
  geometry.deleteAttribute('inkNormal');
  const colours = geometry.attributes.color.array;
  for (let i = 0; i < colours.length; i += 1) colours[i] *= glow;
  return geometry;
}

/**
 * Where a thing floats: outside the room of the swimmers of this level.
 * @param {{ side: 'left'|'right'|'back'|'front', along: number, out: number }} spot `along` from -1
 *   to 1 along that side of the room; `out` how far its middle stays from it
 */
export function placeOf({ side, along, out }, box) {
  const off = out + DRIFT;
  if (side === 'back') return [along * box.maxX, box.minZ - off];
  if (side === 'front') return [along * box.maxX, box.maxZ + off];
  return [side === 'left' ? box.minX - off : box.maxX + off, along * box.maxZ];
}

/** The light water of each thing, where that thing floats, drifting with it. */
function shineOf(things, shapes, plan) {
  const box = keepOut(plan);
  return things.flatMap((thing, n) => {
    const [x, z] = placeOf(thing, box);
    return shapes[n].shine.map((part) => bob(part.clone().rotateY(thing.turn ?? 0).translate(x, plan.water, z), thing.with ?? n));
  });
}

/**
 * Everything that floats round one level, as one drawing. Things with the same
 * `with` bob as one, so that a string between them stays tied.
 * @param {{ side: 'left'|'right'|'back'|'front', along: number, out: number, turn?: number, with?: number }[]} things
 * @param {any[]} shapes one for each thing, from `prepare`
 * @param {(box: ReturnType<typeof keepOut>) => any[]} [more] tagged shapes that are made for this level
 */
export function afloat(things, shapes, plan, more) {
  const box = keepOut(plan);
  const parts = things.map((thing, n) => {
    const geometry = face(shapes[n].clone(), thing.turn ?? 0);
    const [x, z] = placeOf(thing, box);
    return bob(geometry.translate(x, plan.water, z), thing.with ?? n);
  });
  for (const geometry of more?.(box) ?? []) parts.push(geometry);
  const mesh = new Mesh(join(parts), stirMaterial);
  mesh.name = 'drift';
  mesh.receiveShadow = true;
  // It moves in the shader, beyond where it was built.
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.radius += DRIFT * 2 + FALL;
  return mesh;
}

/** Gives a shape its own time on the sea. `n` < 0: it does not bob. */
export function bob(geometry, n) {
  const count = geometry.attributes.position.count;
  const drift = new Float32Array(count * 2);
  if (n >= 0) for (let i = 0; i < count; i += 1) drift.set([n * 1.9 + 0.6, DRIFT], i * 2);
  geometry.setAttribute('drift', new BufferAttribute(drift, 2));
  return geometry;
}

/**
 * Points along the edge of the ice of a floe, evenly spaced: [x, z, outX, outZ,
 * nth] in the floe's own numbers. Read from the ring of the slab that reaches
 * furthest (shapes.js, `iceSlab`).
 */
export function alongRim(floe, spacing) {
  const geometry = floe.children.find((child) => child.name === 'ice').geometry;
  const at = geometry.attributes.position;
  const loop = [];
  for (let i = 0; i < at.count; i += 1) if (Math.abs(at.getY(i) + 0.11) < 1e-4) loop.push([at.getX(i), at.getZ(i)]);
  const points = [];
  let walked = spacing / 2;
  for (let i = 0; i < loop.length; i += 1) {
    const [[ax, az], [bx, bz]] = [loop[i], loop[(i + 1) % loop.length]];
    const length = Math.hypot(bx - ax, bz - az);
    // The loop runs clockwise seen from above, so this points away from the ice.
    const [nx, nz] = length ? [(bz - az) / length, (ax - bx) / length] : [0, 0];
    for (; walked < length; walked += spacing) {
      const k = walked / length;
      points.push([ax + (bx - ax) * k, az + (bz - az) * k, nx, nz, points.length]);
    }
    walked -= length;
  }
  return points;
}

/** Makes shapes part of the ice of a floe: the same drawing, so it leans along and costs no call. */
export function addToIce(floe, parts, glow) {
  if (!parts.length) return;
  const ice = floe.children.find((child) => child.name === 'ice');
  const before = ice.geometry;
  for (const part of parts) {
    const colours = part.attributes.color.array;
    for (let i = 0; i < colours.length; i += 1) colours[i] *= glow;
    // No direction of its own for the ink line: it grows along the normal.
    part.setAttribute('inkNormal', new BufferAttribute(new Float32Array(part.attributes.position.count * 3), 3));
  }
  const geometry = join([before.clone(), ...parts]);
  ice.geometry = geometry;
  for (const child of ice.children) child.geometry = geometry;
  before.dispose();
}

/**
 * A place of the kit with things of its own round the level and on the ice.
 * @param {Parameters<typeof createPlace>[0]} recipe without `drift`
 * @param {{ things: Parameters<typeof afloat>[0] & { make(d: any): any[] }[], rim?(floe: any, preset: string): any[],
 *   more?(box: ReturnType<typeof keepOut>, plan: any, preset: string): any[] }} extra
 * @param {Record<string, any>} details DETAIL of engine/geo.js
 */
export function createStirredPlace(recipe, { things, rim, more }, details) {
  const base = createPlace(recipe);
  /** The shapes of each quality, made once and copied to every level. */
  const made = new Map();
  const shape = (preset, n) => {
    let list = made.get(preset);
    if (!list) made.set(preset, list = []);
    if (!list[n]) {
      const [solids, shine] = apart(things[n].make(details[preset]));
      list[n] = { solid: prepare(solids, recipe.ice.glow), shine };
    }
    return list[n];
  };
  return {
    ...base,
    *steps(preset) {
      yield* base.steps(preset);
      for (let n = 0; n < things.length; n += 1) yield () => { shape(preset, n); };
    },
    front(level, plan, preset) {
      const front = base.front(level, plan, preset);
      if (rim) for (const floe of front.floes) addToIce(floe, rim(floe, preset), recipe.ice.glow);
      const shapes = things.map((_, n) => shape(preset, n));
      front.object.add(afloat(things, shapes.map(({ solid }) => solid), plan, more && ((box) => more(box, plan, preset))));
      const glow = preset === 'saver' ? null : createGlow(shineOf(things, shapes, plan));
      if (glow) front.object.add(glow);
      return front;
    },
  };
}
