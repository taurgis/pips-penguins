/**
 * @file Real, named buttons over the floe (the engine's `ui/board-buttons`), for a
 * switch, a screen reader and Tab. A press is a tap there, through the finger's
 * own handlers. A finger itself never meets them.
 */

import { createBoardButtons } from 'pips-engine/ui/board-buttons/board-buttons.js';
import 'pips-engine/ui/board-buttons/board-buttons.css';
import { t } from '../i18n/index.js';
import { boardStops, chose, happened, walked } from '../ui/play/board-names.js';
import { guard } from 'pips-engine/app/guard.js';

/** Seconds between two looks at the floe: often enough to follow a resize or a turn. */
const EVERY_S = 0.1;

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {HTMLCanvasElement} deps.canvas
 * @param {Pick<import('../contracts.js').Board, 'screenOf'>} deps.board
 * @param {Pick<ReturnType<typeof import('./game.js').createGame>, 'open'|'told'|'busy'>} deps.game
 * @param {Pick<import('../contracts.js').SwipeInput, 'tap'|'look'>} deps.input
 */
export function createBoardStops({ root, canvas, board, game, input }) {
  /** @type {import('../ui/play/board-names.js').BoardStop[]} */
  let stops = [];
  /** How things stood at the last press, to say what it did.
   *  @type {{ told: unknown, pip: unknown, picked: number|null } | null} */
  let pressed = null;
  let since = EVERY_S;

  function read() {
    const open = game.open;
    if (!open) return [];
    const { session, level, picked } = open;
    return boardStops({ level, state: session.state, crew: session.crew, picked, at: (what) => board.screenOf(what) });
  }

  /** @param {string} id */
  function press(id) {
    const stop = stops.find((candidate) => candidate.id === id);
    const open = game.open;
    if (!stop || !open) return;
    pressed = { told: game.told, pip: open.session.state.pip, picked: open.picked };
    input.tap(stop);
  }

  /** What the last press did, in one sentence. Pip himself says why something cannot be done. */
  function say() {
    const before = pressed;
    pressed = null;
    const open = game.open;
    if (!before || !open) return '';
    const { session, level, picked } = open;
    const told = game.told;
    if (told && told !== before.told) return happened(told, session.crew);
    if (session.state.pip && session.state.pip !== before.pip) return walked(session.state.pip);
    return picked !== null && picked !== before.picked ? chose(level, session.state, session.crew, picked) : '';
  }

  const buttons = createBoardButtons({
    root,
    surface: canvas,
    label: () => t('board.board'),
    press,
    ring: (stop) => input.look(stop),
    busy: () => game.busy,
    say,
  });

  return {
    /** @param {number} dt */
    update(dt) {
      since += dt;
      if (since < EVERY_S) return;
      since = 0;
      // A button that fails never stops the game.
      guard(() => {
        stops = read();
        buttons.update(stops);
      });
    },
  };
}
