/**
 * @file The coast at the horizon of the start screen, one for each place of the
 * journey. The seven differ in shape as well as in colour: a shelf of ice with a
 * cliff, round snow hills with flags, crystals between the peaks, dark rock with
 * a glacier, low hills under the northern lights, crags lost in snow, and hills
 * with warm lamps. Light comes from the left and is painted in, so none of it
 * needs a lamp. What stands still and what moves are kept apart (backdrop.js):
 * the land and the far ice, with what is soft on them; the floes and the near
 * ice, past which penguins swim; and the clouds.
 */

import { createBrush } from './coast-brush.js';
import { berg, floe, mirrored } from './coast-ice.js';
import {
  cliff, cracks, crystals, dome, flag, glacier, heightOn, lamp, ledge, mountain, ridge, track,
} from './coast-land.js';
import { cloud, gather, halo } from './coast-sky.js';
import { HORIZON } from './layout.js';

/** How far off the two rows of land stand. */
const FAR = HORIZON - 0.2;
const NEAR = HORIZON - 0.1;

/**
 * The colours of each place. `lit` and `shade`: two sides of the land; `cap`: its
 * snow; `sky`: the haze; `berg`: ice in the light, in the shade and at the
 * waterline; `shine`: the light water; `floe`: the two ends of the side of a floe.
 */
export const COASTS = Object.freeze({
  floe: {
    lit: '#d4ebf9', shade: '#7fb2d9', cap: '#ffffff', sky: '#d9f1fb', berg: ['#ffffff', '#8cc3e8', '#4fc3d8'],
    shine: { under: '#8ae4ec', water: '#5aaede', strength: 0.8 }, floe: ['#68bdee', '#2f74b4'],
  },
  slide: {
    lit: '#e4f0fd', shade: '#8db3de', cap: '#ffffff', sky: '#dcecfa', berg: ['#ffffff', '#a9cdec', '#6fc8df'],
    shine: { under: '#a8e8f4', water: '#6fb4e0', strength: 0.75 }, floe: ['#86bdf0', '#4a76b4'],
  },
  crystal: {
    lit: '#4d6fc0', shade: '#23377c', cap: '#8fb4f4', sky: '#3c63a8', berg: ['#9fe6ff', '#5a6fe0', '#5ff0ff'],
    gem: '#8fdcff', gemShade: '#5566d8',
    shine: { under: '#55d0ff', water: '#2c5aa8', strength: 0.6 }, floe: ['#4fb0ee', '#27397f'],
  },
  bay: {
    lit: '#4f837e', shade: '#24494e', cap: '#f2fffa', sky: '#cfe9e0', berg: ['#f4fffb', '#8cc8c0', '#58cdbb'],
    shine: { under: '#9fe8d8', water: '#4fa8a4', strength: 0.65 }, floe: ['#7ccfc4', '#1d6a72'],
  },
  aurora: {
    lit: '#3d5f8a', shade: '#172a4e', cap: '#8fdcc4', sky: '#1f3a5c', berg: ['#bff5e6', '#5a7fc0', '#5df0c0'],
    shine: { under: '#3fd8b0', water: '#1f6a80', strength: 0.55 }, floe: ['#5fbfa8', '#2f3f78'],
  },
  storm: {
    lit: '#98adc2', shade: '#465e78', cap: '#edf4fa', sky: '#b9c8d4', berg: ['#f2f7fb', '#8aa4bb', '#8fb9c9'],
    shine: { under: '#a8d0dc', water: '#6f91aa', strength: 0.7 }, floe: ['#7aa3c6', '#2f4c68'],
  },
  party: {
    lit: '#e79a96', shade: '#7d4f88', cap: '#ffe3cf', sky: '#f4a27a', berg: ['#fff0e2', '#b981ad', '#ff9fb0'],
    shine: { under: '#ffbdb4', water: '#a86a92', strength: 0.65 }, floe: ['#d8a8d8', '#6d4d86'],
  },
});

