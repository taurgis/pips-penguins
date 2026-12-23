/** @file Pip who helps, in the level tools. */
import { circle, text } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const pip = {
  name: 'pip',
  part: 2,
  phase: 'flag',
  uses: (level) => !!level.pip,
  // without him no move names a side
  without: ({ pip: _, ...level }) => [{ ...level, plan: level.plan.map(({ a, b }) => ({ a, b })) }],
  put(board, R) {
    board.pip ??= R() < 0.5 ? 'left' : 'right';
    return true;
  },
  draw: (level, geo, state) => {
    const side = state.pip ?? level.pip;
    const [x, y] = [side === 'left' ? geo.left - 0.5 : geo.right + 0.5, geo.middle];
    return { over: circle(x, y, 0.32, 'fill="#ec7c32" stroke="#173f45" stroke-width="0.06"') + text(x, y + 0.12, 0.32, 'Pip', 'fill="#fff"') };
  },
};
