/**
 * @file Pip as this game uses him: the fox of Fox.js, in his scarf, with the
 * moods of the contract. Fox.js and what it imports are the same in every Pip
 * game; change those there first.
 */

import { Group, Vector3 } from 'three';
import { PIP_DETAIL } from '../engine/geo.js';
import { createPip as createFox } from './Fox.js';
import { pipShapes } from './pipModel.js';

/** The camera looks straight at him, so his chin stays nearly level. */
const CHIN = -0.03;
/** The moods of the contract that have no pose of their own name. 'heave', holding
 *  the floe down, has no pose yet (docs/progress/A0.md). */
const POSE_OF = { talk: 'idle', cheer: 'jump', heave: 'idle' };
/** Seconds after which a short mood ends by itself, so that he goes on living. */
const LASTS = { oops: 3, point: 4, wave: 2.9, shake: 1.25 };
/** Seconds his mouth moves for one line. */
const TALK_S = 2.4;
/** How many leaps a cheer makes before it can be ended. */
const LEAPS = 2;

/** Shapes made ahead, waiting for their Pip. */
const ahead = new Map();

/**
 * The longest part of making Pip, in steps of one picture each. Run them all,
 * then `createPip` of the same quality takes what they made.
 * @param {import('../../contracts.js').QualityPreset} [preset]
 * @returns {(() => void)[]}
 */
export function pipSteps(preset = 'balanced') {
  const { steps, join } = pipShapes(PIP_DETAIL[preset]);
  return [...steps, () => { ahead.set(preset, join()); }];
}

/** @param {{ preset?: import('../../contracts.js').QualityPreset, seed?: number }} [options] */
export function createPip({ preset = 'balanced', seed } = {}) {
  const fox = createFox({ preset, seed, chin: CHIN, geometry: ahead.get(preset) });
  ahead.delete(preset);
  // The caller places `group`; inside it he hops.
  const group = new Group();
  group.add(fox.group);
  const spot = new Vector3();

  let calm = false;
  /** Seconds the present pose has been held. */
  let held = 0;
  /** A cheer that was ended before its leaps were made. */
  let owed = 0;
  let ending = false;

  /** @param {any} next a pose of gestures.js */
  function take(next) {
    fox.setPose(next);
    held = 0;
    ending = false;
  }

  return {
    group,
    bones: fox.bones,
    get pose() { return fox.pose; },
    /** He needs every frame now: a leap or the start of a pose. */
    get busy() { return fox.busy; },
    get landed() { return fox.landed; },
    /** @param {import('../../contracts.js').PipMood|null} mood null is sitting as usual */
    setPose(mood) {
      const next = mood === null ? 'idle' : POSE_OF[mood] ?? mood;
      // Ending a cheer early would leave out a leap.
      if (mood === null && fox.pose === 'jump' && !calm && fox.landed < owed) {
        ending = true;
        return;
      }
      if (mood === 'talk') fox.say(TALK_S);
      if (next === 'jump' && fox.pose === 'jump') {
        ending = false;
        return;
      }
      if (next === 'jump') owed = fox.landed + LEAPS;
      // The same short mood again starts it again.
      if (next in LASTS && fox.pose === next) take('idle');
      take(next);
    },
    perk() { fox.perk(); },
    /** One hop on the spot. @param {number} [height] */
    hop(height) { fox.hop(height); },
    /** Move his mouth for so many seconds. @param {number} seconds */
    say(seconds) { fox.say(seconds); },
    /** Look at a point of the world, and point there. @param {[number, number, number]|null} at */
    look(at) { fox.look(at && spot.set(...at)); },
    setCalm(next) {
      calm = Boolean(next);
      if (calm) ending = false;
      fox.setCalm(calm);
    },
    /** @param {number} dt in seconds */
    update(dt) {
      held += dt;
      if ((ending && fox.landed >= owed) || held >= (LASTS[fox.pose] ?? Infinity)) take('idle');
      fox.update(dt);
    },
    dispose() {
      fox.dispose();
    },
  };
}
