/**
 * @file The fish basket on the board. It stands and slides where the picture says, the fish rattle
 * when a finger wants to lift it, and the edge where it has to go has a plank with a fish and small
 * arrows that lean with the floe. They glow when it ends up wrong: the same moment at which Pip says
 * so (docs/design.md section 4).
 */

import { Group } from 'three';
import { crewOf, keyOf } from '../../../core/board.js';
import { createStudy } from '../../../core/solver.js';
import { planOf } from '../../../shared/floe.js';
import { createGoal, REACH } from '../../figures/basket-goal.js';
import { createBasket } from '../../figures/basket.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** Seconds the fish rattle when they are tugged at. */
const RATTLE_S = 0.6;
/** The most the tub rocks then, in radians: more would leave its balls. */
const ROCK = 0.04;
/** How fast the arrows nudge while they glow. */
const BEAT = 5;
/** Milliseconds a frame for looking whether it can still be won. */
const LOOK_MS = 2;
/** This far in a frame and it is sliding, not only settling. */
const SLIDES = 0.012;
/** Frames of standing still before the next slide is a new one. */
const STILL = 6;

/** Who the baskets are in a level. */
const basketsOf = (/** @type {Level} */ level) => crewOf(level).flatMap((figure, id) => (figure.kind === 'basket' ? [id] : []));

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** @type {import('./index.js').BoardIdea} */
export const basket = {
  name: 'basket',
  uses: (level) => Boolean(level.goal) || basketsOf(level).length > 0,

  *steps(preset, compile) {
    /** What is made only to have its programs ready. @type {{ dispose(): void, object: any }[]} */
    const made = [];
    const object = new Group();
    yield () => {
      made.push(createBasket(preset), createGoal(1.8));
      for (const one of made) object.add(one.object);
    };
    yield* compile(object);
    yield () => { for (const one of made) one.dispose(); };
  },

  props(level, preset) {
    const plan = planOf(level);
    const ids = basketsOf(level);
    const object = new Group();
    object.name = 'basket';
    const tubs = ids.map(() => createBasket(preset));
    for (const tub of tubs) {
      tub.object.visible = false;
      object.add(tub.object);
    }

    // the goal hangs on the outer edge of the floe on that side, and leans with it
    const right = level.goal !== 'left';
    const floe = level.floes && right ? 1 : 0;
    const { middle, half } = plan.floes[floe];
    const hinge = new Group();
    hinge.position.x = middle;
    let goal = null;
    if (level.goal) {
      goal = createGoal(plan.half[1]);
      goal.object.position.x = (right ? 1 : -1) * half;
      goal.object.rotation.y = right ? 0 : Math.PI;
      hinge.add(goal.object);
      object.add(hinge);
    }
    object.userData.basket = { glows: false, rattles: 0, reach: REACH };

    const study = level.goal ? createStudy(level) : null;
    /** The position that was asked about last, and whether it ends wrong. */
    let asked = null;
    let wrong = false;
    let glowing = false;
    let time = 0;
    let rattle = RATTLE_S;
    const last = ids.map(() => /** @type {[number, number]|null} */ (null));
    let still = STILL;

    const prop = {
      object,
      /** Set while a turn plays: how a slide is heard. @type {((name: 'basket') => void)|null} */
      cue: null,
      update(picture, state, dt, calm) {
        time += dt;
        rattle += dt;
        const shaking = rattle < RATTLE_S;
        const fade = shaking ? 1 - rattle / RATTLE_S : 0;
        let moved = false;
        ids.forEach((id, i) => {
          const pose = picture.poses.get(id);
          const tub = tubs[i];
          tub.object.visible = Boolean(pose);
          if (!pose) return;
          const [pitch, roll] = pose.tilt ?? [0, 0];
          tub.object.position.set(pose.x, pose.y, pose.z);
          tub.object.rotation.set(pitch, pose.turn, roll + Math.sin(rattle * 34) * ROCK * fade * (calm ? 0 : 1), 'YXZ');
          tub.fish.position.y = shaking ? Math.abs(Math.sin(rattle * 23)) * 0.035 * fade : 0;
          tub.fish.rotation.y = shaking && !calm ? Math.sin(rattle * 19) * 0.16 * fade : 0;
          const from = last[i];
          if (from && Math.hypot(pose.x - from[0], pose.z - from[1]) > SLIDES) moved = true;
          last[i] = [pose.x, pose.z];
        });
        if (moved) {
          if (still >= STILL) prop.cue?.('basket');
          still = 0;
        } else still += 1;

        if (goal && study) {
          const lean = picture.leans[floe] ?? { x: 0, z: 0 };
          hinge.position.y = lean.y ?? 0;
          hinge.rotation.set(lean.x, 0, lean.z);
          const key = keyOf(level, state);
          if (key !== asked && study.run(LOOK_MS)) {
            // everybody can be in the sea, and still the basket is not where it has to be
            wrong = study.hopeless(state) === true && study.fewest(state) === 0;
            asked = key;
          }
          // not before the movement that leads there has been seen
          const glow = wrong && asked === key && !prop.cue;
          goal.set(glow, calm ? 0 : Math.abs(Math.sin(time * BEAT)));
          const changed = glow !== glowing;
          glowing = glow;
          object.userData.basket.glows = glow;
          if (changed || (glow && !calm) || key !== asked) return true;
        }
        return shaking;
      },
      refuse(what) {
        if (what.why !== 'basket') return;
        rattle = 0;
        object.userData.basket.rattles += 1;
      },
      dispose() {
        for (const tub of tubs) tub.dispose();
        goal?.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    prop.cue = story.cue;
    story.at(story.end, () => { prop.cue = null; }, { keep: true });
  },
};
