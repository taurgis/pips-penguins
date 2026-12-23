/**
 * @file Where everybody stands on Pip's island, as plain numbers. No Three.js, so
 * that tests can check every count on every screen.
 *
 * The island is seen from above and in front, without perspective. Each guest and
 * treasure takes a box on the screen that holds all it ever covers, and no two
 * boxes overlap: so nobody stands in front of anybody, and nobody can reach into
 * anybody else. A place is made for what is there and for nothing else, so an
 * island with three guests is as finished as a full one.
 */

/** @typedef {import('./colony-rooms.js').Box} Box */
/** @typedef {{ key: string, box: Box }} Item what to place: its box of colony-rooms.js */
/** @typedef {{ x: number, z: number }} Spot */
/** `u` to the right and `v` up the screen, in world units from its middle. */
/** @typedef {{ u0: number, u1: number, v0: number, v1: number }} Rect */

/** How far the camera looks down, in radians. */
export const LOOK_DOWN = 0.62;
const SIN = Math.sin(LOOK_DOWN);
const COS = Math.cos(LOOK_DOWN);
/** Room between two boxes on the screen, across and up. */
export const GAP = { u: 0.14, v: 0.12 };
/** Extra height for each row, in which its places scatter, so that nobody stands in a line. */
const SWAY = 0.3;
/** Island and sea round the outermost boxes: more for a wider island, whose rim is wider too. */
const margin = (size, least) => Math.max(least, size * 0.06 + 0.45);
/** The least the screen shows, so that one guest is not a giant. */
const LEAST = { width: 4.2, height: 3.4 };

/** Where a box shows when its place is at `spot`. @param {Box} box @param {Spot} spot @returns {Rect} */
export function rectOf([x0, x1, z0, z1, top], { x, z }) {
  return { u0: x + x0, u1: x + x1, v0: -(z + z1) * SIN, v1: top * COS - (z + z0) * SIN };
}

/** How high a box is on the screen. @param {Box} box */
export const heightOf = ([, , z0, z1, top]) => top * COS + (z1 - z0) * SIN;

/** Rows of at most `wide`, filled in the given order. */
function rows(items, wide) {
  const found = [];
  let row = null;
  for (const item of items) {
    const own = item.box[1] - item.box[0];
    if (!row || row.width + GAP.u + own > wide) {
      row = { items: [item], width: own, height: heightOf(item.box) + SWAY };
      found.push(row);
    } else {
      row.items.push(item);
      row.width += GAP.u + own;
      row.height = Math.max(row.height, heightOf(item.box) + SWAY);
    }
  }
  return found;
}

const sizeOf = (found) => ({
  width: Math.max(0, ...found.map((row) => row.width)),
  height: found.reduce((sum, row) => sum + row.height, 0) + GAP.v * Math.max(0, found.length - 1),
});

/** How far a place may move up within its row, as a part of the room it has: the same every time. */
function scatter(key) {
  let sum = 7;
  for (const letter of key) sum = (sum * 31 + letter.charCodeAt(0)) % 997;
  return (sum / 997) * 0.85;
}

/** What the screen shows for content of this size, at this shape of canvas. */
function viewFor({ width, height }, aspect) {
  const wide = Math.max(LEAST.width, width + margin(width, 0.7) * 2);
  const high = Math.max(LEAST.height, height + margin(height, 0.65) * 2);
  return wide / high < aspect ? { width: high * aspect, height: high } : { width: wide, height: wide / aspect };
}

/** The land that everybody stands on. @param {Box[]} boxes @param {Spot[]} spots */
function landUnder(boxes, spots) {
  if (!boxes.length) return { x0: -1, x1: 1, z0: -0.6, z1: 0.6 };
  return {
    x0: Math.min(...boxes.map((box, i) => spots[i].x + box[0])),
    x1: Math.max(...boxes.map((box, i) => spots[i].x + box[1])),
    z0: Math.min(...boxes.map((box, i) => spots[i].z + box[2])),
    z1: Math.max(...boxes.map((box, i) => spots[i].z + box[3])),
  };
}

/**
 * The tallest stand at the back. The order depends only on the boxes, so those
 * who are there keep their order when somebody new comes.
 * @param {Item[]} items @param {number} aspect width by height of the canvas
 * @returns {{ spots: Map<string, Spot>, view: { width: number, height: number },
 *             land: { x0: number, x1: number, z0: number, z1: number } }}
 */
