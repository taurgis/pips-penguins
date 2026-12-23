/** @file The fish basket in the level tools. */
import { BASKET, whoOf, withWho } from '../letters.js';
import { rect, text } from '../svg.js';
import { asThing } from './place.js';

/** @type {import('./index.js').ToolIdea} */
export const basket = {
  name: 'basket',
  part: 14,
  phase: 'thing',
  uses: (level) => whoOf(level).includes(BASKET) || !!level.goal,
  without: ({ goal: _, ...level }) => [withWho(level, (letter) => (letter === BASKET ? '.' : letter))],
  put(board, R) {
    board.goal ??= R() < 0.5 ? 'left' : 'right';
    return asThing(board, BASKET, R);
  },
  draw: (level, geo, state, { crew }) => {
    const x = level.goal === 'left' ? geo.left - 0.2 : geo.right + 0.2;
    const goal = text(x, geo.top + 0.45, 0.6, level.goal === 'left' ? '◀' : '▶', 'fill="#ff9d2e"');
    const baskets = crew.map((figure, id) => {
      const spot = state.spots.indexOf(id);
      if (figure.kind !== 'basket' || spot < 0) return '';
      const [cx, cy] = geo.at(spot);
      return rect(cx - 0.4, cy - 0.26, 0.8, 0.52, 'rx="0.16" fill="#d59a4e" stroke="#173f45" stroke-width="0.06"')
        + text(cx, cy + 0.11, 0.3, 'fish');
    }).join('');
    return { over: goal + baskets };
  },
};
