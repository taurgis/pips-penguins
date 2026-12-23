/**
 * @file Pip who helps, on the board. He holds the floe that he stands at (`host.js` draws him leaning
 * on it): when it wants to come up on his side, it rises under his paws and he pushes it down again.
 * On his other floe, which is empty, two paw prints ask him over.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { planOf } from '../../../shared/floe.js';
import { paintAll } from '../../engine/geo.js';
import { onFloe, stand } from '../../swim/pose.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** Radians the floe gets up on his side before he has pushed it back, and in calm motion. */
const RISE = 0.075;
const RISE_CALM = 0.04;
/** Over this far beyond the edge a diver stops going up with the floe. */
const FADE = 0.8;
/** Seconds of the whole shove. */
const SHOVE_S = 0.7;
/** When the floe would come up after its row: each diver sets off a moment after the one before
 *  (`render/swim/turn.js`). */
const NEXT_S = 0.08;
const AFTER_S = 0.1;
/** His paws rest this far in from the outer side of the floe, at its front edge. */
const PAWS_IN = 0.6;
/** Darker than the ice, so that the prints read in grey too. */
const PRINT = '#4f82a3';
const PRINT_Y = 0.015;
/** How much the prints swell and how fast, while a child has not yet seen him walk. */
const SWELL = 0.16;
const BEAT = 4.6;
/** One paw from above, toes away from the child: the pad and four toes as x, z, across, deep. */
const PAW = [[0, 0.05, 0.12, 0.1], [-0.14, -0.07, 0.048, 0.062], [-0.05, -0.14, 0.048, 0.062], [0.05, -0.14, 0.048, 0.062], [0.14, -0.07, 0.048, 0.062]];
/** The two prints beside each other, one a little ahead. */
const TWO = [[-0.22, 0.08], [0.22, -0.08]];

function prints() {
  const parts = TWO.flatMap(([px, pz]) => PAW.map(([x, z, across, deep]) => paintAll(
    new CircleGeometry(1, 14).scale(across, deep, 1).rotateX(-Math.PI / 2).translate(px + x, 0, pz + z), PRINT,
  )));
  for (const part of parts) part.deleteAttribute('uv');
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/** How far the floe is up, of `RISE`, `k` of the way through a shove: up, then down past level. */
function shoveAt(k, calm) {
  if (calm) return Math.sin(Math.PI * k);
  if (k < 0.3) return Math.sin((Math.PI / 2) * (k / 0.3));
  // down past level by a quarter, and settling
  if (k < 0.7) return 0.375 + 0.625 * Math.cos((Math.PI * (k - 0.3)) / 0.4);
  return -0.25 * Math.cos((Math.PI / 2) * ((k - 0.7) / 0.3));
}

/** What each level on a board holds, for the moments of its turns. @type {WeakMap<Level, any>} */
const held = new WeakMap();

/** @type {import('./index.js').BoardIdea} */
export const pip = {
  name: 'pip',
  uses: (level) => Boolean(level.pip),

  props(level) {
    const plan = planOf(level);
    const object = new Group();
    object.name = 'pip holds';
    object.userData.holds = { lift: 0, shoves: 0 };
    const geometry = prints();
    const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const mark = new Mesh(geometry, material);
    mark.name = 'pip prints';
    object.add(mark);
    let time = 0;
    /** In his first level: until he has been seen to walk. */
    let asking = level.lesson?.idea === 'pip';
    const prop = {
      object,
      plan,
      mark,
      /** How far the floe is up on his side just now, in radians, and seconds since it came up. */
      up: 0,
      since: SHOVE_S,
      /** The floe wants to come up: he shoves it back. */
      shove() {
        prop.since = 0;
        object.userData.holds.shoves += 1;
      },
      /** The turn is over, or a finger did not wait for it: the floe is level. */
      still() {
        prop.since = SHOVE_S;
        prop.up = 0;
      },
      update(_picture, state, dt, calm) {
        const shoving = prop.since < SHOVE_S;
        prop.since += dt;
        const k = prop.since / SHOVE_S;
        prop.up = k < 1 ? shoveAt(k, calm) * (calm ? RISE_CALM : RISE) : 0;
        asking &&= state.pip === level.pip;
        time += dt;
        const swell = asking ? SWELL * (calm ? 1 : Math.abs(Math.sin(time * BEAT))) : 0;
        mark.scale.setScalar(1 + swell);
        return shoving || (asking && !calm);
      },
      dispose() {
        geometry.dispose();
        material.dispose();
        held.delete(level);
      },
    };
    held.set(level, prop);
    return prop;
  },

  dress(picture, state, level, prop) {
    if (!prop || !state.pip) return;
    const { plan, mark } = prop;
    const right = state.pip === 'right';
    const floe = level.floes && right ? 1 : 0;
    const { middle } = plan.floes[floe];
    // his side up is a turn to the left on the right side, and the other way round
    const turn = right ? prop.up : -prop.up;
    if (turn) {
      picture.leans = picture.leans.map((lean, i) => (i === floe ? { x: lean.x, z: lean.z + turn } : lean));
      const half = level.floes ? plan.floes[floe].half : plan.half[0];
      for (const [id, pose] of picture.poses) {
        // swimmers say how deep they are
        if (!pose || pose.under !== undefined) continue;
        if (level.floes && pose.how !== 'dive' && (pose.x > 0 ? 1 : 0) !== floe) continue;
        // whoever dives is still over the ice while it comes up, and would be met by who stands there:
        // it goes up with them, less and less beyond the edge
        const beyond = pose.how !== 'dive' ? 0
          : Math.max(0, Math.abs(pose.x - middle) - half, Math.abs(pose.z) - plan.half[1]);
        const share = 1 - Math.min(1, beyond / FADE);
        if (share > 0) picture.poses.set(id, onFloe(pose, { x: 0, z: turn * share }, middle));
      }
    }
    const edge = stand({ x: (right ? 1 : -1) * (plan.half[0] - PAWS_IN), y: 0, z: plan.half[1] });
    prop.object.userData.holds.lift = onFloe(edge, picture.leans[floe] ?? { x: 0, z: 0 }, middle).y;
    const empty = plan.seats[right ? 'left' : 'right'];
    if (empty) mark.position.set(empty[0], PRINT_Y, empty[1]);
  },

  turn(turn, story, level) {
    const prop = held.get(level);
    if (!prop) return;
    turn.links.forEach((link, i) => {
      if (!link.held.includes('pip')) return;
      story.at((story.rows[i] ?? 0) + (link.out.length - 1) * NEXT_S + AFTER_S, () => prop.shove());
    });
    story.at(story.end, () => prop.still(), { keep: true });
  },
};
