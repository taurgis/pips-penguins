/**
 * @file Pictures of levels as SVG: the floe seen from above, the back row on top, with the hats in
 * their shapes, the swaps of the plan and which way the floe leans. What an idea adds is drawn by
 * its own file (`draw`).
 */
import { crewOf, readLevel } from '../../src/core/board.js';
import { start } from '../../src/core/rules.js';
import { partOf } from '../../src/shared/campaign.js';
import { floorOf } from './letters.js';
import { toolIdeasOf } from './ideas/index.js';
import { play } from './play.js';
import { circle, INK, line, rect, shape, text } from './svg.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').State} State */
/** @typedef {{ at(spot: number): [number, number], left: number, right: number, top: number,
 *             bottom: number, middle: number }} Geo the middle of each spot and the edges */

/** One board in a frame, in spots. */
const FRAME = { w: 8.4, h: 7.4, head: 1.1, foot: 0.6 };
const RED = '#c8102e';

/** @returns {Geo} */
function geoOf(/** @type {Level} */ level) {
  const { width, height } = readLevel(level);
  const gap = level.floes ? 0.6 : 0;
  const left = (FRAME.w - width - gap) / 2;
  const top = (FRAME.h - height) / 2;
  return {
    at: (spot) => {
      const column = spot % width;
      return [left + column + 0.5 + (level.floes && column >= width / 2 ? gap : 0), top + Math.floor(spot / width) + 0.5];
    },
    left, right: left + width + gap, top, bottom: top + height, middle: top + height / 2,
  };
}

/** The hats: each a shape of its own, so that the picture reads in grey too. */
const HATS = {
  bobble: (x, y) => circle(x, y - 0.12, 0.2, `fill="#ff4f62" stroke="${INK}" stroke-width="0.04"`) + circle(x, y - 0.34, 0.07, 'fill="#fff"'),
  party: (x, y) => shape([[x - 0.22, y + 0.02], [x, y - 0.42], [x + 0.22, y + 0.02]], `fill="#ffc62e" stroke="${INK}" stroke-width="0.04"`),
  muffs: (x, y) => line([[x - 0.18, y - 0.14], [x, y - 0.32], [x + 0.18, y - 0.14]], 'stroke="#2a9be6" stroke-width="0.07"')
    + circle(x - 0.19, y - 0.08, 0.12, 'fill="#2a9be6"') + circle(x + 0.19, y - 0.08, 0.12, 'fill="#2a9be6"'),
  top: (x, y) => rect(x - 0.16, y - 0.4, 0.32, 0.36, 'fill="#3fae5c"') + rect(x - 0.25, y - 0.08, 0.5, 0.08, 'fill="#3fae5c"'),
  rainbow: () => '',
};

function ice(/** @type {Level} */ level, /** @type {Geo} */ geo) {
  const { width } = readLevel(level);
  return floorOf(level).map((floor, spot) => {
    if (floor === 'x') return '';
    const [x, y] = geo.at(spot);
    const middle = !level.floes && width % 2 && spot % width === (width - 1) / 2;
    return rect(x - 0.48, y - 0.48, 0.96, 0.96, `rx="0.12" fill="${middle ? '#c4e6f3' : '#e4f4fa'}" stroke="#b7dcec" stroke-width="0.03"`);
  }).join('');
}

function penguins(/** @type {Geo} */ geo, /** @type {State} */ state, /** @type {readonly any[]} */ crew) {
  return state.spots.map((id, spot) => {
    if (id == null || crew[id].kind !== 'penguin') return '';
    const [x, y] = geo.at(spot);
    return circle(x, y + 0.12, 0.27, `fill="${INK}"`) + circle(x, y + 0.2, 0.16, 'fill="#fff"')
      + HATS[/** @type {keyof typeof HATS} */ (crew[id].hat)](x, y);
  }).join('');
}

