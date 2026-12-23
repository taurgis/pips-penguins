/**
 * The boards an idea is tried on: its example of the reference, ten drafts of the level research with
 * it, and, for each idea that came before it and is in none of those, one draft with that idea added
 * by hand. And the games played on them: every frame measured by the gap test.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { moves, start } from '../../../../src/core/rules.js';
import { stageOf } from '../../../../src/render/swim/index.js';
import { createReport, measure } from '../../../../tools/clip/measure.mjs';
import { random } from '../../../../tools/clip/ways.mjs';
import { onBoard, playOut, run } from '../fake.js';
import { standsAs } from '../wrong.js';

const ALL = JSON.parse(readFileSync(new URL('../../../../docs/reference/level-variety/data/levels200.json', import.meta.url), 'utf8'));

const floor = (level) => (level.floor ?? []).join('');
/** Whether a board has an idea. */
export const HAS = {
  pip: (l) => Boolean(l.pip),
  snow: (l) => floor(l).includes('~'),
  block: (l) => floor(l).includes('#'),
  frozen: (l) => /[RYBG]/.test(l.rows.join('')),
  four: (l) => Boolean(l.four),
  elephant: (l) => l.rows.join('').includes('E'),
  hole: (l) => floor(l).includes('o'),
  rainbow: (l) => l.rows.join('').includes('*'),
  basket: (l) => Boolean(l.goal),
  floes: (l) => l.floes === 2,
};

/** The first empty spot of a board gets a thing or a piece of floor. */
function put(level, { who, ground }) {
  const width = level.rows[0].length;
  const at = [...level.rows.join('')].findIndex((letter, i) => letter === '.' && (floor(level)[i] ?? '.') === '.');
  assert.ok(at >= 0, `level ${level.id} has room`);
  const set = (rows, letter) => rows.map((row, y) => (y === Math.floor(at / width)
    ? row.slice(0, at % width) + letter + row.slice((at % width) + 1) : row));
  if (who) return { ...level, rows: set(level.rows, who) };
  return { ...level, floor: set(level.floor ?? level.rows.map((row) => '.'.repeat(row.length)), ground) };
}

const ADD = {
  pip: (level) => ({ ...level, pip: 'left' }),
  snow: (level) => put(level, { ground: '~' }),
  block: (level) => put(level, { ground: '#' }),
  frozen: (level) => put(level, { who: 'R' }),
  four: (level) => ({ ...level, four: true }),
  elephant: (level) => put(level, { who: 'E' }),
  hole: (level) => put(level, { ground: 'o' }),
  rainbow: (level) => put(level, { who: '*' }),
  basket: (level) => ({ ...put(level, { who: 'F' }), goal: 'right' }),
};

/** @param {string} idea @param {string[]} before the ideas that a child met before this one */
export function boardsFor(idea, before) {
  const example = EXAMPLES.find((level) => level.lesson?.idea === idea);
  const drafts = ALL.filter((level) => HAS[idea](level));
  /** First those that bring another idea along that is not there yet. */
  const chosen = [];
  for (const other of before) {
    const found = drafts.find((level) => HAS[other](level) && !chosen.includes(level));
    if (found && !chosen.some(HAS[other])) chosen.push(found);
  }
  for (const level of drafts) {
    if (chosen.length >= 10) break;
    if (!chosen.includes(level)) chosen.push(level);
  }
  const added = before.filter((other) => !chosen.some(HAS[other]))
    .map((other, i) => ({ ...ADD[other](chosen[i]), id: 900 + i, plan: [] }));
  return { example, drafts: chosen, added, all: [example, ...chosen, ...added] };
}

/**
 * The plan of a board and a few random ways, with a step back, through the board; every frame is
 * measured. @param {any[]} levels @param {{ width?: number, height?: number }} [screen]
 * @param {(what: { level: any, board: any, engine: any, stage: any, state: any }) => void} [each] after every frame
 */
export async function playThrough(levels, screen, each = () => {}) {
  const report = createReport();
  const rnd = random(7);
  for (const level of levels) {
    const { board, engine, session } = onBoard(level, screen);
    const stage = stageOf(level);
    let what = 'plan';
    const look = () => {
      const { poses, leans, ice } = board.picture;
      measure({ stage, poses, leans, ice, pip: session.state.pip, report, when: { level: level.id, what } });
      each({ level, board, engine, stage, state: session.state });
    };
    const play = async (move) => {
      if (move.pip && session.state.pip !== move.pip) {
        session.walk(move.pip);
        board.walk(move.pip);
        run(board, 1, 1 / 25, look);
      }
      const turn = session.play(move);
      assert.ok(turn, `level ${level.id}: ${move.a}-${move.b}`);
      await playOut(board, turn, () => {}, look, 1 / 25);
      run(board, 0.2, 1 / 25, look);
      standsAs(stage, board.picture, turn.state.spots, `level ${level.id}, ${what}`, level.pip ? 0.2 : 0.01);
    };
    for (const move of level.plan ?? []) await play(move);
    for (let way = 0; way < 3; way += 1) {
      what = `way ${way}`;
      session.again();
      board.show(session.state);
      run(board, 3, 1 / 25, look);
      board.finish();
      for (let step = 0; step < 4 && !session.solved; step += 1) {
        const open = moves(level, session.state);
        if (!open.length) break;
        await play(open[Math.floor(rnd() * open.length)]);
      }
      what = `back after way ${way}`;
      if (session.undo()) {
        board.show(session.state);
        run(board, 3, 1 / 25, look);
      }
    }
    board.dispose();
  }
  const bad = report.closest.filter((one) => !(one.gap > 0));
  assert.deepEqual(bad, [], JSON.stringify(report.closest, null, 1));
  return report;
}

export { start };
