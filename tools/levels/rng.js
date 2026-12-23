/** @file The only chance in the level tools: the same seed gives the same answer. */

/** @returns {() => number} numbers from 0 up to 1 */
export function rng(/** @type {number} */ seed) {
  let s = (Math.abs(Math.trunc(seed)) % 2147483646) + 1;
  const next = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
  // the first numbers of near seeds are near each other
  for (let i = 0; i < 4; i += 1) next();
  return next;
}

export const int = (/** @type {number} */ n, /** @type {() => number} */ R) => Math.floor(R() * n);
/** @template T @param {readonly T[]} list @param {() => number} R @returns {T} */
export const pick = (list, R) => list[int(list.length, R)];

/** A shuffled copy. @template T @param {readonly T[]} list @param {() => number} R @returns {T[]} */
export function shuffled(list, R) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = int(i + 1, R);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
