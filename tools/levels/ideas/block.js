/** @file The ice block in the level tools. */
import { withoutFloor } from '../letters.js';
import { rect } from '../svg.js';
import { onFloor, spotsWith } from './place.js';

/** @type {import('./index.js').ToolIdea} */
export const block = {
  name: 'block',
  part: 4,
  phase: 'floor',
  uses: (level) => !!level.floor?.join('').includes('#'),
  without: (level) => [withoutFloor(level, '#')],
  put: (board, R) => onFloor(board, '#', 1 + Math.floor(R() * 2), R, { corners: false }),
  draw: (level, geo) => ({
    under: spotsWith(level, '#').map((spot) => {
      const [x, y] = geo.at(spot);
      return rect(x - 0.42, y - 0.42, 0.84, 0.84, 'rx="0.08" fill="#6cb4dc" stroke="#2a7fb0" stroke-width="0.06"')
        + rect(x - 0.2, y - 0.24, 0.4, 0.36, 'rx="0.05" fill="#a8d8f0"');
    }).join(''),
  }),
};
