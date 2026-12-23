/** Levels 1 to 10 as they were played in the sketch, in the form of src/contracts.js. Numbered from the back left. */
/** @type {import('../../../src/contracts.js').Level[]} */
export const LEVELS = [
  { id: 1, place: 'floe', rows: ['.r..', 'r.r.', '....'], plan: [{ a: 1, b: 5 }], role: 'show', dots: 1, lesson: { idea: 'row', say: 'level1.say', win: 'level1.win', hand: true }},
  { id: 2, place: 'floe', rows: ['.r.y', 'y.r.', 'y.r.'], plan: [{ a: 1, b: 2 }], role: 'use', dots: 1, lesson: { idea: 'tip', say: 'level2.say', win: 'level2.win' }},
  { id: 3, place: 'floe', rows: ['r..b', 'ry..', 'b.yb', 'r.y.'], plan: [{ a: 5, b: 6 }, { a: 8, b: 12 }, { a: 3, b: 7 }], role: 'twist', dots: 2, lesson: { idea: 'tip', say: 'level3.say', win: 'level3.win' }},
  { id: 4, place: 'floe', rows: ['.ry.', '.r.y', '.byb', 'r.b.'], plan: [{ a: 10, b: 14 }, { a: 8, b: 12 }, { a: 11, b: 15 }], role: 'choice', dots: 2, lesson: { idea: 'order', say: 'level4.say', win: 'level4.win' }},
  { id: 5, place: 'floe', rows: ['r.r..', 'r.rby', '.y.rb', 'r.y.b'], plan: [{ a: 8, b: 9 }, { a: 10, b: 15 }], role: 'breather', dots: 1, lesson: { idea: 'order', say: 'level5.say', win: 'level5.win' }},
  { id: 6, place: 'floe', rows: ['yy..', 'ryr.', 'yryr', 'rr.y'], plan: [{ a: 4, b: 5 }, { a: 14, b: 15 }, { a: 0, b: 4 }], role: 'think', dots: 2, lesson: { idea: 'order', say: 'level6.say', win: 'level6.win' }},
  { id: 7, place: 'floe', rows: ['..rr.', 'r..ry', 'yrbbr', '.b.y.'], plan: [{ a: 11, b: 16 }, { a: 13, b: 14 }, { a: 10, b: 11 }, { a: 14, b: 19 }], role: 'think', dots: 2, lesson: { idea: 'middle', say: 'level7.say', win: 'level7.win' }},
  { id: 8, place: 'floe', rows: ['yb.ry', 'ybry.', '.y.by', 'rr.rr'], plan: [{ a: 16, b: 17 }, { a: 10, b: 15 }], role: 'breather', dots: 1, lesson: { idea: 'order', say: 'level8.say', win: 'level8.win' }},
  { id: 9, place: 'floe', rows: ['r...y', 'b..yr', 'rbyry', 'rybry'], plan: [{ a: 0, b: 5 }, { a: 4, b: 9 }, { a: 10, b: 11 }, { a: 3, b: 8 }, { a: 0, b: 5 }], role: 'peak', dots: 3, lesson: { idea: 'order', say: 'level9.say', win: 'level9.win' }},
  { id: 10, place: 'floe', rows: ['byg.g', '.gyrr', 'rybby', '....y', 'rryr.'], plan: [{ a: 22, b: 23 }, { a: 2, b: 7 }, { a: 5, b: 10 }], role: 'feast', dots: 1, lesson: { idea: 'party', say: 'level10.say', win: 'level10.win' }},
];
/** One small example of every later idea, with the number of the level that brings it. Examples, not the levels themselves. */
/** @type {import('../../../src/contracts.js').Level[]} */
export const EXAMPLES = [
  { id: 11, place: 'floe', rows: ['...r.', '.yrbr', 'y.b.b', 'y....'], pip: 'right', plan: [{ a: 8, b: 13, pip: 'left' }, { a: 0, b: 5, pip: 'left' }], role: 'show', dots: 1, lesson: { idea: 'pip' }},
  { id: 61, place: 'crystal', rows: ['.y..', 'r.rr', '.b.b', '.yby'], four: true, plan: [{ a: 10, b: 14 }, { a: 0, b: 1 }, { a: 14, b: 15 }], role: 'show', dots: 1, lesson: { idea: 'four' }},
  { id: 91, place: 'bay', rows: ['...b.', '...yb', 'yr.rb', '..ryy'], floor: ['.....', 'o....', '.....', '.....'], plan: [{ a: 3, b: 4 }, { a: 10, b: 15 }], role: 'show', dots: 1, lesson: { idea: 'hole' }},
  { id: 31, place: 'slide', rows: ['..br.', '.bbry', '..ry.', '...y.'], floor: ['.#...', '.....', '.....', '#....'], plan: [{ a: 12, b: 13 }, { a: 2, b: 7 }, { a: 4, b: 9 }], role: 'show', dots: 1, lesson: { idea: 'block' }},
  { id: 21, place: 'slide', rows: ['.brb.', '..br.', '..yr.', '.y.y.'], floor: ['.....', '..~..', '.....', '.~...'], plan: [{ a: 2, b: 3 }, { a: 10, b: 15 }, { a: 2, b: 7 }], role: 'show', dots: 1, lesson: { idea: 'snow' }},
  { id: 81, place: 'bay', rows: ['..y.r', '..yr.', '.ybbr', 'bE...'], plan: [{ a: 8, b: 9 }, { a: 10, b: 15 }], role: 'show', dots: 1, lesson: { idea: 'elephant' }},
  { id: 51, place: 'crystal', rows: ['..Y.b', '.Yrr.', 'y..br', '..b..'], plan: [{ a: 9, b: 14 }, { a: 4, b: 9 }], role: 'show', dots: 1, lesson: { idea: 'frozen' }},
  { id: 111, place: 'aurora', rows: ['y...b', 'yr.b.', '.r...', '*yb..'], plan: [{ a: 15, b: 16 }, { a: 13, b: 18 }, { a: 10, b: 15 }], role: 'show', dots: 1, lesson: { idea: 'rainbow' }},
  { id: 131, place: 'aurora', rows: ['.r..F', 'y.r.r', 'rr.yr', '....y'], goal: 'right', plan: [{ a: 7, b: 12 }, { a: 18, b: 19 }], role: 'show', dots: 1, lesson: { idea: 'basket' }},
  { id: 151, place: 'storm', rows: ['.yr.r.', 'rbyy..', '.br.r.', '..b.r.'], floes: 2, plan: [{ a: 4, b: 10 }, { a: 19, b: 20 }, { a: 1, b: 7 }], role: 'show', dots: 1, lesson: { idea: 'floes' }},
];