/** Mountains in the haze behind: [x, half width, height]. */
function range(brush, tone, list, { haze, sharp, seed = 3 }) {
  list.forEach(([x, wide, high], i) => mountain(brush, tone, { x, z: FAR - i * 0.001, wide, high, haze, sharp, seed: i + seed }));
}

/** Round hills in one row: [x, width, height]. */
function hills(brush, tone, list, { z, haze, seed, cap = 0.12, bumps }) {
  return list.map(([x, wide, high], i) => {
    const line = dome(x, wide, high, i + seed, bumps);
    ridge(brush, line, tone, { z: z + i * 0.002, haze, seed: i + seed, soft: true, cap: (_, h) => cap * (h / high) });
    return line;
  });
}

/**
 * The land of each place. `shadow(x, wide, high)` paints its picture in the sea,
 * `glow(part)` adds something soft.
 * What is highest stays low where the sun of the style sheet stands.
 * @type {Record<string, (brush: any, tone: any, shadow: Function, glow: Function) => void>}
 */
const LAND = {
  floe(brush, tone, shadow) {
    range(brush, tone, [[-9.4, 2.4, 1.1], [-6.4, 2.1, 1.5], [-3.8, 1.7, 1.15], [-1.9, 1.5, 1.6], [0.35, 1.7, 1.0], [2.6, 1.9, 1.5], [4.5, 1.4, 1.05], [6.6, 2, 1.65], [9.3, 2.2, 1.3]], { haze: 0.5, sharp: 0.55 });
    [[-9.6, -5.3, 0.62], [-3.9, -1.05, 0.58], [0.8, 2.9, 0.44], [5.4, 9.9, 0.66]].forEach(([x0, x1, high], i) => {
      const line = cliff(x0, x1, high, i + 5);
      const z = NEAR + i * 0.002;
      ridge(brush, line, tone, { z, haze: 0.08, seed: i + 5, cap: () => 0.09 });
      cracks(brush, line, tone, { z, haze: 0.08, seed: i + 5, glow: tone.berg[2] });
      shadow((x0 + x1) / 2, (x1 - x0) / 2, high);
    });
  },
  slide(brush, tone, shadow) {
    hills(brush, tone, [[-7.2, 3.2, 1.55], [-3.9, 2.5, 1.45], [-0.7, 2.1, 0.95], [2.1, 2.8, 1.55], [5, 2, 1.0], [7.9, 3.2, 1.6]], { z: FAR, haze: 0.45, seed: 11, cap: 0.3 });
    const near = hills(brush, tone, [[-5.4, 2.6, 0.9], [-2.05, 1.8, 0.82], [1.3, 2.1, 0.95], [3.75, 1.7, 0.7], [6.4, 2.8, 1.05], [9.6, 2.4, 0.8]], { z: NEAR, haze: 0.08, seed: 17, cap: 0.22 });
    // A slalom of flags down the front of some of them, with the track between.
    [1, 2, 3, 4].forEach((n) => {
      const line = near[n];
      const [x0, x1] = [line[0][0], line[line.length - 1][0]];
      const gates = [[0.44, 0.7], [0.62, 0.44], [0.5, 0.18]].map(([along, high]) => {
        const x = x0 + (x1 - x0) * along;
        return /** @type {[number, number]} */ ([x, heightOn(line, x) * high]);
      });
      const top = x0 + (x1 - x0) * 0.56;
      track(brush, tone, [[top, heightOn(line, top) * 0.93], [gates[0][0] + 0.12, gates[0][1]], [gates[1][0] - 0.12, gates[1][1]], [gates[2][0] + 0.12, gates[2][1]], [gates[2][0], 0.02]], { z: NEAR + 0.025, haze: 0.05 });
      gates.forEach(([x, height], k) => flag(brush, tone, { x, z: NEAR + 0.03, height, side: k % 2 ? -1 : 1, haze: 0.04 }));
      shadow((x0 + x1) / 2, (x1 - x0) / 2, Math.max(...line.map(([, h]) => h)));
    });
  },
  crystal(brush, tone, shadow) {
    range(brush, tone, [[-8.5, 2.2, 1.2], [-5.6, 1.7, 1.55], [-3.1, 1.5, 1.0], [-0.6, 1.6, 1.35], [1.9, 1.5, 0.9], [4.3, 1.6, 1.05], [6.4, 1.8, 1.65], [9.2, 2.2, 1.2]], { haze: 0.35, sharp: 1, seed: 9 });
    // Behind the name on a tablet they are low and faint.
    [[-7.2, 0.9, 0.2], [-4.4, 1.2, 0.12], [-1.75, 1.3, 0.08], [1.4, 1.05, 0.08], [3.6, 0.55, 0.4], [6.2, 1.25, 0.12], [8.4, 0.9, 0.2]].forEach(([x, high, haze], i) => {
      crystals(brush, tone, { x, z: NEAR + i * 0.02, high, haze });
      shadow(x, high * 0.4, high * 0.7);
    });
  },
  bay(brush, tone, shadow) {
    range(brush, tone, [[-7.4, 2.4, 1.6], [-3.6, 2.1, 1.3], [0.1, 1.9, 1.15], [2, 1.7, 1.6], [4.8, 2.2, 1.35], [8.2, 2.4, 1.7]], { haze: 0.55, sharp: 0.75, seed: 21 });
    const rock = (line, i, z = NEAR) => {
      const top = Math.max(...line.map(([, h]) => h));
      // Snow only high up, in ragged streaks.
      ridge(brush, line, tone, { z, haze: 0.02, foot: 0.08, seed: i, cap: (k, h) => (h > top * 0.55 ? (k % 2 ? 0.24 : 0.09) * (h / top) : 0.02) });
      const [x0, x1] = [line[0][0], line[line.length - 1][0]];
      shadow((x0 + x1) / 2, (x1 - x0) / 2, top);
    };
    rock([[-9, 0], [-8.5, 0.95], [-7.7, 1.25], [-7, 0.8], [-6.1, 1.35], [-5.3, 0.6], [-4.9, 0]], 1);
    rock([[-3.4, 0], [-3.05, 0.8], [-2.5, 1.35], [-2.15, 1.1], [-1.7, 1.5], [-1.3, 0.75], [-0.75, 0.55], [-0.45, 0]], 2, NEAR + 0.002);
    rock([[5.5, 0], [5.9, 1.1], [6.6, 1.55], [7.2, 1.1], [7.9, 1.35], [8.8, 0.4], [9.2, 0]], 3);
    glacier(brush, tone, { x: 1.45, z: NEAR + 0.01, high: 1.2, haze: 0.06 });
    rock([[0.15, 0], [0.45, 0.8], [0.75, 1.15], [0.98, 0.9], [1.12, 1.0], [1.28, 0.45], [1.35, 0]], 4, NEAR + 0.02);
    rock([[1.62, 0], [1.75, 0.6], [2.05, 1.05], [2.45, 1.25], [2.95, 0.75], [3.4, 0.95], [3.9, 0.3], [4.2, 0]], 5, NEAR + 0.024);
  },
  aurora(brush, tone, shadow) {
    // Low, so that the northern lights get the room.
    hills(brush, tone, [[-8, 4.4, 0.6], [-3.6, 3.4, 0.46], [0.8, 3.6, 0.62], [4.9, 3.2, 0.42], [8.8, 3.8, 0.62]], { z: FAR, haze: 0.4, seed: 29, cap: 0.07, bumps: 0.09 });
    const near = hills(brush, tone, [[-5.8, 2.8, 0.36], [-1.95, 1.9, 0.34], [1.7, 2.1, 0.42], [4.25, 1.7, 0.24], [6.9, 2.7, 0.44]], { z: NEAR, haze: 0.04, seed: 31, cap: 0.06, bumps: 0.1 });
    for (const line of near) shadow((line[0][0] + line[line.length - 1][0]) / 2, (line[line.length - 1][0] - line[0][0]) / 2, Math.max(...line.map(([, h]) => h)));
  },
  storm(brush, tone, shadow) {
    range(brush, tone, [[-8, 2.4, 1.5], [-4.6, 2, 1.75], [-0.9, 1.9, 1.2], [3, 2.2, 1.55], [6.8, 2.4, 1.8]], { haze: 0.68, sharp: 0.9, seed: 33 });
    // Crags with a ledge, where the snow stays lying: [line, the ledge as x0, x1, height].
    [
      [[[-7.3, 0], [-6.9, 0.6], [-6.15, 0.66], [-5.85, 1.3], [-5.55, 1.05], [-5.2, 1.4], [-4.5, 0]], [-6.9, -6.1, 0.62]],
      [[[-3.3, 0], [-2.95, 0.6], [-2.15, 0.64], [-1.92, 1.3], [-1.72, 1.02], [-1.52, 1.18], [-1.05, 0.35], [-0.7, 0]], [-2.95, -2.1, 0.6]],
      [[[0.65, 0], [1.05, 0.95], [1.28, 0.8], [1.5, 1.35], [1.8, 0.6], [2.55, 0.55], [2.9, 0]], [1.78, 2.55, 0.55]],
      [[[3.5, 0], [3.85, 0.5], [4.6, 0.54], [4.85, 1.0], [5.05, 0.8], [5.45, 0]], [3.85, 4.62, 0.5]],
      [[[6.1, 0], [6.75, 1.0], [7.15, 0.9], [7.65, 1.45], [8.4, 0.6], [9, 0]], null],
    ].forEach(([line, step], i) => {
      const crag = /** @type {[number, number][]} */ (line);
      const z = NEAR + i * 0.004;
      ridge(brush, crag, tone, { z, haze: 0.1, foot: 0.14, seed: i + 41, cap: () => 0.07 });
      if (step) ledge(brush, tone, { x0: step[0], x1: step[1], height: step[2], z: z + 0.002, haze: 0.08, seed: i + 45 });
      const [x0, x1] = [crag[0][0], crag[crag.length - 1][0]];
      shadow((x0 + x1) / 2, (x1 - x0) / 2, Math.max(...crag.map(([, h]) => h)));
    });
  },
  party(brush, tone, shadow, glow) {
    hills(brush, tone, [[-7, 3.2, 1.35], [-3.5, 2.8, 1.1], [0.2, 2.6, 1.4], [3.7, 2.8, 1.15], [7.5, 3.4, 1.55]], { z: FAR, haze: 0.45, seed: 51, cap: 0.2 });
    const near = hills(brush, tone, [[-5.3, 2.3, 0.72], [-1.9, 2.0, 0.78], [1.55, 1.8, 0.68], [3.95, 1.8, 0.5], [6.6, 2.7, 0.82]], { z: NEAR, haze: 0.08, seed: 57, cap: 0.14 });
    // Warm windows: [hill, how far along it, how high up].
    [[0, 0.4, 0.45], [0, 0.6, 0.3], [1, 0.22, 0.42], [1, 0.36, 0.7], [1, 0.52, 0.3], [1, 0.7, 0.55], [2, 0.3, 0.35], [2, 0.5, 0.68], [2, 0.68, 0.4], [3, 0.55, 0.5], [4, 0.3, 0.45], [4, 0.45, 0.72], [4, 0.6, 0.35]]
      .forEach(([n, along, up]) => {
        const line = near[n];
        const x = line[0][0] + (line[line.length - 1][0] - line[0][0]) * along;
        const height = heightOn(line, x) * up;
        lamp(brush, { x, z: NEAR + 0.03, height });
        glow(halo({ x, high: height - 0.02, z: NEAR + 0.04, reach: 0.17, colour: '#ffd36a' }));
      });
    for (const line of near) shadow((line[0][0] + line[line.length - 1][0]) / 2, (line[line.length - 1][0] - line[0][0]) / 2, Math.max(...line.map(([, h]) => h)));
  },
};

