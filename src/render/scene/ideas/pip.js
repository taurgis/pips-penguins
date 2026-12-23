/**
 * @file Pip who helps, on the board. He holds the floe that he stands at (`host.js` draws him leaning
 * on it): when it wants to come up on his side, it rises under his paws and he pushes it down again
 * (the plan of the turn does that, `render/swim/shove.js`). On his other floe, which is empty, two
 * paw prints ask him over.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { planOf } from '../../../shared/floe.js';
import { paintAll } from '../../engine/geo.js';
import { onFloe, stand } from '../../swim/pose.js';

/** @typedef {import('../../../contracts.js').Level} Level */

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
    return {
      object,
      plan,
      mark,
      /** His floe is up or down just now. */
      leaning: false,
      update(_picture, state, dt, calm) {
        asking &&= state.pip === level.pip;
        time += dt;
        const swell = asking ? SWELL * (calm ? 1 : Math.abs(Math.sin(time * BEAT))) : 0;
        mark.scale.setScalar(1 + swell);
        return asking && !calm;
      },
      dispose() {
        geometry.dispose();
        material.dispose();
      },
    };
  },

  dress(picture, state, level, prop) {
    if (!prop || !state.pip) return;
    const { plan, mark, object } = prop;
    const right = state.pip === 'right';
    const floe = level.floes && right ? 1 : 0;
    // only a shove of his (`swim/shove.js`) ever tilts the floe that he holds
    const lean = picture.leans[floe] ?? { x: 0, z: 0 };
    if (lean.z && !prop.leaning) object.userData.holds.shoves += 1;
    prop.leaning = lean.z !== 0;
    const edge = stand({ x: (right ? 1 : -1) * (plan.half[0] - PAWS_IN), y: 0, z: plan.half[1] });
    object.userData.holds.lift = onFloe(edge, lean, plan.floes[floe].middle).y;
    const empty = plan.seats[right ? 'left' : 'right'];
    if (empty) mark.position.set(empty[0], PRINT_Y, empty[1]);
  },
};
