/** @file Front and back in the level tools. */
import { line } from '../svg.js';

/** @type {import('./index.js').ToolIdea} */
export const four = {
  name: 'four',
  part: 7,
  phase: 'flag',
  uses: (level) => !!level.four,
  without: ({ four: _, ...level }) => [level],
  put(board) {
    board.four = true;
    return true;
  },
  draw: (_level, geo) => {
    const look = 'stroke="#2a7fb0" stroke-width="0.05" stroke-dasharray="0.18 0.12"';
    const centre = (geo.left + geo.right) / 2;
    return { under: line([[centre, geo.top], [centre, geo.bottom]], look) + line([[geo.left, geo.middle], [geo.right, geo.middle]], look) };
  },
};
