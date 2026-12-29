/**
 * @file What lives in the sea round the floes, and the balloons of the party
 * (pips-engine's `world/life/`): fish, a turtle, a jellyfish. At most two kinds
 * of animal in a level, and they take turns from level to level. What swims lies
 * just over the sea, so that the ice and whoever is in the water cover it;
 * the balloons stand beside the ice. It rests in calm motion and hides in
 * "Extra clear".
 */

import { Group } from 'three';
import { balloons } from 'pips-engine/world/life/balloons.js';
import { fish } from 'pips-engine/world/life/fish.js';
import { jellyfish } from 'pips-engine/world/life/jellyfish.js';
import { swimmer } from 'pips-engine/world/life/swimmer.js';
import { turtle } from 'pips-engine/world/life/turtle.js';
import { planOf, WATER } from '../../shared/floe.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** The camera looks down this steeply (fit.js). */
const DOWN = (56 * Math.PI) / 180;
const [C, S] = [Math.cos(DOWN), Math.sin(DOWN)];
/** What faces the camera hangs this far above the sea, clear of the ice and the friends. */
const HANG = 5;
/** How far beside the ice what stands on the sea is tied. */
export const ASIDE = 1.6;
/** A swimmer is pressed this flat, so that the ice and whoever swims lie over it. */
const PRESSED = 0.2;
/** A swimmer is small and far from the eye: one step less round than the figures on the ice. */
const LESS = /** @type {const} */ ({ high: 'balanced', balanced: 'saver', saver: 'saver' });

/** A spot on the sea, `lift` above it, as something that faces the camera has it. */
const at = (x, z, lift = 0) => /** @type {[number, number]} */ ([x, (lift - HANG) * C - z * S]);
/** The same for a drawing that lies flat on the sea. */
const flat = (x, z) => /** @type {[number, number]} */ ([x, -z]);

/** Per place: who is there, and the colour of its water. */
const PLACES = {
  floe: { fish: '#1d6f9c', swims: ['turtle', 'jellyfish'], water: '#3d9ccd' },
  slide: { fish: '#2a6c96', swims: ['turtle'], water: '#5a9fc8' },
  crystal: { fish: '#7fb4e8', swims: ['jellyfish'], water: '#2a4f8f' },
  bay: { fish: '#14565e', swims: [], water: '#3f8a86' },
  aurora: { fish: null, swims: ['jellyfish'], water: '#1c2f62' },
  storm: { fish: '#2b4a63', swims: [], water: '#55728c' },
  party: { fish: null, swims: [], water: '#8a5a85', balloons: true },
};

/**
 * @param {typeof PLACES.floe & { balloons?: boolean }} place
 * @param {[number, number]} half of the ice
 * @param {number} n the level @param {QualityPreset} preset
 */
function make(place, [hx, hz], n, preset) {
  const side = n % 2 ? 1 : -1;
  const facing = [];
  const lying = [];
  const kind = place.swims[n % Math.max(1, place.swims.length)];
  if (kind) {
    const one = swimmer(kind === 'turtle' ? turtle : jellyfish, {
      from: flat(-side * (hx + 1.5), 6), to: flat(-side * (hx + 1.3), -6), length: kind === 'turtle' ? 1.5 : 1.4,
      speed: kind === 'turtle' ? 0.7 : 0.45, quiet: 6, preset: LESS[preset], colour: place.water, tint: 0.3, opacity: 0.85,
    });
    one.object.scale.z = PRESSED;
    lying.push(one);
  }
  if (place.fish) {
    const how = { size: 1.1, colour: place.fish, opacity: 0.8 };
    lying.push(fish({ ...how, from: flat(side * 6.5, -hz - 1.4), to: flat(-side * 6.5, -hz - 0.6), count: 6, seed: n }));
    lying.push(fish({ ...how, from: flat(side * (hx + 0.9), 6), to: flat(side * (hx + 1.4), -6), count: 5, speed: 0.4, seed: n + 1 }));
  }
  if (place.balloons) {
    facing.push(balloons({
      bunches: [at(-hx - ASIDE + 0.6, 0.9), at(hx + ASIDE, -hz + 0.6)],
      size: 1.1, seed: n,
    }));
  }
  return { facing, lying };
}

/** @param {{ add(object: any): void }} parent the board */
export function createLife(parent) {
  const root = new Group();
  root.name = 'life';
  parent.add(root);
  /** @type {any[]} */
  let things = [];
  let time = 0;
  let still = false;
  let shown = '';

  function clear() {
    for (const thing of things) {
      thing.object.removeFromParent();
      thing.dispose();
    }
    things = [];
    root.clear();
  }

  function paint() {
    for (const thing of things) thing.update(time, still);
  }

  return {
    /** @param {string} name the place @param {Level} level @param {QualityPreset} preset */
    show(name, level, preset) {
      const key = `${name} ${level.id} ${preset}`;
      if (key === shown) return;
      shown = key;
      clear();
      const place = PLACES[name];
      if (!place) return;
      const made = make(place, planOf(level).half, level.id ?? 0, preset);
      for (const [list, turn, y] of /** @type {const} */ ([[made.facing, -DOWN, WATER + HANG], [made.lying, -Math.PI / 2, WATER + 0.09]])) {
        const holder = new Group();
        holder.position.y = y;
        holder.rotation.x = turn;
        for (const thing of list) holder.add(thing.object);
        root.add(holder);
        things.push(...list);
      }
      paint();
    },
    setExtraClear(/** @type {boolean} */ on) { root.visible = !on; },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (!things.length || !root.visible) return;
      if (!calm) time += dt;
      still = calm;
      paint();
    },
    dispose() {
      clear();
      root.removeFromParent();
    },
  };
}
