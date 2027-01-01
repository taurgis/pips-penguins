/**
 * @file What Pip sits on and looks out over on the start screen: his small floe,
 * the sea up to the horizon with glints on it, and the coast of the place with
 * the ice in the water (coast.js). The sky above the horizon is the style
 * sheet's (`ui/home/home.css`). Only Three.js objects.
 */

import {
  BufferAttribute, CircleGeometry, Color, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  PlaneGeometry, Shape, Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { merge, paint } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { shelf, SHINE_LIFT } from '../places/icebergs.js';
import { STILL } from './backdrop.js';
import { seaAt } from './coast-ice.js';
import { gather, softMaterial } from './coast-sky.js';
import { COASTS, paintCoast } from './coast.js';
import { createFlurry } from './flurry.js';
import { createFoam } from './foam.js';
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

/** How thick the snow on Pip's floe is; its blue side begins a little above its lower edge. */
const SNOW = 0.08;
/** The sea is part of the picture behind (backdrop.js) and hides nothing that is drawn
 *  over it: ice ends here, just under the water. */
const DRAUGHT = WATER - 0.02;

/** The light water round Pip's floe, from the wall of the ice out. */
function around(shine) {
  // Clockwise seen from above, each point with the way out.
  const loop = outline(FLOE.x * 1.02, FLOE.z * 1.02).getPoints().slice(0, -1).map(({ x, y }) => {
    const length = Math.hypot(x / FLOE.x ** 2, y / FLOE.z ** 2) || 1;
    return [x, FLOE.middle - y, x / FLOE.x ** 2 / length, -y / FLOE.z ** 2 / length];
  }).reverse();
  return shelf(loop, shine, WATER + SHINE_LIFT);
}

/** Ice bobs where it floats: `bob` holds each corner's own time and how far it goes. */
function landMaterial(time) {
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 bob;\nuniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed.y += bob.y * sin( uTime * 1.3 + bob.x );');
  };
  material.customProgramCacheKey = () => 'pip-coast';
  return material;
}

