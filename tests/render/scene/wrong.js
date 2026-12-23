/** Who is not where the state says. */
import assert from 'node:assert/strict';

/** A penguin that is on no spot is in the sea, on the way there, or out of sight. */
const AWAY = new Set(['dive', 'swim', 'leap']);

/**
 * @param {ReturnType<typeof import('../../../src/render/swim/stage.js').stageOf>} stage
 * @param {{ poses: Map<number, any> }} picture @param {(number|null)[]} spots
 * @param {string} when @param {number} [near]
 */
export function standsAs(stage, picture, spots, when, near = 0.001) {
  stage.crew.forEach((_, id) => {
    const pose = picture.poses.get(id);
    const spot = spots.indexOf(id);
    if (spot < 0) {
      const away = !pose || pose.under !== undefined || AWAY.has(pose.how) || pose.y < -0.3;
      assert.ok(away, `${when}: ${id} is still on the ice, ${JSON.stringify(pose)}`);
      return;
    }
    const at = stage.standing(spot);
    assert.ok(pose, `${when}: ${id} cannot be seen`);
    const off = Math.hypot(pose.x - at.x, pose.y - at.y, pose.z - at.z);
    assert.ok(off <= near, `${when}: ${id} is ${off.toFixed(3)} from spot ${spot}`);
    assert.equal(pose.how, 'stand', `${when}: ${id}`);
  });
}
