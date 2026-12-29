/**
 * @file The board (contracts.js, `Board`). It only connects its parts: each frame the picture of the
 * state is painted, or that of the moment of what moves (`moves.js`), and the figures are set from it
 * (docs/architecture.md, "The board"). Where everybody is while something moves comes from
 * `render/swim/`, on one clock that runs here.
 */

import { Group } from 'three';
import { createGuard } from 'pips-engine/world/guard.js';
import { createWaiting } from 'pips-engine/world/waiting.js';
import { placeOf } from '../places/mist.js';
import { createSwim, stageOf } from '../swim/index.js';
import { createWater } from '../water/index.js';
import { createCast } from './cast.js';
import { createEffects } from './effects.js';
import { createFinale } from './finale.js';
import { createFingers } from './fingers.js';
import { createFit } from './fit.js';
import { createFrame } from './frame.js';
import { ARRIVE_S, createGlide } from './glide.js';
import { createHelp } from './help.js';
import { createHold } from './hold.js';
import { createHost } from './host.js';
import { createMoves } from './moves.js';
import { aheadSteps, prepareSteps } from './prepare.js';
import { rehearseSteps } from './rehearse.js';
import { createScenery } from './scenery.js';
import { createTargets } from './targets.js';
import { createTeach } from './teach.js';
import { createThings } from './things.js';
import { createTumbles } from './tumbles.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('./moves.js').OnCue} OnCue */

/** Seconds the end of a finished part takes, and in calm motion. */
const REST_S = 1.2;
const REST_CALM_S = 0.3;
/** Seconds everybody looks at Pip after he shakes his head. */
const GAZE_S = 3;
/** A swimmer this little under water is up. */
const UP = 0.05;

/**
 * @param {import('../../contracts.js').Engine} engine
 * @param {{ random?: () => number }} [options] `random`: what decides whether somebody may fall
 */