/**
 * Icebergs in the water: [x, z, size, a table]. None stands in the lanes of the
 * penguins that swim past (traffic.js), and behind the buttons of a tablet the
 * sea stays quiet.
 */
const BERGS = [
  [-1.75, -4.25, 0.46], [1.5, -4.3, 0.42], [-3.5, -4.15, 0.55, true], [-6.3, -4.1, 0.7], [7.1, -4.1, 0.68, true],
  [8.8, -4.25, 0.55], [-4.6, -0.7, 0.5, true], [6.9, -0.4, 0.5], [7.6, 1.6, 0.65, true],
];

/** The small floes in the foreground: [x, z, size]. */
const FLOES = [
  [-1.5, 3.4, 0.44], [-0.5, 6.6, 0.64], [1.45, 4.7, 0.4], [2.5, 7.4, 0.74], [4.3, 5.4, 0.54], [5.6, 7.9, 0.68],
  [-1.75, 8.6, 0.74], [2.65, 1.5, 0.4], [5.3, 1.9, 0.48], [0.7, 9.4, 0.52], [-3.3, 2.6, 0.55],
];

/** Where a place has clouds: [x, height above the sea, width, units a second]. */
const CLOUDS = [[-1.9, 2.1, 1.4, 0.12], [4.6, 1.8, 1.6, 0.15]];
const CLOUD_COLOURS = { floe: '#ffffff', slide: '#ffffff', bay: '#f4fffb', party: '#ffd2c4' };
/** The veils of the storm do not move: [x, height, width]. */
const VEILS = [[-4.6, 0.62, 2.6], [-1.6, 0.5, 2.2], [1.9, 0.75, 2.6], [5.6, 0.55, 2.4]];