/** @param {{ old?: boolean }} [options] `old`: an old tablet has no foam and no snow */
export function createScenery({ old = false } = {}) {
  const group = new Group();
  /** What rides on the water: the floe and everybody on it. */
  const floe = new Group();

  const snow = layer(1, SNOW, 0, '#f6fcff');
  const side = layer(1.035, 0.03 - SNOW - DRAUGHT, 0.03 - SNOW, '#8fd0f2');
  const snowPoints = snow.attributes.position.count;
  const ice = merge([snow, side]);
  const slab = new Mesh(ice, plainMaterial);
  const line = new Mesh(ice, actorInk);
  floe.add(slab, line);

  const flat = (colour, opacity = 1) => new MeshBasicMaterial({ color: colour, toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

  const deep = NEAR - HORIZON;
  const sheet = new PlaneGeometry(WIDE * 2, deep, 1, 8).rotateX(-Math.PI / 2).translate(0, WATER, HORIZON + deep / 2);
  sheet.setAttribute('color', new BufferAttribute(new Float32Array(sheet.attributes.position.count * 3), 3));
  const sea = new Mesh(sheet, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  // Painted after all that stands on it: what a floe covers is not painted twice.
  sea.renderOrder = 1;

  // Short streaks of light, spread by a fixed rule, not by chance.
  const streaks = Array.from({ length: 60 }, (_, i) => {
    const x = (((i * 37) % 60) / 60 - 0.5) * WIDE;
    // Not so far that one lies over a berg in the picture behind them.
    const z = HORIZON + 0.9 + (((i * 23) % 60) / 60) * 8;
    return new CircleGeometry(1, 8).rotateX(-Math.PI / 2).scale(0.17 + (i % 3) * 0.06, 1, 0.022).translate(x, WATER + 0.008, z);
  });
  const glints = new Mesh(mergeGeometries(streaks, false), flat('#ffffff', 0.34));
  for (const each of streaks) each.dispose();

  const time = { value: 0 };
  /** The coast of each place that was seen: made once, not at every look or resize. */
  const coasts = new Map();
  function coastOf(place) {
    let made = coasts.get(place);
    if (!made) {
      const painted = paintCoast(place, SEAS[place]);
      coasts.set(place, made = { ...painted, soft: gather([painted.soft, around(COASTS[place].shine)]) });
    }
    return made;
  }
  const solid = landMaterial(time);
  const seeThrough = softMaterial(time);
  /** A mesh of the coast, on the layer of what stands still or of what moves; `look` gives it its shape. */
  function part(name, material, on) {
    const mesh = new Mesh(undefined, material);
    mesh.name = name;
    mesh.layers.set(on);
    // Clouds drift in the shader, far from where they were built.
    mesh.frustumCulled = false;
    return mesh;
  }
  const coast = part('coast', solid, STILL);
  const floes = part('floes', solid, 0);
  const soft = part('soft', seeThrough, STILL);
  const clouds = part('clouds', seeThrough, 0);
  // Over the sea, under the glints.
  soft.renderOrder = -1;
  clouds.renderOrder = -1;
  sea.layers.set(STILL);
  // Along the edge of the floe's widest layer; the shape's y is the world's -z.
  const edge = outline(FLOE.x * 1.035, FLOE.z * 1.035).getPoints().slice(0, -1).map(({ x, y }) => [x, -y]);
  const foam = createFoam(edge, WATER + SHINE_LIFT + 0.004, FLOE.middle);
  const flurry = createFlurry();
  foam.mesh.visible = !old;
  flurry.mesh.visible = !old;
  group.add(sea, glints, coast, floes, soft, clouds, floe, foam.mesh, flurry.mesh);
  let fine = true;
  let drifts = false;

  /** @param {string} name */
  function look(name) {
    const place = name in SEAS ? name : 'floe';
    const { haze } = SEAS[place];
    const at = sheet.attributes.position;
    const colour = sheet.attributes.color;
    for (let i = 0; i < at.count; i++) {
      const mix = seaAt(SEAS[place], at.getZ(i));
      colour.setXYZ(i, mix.r, mix.g, mix.b);
    }
    colour.needsUpdate = true;
    const made = coastOf(place);
    coast.geometry = made.land;
    floes.geometry = made.ice;
    soft.geometry = made.soft;
    drifts = made.clouds !== null;
    if (made.clouds) clouds.geometry = made.clouds;
    clouds.visible = fine && drifts;
    // The side of Pip's floe in the blue of the place.
    const blue = new Color(COASTS[place].floe[0]);
    const painted = ice.attributes.color;
    for (let i = snowPoints; i < painted.count; i += 1) painted.setXYZ(i, blue.r, blue.g, blue.b);
    painted.needsUpdate = true;
    glints.material.color.set(haze);
    foam.look(haze);
    flurry.look(place);
  }

  look('floe');

  return {
    group,
    floe,
    look,
    /** The ink line and what is soft (clouds, snow veils, glows), which Battery saver
     *  goes without. @param {boolean} wanted */
    setFine(wanted) {
      fine = wanted;
      line.visible = wanted;
      soft.visible = wanted;
      clouds.visible = wanted && drifts;
      foam.mesh.visible = wanted && !old;
      flurry.mesh.visible = wanted && !old;
    },
    /** The floes ride on the water, clouds and light drift; in calm motion all lies still.
     *  @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      time.value = calm ? 0 : time.value + dt;
      floe.position.y = calm ? 0 : Math.sin(time.value * 1.3) * 0.018;
      floe.rotation.z = calm ? 0 : Math.sin(time.value * 0.9) * 0.008;
      glints.position.x = calm ? 0 : Math.sin(time.value * 0.25) * 0.5;
      foam.update(time.value);
      flurry.update(time.value);
    },
    dispose() {
      for (const mesh of [slab, sea, glints]) mesh.geometry.dispose();
      for (const made of coasts.values()) {
        for (const shape of Object.values(made)) shape?.dispose();
      }
      coasts.clear();
      for (const mesh of [sea, glints, coast, soft]) mesh.material.dispose();
      foam.dispose();
      flurry.dispose();
    },
  };
}
