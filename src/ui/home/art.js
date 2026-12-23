/**
 * @file The drawings of these screens, as SVG nodes: a flag on a floe for a part
 * on the map, a penguin on a solved level, what stands in each place, and the
 * signs on the buttons for the map and the colony. A child who cannot read yet
 * finds the way by these.
 */

import { INK } from '../../shared/colors.js';

const SVG = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string|number>} attributes */
function node(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

/** @param {string} viewBox @param {string} classes @param {Element[]} children */
function picture(viewBox, classes, children) {
  const svg = node('svg', { viewBox, class: classes, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(...children);
  return svg;
}

/** A shape with the ink line of the series. */
const shape = (d, fill, extra = {}) => node('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...extra });
/** A stroke without a fill. */
const line = (d, stroke, width = 2) => node('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const circle = (cx, cy, r, fill, extra = {}) => node('circle', { cx, cy, r, fill, ...extra });

/** A little penguin in a bobble hat, 48 by 48. */
export const penguinSign = () => picture('0 0 48 48', 'home-penguin', [
  shape('M12 30c0-13 5-20 12-20s12 7 12 20-5 15-12 15-12-2-12-15z', '#3b4a6b'),
  shape('M17 31c0-9 3-13 7-13s7 4 7 13-3 12-7 12-7-3-7-12z', '#ffffff', { 'stroke-width': 0 }),
  circle(20, 24, 2, INK), circle(28, 24, 2, INK),
  shape('M20 28l4 5 4-5z', '#ff9d2e', { 'stroke-width': 1.5 }),
  shape('M13 16c1-10 21-10 22 0z', '#ff4f62'),
  circle(24, 5, 3.5, '#ffffff', { stroke: INK, 'stroke-width': 2 }),
  line('M15 46h7M26 46h7', '#ff9d2e', 4),
]);

/** A winding way over the ice: the button for the map. */
export const mapSign = () => picture('0 0 48 48', 'home-sign', [
  line('M14 44c0-10 22-8 22-18S14 20 14 11', INK, 9),
  line('M14 44c0-10 22-8 22-18S14 20 14 11', '#dff4fd', 4),
  circle(14, 9, 6, '#ff6f61', { stroke: INK, 'stroke-width': 2.5 }),
]);

/** Two penguins on an island: the button for the colony. */
export const colonySign = () => picture('0 0 48 48', 'home-sign', [
  shape('M3 37c6-8 36-8 42 0l-6 7H9z', '#eef9ff'),
  shape('M11 34c0-10 3-15 8-15s8 5 8 15z', '#3b4a6b'),
  shape('M16 34c0-6 1-9 3-9s3 3 3 9z', '#ffffff', { 'stroke-width': 0 }),
  shape('M27 36c0-7 2-10 5-10s5 3 5 10z', '#3b4a6b'),
  circle(19, 24, 1.6, '#ffffff'), circle(32, 30, 1.4, '#ffffff'),
]);

/**
 * A small floe with a flag pole on it. The flag flies when the part is finished;
 * before that it lies rolled up at the foot of the pole. Only CSS changes it.
 */
export const flagFloe = () => picture('0 0 48 52', 'home-flag', [
  shape('M3 40c4-5 38-5 42 0l-5 8H8z', '#eef9ff'),
  line('M20 41V6', INK, 4),
  shape('M22 7l22 7-22 9z', '#ff6f61', { class: 'home-flying' }),
  shape('M22 25h4c3 1 3 14 0 15h-4z', '#ff6f61', { class: 'home-furled' }),
  circle(20, 6, 3, '#ffc53d', { stroke: INK, 'stroke-width': 2 }),
]);

/** What stands in each place, 48 by 48. */
const PLACES = {
  floe: () => [
    shape('M5 34c6-7 32-7 38 0l-7 9H12z', '#eef9ff'),
    circle(36, 12, 7, '#ffd84d', { stroke: INK, 'stroke-width': 2 }),
    line('M5 46h10M22 46h10M37 46h6', '#8cc9ea', 3),
  ],
  slide: () => [
    shape('M3 45c14-2 22-30 34-30l8 2v28z', '#ffffff'),
    line('M36 15V4', INK, 3),
    shape('M36 4l10 3-10 4z', '#ff4f62'),
    line('M13 40c8-4 12-16 20-19', '#9bdcf5', 3),
  ],
  crystal: () => [
    shape('M14 44L8 24l8-12 7 14-2 18z', '#8fb7ff'),
    shape('M23 44l1-28 8-12 7 16-6 24z', '#aee6ff'),
    shape('M34 44l4-18 7 6-3 12z', '#8fb7ff'),
    line('M4 45h40', INK, 3),
  ],
  bay: () => [
    shape('M24 34c-2-10-14-10-19-18 10-1 17 3 19 8 2-5 9-9 19-8-5 8-17 8-19 18z', '#4f7fa0'),
    line('M3 41c6-4 9 4 15 0s9 4 15 0 9 4 12 1', '#5cc3cf', 4),
  ],
  aurora: () => [
    line('M4 22c10-14 16 6 26-6s10-6 14-2', '#5de6a8', 7),
    line('M4 34c10-10 18 6 28-4s8-4 12-2', '#b58cff', 6),
    circle(12, 7, 2, '#ffffff'), circle(36, 6, 2.4, '#ffffff'), circle(24, 42, 1.8, '#ffffff'),
  ],
  storm: () => [
    line('M24 8v7', INK, 3),
    shape('M15 16h18l-2 22H17z', '#ffd84d'),
    shape('M14 14h20v5H14zM15 37h18v5H15z', '#425e66'),
    circle(7, 12, 2.5, '#ffffff'), circle(41, 20, 2.5, '#ffffff'), circle(9, 34, 2, '#ffffff'), circle(40, 40, 2, '#ffffff'),
  ],
  party: () => [
    line('M3 10c12 10 30 10 42 0', INK, 2.5),
    shape('M8 13l7 3-6 9z', '#ff4f62'),
    shape('M20 18h8l-4 11z', '#ffc62e'),
    shape('M33 16l7-3-1 12z', '#2a9be6'),
    shape('M14 45c0-8 4-12 10-12s10 4 10 12z', '#3b4a6b'),
    circle(24, 40, 2.6, '#ff9d2e'),
  ],
};

/** @param {import('../../contracts.js').PlaceName} place @param {string} [extra] class names */
export const placeSign = (place, extra = '') => picture('0 0 48 48', `home-grows ${extra}`.trim(), PLACES[place]());

/**
 * A piece of one row of the way, from a point of the row to a later one. It
 * stretches with its row, which cuts off what goes past its edges.
 * @param {number[]} across where the whole row is, 0 to 100 from the left, at even
 *   steps upward: one step below the bottom edge to one above the top, so that rows meet
 * @param {{from?: number, to?: number, lit?: boolean}} [piece] the points it runs
 *   between, both included
 */
export function way(across, { from = 0, to = across.length - 1, lit = false } = {}) {
  const step = 100 / (across.length - 3);
  const point = (k) => `${across[k].toFixed(1)} ${(100 - (k - 1) * step).toFixed(1)}`;
  const d = Array.from({ length: to - from + 1 }, (_, i) => `${i ? 'L' : 'M'}${point(from + i)}`).join(' ');
  const stretch = { d, fill: 'none', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const svg = picture('0 0 100 100', lit ? 'home-path is-lit' : 'home-path', [
    node('path', { ...stretch, class: 'home-path-edge' }),
    node('path', { ...stretch, class: 'home-path-snow' }),
    node('path', { ...stretch, class: 'home-path-middle' }),
  ]);
  svg.setAttribute('preserveAspectRatio', 'none');
  return svg;
}
