/**
 * @file The board of a level. A stand-in from package A0 with the whole interface
 * of contracts.js, so that the game can be played before the real one is there:
 * it draws where everybody is after each step of a turn and nothing between.
 * Package B1 makes the board (docs/plan.md).
 */

import { Group } from 'three';
import { crewOf } from '../../core/board.js';
import { planOf, spotAt } from '../../shared/floe.js';
import { createLane } from '../../shared/lane.js';
import { createMarks, createPenguins } from '../figures/index.js';
import { freeScenery } from '../places/index.js';
import { createPip } from '../pip/Pip.js';
import { createSwim } from '../swim/index.js';
import { createWater } from '../water/index.js';
import { AIM, createView } from './view.js';

/** Seconds for one step of a turn, and in calm motion. */
const STEP_S = 0.5;
const CALM_STEP_S = 0.2;
/** How far a floe leans, in radians: to the side, to the front or back. */
const LEAN = 0.17;
const LEAN_DEEP = 0.13;
const LEANS = { left: [0, LEAN], right: [0, -LEAN], back: [-LEAN_DEEP, 0], front: [LEAN_DEEP, 0] };

/** @typedef {import('../../contracts.js').Board} Board */
/** @typedef {import('../../contracts.js').State} State */

/** @param {import('../../contracts.js').Engine} engine @returns {Board} */
export function createBoard(engine) {
  const root = new Group();
  engine.scene.add(root);
  const water = createWater(engine.preset);
  const marks = createMarks();
  const pip = createPip({ preset: engine.preset });
  root.add(water.object, marks.object, pip.group);
  const view = createView(engine);

  /** What a level is made of on the screen. */
  let made = null;
  /** @type {State|null} */
  let state = null;
  /** The steps of a turn that is still shown. */
  let queue = [];
  let wait = 0;
  let done = null;
  /** @type {NonNullable<Parameters<Board['play']>[1]>} */
  let onCue = () => {};
  let time = 0;
  let stirred = 1;
  let calm = false;
  let picked = null;
  let pointed = [];
  let held = null;

  const stir = (seconds = 0.5) => { stirred = Math.max(stirred, seconds); };

  function drop() {
    if (!made) return;
    root.remove(made.scenery, made.front.object, made.penguins.object);
    freeScenery(made.scenery);
    freeScenery(made.front.object);
    made.penguins.dispose();
    made = null;
  }

  /** Where Pip sits in this state. */
  const seatOf = (side) => made.plan.seats[side ?? state.pip ?? 'middle'] ?? made.plan.seats.middle ?? made.plan.seats.left;

  /** Everybody where the state says they are. */
  function paint() {
    const { level, penguins, swim, front, plan } = made;
    const standing = new Map();
    state.spots.forEach((id, spot) => {
      if (id !== null) standing.set(id, spot);
    });
    made.crew.forEach((figure, id) => {
      const spot = standing.get(id);
      penguins.freeze(id, state.ice.includes(id));
      if (spot === undefined) {
        swim.join(id, spotAt(level, figure.at), time);
        const { x, z, ahead } = swim.at(id, time);
        penguins.set(id, { x, y: plan.water - 0.2, z, turn: ahead, how: 'swim', k: 0 });
        return;
      }
      swim.leave(id);
      let [x, z] = spotAt(level, spot);
      let y = 0;
      if (held && held.a === spot) {
        const [bx, bz] = spotAt(level, held.b);
        x += (bx - x) * held.k;
        z += (bz - z) * held.k;
        y = 0.5;
      }
      penguins.set(id, { x, y, z, turn: 0, how: 'stand', k: 0 });
    });
    const seat = seatOf();
    pip.group.position.set(seat[0], 0, seat[1]);
    const rings = [...pointed];
    if (picked !== null) rings.push(spotAt(level, picked));
    if (held && held.k >= 1 / 3 && held.peek.ok) rings.push(...held.peek.out.map((spot) => spotAt(level, spot)));
    marks.show(rings);
    front.floes.forEach((floe) => floe.rotation.set(0, 0, 0));
  }

  /** Lean the floes as a finger or a step of a turn says. */
  function lean(tips, amount) {
    made.front.floes.forEach((floe, i) => {
      const [x, z] = LEANS[tips[i]] ?? [0, 0];
      floe.rotation.set(x * amount, 0, z * amount);
    });
  }

  function step() {
    const link = queue.shift();
    state = link.state;
    onCue('row', { row: link.row, count: link.out.length });
    onCue('splash', { count: link.out.length });
    if (link.tips.some(Boolean)) {
      onCue('tip', { tip: link.tips.find(Boolean) });
      onCue('slide', { count: link.slides.length });
    } else onCue('level');
    paint();
    lean(link.tips, 1);
    wait = calm ? CALM_STEP_S : STEP_S;
    stir(wait);
  }

  function finish() {
    held = null;
    if (queue.length) state = queue[queue.length - 1].state;
    queue = [];
    wait = 0;
    if (made) paint();
    const resolve = done;
    done = null;
    resolve?.();
    stir();
  }

  function load(level, next, place) {
    finish();
    drop();
    const plan = planOf(level);
    const crew = crewOf(level);
    const scenery = place.build(engine.preset);
    const front = place.front(level, plan, engine.preset);
    const penguins = createPenguins(crew, { preset: engine.preset });
    root.add(scenery, front.object, penguins.object);
    made = { level, place, plan, crew, scenery, front, penguins, swim: createSwim(createLane(plan)) };
    state = next;
    picked = null;
    pointed = [];
    water.look(place, plan.water);
    engine.setBackground(place.sea.deep);
    view.frame(plan);
    paint();
    stir(1);
  }

  return {
    load,
    show(next) {
      queue = [];
      finish();
      state = next;
      paint();
      stir();
    },
    play(turn, cues = () => {}) {
      finish();
      onCue = cues;
      picked = null;
      pointed = [];
      cues('swap');
      queue = turn.links.map((link, i) => ({ ...link, row: i + 1 }));
      const promise = new Promise((resolve) => { done = () => resolve(undefined); });
      if (queue.length) step();
      else finish();
      return promise;
    },
    finish,
    pick(spot) {
      picked = spot;
      paint();
      stir();
    },
    hold(a, b, k, peek) {
      held = { a, b, k, peek };
      paint();
      if (k >= 1 / 3 && peek.ok) lean(peek.tips, 0.42);
      stir();
    },
    let() {
      held = null;
      paint();
      stir();
    },
    refuse() {
      stir();
    },
    walk(side) {
      // The state is changed by the session: only the picture follows.
      state = { ...state, pip: side };
      paint();
      stir();
      return Promise.resolve();
    },
    at(x, y) {
      if (!made) return null;
      const point = view.toFloe(x, y);
      if (!point) return null;
      const { seats } = made.plan;
      for (const [side, seat] of Object.entries(seats)) {
        if (Math.hypot(point[0] - seat[0], point[1] - seat[1]) < 0.7) {
          return { pip: side === 'middle' ? null : /** @type {import('../../contracts.js').Side} */ (side) };
        }
      }
      let best = null;
      // Within 0.62 of a step counts.
      let near = 0.62;
      for (let spot = 0; spot < state.spots.length; spot += 1) {
        const [sx, sz] = spotAt(made.level, spot);
        const off = Math.hypot(point[0] - sx, (point[1] - sz) / 1.2);
        if (off < near && made.level.floor?.join('')[spot] !== 'x') [best, near] = [spot, off];
      }
      return best === null ? null : { spot: best };
    },
    help(help) {
      pointed = [];
      if (help && made) {
        const spots = 'spots' in help ? help.spots : 'spot' in help ? [help.spot] : [];
        pointed = spots.map((spot) => spotAt(made.level, spot));
        if ('walk' in help) pointed.push(made.plan.seats[help.walk]);
      }
      if (made) paint();
      stir();
    },
    hand() {},
    party() {
      pip.setPose('cheer');
      stir(3);
    },
    arrive() {
      stir();
      return Promise.resolve();
    },
    rest: () => Promise.resolve(),
    screenOf(what) {
      if (!made) return { x: 0, y: 0 };
      const [x, z] = 'spot' in what ? spotAt(made.level, what.spot) : seatOf(what.pip);
      return view.toScreen(x, AIM, z);
    },
    get step() {
      return made ? view.toScreen(1, 0, 0).x - view.toScreen(0, 0, 0).x : 0;
    },
    prepare: () => [],
    ahead: () => [],
    /** Each mesh of the level drawn once, seen by nobody (engine/warm.js).
     * @yields {() => unknown} */
    *rehearse(level, next, place) {
      yield () => load(level, next, place);
      for (const mesh of engine.scene.getObjectsByProperty('isMesh', true)) yield () => engine.warm?.(mesh);
    },
    setCalm(next) {
      calm = next;
      pip.setCalm(next);
      stir();
    },
    setQuality(preset) {
      engine.setQuality(preset);
      stir();
    },
    setInsets(insets) {
      view.setInsets(insets);
      stir();
    },
    pipMood(mood) {
      pip.setPose(mood);
      stir();
    },
    update(dt) {
      time += dt;
      stirred = Math.max(0, stirred - dt);
      view.check();
      water.update(dt);
      pip.update(dt);
      if (!made) return;
      if (wait > 0) {
        wait -= dt;
        if (wait <= 0) {
          if (queue.length) step();
          else finish();
        }
        return;
      }
      // Somebody always swims.
      if (!calm && !held) paint();
    },
    get lively() { return queue.length > 0 || wait > 0 || stirred > 0 || pip.busy; },
    get calm() { return calm; },
    stir,
    dispose() {
      drop();
      marks.dispose();
      water.dispose();
      pip.dispose();
      engine.scene.remove(root);
    },
  };
}