/** A swap as a line with a dot at both ends. */
function swapMark(/** @type {Geo} */ geo, /** @type {{ a: number, b: number }} */ move, number = '') {
  const [a, b] = [geo.at(move.a), geo.at(move.b)];
  const mid = /** @type {[number, number]} */ ([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  return `<g opacity="0.85">${line([a, b], `stroke="${RED}" stroke-width="0.1"`)}${circle(a[0], a[1], 0.1, `fill="${RED}"`)}${circle(b[0], b[1], 0.1, `fill="${RED}"`)}${
    number ? circle(mid[0], mid[1], 0.22, `fill="${RED}"`) + text(mid[0], mid[1] + 0.11, 0.3, number, 'fill="#fff"') : ''}</g>`;
}

const ARROWS = { left: '◀', right: '▶', back: '▲', front: '▼' };

/** One board in one position. `over`: what is drawn on top of it. */
function board(/** @type {Level} */ level, /** @type {State} */ state, over = '') {
  const geo = geoOf(level);
  const crew = crewOf(level);
  const drawn = toolIdeasOf(level).map((idea) => idea.draw?.(level, geo, state, { crew }) ?? {});
  return [
    rect(0, 0, FRAME.w, FRAME.h, 'fill="#3f93b8"'),
    ice(level, geo),
    ...drawn.map((part) => part.under ?? ''),
    penguins(geo, state, crew),
    ...drawn.map((part) => part.over ?? ''),
    over,
  ].join('');
}

/** Boards side by side, each with a line above and one below. */
function sheet(/** @type {{ body: string, head: string, foot: string }[]} */ frames, columns = Math.min(5, frames.length)) {
  const size = frames.length > 1 ? 34 : 56;
  const bare = frames.every((frame) => !frame.head && !frame.foot);
  const [head, foot] = bare ? [0, 0] : [FRAME.head, FRAME.foot];
  const w = FRAME.w + 0.25;
  const h = FRAME.h + head + foot + 0.25;
  const rows = Math.ceil(frames.length / columns);
  const inner = frames.map((frame, i) => `<svg x="${(i % columns) * w}" y="${Math.floor(i / columns) * h}" width="${FRAME.w}" height="${h}" viewBox="0 ${-head} ${FRAME.w} ${h}">${frame.body}`
    + `${text(FRAME.w / 2, -0.4, 0.46, frame.head)}${text(FRAME.w / 2, FRAME.h + 0.45, 0.36, frame.foot)}</svg>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(columns * w * size)}" height="${Math.round(rows * h * size)}" viewBox="0 0 ${columns * w} ${rows * h}"><rect width="100%" height="100%" fill="#fff"/>${inner.join('')}</svg>\n`;
}

const title = (/** @type {Level} */ level) => {
  const ideas = toolIdeasOf(level).map((idea) => idea.name).join(' + ');
  return `${level.id} · part ${partOf(level.id)} · ${level.role} ${'●'.repeat(level.dots)}${ideas ? ` · ${ideas}` : ''}`;
};
const moveText = (/** @type {{ a: number, b: number, pip?: string }} */ move) => `${move.a}↔${move.b}${move.pip ? ` Pip ${move.pip}` : ''}`;

/**
 * One level: the start, and for every step of its plan who dives and which way the floe leans.
 * @param {Level} level @param {{ bare?: boolean }} [options] `bare`: the start alone
 */
export function stepsOf(level, { bare = false } = {}) {
  if (bare) return sheet([{ body: board(level, start(level)), head: '', foot: '' }]);
  const geo = geoOf(level);
  const { turns, at } = play(level, level.plan);
  const frames = [{ body: board(level, start(level)), head: title(level), foot: at === 0 ? 'the first move is not allowed' : '' }];
  turns.forEach((turn, i) => {
    turn.links.forEach((link, k) => {
      const before = k ? turn.links[k - 1].state : { ...turn.before, pip: link.state.pip };
      const spots = before.spots.slice();
      if (!k) [spots[turn.move.a], spots[turn.move.b]] = [spots[turn.move.b], spots[turn.move.a]];
      const rings = link.out.map(({ spot }) => {
        const [x, y] = geo.at(spot);
        return circle(x, y, 0.45, `fill="none" stroke="${RED}" stroke-width="0.08"`);
      }).join('');
      const tips = link.tips.map((tip, f) => `${link.tips.length > 1 ? `floe ${f + 1} ` : ''}${tip ? ARROWS[tip] : `level${link.held[f] ? ` (${link.held[f]})` : ''}`}`).join('  ');
      frames.push({
        body: board(level, { ...before, spots }, (k ? '' : swapMark(geo, turn.move)) + rings),
        head: k ? `${i + 1}: and on (${k + 1})` : `${i + 1}: ${moveText(turn.move)}`,
        foot: `floe ${tips}`,
      });
    });
  });
  const last = turns.at(-1)?.state ?? start(level);
  frames.push({ body: board(level, last), head: turns.at(-1)?.won ? 'solved' : 'after the plan', foot: '' });
  return sheet(frames);
}

/**
 * Several levels side by side, each with the swaps of its plan numbered.
 * @param {Level[]} levels @param {{ bare?: boolean, captions?: string[] }} [options]
 */
export function sheetOf(levels, { bare = false, captions = [] } = {}) {
  return sheet(levels.map((level, i) => {
    const geo = geoOf(level);
    return {
      body: board(level, start(level), bare ? '' : level.plan.map((move, k) => swapMark(geo, move, `${k + 1}`)).join('')),
      head: bare ? '' : captions[i] ?? title(level),
      foot: bare ? '' : level.plan.map(moveText).join('  '),
    };
  }));
}
