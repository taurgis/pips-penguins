/**
 * @file The eight treasures as drawings for the card after a level, as SVG nodes. Each has a shape
 * of its own, so that they are told apart without colour. On the island they stand in 3D
 * (render/stage/colony-treasures.js).
 */

import { INK } from '../../shared/colors.js';

const SVG = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string|number>} attributes */
function node(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

const line = { stroke: INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
/** A shape with the ink line of the series. */
const shape = (d, fill, extra = {}) => node('path', { d, fill, ...line, ...extra });
const stroke = (d, colour = INK, width = 2.4) => node('path', { d, fill: 'none', ...line, stroke: colour, 'stroke-width': width });
const dot = (cx, cy, r, fill, extra = {}) => node('circle', { cx, cy, r, fill, ...line, ...extra });

const DRAWINGS = {
  // An igloo with its blocks and a round door.
  shortest: () => [
    shape('M6 52c0-22 11-34 26-34s26 12 26 34z', '#f4fbff'),
    stroke('M9 40h46M15 29h34M22 29v11M42 29v11M32 18v11M17 40v12M47 40v12', '#7fb3d0', 1.8),
    shape('M23 52v-7c0-6 4-10 9-10s9 4 9 10v7z', '#ffc53d'),
  ],
  // A snow penguin: two balls of snow, a carrot bill and stick flippers.
  own: () => [
    dot(32, 43, 15, '#f4fbff'), dot(32, 21, 11, '#f4fbff'),
    dot(28, 19, 1.6, INK, { 'stroke-width': 0 }), dot(36, 19, 1.6, INK, { 'stroke-width': 0 }),
    shape('M28 23l4 7 4-7z', '#ff9d2e', { 'stroke-width': 1.8 }),
    stroke('M18 38 7 46M46 38l11 8', '#8a6248', 3),
  ],
  // An ice slide with its steps and a ball on the way down.
  chain: () => [
    shape('M14 56V14h10c6 24 18 36 36 38v4z', '#a9dcf1'),
    stroke('M14 24H5v32M5 34h9M5 45h9'),
    dot(34, 32, 6, '#ffffff'),
  ],
  // A string of three lamps of three shapes between two posts.
  crowd: () => [
    stroke('M7 54V16M57 54V16', '#8a6248', 4),
    stroke('M7 18c14 14 36 14 50 0'),
    dot(19, 33, 5.5, '#ff6f61'), shape('M32 30l6 7-6 7-6-7z', '#ffc53d'), shape('M41 29h10l-2 10h-6z', '#8fd0c2'),
  ],
  // A sledge with two seats on its runners.
  double: () => [
    stroke('M6 48h44c8 0 9-10 3-12', '#8a6248', 3.6),
    stroke('M14 48V38M42 48V38', '#8a6248', 3),
    shape('M8 34h42v6H8z', '#c98d54'),
    shape('M10 34v-12c8 0 11 4 11 12zM30 34v-12c8 0 11 4 11 12z', '#ff6f61'),
  ],
  // A pennant on a pole in a heap of snow.
  pip: () => [
    stroke('M18 54V8', '#8a6248', 4),
    shape('M20 9c10 0 14 8 34 7-9 6-11 8-8 15-10 1-18-5-26-4z', '#ff8b3d'),
    shape('M8 57c2-8 18-8 21 0z', '#f4fbff'),
  ],
  // A star of ice with six arms.
  straight: () => [
    shape('M32 5l6 17 17-4-11 14 11 14-17-4-6 17-6-17-17 4 11-14-11-14 17 4z', '#cdefff'),
    shape('M32 23l8 9-8 9-8-9z', '#ffffff', { 'stroke-width': 1.8 }),
  ],
  // A lantern with a flame inside and a ring to carry it.
  onward: () => [
    stroke('M25 13c0-10 14-10 14 0'),
    shape('M19 14h26l-3 8H22z', '#425e66'),
    shape('M21 22h22l3 26H18z', '#ffe9a3'),
    shape('M32 29c7 8 6 14 0 14s-7-6 0-14z', '#ff8b3d', { 'stroke-width': 1.8 }),
    shape('M15 48h34v8H15z', '#425e66'),
  ],
};

/** @param {string} feat a name of core/feats.js @returns {Element} */
export function treasureArt(feat) {
  const svg = node('svg', { viewBox: '0 0 64 64', class: `treasure-art treasure-art--${feat}`, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(...(DRAWINGS[feat] ?? DRAWINGS.straight)());
  return svg;
}
