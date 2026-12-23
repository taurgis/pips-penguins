/** @file Shared by the idea files: where a thing can be put on a board that is being made. */
import { floorOf } from '../letters.js';
import { shuffled } from '../rng.js';

/** The spots with this kind of floor. */
export const spotsWith = (/** @type {import('../../../src/contracts.js').Level} */ level, /** @type {string} */ kind) =>
  floorOf(level).flatMap((letter, spot) => (letter === kind ? [spot] : []));

const isCorner = (board, spot) => (spot % board.width === 0 || spot % board.width === board.width - 1)
  && (spot < board.width || spot >= board.cells.length - board.width);

/** Plain spots with nobody, which is where something new can go. */
const open = (board, R, corners = true) => shuffled(board.cells
  .map((cell, spot) => ({ cell, spot }))
  .filter(({ cell, spot }) => cell.floor === '.' && cell.who === '.' && !cell.dealt && (corners || !isCorner(board, spot))), R);

/** Floor of a kind on `n` free spots; nothing to do when the drawing has it. */
export function onFloor(board, kind, n, R, { corners = true } = {}) {
  if (board.cells.some((cell) => cell.floor === kind)) return true;
  const chosen = open(board, R, corners).slice(0, n);
  for (const { cell } of chosen) cell.floor = kind;
  return chosen.length > 0;
}

/** A sea elephant or a basket on a free spot. */
export function asThing(board, letter, R) {
  if (board.cells.some((cell) => cell.who === letter)) return true;
  const [first] = open(board, R);
  if (first) first.cell.who = letter;
  return !!first;
}