/** Ice this far forward can have a penguin behind it: it is not part of the picture. */
const NEARBY = -3;

/**
 * The coast of a place, ready for its meshes. `land` and `soft` stand still;
 * `ice` bobs; `clouds` drift, and is null in a place without them.
 * @param {string} place
 * @param {{ deep: string, far: string }} sea
 */
export function paintCoast(place, sea) {
  const name = place in LAND ? place : 'floe';
  const tone = COASTS[name];
  const brush = createBrush();
  const near = createBrush();
  const sky = [];
  const veils = [];
  const shine = [];
  let seed = 61;
  const glows = [];
  LAND[name](brush, tone, (x, wide, high) => mirrored(brush, tone, sea, { x, wide: wide * 0.8, high, seed: seed += 1 }), (part) => glows.push(part));
  BERGS.forEach(([x, z, size, table], i) => {
    const to = z > NEARBY ? near : brush;
    // In the grotto the ice in the water is crystal too.
    if (name === 'crystal' && !table) crystals(to, tone, { x, z, high: size * 1.35, haze: 0.12, base: 0.02 });
    else berg(to, shine, tone, { x, z, size, table, seed: i + 41 });
  });
  FLOES.forEach(([x, z, size], i) => floe(near, shine, tone, { x, z, size, seed: i + 71 }));
  if (CLOUD_COLOURS[name]) {
    CLOUDS.forEach(([x, high, wide, speed], i) => sky.push(cloud({ x, high, wide, speed, colour: CLOUD_COLOURS[name], seed: i + 2 })));
  }
  if (name === 'storm') VEILS.forEach(([x, high, wide], i) => veils.push(cloud({ x, high, wide, colour: '#dce6ee', thick: 0.55, seed: i + 9 })));
  return {
    land: brush.geometry(),
    ice: near.geometry(),
    soft: gather([...glows, ...veils, ...shine]),
    clouds: sky.length ? gather(sky) : null,
  };
}
