/**
 * @file The eight treasures on Pip's island, one for each clever moment
 * (docs/design.md section 8). All of them are one skinned mesh with its ink line,
 * made like a guest (guests/rig.js): two calls, however many there are. Each is
 * built round [0, 0, 0] and moved to its place by its bone. A tap makes one do
 * something of its own; `state` says where each stands and since when.
 */

import { Color } from 'three';
import { blob, box, cyl, ring, soft, tube } from '../engine/geo.js';

/** @typedef {import('../guests/rig.js').Part} Part */
/** @typedef {import('../guests/rig.js').Kind} Kind */

/** Seconds a treasure is busy after a tap. */
export const POKE_S = 2.4;

const SNOW = '#f4fbff';
const ICE = '#a9dcf1';
const WOOD = '#a9734a';
const DARK = '#425e66';
const SUN = '#ffc53d';
const CORAL = '#ff6f61';
const ORANGE = '#ff8b3d';
const MINT = '#6fc4b2';
const NIGHT = '#26485c';

/** A swept tube of one colour. */
const line = (path, steps, sides, radius, colour) => {
  const own = new Color(colour);
  return tube({ path, steps, sides, radius: () => radius, color: (_t, _around, out) => out.copy(own) });
};
const stick = (detail, c, r, len, colour, rot = null) => cyl({ c, r, len, sides: detail.sides, rot }, soft(colour));
const ball = (detail, c, r, colour, seg = detail.small) => blob({ c, r: typeof r === 'number' ? [r, r, r] : r, seg }, soft(colour));
const block = (detail, c, size, colour, rot = null) => box({ c, size, radius: 0.04, rot, detail }, soft(colour));

/** A heap of snow that something stands in. */
const heap = (detail, r, x = 0) => ball(detail, [x, 0, 0], [r, r * 0.35, r * 0.8], SNOW);

/**
 * `foot`: its box, as in colony-rooms.js. `parts`: the bone of the treasure is
 * `key`, a part that moves by itself hangs from it. `move(bone, t, k)`: `t` the
 * clock, `k` 0 to 1 while it is busy after a tap, else 0.
 * @type {Record<string, { foot: [number, number, number, number, number],
 *   parts(detail: any, key: string): Part[], move(bone: Record<string, any>, key: string, t: number, k: number): void }>}
 */