export function colonyLayout(items, aspect) {
  const order = [...items].sort((a, b) => heightOf(b.box) - heightOf(a.box) || (a.key < b.key ? -1 : 1));
  const widest = Math.max(0, ...order.map((item) => item.box[1] - item.box[0]));
  const all = order.reduce((sum, item) => sum + item.box[1] - item.box[0] + GAP.u, 0);
  const tried = [];
  for (let wide = widest + 0.001; wide <= all + 0.2; wide += 0.1) {
    const found = rows(order, wide);
    const size = sizeOf(found);
    tried.push({ found, size, view: viewFor(size, aspect) });
  }
  // Of the widths that let everybody be (nearly) largest, the one shaped most like
  // the screen: three guests make a little group, not a queue.
  const least = Math.min(...tried.map((each) => each.view.width));
  const misfit = ({ size }) => Math.abs(Math.log(size.width / size.height / aspect));
  const best = tried.filter((each) => each.view.width <= least * 1.04).sort((a, b) => misfit(a) - misfit(b))[0];
  const { found, view } = best ?? { found: [], view: viewFor({ width: 0, height: 0 }, aspect) };
  const spots = new Map();
  let top = sizeOf(found).height / 2;
  for (const row of found) {
    const base = top - row.height;
    let left = -row.width / 2;
    for (const { key, box } of row.items) {
      const up = (row.height - heightOf(box)) * scatter(key);
      spots.set(key, { x: left - box[0], z: -(base + up) / SIN - box[3] });
      left += box[1] - box[0] + GAP.u;
    }
    top = base - GAP.v;
  }
  const land = landUnder(order.map((item) => item.box), order.map((item) => spots.get(item.key)));
  return { spots, view, land };
}

/** The room round an arriving guest: its way out of the sea and its place. */
const CLOSE = { u: 0.25, v: 0.2, width: 2.6, height: 1.7 };

/**
 * One guest, close up, as it climbs on to the island.
 * @param {import('./colony-rooms.js').Room} room @param {number} aspect
 * @returns {{ view: { width: number, height: number }, middle: { u: number, v: number } }}
 */
export function arrivalFrame({ reach, way }, aspect) {
  const [a, b] = [rectOf(reach, { x: 0, z: 0 }), rectOf(way, { x: 0, z: 0 })];
  const box = { u0: Math.min(a.u0, b.u0), u1: Math.max(a.u1, b.u1), v0: Math.min(a.v0, b.v0), v1: Math.max(a.v1, b.v1) };
  let width = Math.max(CLOSE.width, box.u1 - box.u0 + CLOSE.u * 2);
  let height = Math.max(CLOSE.height, box.v1 - box.v0 + CLOSE.v * 2);
  if (width / height < aspect) width = height * aspect;
  else height = width / aspect;
  return { view: { width, height }, middle: { u: (box.u0 + box.u1) / 2, v: (box.v0 + box.v1) / 2 } };
}

/**
 * The frame on the way from one to another, `k` of it, starting and ending gently.
 * @param {ReturnType<typeof arrivalFrame>} from @param {ReturnType<typeof arrivalFrame>} to
 * @param {number} k 0 to 1
 */
export function between(from, to, k) {
  const at = k * k * (3 - 2 * k);
  const mix = (a, b) => a + (b - a) * at;
  return {
    view: { width: mix(from.view.width, to.view.width), height: mix(from.view.height, to.view.height) },
    middle: { u: mix(from.middle.u, to.middle.u), v: mix(from.middle.v, to.middle.v) },
  };
}

/**
 * What is under a finger: the box it is in, or else the nearest one within
 * reach, so that the smallest penguin is as easy to tap as a finger needs.
 * @param {(Item & { spot: Spot })[]} placed @param {number} u @param {number} v
 * @param {number} reach half the size of a fingertip, in world units
 * @returns {string | null}
 */
export function under(placed, u, v, reach) {
  let found = null;
  let near = Infinity;
  for (const { key, box, spot } of placed) {
    const rect = rectOf(box, spot);
    const dx = Math.max(rect.u0 - u, 0, u - rect.u1);
    const dy = Math.max(rect.v0 - v, 0, v - rect.v1);
    const away = Math.hypot(dx, dy);
    if (away <= reach && away < near) {
      found = key;
      near = away;
    }
  }
  return found;
}
