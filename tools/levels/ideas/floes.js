/** @file Two floes in the level tools. The picture makes the gap itself (picture.js). */

/** @type {import('./index.js').ToolIdea} */
export const floes = {
  name: 'floes',
  part: 16,
  phase: 'shape',
  uses: (level) => !!level.floes,
  // one wide floe with the same penguins
  without: ({ floes: _, ...level }) => [level],
  put(board) {
    board.floes = 2;
    return true;
  },
};
