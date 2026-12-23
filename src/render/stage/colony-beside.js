/**
 * @file Where the guests of the colony stand beside Pip on the start screen, and
 * how large. A guest is measured by itself, not by the stones, burrow or bush it
 * has with it, so that it does not come out small. All that it ever covers
 * (colony-rooms.js) stays clear of Pip and of the other two. Plain numbers.
 */

import { SLOTS } from './layout.js';
import { ROOMS } from './colony-rooms.js';

/** What Pip covers of the floe, as [x0, x1, z0, z1]: his tail is on the right. */
export const PIP_ROOM = Object.freeze([[-0.52, 0.99, -0.6, 0.1], [-0.68, 0.68, 0.1, 0.45], [-0.14, 0.36, 0.45, 0.72]]);
/** How far to the sides and to the front anything may reach: the floe and the least screen. */
const SIDE = 1.96;
const FRONT = 1.5;
const BACK = -0.8;
/** No guest is larger than this many times itself. */
const LARGEST = 1.6;

const meet = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];

/** The ground a guest covers at [x, z] at this size. @param {readonly number[]} reach */
export const groundOf = ([x0, x1, z0, z1], fit, x, z) => [x + x0 * fit, x + x1 * fit, z + z0 * fit, z + z1 * fit];

/** The nearest spot to the slot where this much ground is free, or null. */
function spotFor(reach, fit, slot, taken, eitherSide) {
  let best = null;
  let near = Infinity;
  // The two at the sides keep their side of Pip; the one in front may take either.
  for (const side of eitherSide ? [1, -1] : [1]) {
    for (let dx = -0.8; dx <= 0.801; dx += 0.05) {
      for (let dz = -0.45; dz <= 0.551; dz += 0.05) {
        const [x, z] = [slot.x * side + dx, slot.z + dz];
        const away = dx * dx + dz * dz * 2 + (side < 0 ? 0.3 : 0);
        if (away >= near || Math.sign(x) !== Math.sign(slot.x * side)) continue;
        const ground = groundOf(reach, fit, x, z);
        if (ground[0] < -SIDE || ground[1] > SIDE || ground[2] < BACK || ground[3] > FRONT) continue;
        if (PIP_ROOM.some((part) => meet(ground, part)) || taken.some((other) => meet(ground, other))) continue;
        best = { x, z };
        near = away;
      }
    }
  }
  return best;
}

/** The ways to hand out the three slots; the first is the order given. */
const ORDERS = [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0], [2, 1, 0]];

/** The guests placed in this order, one after the other, each as large as it can be. */
function placed(names, order) {
  /** @type {number[][]} */
  const taken = [];
  const found = names.map(() => null);
  order.filter((i) => i < names.length).forEach((n, slot) => {
    found[n] = one(names[n], SLOTS[slot], slot === 2, taken);
  });
  return found;
}

/** One guest at a slot, clear of those in `taken`, to which it is added. */
function one(name, slot, eitherSide, taken) {
  const room = ROOMS[name];
  const [x0, x1, , , top] = room.own;
  let fit = Math.min(LARGEST, slot.wide / (x1 - x0), slot.tall / top);
  let spot = spotFor(room.reach, fit, slot, taken, eitherSide);
  while (!spot && fit > 0.05) {
    fit *= 0.95;
    spot = spotFor(room.reach, fit, slot, taken, eitherSide);
  }
  spot ??= { x: slot.x, z: slot.z };
  taken.push(groundOf(room.reach, fit, spot.x, spot.z));
  const [o0, o1, z0, z1] = room.own;
  return { spot, x: spot.x + ((o0 + o1) / 2) * fit, y: slot.y, z: spot.z + ((z0 + z1) / 2) * fit, fit, wide: (o1 - o0) * fit, tall: top * fit };
}

/**
 * The two places beside Pip are larger than the one in front of him, so the
 * guest that would come out smallest there is not put there.
 * @param {string[]} names up to three guests
 * @returns {({ spot: { x: number, z: number }, x: number, y: number, z: number, fit: number,
 *   wide: number, tall: number } | null)[]} in the order of `names`; null for one that has no room
 *   of its own yet. `spot`: where its own [0, 0] goes; `x`, `y`, `z`, `wide`, `tall`: where it
 *   shows, for its shade and a finger
 */
export function besidePip(names) {
  const known = names.slice(0, SLOTS.length).filter((name) => ROOMS[name]);
  const smallest = (found) => Math.min(...found.map((place) => place.fit));
  let best = null;
  for (const order of known.length === 3 ? ORDERS : [ORDERS[0]]) {
    const found = placed(known, order);
    if (!best || smallest(found) > smallest(best) + 0.02) best = found;
  }
  return names.slice(0, SLOTS.length).map((name) => (ROOMS[name] ? best[known.indexOf(name)] : null));
}
