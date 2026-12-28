/**
 * @file Two things about time and winning. A turn that somebody waits for goes
 * by quicker (GF2), and a win bursts stars from where the last penguins dived,
 * then from where those before them did, one after another (GF1). None of either
 * in calm motion, and no stars in "Extra clear". The clock and the burst come
 * from the engine (pips-engine/feel/).
 */

import { createBurst } from 'pips-engine/feel/burst.js';
import { createHurry } from 'pips-engine/feel/hurry.js';

const COLOURS = ['#ffffff', '#ffd23e', '#7fdcff', '#ff8f6b'];
/** How many places burst, and how far above the ice. */
const PLACES = 4;
const UP = 0.6;

/**
 * @param {import('./frame.js').Now} now what the board is doing
 * @param {any} parent @param {import('../../contracts.js').Engine} engine
 */
export function createFinale(now, parent, engine) {
  const stars = createBurst({ parent, camera: engine.camera, shape: 'star', colours: COLOURS, pull: 4 });
  const rush = createHurry();
  /** Somebody waits, and the plan has not yet said how long the turn still is. */
  let asked = false;
  let clear = false;
  /** The turn that was played last: the one that wins. */
  let last = /** @type {import('../../contracts.js').Turn|null} */ (null);

  /** Back to the usual pace. */
  function ease() {
    asked = false;
    rush.stop();
  }

  return {
    ease,
    /** A new turn starts, at its own pace. @param {import('../../contracts.js').Turn} turn */
    played(turn) {
      ease();
      last = turn;
    },
    /** The rest of what moves goes by in under half a second. */
    hurry() {
      if (!now.calm && now.turning) asked = true;
    },
    get hurrying() { return rush.on; },
    /** @param {number} dt @returns {number} how far the clock of the turn goes on */
    step(dt) {
      if (asked && now.turning && 'plan' in now.turning) rush.start(/** @type {any} */ (now.turning).plan.end - now.clock);
      return rush.step(dt);
    },
    party() {
      stars.clear();
      if (now.calm || clear || !now.stage) return;
      // The row that won first, then what led up to it.
      const spots = [...last?.links ?? []].reverse().flatMap((link) => link.out.map((one) => one.spot));
      const places = spots.slice(0, PLACES).map((spot) => {
        const [x, z] = now.stage.ground(spot);
        return /** @type {[number, number, number]} */ ([x, UP, z]);
      });
      stars.burst(places.length ? places : [[0, 0.8, 0]], { count: 16, size: 0.3, speed: 4, late: 0.14, long: 1.2 });
    },
    /** @param {boolean} on "Extra clear": a win without stars. */
    setExtraClear(on) {
      clear = on;
      if (on) stars.clear();
    },
    /** Another picture: nothing flies and nothing hurries. */
    clear() {
      ease();
      stars.clear();
    },
    get active() { return stars.active; },
    /** @param {number} dt */
    update: (dt) => stars.update(dt),
    dispose: () => stars.dispose(),
  };
}
