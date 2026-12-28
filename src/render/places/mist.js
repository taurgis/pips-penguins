/**
 * @file How the surroundings of a place step back behind the floes (`engine.setPlace`):
 * towards a paler colour of its sea by day, towards night where the place is dark. The
 * floes, the swimmers' lane and Pip stay as they are.
 */

import { Color } from 'three';
import { keepOut } from './kit.js';

/** Towards this by night; by day towards white. */
const NIGHT = '#141a3a';

/**
 * The place of a level: ice is light, so the line round a figure is darker and thicker,
 * and the mist comes up outside the floes, the lane and Pip's seats. In "Extra clear" all
 * of the sea steps back to its deepest colour: white floes on it.
 *
 * @param {import('../../contracts.js').Place} place
 * @param {import('../../contracts.js').FloePlan} plan
 */
export function placeOf(place, plan) {
  const floor = /** @type {const} */ ('light');
  if (!place.mist) return { floor };
  const { lift, strength, grey } = place.mist;
  const color = `#${new Color(place.sea.shallow).lerp(new Color(lift < 0 ? NIGHT : '#ffffff'), Math.abs(lift)).getHexString()}`;
  const box = keepOut(plan);
  const [halfX, halfZ] = plan.seat;
  for (const [x, z] of Object.values(plan.seats)) {
    box.minX = Math.min(box.minX, x - halfX);
    box.maxX = Math.max(box.maxX, x + halfX);
    box.minZ = Math.min(box.minZ, z - halfZ);
    box.maxZ = Math.max(box.maxZ, z + halfZ);
  }
  const around = [[box.minX, 0, box.minZ], [box.maxX, 0, box.minZ], [box.minX, 0, box.maxZ], [box.maxX, 0, box.maxZ]];
  // The floes wear no mist, so no corners: the sea steps back right up to the ice, and no square shows.
  return { floor, mist: { color, strength, grey, around }, extraMist: { color: `#${new Color(place.sea.deep).getHexString()}`, around: [] } };
}
