/**
 * @file Part 2, levels 11 to 20: the sunny floe with Pip who helps (docs/level-plan.md). Each level
 * has a shape or a joke of its own, and the comment above it says what is special. The hats were
 * dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A tree of penguins: Pip holds his side for the first jump, then the floe leans.
  { id: 11, place: 'floe', role: 'show', dots: 1,
    rows: ['..r..', '.yrb.', '.y.b.', '.byr.'],
    pip: 'left',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 17, b: 18, pip: 'left' }, { a: 10, b: 15 }],
    lesson: { idea: 'pip' } },

  // A crooked pile: before the second jump Pip has to get to the other side.
  { id: 12, place: 'floe', role: 'use', dots: 1,
    rows: ['.g..', 'gbr.', 'b.gr', 'ry..', '.byy'],
    pip: 'left',
    plan: [{ a: 13, b: 17 }, { a: 8, b: 9, pip: 'right' }] },

  // A big T: a jump from the middle leaves the floe level, then Pip goes over and holds.
  { id: 13, place: 'floe', role: 'twist', dots: 2,
    rows: ['brbrr', '..g..', '.gbg.'],
    pip: 'left',
    plan: [{ a: 7, b: 12 }, { a: 1, b: 2, pip: 'right' }, { a: 2, b: 7 }] },

  // A crooked hourglass: Pip holds at the first jump, and then has to go over.
  { id: 14, place: 'floe', role: 'choice', dots: 2,
    rows: ['....y', 'yy.y.', 'y.ryy', '..y..', '..rry'],
    pip: 'left',
    plan: [{ a: 7, b: 8, pip: 'left' }, { a: 12, b: 17, pip: 'right' }, { a: 19, b: 24 }, { a: 4, b: 9 }] },

  // A smiling face: a rest, in which the second jump sets off another.
  { id: 15, place: 'floe', role: 'breather', dots: 1,
    rows: ['ry.yy', '.r.r.', 'r...y', '.ryyr'],
    pip: 'left',
    plan: [{ a: 5, b: 6 }, { a: 14, b: 19, pip: 'right' }] },

  // A stair: after the first jump Pip has to go over.
  { id: 16, place: 'floe', role: 'think', dots: 2,
    rows: ['bgrbb', 'yrgr.', 'gy...', 'y....'],
    pip: 'left',
    plan: [{ a: 10, b: 11, pip: 'left' }, { a: 10, b: 11, pip: 'right' }, { a: 2, b: 7, pip: 'right' }] },

  // A draughts board: after the first jump Pip has to go over.
  { id: 17, place: 'floe', role: 'think', dots: 2,
    rows: ['g.g.r', '.g.g.', 'r.g.g', 'yy.ry'],
    pip: 'right',
    plan: [{ a: 6, b: 7, pip: 'right' }, { a: 3, b: 4, pip: 'left' }, { a: 3, b: 8, pip: 'left' }] },

  // A scattered crowd: after the first jump Pip walks over and holds.
  { id: 18, place: 'floe', role: 'think', dots: 2,
    rows: ['yg.yb', '.bygy', 'b.yg.', 'ryr.r', '.....'],
    floor: ['.....', '.....', '.....', '.....', '....x'],
    pip: 'left',
    plan: [{ a: 2, b: 3, pip: 'left' }, { a: 0, b: 1, pip: 'right' }, { a: 11, b: 16, pip: 'right' }] },

  // A crowd on a floe with bitten corners: two jumps, and then Pip goes over.
  { id: 19, place: 'floe', role: 'peak', dots: 3,
    rows: ['.yrb.', 'rr.yy', 'gg.bg', '..b..'],
    floor: ['x...x', '.....', '.....', 'x...x'],
    pip: 'right',
    plan: [{ a: 2, b: 7, pip: 'right' }, { a: 2, b: 7 }, { a: 3, b: 8, pip: 'left' }] },

  // A crowd of friends: the feast, with fifteen penguins and four hats.
  { id: 20, place: 'floe', role: 'feast', dots: 1,
    rows: ['rby.', 'b.ry', 'gyrb', '.g..', 'ygyy'],
    pip: 'right',
    plan: [{ a: 8, b: 9, pip: 'right' }, { a: 1, b: 2, pip: 'left' }, { a: 8, b: 9 }] },
];
