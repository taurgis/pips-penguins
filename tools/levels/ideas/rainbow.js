/** @file The rainbow hat in the level tools. */
import { HAT_LETTERS, STAR, whoOf, withWho } from '../letters.js';
import { circle } from '../svg.js';
import { shuffled } from '../rng.js';

/** In these roles it is enough that the hat is seen to help two equal ones. */
const EASY = ['show', 'use', 'twist', 'breather', 'feast'];

/** Whether a row of the plan holds the rainbow hat together with two ordinary ones. */
const helps = (/** @type {import('../../../src/contracts.js').Level} */ level, turns, crew) => turns.some((turn) =>
  turn.links.some((link, k) => {
    const spots = k ? turn.links[k - 1].state.spots : swapped(turn.before.spots, turn.move);
    return link.rows.some((row) => {
      const hats = row.map((spot) => crew[spots[spot]].hat);
      return hats.includes('rainbow') && hats.filter((hat) => hat !== 'rainbow').length >= 2;
    });
  }));

function swapped(spots, { a, b }) {
  const next = spots.slice();
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** @type {import('./index.js').ToolIdea} */
export const rainbow = {
  name: 'rainbow',
  part: 12,
  phase: 'penguin',
  uses: (level) => whoOf(level).includes(STAR),
  // with each ordinary hat in its place: the rainbow hat counts when none of them does the same
  without: (level) => HAT_LETTERS.filter((hat) => whoOf(level).includes(hat))
    .map((hat) => withWho(level, (letter) => (letter === STAR ? hat : letter))),
  seen: (level, turns, crew) => EASY.includes(level.role) && helps(level, turns, crew),
  put(board, R) {
    if (board.cells.some((cell) => cell.who === STAR)) return true;
    const [cell] = shuffled(board.cells.filter((one) => one.dealt && !one.ice), R);
    if (cell) cell.who = STAR;
    return !!cell;
  },
  draw: (_level, geo, state, { crew }) => ({
    over: crew.map((figure, id) => {
      const spot = state.spots.indexOf(id);
      if (figure.hat !== 'rainbow' || spot < 0) return '';
      const [x, y] = geo.at(spot);
      return circle(x, y - 0.08, 0.2, 'fill="#fff" stroke="#9a6cf0" stroke-width="0.11"');
    }).join(''),
  }),
};