export const TREASURES = {
  // An igloo; at a tap a warm light shines out of its door.
  shortest: {
    foot: [-0.55, 0.55, -0.5, 0.72, 0.56],
    parts: (detail, key) => [
      {
        name: key, pivot: [0, 0, 0],
        shapes: [
          blob({ c: [0, 0, -0.02], r: [0.5, 0.5, 0.46], seg: detail.big, shape: (v) => { v.y = Math.max(v.y, 0); } }, soft(SNOW)),
          ring({ c: [0, 0.2, -0.02], radius: 0.46, tube: 0.012, rot: [Math.PI / 2, 0, 0], seg: detail.ring }, soft(ICE)),
          ring({ c: [0, 0.37, -0.02], radius: 0.33, tube: 0.012, rot: [Math.PI / 2, 0, 0], seg: detail.ring }, soft(ICE)),
          cyl({ c: [0, 0.07, 0.48], r: 0.19, len: 0.26, axis: 'z', sides: detail.sides }, soft(SNOW)),
        ],
        details: [ball(detail, [0, 0.07, 0.61], [0.12, 0.15, 0.02], NIGHT)],
      },
      { name: `${key}.glow`, in: key, pivot: [0, 0.06, 0.63], details: [ball(detail, [0, 0.06, 0.632], [0.085, 0.1, 0.012], SUN)] },
    ],
    move(bone, key, t, k) {
      bone[`${key}.glow`].scale.setScalar(k > 0 ? Math.min(1, k * 5, (1 - k) * 4) * (1.05 + 0.1 * Math.sin(t * 9)) : 0.001);
    },
  },
  // A snow penguin; at a tap it rocks and looks from side to side.
  own: {
    foot: [-0.46, 0.46, -0.28, 0.42, 0.8],
    parts: (detail, key) => [
      { name: key, pivot: [0, 0, 0], shapes: [ball(detail, [0, 0.22, 0], 0.26, SNOW, detail.big)] },
      {
        name: `${key}.head`, in: key, pivot: [0, 0.46, 0],
        shapes: [
          ball(detail, [0, 0.6, 0], 0.18, SNOW, detail.mid),
          cyl({ c: [0, 0.58, 0.23], r: 0.055, top: 0.004, len: 0.15, axis: 'z', sides: detail.sides }, soft(ORANGE)),
        ],
        details: [ball(detail, [-0.065, 0.65, 0.16], 0.026, NIGHT, detail.tiny), ball(detail, [0.065, 0.65, 0.16], 0.026, NIGHT, detail.tiny)],
      },
      {
        name: `${key}.arms`, in: key, pivot: [0, 0.3, 0],
        shapes: [stick(detail, [-0.3, 0.3, 0], 0.022, 0.24, WOOD, [0, 0, 1.15]), stick(detail, [0.3, 0.3, 0], 0.022, 0.24, WOOD, [0, 0, -1.15])],
      },
    ],
    move(bone, key, t, k) {
      const busy = Math.sin(Math.PI * k);
      bone[`${key}.head`].rotation.set(0, Math.sin(t * 5) * 0.7 * busy, Math.sin(t * 7) * 0.12 * busy);
      bone[`${key}.arms`].rotation.z = Math.sin(t * 9) * 0.22 * busy;
    },
  },
  // An ice slide with steps; at a tap a snowball runs down it.
  chain: {
    foot: [-0.66, 0.7, -0.24, 0.24, 0.92],
    parts: (detail, key) => [
      {
        name: key, pivot: [0, 0, 0],
        shapes: [
          block(detail, [0.07, 0.34, 0], [0.99, 0.07, 0.32], ICE, [0, 0, -0.6]),
          block(detail, [-0.37, 0.64, 0], [0.22, 0.07, 0.34], ICE),
          block(detail, [0.55, 0.07, 0], [0.18, 0.08, 0.34], ICE),
          stick(detail, [-0.44, 0.31, -0.12], 0.03, 0.62, DARK),
          stick(detail, [-0.44, 0.31, 0.12], 0.03, 0.62, DARK),
          ...[0.16, 0.32, 0.48].map((y) => stick(detail, [-0.52, y, 0], 0.022, 0.26, WOOD, [Math.PI / 2, 0, 0])),
          stick(detail, [-0.55, 0.31, -0.12], 0.025, 0.66, DARK),
          stick(detail, [-0.55, 0.31, 0.12], 0.025, 0.66, DARK),
          stick(detail, [-0.02, 0.17, 0], 0.035, 0.34, DARK),
        ],
      },
      { name: `${key}.ball`, in: key, pivot: [-0.32, 0.77, 0], shapes: [ball(detail, [-0.32, 0.77, 0], 0.09, SNOW)] },
    ],
    move(bone, key, t, k) {
      const ride = bone[`${key}.ball`];
      // Down the slide, a little hop off its end, and back at the top.
      const down = Math.min(1, Math.max(0, (k - 0.08) / 0.5));
      const fall = down * down;
      ride.position.x = -0.32 + 0.9 * fall;
      ride.position.y = 0.77 - 0.6 * fall + Math.sin(Math.PI * down) * 0.03;
      ride.rotation.z = -fall * 9;
      ride.scale.setScalar(k > 0.66 ? Math.min(1, (k - 0.66) * 6) : 1);
      if (k > 0.66) ride.position.set(-0.32, 0.77, 0);
    },
  },
  // Lamps of three shapes on a string; at a tap they swing and swell in turn.
  crowd: {
    foot: [-0.7, 0.7, -0.2, 0.2, 0.98],
    parts(detail, key) {
      const string = [[-0.55, 0.9, 0], [-0.28, 0.72, 0], [0, 0.66, 0], [0.28, 0.72, 0], [0.55, 0.9, 0]];
      const lamp = (i, x, y) => {
        const colour = [CORAL, SUN, MINT, SUN, CORAL][i];
        const at = [x, y - 0.1, 0];
        const shape = [
          () => ball(detail, at, 0.075, colour),
          () => box({ c: at, size: [0.11, 0.13, 0.11], radius: 0.03, detail }, soft(colour)),
          () => cyl({ c: at, r: 0.075, top: 0.01, len: 0.15, sides: detail.sides }, soft(colour)),
        ][i % 3]();
        return { name: `${key}.lamp${i}`, in: key, pivot: [x, y, 0], shapes: [shape, stick(detail, [x, y - 0.025, 0], 0.012, 0.05, DARK)] };
      };
      return [
        {
          name: key, pivot: [0, 0, 0],
          shapes: [
            stick(detail, [-0.55, 0.45, 0], 0.035, 0.92, WOOD), stick(detail, [0.55, 0.45, 0], 0.035, 0.92, WOOD),
            line(string, 12, 4, 0.012, DARK),
            heap(detail, 0.12, -0.55), heap(detail, 0.12, 0.55),
          ],
        },
        // Each hangs where the string is: it sags like the middle of a bow.
        ...[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => lamp(i, x, 0.66 + 0.24 * (x / 0.55) ** 2)),
      ];
    },
    move(bone, key, t, k) {
      for (let i = 0; i < 5; i += 1) {
        const lamp = bone[`${key}.lamp${i}`];
        const busy = Math.sin(Math.PI * k);
        lamp.rotation.z = Math.sin(t * 2 + i) * 0.06 + Math.sin(t * 7 + i) * 0.35 * busy;
        lamp.scale.setScalar(1 + 0.45 * busy * Math.max(0, Math.sin(t * 8 - i * 1.3)));
      }
    },
  },
  // A sledge for two; at a tap it glides a little to and fro.
  double: {
    foot: [-0.66, 0.66, -0.3, 0.3, 0.56],
    parts: (detail, key) => [
      { name: key, pivot: [0, 0, 0] },
      {
        name: `${key}.sled`, in: key, pivot: [0, 0, 0],
        shapes: [
          ...[-0.18, 0.18].map((z) => line([[-0.42, 0.04, z], [0, 0.035, z], [0.32, 0.045, z], [0.46, 0.13, z], [0.4, 0.22, z]], 14, 5, 0.028, WOOD)),
          ...[-0.28, 0.2].flatMap((x) => [-0.18, 0.18].map((z) => stick(detail, [x, 0.11, z], 0.025, 0.15, WOOD))),
          block(detail, [-0.04, 0.2, 0], [0.74, 0.07, 0.44], '#c98d54'),
          block(detail, [-0.34, 0.37, 0], [0.08, 0.28, 0.4], CORAL, [0, 0, 0.14]),
          block(detail, [0.02, 0.35, 0], [0.08, 0.24, 0.4], MINT, [0, 0, 0.14]),
        ],
      },
    ],
    move(bone, key, t, k) {
      const sled = bone[`${key}.sled`];
      sled.position.x = Math.sin(k * Math.PI * 4) * 0.12 * Math.sin(Math.PI * k);
    },
  },
  // A flag in a heap of snow; it stirs in the wind, and waves at a tap.
  pip: {
    foot: [-0.24, 0.66, -0.31, 0.23, 1.18],
    parts(detail, key) {
      const cloth = [0, 1, 2].map((i) => ({
        name: `${key}.cloth${i}`, in: i ? `${key}.cloth${i - 1}` : key, pivot: [0.02 + i * 0.17, 0.92, 0],
        shapes: [box({ c: [0.105 + i * 0.17, 0.92 - i * 0.012, 0], size: [0.19, 0.3 - i * 0.07, 0.035], radius: 0.015, detail }, soft(i === 1 ? SUN : ORANGE))],
      }));
      return [
        { name: key, pivot: [0, 0, 0], shapes: [stick(detail, [0, 0.55, 0], 0.028, 1.1, WOOD), ball(detail, [0, 1.11, 0], 0.045, SUN, detail.tiny), heap(detail, 0.2)] },
        ...cloth,
      ];
    },
    move(bone, key, t, k) {
      const busy = Math.sin(Math.PI * k);
      for (let i = 0; i < 3; i += 1) {
        bone[`${key}.cloth${i}`].rotation.y = Math.sin(t * 2.3 - i * 0.9) * (0.09 + 0.02 * i) + Math.sin(t * 11 - i * 1.4) * 0.42 * busy;
      }
    },
  },
  // A star of ice on a stand; at a tap it spins round.
  straight: {
    foot: [-0.4, 0.4, -0.4, 0.4, 0.98],
    parts(detail, key) {
      const arms = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return cyl({
          c: [Math.sin(a) * 0.17, 0.6 + Math.cos(a) * 0.17, 0], r: 0.075, top: 0.004, len: 0.34, sides: 4, rot: [0, 0, -a],
        }, soft('#cdefff'));
      });
      return [
        { name: key, pivot: [0, 0, 0], shapes: [cyl({ c: [0, 0.09, 0], r: 0.2, top: 0.07, len: 0.2, sides: detail.sides }, soft(ICE))] },
        { name: `${key}.star`, in: key, pivot: [0, 0.6, 0], shapes: [...arms, ball(detail, [0, 0.6, 0], 0.11, SNOW)] },
      ];
    },
    move(bone, key, t, k) {
      const turn = k * k * (3 - 2 * k);
      bone[`${key}.star`].rotation.y = Math.sin(t * 0.8) * 0.25 + turn * Math.PI * 6;
    },
  },
  // A warm lantern; its flame flickers, and it glows larger at a tap.
  onward: {
    foot: [-0.32, 0.32, -0.3, 0.3, 0.98],
    parts: (detail, key) => [
      {
        name: key, pivot: [0, 0, 0],
        shapes: [
          cyl({ c: [0, 0.08, 0], r: 0.25, top: 0.21, len: 0.16, sides: detail.sides }, soft(DARK)),
          ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => stick(detail, [x * 0.14, 0.39, z * 0.14], 0.022, 0.48, DARK)),
          cyl({ c: [0, 0.69, 0], r: 0.25, top: 0.07, len: 0.15, sides: detail.sides }, soft(DARK)),
          ring({ c: [0, 0.83, 0], radius: 0.085, tube: 0.022, seg: detail.ring }, soft(DARK)),
        ],
      },
      {
        name: `${key}.flame`, in: key, pivot: [0, 0.18, 0],
        details: [ball(detail, [0, 0.34, 0], [0.11, 0.17, 0.11], ORANGE), ball(detail, [0, 0.32, 0.06], [0.07, 0.11, 0.07], SUN)],
      },
    ],
    move(bone, key, t, k) {
      const grow = 1 + Math.sin(Math.PI * k) * 0.45;
      const flicker = Math.sin(t * 11) * 0.04 + Math.sin(t * 17) * 0.03;
      bone[`${key}.flame`].scale.set(grow - flicker, grow + flicker, grow - flicker);
    },
  },
};

/**
 * @typedef {{ spot(feat: string): { x: number, z: number }, poked(feat: string): number|null,
 *             calm(): boolean }} TreasureState `poked`: seconds since its tap, or null
 */

/**
 * The treasures that are there, as one kind for guests/rig.js.
 * @param {string[]} feats @param {TreasureState} state @returns {Kind}
 */
export function treasureKind(feats, state) {
  return {
    long: POKE_S,
    sounds: [],
    arrive: { long: 0, from: [0, 0, 0], sounds: [] },
    build: (detail) => feats.map((feat) => () => TREASURES[feat].parts(detail, feat)),
    moves: ({ bone }) => (_, { t }) => {
      for (const feat of feats) {
        const { x, z } = state.spot(feat);
        bone[feat].position.set(x, 0, z);
        const at = state.poked(feat);
        const k = at === null || state.calm() ? 0 : Math.min(1, at / POKE_S);
        TREASURES[feat].move(bone, feat, state.calm() ? 0 : t, k >= 1 ? 0 : k);
      }
    },
  };
}
