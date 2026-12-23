/** @file The sea elephant in the level tools. */
import { ELEPHANT, whoOf, withWho } from '../letters.js';
import { ellipse, text } from '../svg.js';
import { asThing } from './place.js';

/** @type {import('./index.js').ToolIdea} */
export const elephant = {
  name: 'elephant',
  part: 9,
  phase: 'thing',
  uses: (level) => whoOf(level).includes(ELEPHANT),
  without: (level) => [withWho(level, (letter) => (letter === ELEPHANT ? '.' : letter))],
  put: (board, R) => asThing(board, ELEPHANT, R),
  draw: (_level, geo, state, { crew }) => ({
    over: crew.map((figure, id) => {
      const spot = state.spots.indexOf(id);
      if (figure.kind !== 'elephant' || spot < 0) return '';
      const [x, y] = geo.at(spot);
      return ellipse(x, y, 0.43, 0.34, 'fill="#a98f86" stroke="#173f45" stroke-width="0.06"') + text(x, y + 0.12, 0.3, 'z', 'fill="#fff"');
    }).join(''),
  }),
};
