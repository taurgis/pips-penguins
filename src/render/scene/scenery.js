/**
 * @file The place behind a level: what stays from level to level, and the floes of this one. What
 * comes next can be made ahead and is then only hung in.
 */

import { freeScenery } from '../places/index.js';
import { planOf } from '../../shared/floe.js';
import { createLife } from './life.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {ReturnType<Place['front']>} Front */

const FRONTS = 2;
/** What stays of a level's floes in "Extra clear": nothing that drifts or lives beside them. */
const KEPT = new Set(['floe', 'pip floe', 'foam']);

/** @param {any} root what the place is added to */
export function createScenery(root) {
  /** What stays behind a level, kept for every place that was seen or made ahead: the map can open
   *  any of them. Only another quality gives them up. @type {Map<string, { preset: string, object: any }>} */
  const kept = new Map();
  /** @type {{ preset: string, object: any }|null} */
  let here = null;
  /** @type {Front|null} */
  let front = null;
  /** The floes made ahead. @type {{ level: Level, preset: string, front: Front }[]} */
  const fronts = [];
  let clear = false;
  const life = createLife(root);

  const keyOf = (/** @type {Place} */ place, /** @type {string} */ preset) => `${place.name}/${preset}`;

  function build(/** @type {Place} */ place, /** @type {QualityPreset} */ preset) {
    const key = keyOf(place, preset);
    let made = kept.get(key);
    if (!made) {
      made = { preset, object: place.build(preset) };
      kept.set(key, made);
    }
    return made;
  }

  /** The places of another quality than the one on the screen are not shown again. */
  function dropOthers(/** @type {string} */ preset) {
    for (const [key, made] of kept) {
      if (made.preset === preset) continue;
      freeScenery(made.object);
      kept.delete(key);
    }
  }

  const made = (/** @type {Level} */ level, /** @type {string} */ preset) =>
    fronts.findIndex((one) => one.level === level && one.preset === preset);

  /** Takes the loose and living things round the floes away, or puts them back. */
  function thin() {
    for (const child of front?.object.children ?? []) child.visible = !clear || KEPT.has(child.name);
    for (const child of here?.object.children ?? []) if (child.name === 'glow') child.visible = !clear;
  }

  function dropFront() {
    if (front) freeScenery(front.object);
    front = null;
  }

  return {
    get front() { return front; },
    /** What lives in the sea round this level. @param {number} dt @param {boolean} calm */
    update: (dt, calm) => life.update(dt, calm),
    /** @param {boolean} on "Extra clear": fewer things round the floes. */
    setExtraClear(on) {
      clear = on;
      thin();
      life.setExtraClear(on);
    },
    /** @param {Place} place @param {Level} level @param {QualityPreset} preset */
    load(place, level, preset) {
      const next = build(place, preset);
      if (next !== here) {
        here?.object.removeFromParent();
        here = next;
        root.add(here.object);
        dropOthers(preset);
      }
      dropFront();
      const at = made(level, preset);
      front = at < 0 ? place.front(level, planOf(level), preset) : fronts.splice(at, 1)[0].front;
      root.add(front.object);
      thin();
      life.show(place.name, level, preset);
      return front;
    },
    /**
     * @param {Place} place @param {Level|undefined} level @param {QualityPreset} preset
     * @yields {() => unknown}
     */
    *steps(place, level, preset) {
      if (!kept.has(keyOf(place, preset))) {
        yield* place.steps?.(preset) ?? [];
        yield () => { build(place, preset); };
      }
      if (level && made(level, preset) < 0) {
        yield () => {
          if (made(level, preset) >= 0) return;
          if (fronts.length >= FRONTS) freeScenery(fronts.shift()?.front.object);
          fronts.push({ level, preset, front: place.front(level, planOf(level), preset) });
        };
      }
    },
    /** The meshes of a place that was made, for their shader programs. */
    objects: (/** @type {Place} */ place, /** @type {string} */ preset) =>
      [kept.get(keyOf(place, preset))?.object, ...fronts.map((one) => one.front.object)].filter(Boolean),
    dispose() {
      life.dispose();
      dropFront();
      for (const one of fronts.splice(0)) freeScenery(one.front.object);
      for (const one of kept.values()) freeScenery(one.object);
      kept.clear();
      here = null;
    },
  };
}
