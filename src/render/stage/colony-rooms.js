/**
 * @file How much room each guest takes on Pip's island, as plain numbers in its
 * own units, its place at [0, 0]: `[x0, x1, z0, z1, top]`. `own` is the guest
 * as it stands; `reach` is all that it and its things ever cover while it lives
 * and does its own thing; `way` is what shows of it on its way in; `shore` is
 * where the land begins beside an arriving guest, or null when it comes over the
 * ice. Measured on the meshes: tests/render/stage/colony-room.test.js holds them
 * to it and prints a line that no longer fits.
 */

/** @typedef {readonly [number, number, number, number, number]} Box */
/** @typedef {{ own: Box, reach: Box, way: Box, shore: number|null }} Room */

/** @type {Readonly<Record<string, Room>>} */
export const ROOMS = Object.freeze({
  gentoo: {
    own: [-0.34, 0.34, -0.42, 0.36, 1.03], reach: [-0.82, 0.82, -0.42, 0.42, 1.06],
    way: [-1.85, 0.36, -0.52, 0.8, 1.08], shore: -0.62,
  },
  rockhopper: {
    own: [-0.34, 0.34, -0.29, 0.27, 0.8], reach: [-0.73, 0.73, -0.39, 0.39, 1.3],
    way: [-1.32, 0.35, -0.4, 0.6, 0.87], shore: -0.43,
  },
  adelie: {
    own: [-0.3, 0.3, -0.39, 0.29, 0.89], reach: [-0.76, 0.77, -1.07, 0.46, 0.92],
    way: [-1.64, 0.31, -0.46, 0.7, 0.94], shore: -0.59,
  },
  king: {
    own: [-0.35, 0.35, -0.36, 0.45, 1.2], reach: [-0.56, 0.56, -0.37, 0.52, 1.36],
    way: [-2.03, 0.44, -0.55, 0.9, 1.29], shore: -0.75,
  },
  little: {
    own: [-0.2, 0.2, -0.2, 0.29, 0.54], reach: [-0.37, 0.37, -0.66, 0.29, 0.75],
    way: [-0.86, 0.29, -0.3, 0.41, 0.54], shore: -0.14,
  },
  macaroni: {
    own: [-0.33, 0.33, -0.35, 0.35, 0.97], reach: [-0.52, 0.52, -0.42, 0.62, 1.02],
    way: [-1.62, 0.38, -0.49, 0.75, 1.07], shore: -0.55,
  },
  chinstrap: {
    own: [-0.32, 0.32, -0.36, 0.31, 0.93], reach: [-0.49, 1.04, -0.45, 0.45, 1.21],
    way: [-1.64, 0.32, -0.48, 0.74, 0.99], shore: -0.59,
  },
  african: {
    own: [-0.31, 0.31, -0.29, 0.29, 0.85], reach: [-0.45, 0.45, -0.31, 0.31, 0.9],
    way: [-1.45, 0.29, -0.43, 0.66, 0.91], shore: -0.51,
  },
  seaElephant: {
    own: [-0.84, 0.63, -0.84, 0.75, 0.93], reach: [-0.85, 0.73, -0.85, 0.76, 1.31],
    way: [-1.71, 0.89, -0.85, 0.79, 1.07], shore: -0.45,
  },
  humboldt: {
    own: [-0.32, 0.32, -0.34, 0.41, 0.94], reach: [-0.54, 0.54, -0.34, 0.43, 0.98],
    way: [-1.62, 0.4, -0.49, 0.74, 0.99], shore: -0.5,
  },
  magellanic: {
    own: [-0.32, 0.32, -0.35, 0.33, 0.94], reach: [-0.49, 1.16, -0.42, 0.59, 0.97],
    way: [-1.63, 0.33, -0.49, 0.74, 0.99], shore: -0.57,
  },
  royal: {
    own: [-0.36, 0.36, -0.38, 0.37, 0.97], reach: [-0.49, 0.48, -0.38, 0.73, 1.02],
    way: [-1.71, 0.37, -0.51, 0.78, 1.02], shore: -0.56,
  },
  yellowEyed: {
    own: [-0.33, 0.33, -0.37, 0.4, 0.99], reach: [-0.51, 1.16, -0.92, 0.41, 1.06],
    way: [-1.75, 0.4, -0.5, 0.78, 1.05], shore: -0.56,
  },
  fiordland: {
    own: [-0.3, 0.3, -0.31, 0.31, 0.83], reach: [-0.75, 0.45, -0.56, 0.51, 0.86],
    way: [-1.45, 0.31, -0.44, 0.67, 0.88], shore: -0.47,
  },
  snares: {
    own: [-0.29, 0.29, -0.31, 0.32, 0.83], reach: [-0.37, 0.94, -0.44, 0.44, 1.13],
    way: [-1.46, 0.32, -0.44, 0.67, 0.89], shore: -0.47,
  },
  erectCrested: {
    own: [-0.3, 0.3, -0.32, 0.33, 0.97], reach: [-0.69, 0.61, -0.42, 0.35, 1.01],
    way: [-1.55, 0.33, -0.46, 0.7, 1.05], shore: -0.52,
  },
  galapagos: {
    own: [-0.25, 0.25, -0.26, 0.28, 0.71], reach: [-0.66, 0.61, -0.33, 0.47, 1.04],
    way: [-1.22, 0.28, -0.37, 0.56, 0.74], shore: -0.36,
  },
  northernRockhopper: {
    own: [-0.28, 0.28, -0.29, 0.29, 0.83], reach: [-0.45, 0.45, -0.32, 0.38, 1],
    way: [-1.39, 0.29, -0.42, 0.63, 0.89], shore: -0.46,
  },
  chicks: {
    own: [-0.64, 0.63, -0.53, 0.54, 0.59], reach: [-0.8, 0.78, -0.56, 0.56, 0.6],
    way: [-0.67, 0.66, -1.5, 0.54, 0.6], shore: null,
  },
  emperor: {
    own: [-0.45, 0.45, -0.48, 0.6, 1.38], reach: [-0.57, 0.57, -0.49, 0.6, 1.42],
    way: [-2.4, 0.47, -0.67, 1.07, 1.47], shore: -0.93,
  },
});
