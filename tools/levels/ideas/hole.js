/** @file The hole in the level tools. */
import { withoutFloor } from '../letters.js';
import { circle } from '../svg.js';
import { onFloor, spotsWith } from './place.js';

/** @type {import('./index.js').ToolIdea} */
export const hole = {
  name: 'hole',
  part: 10,
  phase: 'floor',
  uses: (level) => !!level.floor?.join('').includes('o'),
  // the one too many then has nowhere to go, so this idea always counts where the level is right
  without: (level) => [withoutFloor(level, 'o')],
  put: (board, R) => onFloor(board, 'o', 1, R),
  draw: (level, geo) => ({
    under: spotsWith(level, 'o').map((spot) => {
      const [x, y] = geo.at(spot);
      return circle(x, y, 0.4, 'fill="#15608f" stroke="#fff" stroke-width="0.09"');
    }).join(''),
  }),
};
