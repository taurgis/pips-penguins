/** @file Small SVG parts, in spots: x to the right, y down. */

export const INK = '#173f45';
const n = (/** @type {number} */ v) => Math.round(v * 1000) / 1000;
const xml = (/** @type {string} */ words) => String(words).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const circle = (x, y, r, look) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${look}/>`;
export const ellipse = (x, y, rx, ry, look) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" ${look}/>`;
export const rect = (x, y, w, h, look) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${look}/>`;
export const line = (/** @type {[number, number][]} */ points, look) =>
  `<polyline points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${look}/>`;
export const shape = (/** @type {[number, number][]} */ points, look) =>
  `<polygon points="${points.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" stroke-linejoin="round" ${look}/>`;
export const text = (x, y, size, words, look = `fill="${INK}"`) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" text-anchor="middle" font-family="sans-serif" ${look}>${xml(words)}</text>`;
