/**
 * @file Pip's shove: the floe that he holds wants to come up on his side once its divers are gone, and
 * he has it down again. It is part of the plan of a turn (`turn.js`): those who stand on the floe ride
 * it, whoever is still in the air is waited for, and the gap test sees it.
 */

/** Seconds of the whole shove. */
export const SHOVE_S = 1.1;
/** Radians the floe gets up on his side before he has pushed it back, and in calm motion. */
const RISE = 0.075;
const RISE_CALM = 0.04;

/** How far the floe is up, of `RISE`, `k` of the way through: up, then down past level. */
function shoveAt(k, calm) {
  if (calm) return Math.sin(Math.PI * k);
  if (k < 0.3) return Math.sin((Math.PI / 2) * (k / 0.3));
  // down past level by a quarter, and settling
  if (k < 0.7) return 0.375 + 0.625 * Math.cos((Math.PI * (k - 0.3)) / 0.4);
  return -0.25 * Math.cos((Math.PI / 2) * ((k - 0.7) / 0.3));
}

/**
 * How his floe leans `t` seconds into a shove.
 * @param {number} t @param {string|null|undefined} side where Pip stands @param {boolean} calm
 */
export function shoveLean(t, side, calm) {
  const k = t / SHOVE_S;
  const up = k > 0 && k < 1 ? shoveAt(k, calm) * (calm ? RISE_CALM : RISE) : 0;
  // his side up is a turn to the left on the right side, and the other way round
  return { x: 0, z: side === 'right' ? up : -up };
}
