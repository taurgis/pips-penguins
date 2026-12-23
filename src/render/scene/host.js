/**
 * @file Pip in front of the floe or beside it, only through `PipFigure`. He sits on his small floe,
 * hops to the other one, looks at what happens and takes the moods of what is said.
 */

import { createPip, pipSteps } from '../pip/Pip.js';
import { smooth } from './motion.js';

/** He is drawn to the size that the swimmers keep clear of (`render/swim/body.js`, `PIP`). */
const SIZE = 0.86;
const HOP_S = 0.55;
const HOP_HIGH = 0.8;
/** Seconds after which a mood that would go on for ever is over. */
const ENDS = { cheer: 2.6, talk: 2.6 };

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').PipMood} PipMood */

/** @param {any} parent */
export function createHost(parent) {
  /** @type {ReturnType<typeof createPip>|null} */
  let pip = null;
  /** @type {QualityPreset} */
  let quality = 'balanced';
  let calm = false;
  let left = 0;
  let looking = '';
  /** Where he sits, and where he hopped from. @type {[number, number]} */
  let seat = [0, 0];
  /** @type {{ from: [number, number], t: number, done: () => void }|null} */
  let hop = null;

  function place(x, y, z) {
    pip?.group.position.set(x, y, z);
  }

  function make() {
    if (pip) return;
    pip = createPip({ preset: quality });
    pip.group.scale.setScalar(SIZE);
    place(seat[0], 0, seat[1]);
    pip.setCalm(calm);
    pip.update(0);
    looking = '';
    parent.add(pip.group);
  }

  function drop() {
    pip?.group.removeFromParent();
    pip?.dispose();
    pip = null;
  }

  function land() {
    const ended = hop;
    hop = null;
    place(seat[0], 0, seat[1]);
    ended?.done();
  }

  return {
    /** Pip in steps, so that no picture waits for the whole of him. @param {QualityPreset} preset */
    steps(preset) {
      if (pip && quality === preset) return [];
      return [...pipSteps(preset), () => this.ready(preset)];
    },
    /** He is there, at this quality. @param {QualityPreset} preset */
    ready(preset) {
      if (preset !== quality) drop();
      quality = preset;
      make();
    },
    get busy() { return Boolean(hop) || Boolean(pip?.busy); },
    get object() { return pip?.group ?? null; },
    /** Sit here, at once. @param {[number, number]} at */
    sit(at) {
      seat = at;
      land();
    },
    /** Hop over the water to another floe. @param {[number, number]} at @returns {Promise<void>} */
    walk(at) {
      land();
      const from = seat;
      seat = at;
      if (calm || (from[0] === at[0] && from[1] === at[1])) {
        place(at[0], 0, at[1]);
        return Promise.resolve();
      }
      return new Promise((done) => { hop = { from, t: 0, done }; });
    },
    /** @param {PipMood|null} mood */
    mood(mood) {
      left = mood ? ENDS[mood] ?? 0 : 0;
      pip?.setPose(mood);
    },
    /** @param {[number, number, number]|null} at what he watches */
    look(at) {
      const key = at ? at.map((v) => v.toFixed(1)).join() : '';
      if (key === looking || !pip) return;
      looking = key;
      pip.look(at);
    },
    /** @param {boolean} next */
    setCalm(next) {
      calm = next;
      if (calm) land();
      pip?.setCalm(next);
    },
    /** @param {number} dt */
    update(dt) {
      if (hop) {
        hop.t += dt;
        const k = hop.t / HOP_S;
        const e = smooth(k);
        place(hop.from[0] + (seat[0] - hop.from[0]) * e, Math.sin(Math.PI * Math.min(1, k)) * HOP_HIGH, hop.from[1] + (seat[1] - hop.from[1]) * e);
        if (k >= 1) land();
      }
      if (left > 0) {
        left -= dt;
        if (left <= 0) this.mood(null);
      }
      pip?.update(dt);
    },
    dispose() {
      land();
      drop();
    },
  };
}
