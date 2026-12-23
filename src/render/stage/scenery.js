/**
 * @file What Pip sits on and looks out over on the start screen: his small floe,
 * the sea up to the horizon with glints on it, and a few icebergs far off, in the
 * colours of the place. The sky above the horizon is the style sheet's
 * (`ui/home/home.css`). Only Three.js objects.
 */

import {
  BufferAttribute, CircleGeometry, Color, ConeGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  PlaneGeometry, Shape, ShapeGeometry, Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { merge, paint } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { FLOE, HORIZON, WATER } from './layout.js';

/** The sea of each place near the child and at the horizon, and what far ice is seen through. */
export const SEAS = Object.freeze({
  floe: { deep: '#3f86bf', far: '#86c4e8', haze: '#eaf8ff' },
  slide: { deep: '#4d8fc4', far: '#a6d6ef', haze: '#ffffff' },
  crystal: { deep: '#1f3f78', far: '#4a72b4', haze: '#86a9ea' },
  bay: { deep: '#2b7f86', far: '#86c0b8', haze: '#d7efe8' },
  aurora: { deep: '#14264d', far: '#2b5a6e', haze: '#6f9fb6' },
  storm: { deep: '#46647f', far: '#8ba3b6', haze: '#dbe5ec' },
  party: { deep: '#6f4a7a', far: '#c58a92', haze: '#ffd9c4' },
});

/** How far to each side the sea and the glints reach. */
const WIDE = 24;
/** How near the sea comes: past the lowest edge of any screen. */
const NEAR = 16;

/** The outline of the floe: a rounded slab with a wavy edge. */
function outline(wide, deep) {
  const points = [];
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const wave = 1 + 0.03 * Math.sin(a * 5 + 1) + 0.018 * Math.sin(a * 9);
    points.push(new Vector2(
      Math.sign(cos) * Math.abs(cos) ** 0.62 * wide * wave,
      Math.sign(sin) * Math.abs(sin) ** 0.62 * deep * wave,
    ));
  }
  return new Shape(points);
}

/** One layer of ice, from `top` down. */
function layer(scale, height, top, colour) {
  const bevel = Math.min(0.07, height / 3);
  const geometry = new ExtrudeGeometry(outline(FLOE.x * scale, FLOE.z * scale), {
    depth: height - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2,
  });
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, top - height + bevel, FLOE.middle);
  return paint(geometry, colour);
}

/** A berg of three peaks, standing on the water at [x, z]. */
function berg(x, z, size) {
  const peak = (dx, dz, r, high, colour) => {
    const geometry = new ConeGeometry(r * size, high * size, 6);
    geometry.deleteAttribute('uv');
    geometry.translate(x + dx * size, WATER + (high * size) / 2 - 0.03, z + dz * size);
    return paint(geometry, colour);
  };
  return [
    peak(0, 0, 0.55, 0.95, '#ffffff'), peak(0.45, 0.1, 0.4, 0.6, '#cfe9f7'), peak(-0.4, 0.14, 0.34, 0.46, '#e2f3fb'),
  ];
}

export function createScenery() {
  const group = new Group();
  /** What rides on the water: the floe and everybody on it. */
  const floe = new Group();

  const ice = merge([layer(1, 0.16, 0, '#f6fcff'), layer(1.035, FLOE.thick - 0.1, -0.1, '#a9dcf1')]);
  const slab = new Mesh(ice, plainMaterial);
  const line = new Mesh(ice, actorInk);
  floe.add(slab, line);

  const flat = (colour, opacity = 1) => new MeshBasicMaterial({ color: colour, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

  const foamShape = new ShapeGeometry(outline(FLOE.x * 1.14, FLOE.z * 1.2)).rotateX(-Math.PI / 2).translate(0, WATER + 0.006, FLOE.middle);
  const foam = new Mesh(foamShape, flat('#eaf8ff', 0.55));

  const deep = NEAR - HORIZON;
  const sheet = new PlaneGeometry(WIDE * 2, deep, 1, 8).rotateX(-Math.PI / 2).translate(0, WATER, HORIZON + deep / 2);
  sheet.setAttribute('color', new BufferAttribute(new Float32Array(sheet.attributes.position.count * 3), 3));
  const sea = new Mesh(sheet, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));

  // Short streaks of light, spread by a fixed rule, not by chance.
  const streaks = Array.from({ length: 60 }, (_, i) => {
    const x = (((i * 37) % 60) / 60 - 0.5) * WIDE;
    const z = HORIZON + 0.35 + (((i * 23) % 60) / 60) * 8;
    return new CircleGeometry(1, 8).rotateX(-Math.PI / 2).scale(0.17 + (i % 3) * 0.06, 1, 0.022).translate(x, WATER + 0.008, z);
  });
  const glints = new Mesh(mergeGeometries(streaks, false), flat('#ffffff', 0.34));
  for (const each of streaks) each.dispose();

  const ice2 = merge([...berg(-3.3, HORIZON + 0.5, 1), ...berg(2.7, HORIZON + 0.3, 0.7), ...berg(6.2, HORIZON + 0.6, 1.2), ...berg(-7, HORIZON + 0.4, 0.8),
    ...berg(-1.75, HORIZON + 0.15, 0.42), ...berg(1.7, HORIZON + 0.1, 0.3)]);
  const bergs = new Mesh(ice2, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));

  group.add(sea, glints, bergs, foam, floe);
  let time = 0;

  /** @param {string} place */
  function look(place) {
    const { deep: near, far, haze } = SEAS[place] ?? SEAS.floe;
    const at = sheet.attributes.position;
    const colour = sheet.attributes.color;
    const mix = new Color();
    for (let i = 0; i < at.count; i++) {
      // Light at the horizon, deeper towards the child.
      const k = Math.min(1, Math.max(0, (at.getZ(i) - HORIZON) / 4.5));
      mix.set(far).lerp(new Color(near), k);
      colour.setXYZ(i, mix.r, mix.g, mix.b);
    }
    colour.needsUpdate = true;
    bergs.material.color.set(haze);
    glints.material.color.set(haze);
    foam.material.color.set(haze);
  }

  look('floe');

  return {
    group,
    floe,
    look,
    /** The ink line, which Battery saver goes without. @param {boolean} wanted */
    setInk(wanted) {
      line.visible = wanted;
    },
    /** The floe rides on the water and the light drifts; in calm motion all lies still.
     *  @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      time = calm ? 0 : time + dt;
      floe.position.y = calm ? 0 : Math.sin(time * 1.3) * 0.018;
      floe.rotation.z = calm ? 0 : Math.sin(time * 0.9) * 0.008;
      glints.position.x = calm ? 0 : Math.sin(time * 0.25) * 0.5;
    },
    dispose() {
      for (const mesh of [slab, foam, sea, glints, bergs]) mesh.geometry.dispose();
      for (const mesh of [foam, sea, glints, bergs]) mesh.material.dispose();
    },
  };
}
