/** @file Frozen penguins in the level tools. */
import { isFrozenLetter, whoOf, withWho } from '../letters.js';
import { shuffled } from '../rng.js';
import { rect } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const frozen = {
  name: 'frozen',
  part: 6,
  phase: 'penguin',
  uses: (level) => whoOf(level).some(isFrozenLetter),
  without: (level) => [withWho(level, (letter) => (isFrozenLetter(letter) ? letter.toLowerCase() : letter))],
  put(board, R) {
    if (board.cells.some((cell) => cell.ice)) return true;
    const free = shuffled(board.cells.filter((cell) => cell.dealt && cell.who !== '*'), R);
    const chosen = free.slice(0, 1 + Math.floor(R() * 2));
    for (const cell of chosen) cell.ice = true;
    return chosen.length > 0;
  },
  draw: (level, geo, state) => ({
    over: state.ice.map((id) => {
      const spot = state.spots.indexOf(id);
      if (spot < 0) return '';
      const [x, y] = geo.at(spot);
      return rect(x - 0.45, y - 0.45, 0.9, 0.9, 'rx="0.1" fill="#bfe6fa" fill-opacity="0.55" stroke="#2a7fb0" stroke-width="0.07"');
    }).join(''),
  }),
};