export function createBoard(engine, { random } = {}) {
  const root = new Group();
  /** Who rises out of the sea with the floe of a new level: the penguins and Pip. */
  const raft = new Group();
  engine.scene.add(root);

  /** @type {import('./frame.js').Now} */
  const now = {
    level: null, stage: null, swim: null, state: null, turning: null, carry: null, picture: null, clock: 0, calm: false, gaze: 0,
  };
  /** The place of the level, and the quality that everything was made in. */
  let place = /** @type {Place|null} */ (null);
  let preset = engine.preset;
  let stirring = 0;
  let resting = 0;
  let partying = false; // the level is won: the swimmers leap as soon as they are all up
  const turned = createWaiting();
  const arrived = createWaiting();
  const rested = createWaiting();
  const guard = createGuard();
  const { safely } = guard;

  const water = createWater(preset);
  const effects = createEffects();
  const tumbles = createTumbles({ random });
  const fit = createFit(engine);
  const scenery = createScenery(root);
  const cast = createCast(raft);
  const host = createHost(raft);
  const things = createThings(raft, guard);
  raft.add(tumbles.object);
  root.add(water.object, raft, effects.object);
  const finale = createFinale(now, root, engine);
  const hold = createHold();
  const fingers = createFingers();
  const help = createHelp();
  const teach = createTeach();
  const glide = createGlide();
  const targets = createTargets({ stage: () => now.stage, state: () => now.state, fit });
  const compose = createFrame(now, { hold, fingers, help, teach, targets, cast, things, host, water, tumbles, front: () => scenery.front });
  const moves = createMoves(now, {
    hold, fingers, help, teach, targets, host, water, effects, tumbles, glide, arrived, turned, guard, compose, stir,
  });
  const { seat, swimmers, endTurn, show, play } = moves;

  function stir(seconds = 0.5) {
    stirring = Math.max(stirring, seconds);
  }

  /** Forget everything that lies over the picture. */
  function clear() {
    finale.clear();
    endTurn();
    arrived.done();
    rested.done();
    partying = false;
    glide.stop();
    hold.drop();
    fingers.clear();
    effects.clear();
    tumbles.clear();
    help.show(null);
    teach.hand(null);
    now.gaze = 0;
  }

  /* ---------------------------------------------------------------- loading */

  /** Everything of the level that is made in one quality. */
  function dress() {
    scenery.load(place, now.level, preset);
    cast.load(now.level, preset, raft);
    host.ready(preset);
    host.sit(seat());
    things.load(now.level, preset);
  }

  /** @param {Level} level @param {State} state @param {Place} where */
  function load(level, state, where) {
    clear();
    guard.reset();
    engine.nextLevel();
    preset = engine.preset;
    place = where;
    now.level = level;
    now.state = state;
    now.stage = stageOf(level, fit.near);
    now.swim = createSwim(now.stage.lane, { calm: now.calm });
    now.swim.settle(swimmers(), now.clock);
    hold.clear(now.stage.plan.floes.length);
    hold.settle(now.stage, state);
    teach.load(level);
    raft.position.y = 0;
    dress();
    water.look(where, now.stage.plan.water);
    engine.setBackground(where.sea.deep);
    engine.setPlace?.(placeOf(where, now.stage.plan));
    fit.frame(now.stage.plan);
    compose();
    // Also for what shows only later, or a program is made in mid-play and the picture stands still.
    safely('compile', () => engine.compile());
    stir(0.3);
  }

  /** Everything where the state says, at once. */
  function finish() {
    arrived.done();
    glide.stop();
    raft.position.y = 0;
    scenery.front?.object.position.setY(0);
    endTurn();
    compose();
    stir(0.1);
  }

  /* ---------------------------------------------------------------- the end of a level */

  function party() {
    if (!now.level) return;
    partying = true;
    fit.wide(now.calm);
    now.swim.giveWay(now.clock);
    host.mood('cheer');
    safely('effects', finale.party);
    stir(3.5);
  }

  function arrive() {
    arrived.done();
    host.mood(null);
    if (now.calm || !now.level) return Promise.resolve();
    glide.arrive();
    sink();
    stir(ARRIVE_S);
    return arrived.wait();
  }

  /** The floe and everybody on it, as far under as the arrival says. */
  function sink() {
    const { depth } = glide;
    raft.position.y = depth;
    scenery.front?.object.position.setY(depth);
  }

  function rest() {
    host.mood('wave');
    resting = now.calm ? REST_CALM_S : REST_S;
    stir(resting);
    return rested.wait();
  }

  /** Whether everybody who swims has come up. */
  function allUp() {
    for (const pose of now.picture?.poses.values() ?? []) if (pose?.under > UP) return false;
    return true;
  }

  /* ---------------------------------------------------------------- every frame */

  /** @param {number} dt */
  function update(dt) {
    const { calm } = now;
    moves.work();
    const step = finale.step(dt);
    now.clock = Math.min(now.clock + step, moves.until);
    stirring = Math.max(0, stirring - dt);
    now.gaze = Math.max(0, now.gaze - dt);
    fit.check();
    fit.update(dt);
    water.update(dt, calm); scenery.update(dt, calm);
    finale.update(dt);
    if (!now.level) return;
    glide.update(dt);
    sink();
    hold.update(now.stage, now.state, step, calm);
    fingers.update(dt);
    if (now.turning) {
      safely('turning', () => now.turning.update(step, now.clock));
      if (guard.broken('turning')) endTurn();
      else if (now.turning.done) endTurn(false);
    }
    if (!now.turning) finale.ease();
    if (arrived.open && !glide.busy) arrived.done();
    if (rested.open) {
      resting -= dt;
      if (resting <= 0) rested.done();
    }
    safely('picture', compose);
    // Whoever is still on the way under water would leap into the others (docs/progress/B1.md).
    if (partying && allUp()) {
      partying = false;
      now.swim.party(true);
    }
    cast.update(dt, calm);
    safely('host', () => host.update(dt));
    safely('effects', () => {
      if (now.picture) {
        effects.skid(now.picture.poses, dt);
        effects.land(now.picture.poses);
      }
      effects.update(dt);
    });
    if (things.update(now.picture, now.state, dt, calm)) stir(0.1);
    safely('teach', () => { if (teach.update(dt, calm)) stir(0.1); });
  }

  const board = {
    load,
    /** @param {State} state */
    show(state) {
      partying = false;
      now.swim?.party(false);
      now.swim?.giveWay(null);
      show(state);
    },
    /** @param {Turn} turn @param {OnCue} [onCue] */
    play(turn, onCue) {
      finale.played(turn);
      return play(turn, onCue);
    },
    finish,
    hurry() {
      finale.hurry();
      stir(0.6);
    },
    get hurrying() { return finale.hurrying; },
    /** @param {number|null} spot */
    pick(spot) {
      fingers.pick(spot);
      stir(0.3);
    },
    /** @param {number} spot */
    grab(spot) {
      if (!now.level) return;
      hold.grab(now.stage, now.state, spot);
      stir(0.3);
    },
    /** @param {number} spot @param {import('../../contracts.js').Finger} finger @param {import('../../contracts.js').Peek|null} peek */
    hold(spot, finger, peek) {
      if (!now.level) return;
      hold.hold(now.stage, now.state, spot, finger, peek);
      stir(0.3);
    },
    let() {
      hold.let();
      stir(0.4);
    },
    refuse(what) {
      if (!now.level) return;
      endTurn();
      const taken = hold.take(what.a, what.b ?? what.a);
      fingers.refuse(now.stage, now.state, what, taken, now.calm);
      things.refuse(what);
      stir(0.7);
    },
    /** @param {import('../../contracts.js').Side} side */
    walk(side) {
      if (!now.level) return Promise.resolve();
      // The session has made the move already: only the picture follows.
      endTurn();
      now.state = { ...now.state, pip: side };
      stir(0.7);
      return host.walk(seat());
    },
    at: targets.at,
    /** @param {import('../../contracts.js').Help|null} next */
    help(next) {
      help.show(next);
      stir(0.3);
    },
    /** @param {import('./teach.js').Shown|null} what */
    hand(what) {
      safely('teach', () => teach.hand(what));
      stir(0.3);
    },
    party,
    arrive,
    rest,
    screenOf: targets.screenOf,
    get step() { return fit.step; },
    /** @param {Level} level @param {Place} where */
    prepare: (level, where) => prepareSteps({ engine, guard, host, scenery, cast, ideas: things, root }, level, where, preset),
    /** @param {Place} where @param {Level} [level] */
    ahead: (where, level) => aheadSteps({ engine, guard, scenery, cast, ideas: things }, where, level, engine.preset),
    rehearse: (level, state, where) => rehearseSteps(engine, root, () => {
      load(level, state, where);
      cast.marks.prepare();
    }),
    /** @param {boolean} calm */
    setCalm(calm) {
      if (calm !== now.calm && now.level) {
        endTurn();
        now.swim = createSwim(now.stage.lane, { calm });
        now.swim.settle(swimmers(), now.clock);
      }
      now.calm = calm;
      host.setCalm(calm);
      effects.setCalm(calm);
      if (calm) finale.clear();
      stir(0.2);
    },
    /** @param {QualityPreset} next */
    setQuality(next) {
      engine.setQuality(next);
      if (engine.preset !== preset && now.level) {
        preset = engine.preset;
        dress();
        compose();
      }
      preset = engine.preset;
      stir(0.3);
    },
    setExtraClear(on) { engine.setExtraClear?.(on); scenery.setExtraClear(on); finale.setExtraClear(on); stir(0.3); },
    /** @param {import('../../contracts.js').Insets} insets */
    setInsets(insets) {
      fit.setInsets(insets);
      stir(0.1);
    },
    /** @param {import('../../contracts.js').PipMood} mood */
    pipMood(mood) {
      host.mood(mood);
      if (mood === 'shake') now.gaze = GAZE_S;
      stir(1);
    },
    update,
    get lively() {
      return stirring > 0 || now.turning !== null || partying || rested.open || glide.busy || hold.busy || fingers.busy
        || effects.busy || finale.active || tumbles.busy || host.busy || fit.moving || water.busy || Boolean(cast.marks?.moving);
    },
    get calm() { return now.calm; },
    stir,
    dispose() {
      clear();
      things.clear();
      cast.dispose();
      host.dispose();
      scenery.dispose();
      effects.dispose();
      finale.dispose();
      tumbles.dispose();
      water.dispose();
      engine.scene.remove(root);
    },
    /** For tests: what was painted last. */
    get picture() { return now.picture; },
  };
  return board;
}
