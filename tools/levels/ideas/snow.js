/** @file Fresh snow in the level tools. */
import { withoutFloor } from '../letters.js';
import { rect } from '../svg.js';
import { onFloor, spotsWith } from './place.js';

/** @type {import('./index.js').ToolIdea} */
export const snow = {
  name: 'snow',
  part: 3,
  phase: 'floor',
  uses: (level) => !!level.floor?.join('').includes('~'),
  without: (level) => [withoutFloor(level, '~')],
  put: (board, R) => onFloor(board, '~', 1 + Math.floor(R() * 2), R),
  draw: (level, geo) => ({
    under: spotsWith(level, '~').map((spot) => {
      const [x, y] = geo.at(spot);
      return rect(x - 0.44, y - 0.44, 0.88, 0.88, 'rx="0.4" fill="#fff" stroke="#8fcbe6" stroke-width="0.05" stroke-dasharray="0.12 0.08"');
    }).join(''),
  }),
};
