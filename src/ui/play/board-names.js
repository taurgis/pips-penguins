/**
 * @file Every place on the floe, and Pip where he can walk, with a name for the buttons over the
 * board (app/board-stops.js). A name says where it is and what a child can see there, never what
 * would solve the level.
 */

import { registerMessages, t } from '../../i18n/index.js';
import messages from './board-messages.js';

registerMessages('board', messages);

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {{ id: string, x: number, y: number, name: string }} BoardStop */

const list = (/** @type {string[]} */ words) => words.join(t('board.list'));
const widthOf = (/** @type {Level} */ level) => level.rows[0].length;
const floorOf = (/** @type {Level} */ level) => level.floor?.join('') ?? '';

/** What stands or lies on a spot. @param {Level} level @param {State} state @param {readonly Figure[]} crew @param {number} spot */
function thing(level, state, crew, spot) {
  const floor = floorOf(level)[spot];
  if (floor === '#') return t('board.block');
  if (floor === 'o') return t('board.hole');
  const id = state.spots[spot];
  if (id === null) return floor === '~' ? list([t('board.empty'), t('board.snow')]) : t('board.empty');
  const { kind, hat } = crew[id];
  if (kind === 'elephant') return t('board.elephant');
  if (kind === 'basket') {
    return level.goal ? list([t('board.basket'), t(level.goal === 'left' ? 'board.goalLeft' : 'board.goalRight')]) : t('board.basket');
  }
  const words = [t(`board.hat.${hat}`)];
  if (state.ice.includes(id)) words.push(t('board.frozen'));
  if (floor === '~') words.push(t('board.snow'));
  return list(words);
}

/** "Row 2, column 3", and which floe where there are two. @param {Level} level @param {number} spot */
function where(level, spot) {
  const width = widthOf(level);
  const half = level.floes ? width / 2 : width;
  const column = spot % width;
  const place = t('board.where', { row: Math.floor(spot / width) + 1, col: (column % half) + 1 });
  return level.floes ? list([t(column < half ? 'board.floeLeft' : 'board.floeRight'), place]) : place;
}

/**
 * @param {Object} now
 * @param {Level} now.level
 * @param {State} now.state
 * @param {readonly Figure[]} now.crew
 * @param {number|null} now.picked the penguin that waits for its neighbour
 * @param {(what: Target) => { x: number, y: number }} now.at where a place is on the screen
 * @returns {BoardStop[]} row by row from the back, then Pip
 */
export function boardStops({ level, state, crew, picked, at }) {
  const floor = floorOf(level);
  const stops = state.spots.flatMap((_, spot) => {
    if (floor[spot] === 'x') return [];
    const what = spot === picked ? list([thing(level, state, crew, spot), t('board.picked')]) : thing(level, state, crew, spot);
    return [{ id: `spot-${spot}`, ...at({ spot }), name: t('board.stop', { where: where(level, spot), what }) }];
  });
  if (level.pip && state.pip) {
    stops.push({ id: 'pip', ...at({ pip: state.pip }), name: t(state.pip === 'left' ? 'board.pipRight' : 'board.pipLeft') });
  }
  return stops;
}

/** A penguin was picked. @param {Level} level @param {State} state @param {readonly Figure[]} crew @param {number} spot */
export const chose = (level, state, crew, spot) => t('board.chose', { what: thing(level, state, crew, spot) });

/** Pip has walked. @param {'left'|'right'} side */
export const walked = (side) => t(side === 'left' ? 'board.pipNowLeft' : 'board.pipNowRight');

/** What a swap brought, in words: who dived, how the floe lies now, who is left.
 *  @param {Turn} turn @param {readonly Figure[]} crew */
export function happened(turn, crew) {
  const said = [];
  const dived = turn.links.flatMap((link) => [...link.out.map(({ id }) => id), ...link.slides.filter((slide) => slide.gone).map(({ id }) => id)]);
  const penguins = dived.filter((id) => crew[id].kind === 'penguin');
  if (penguins.length) said.push(t('board.dived', { who: list(penguins.map((id) => t(`board.hat.${crew[id].hat}`))) }));
  const thawed = turn.links.reduce((sum, link) => sum + link.thaw.length, 0);
  if (thawed) said.push(t('board.thawed', { n: thawed }));
  const last = turn.links.at(-1);
  if (last) {
    const tips = last.tips.map((tip) => t(`board.tip.${tip ?? 'level'}`));
    said.push(tips.length > 1
      ? list([`${t('board.floeLeft')}: ${tips[0]}`, `${t('board.floeRight')}: ${tips[1]}`])
      : tips[0]);
  }
  const left = turn.state.spots.filter((id) => id !== null && crew[id].kind === 'penguin').length;
  said.push(t('board.left', { n: left }));
  return said.join(t('board.join'));
}
