/**
 * @file The floe of a level: its size and floor, who stands on it, and how the rules see a position.
 * The rules work on **codes**, one number for each spot, the same numbers as in
 * `docs/reference/rules/rules.mjs`. A `State` says who stands where; `codesOf` turns it into codes.
 */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Side} Side */
/** @typedef {import('../contracts.js').Figure} Figure */
/** @typedef {import('../contracts.js').Hat} Hat */

/** A spot with nobody. Codes 1 to 4 are the four hats. */
export const NOBODY = 0;
export const RAINBOW = 9;
/** Added to the code of a hat: the same penguin, frozen. */
export const FROZEN = 10;
export const ELEPHANT = 20;
export const BASKET = 21;

/** The hat of a penguin's code. @type {Readonly<Record<number, Hat>>} */
export const HATS = Object.freeze({ 1: 'bobble', 2: 'party', 3: 'muffs', 4: 'top', [RAINBOW]: 'rainbow' });

/** A penguin that can dive and slide: not frozen. */
export const isPenguin = (/** @type {number} */ code) => code > NOBODY && code < FROZEN;
export const isFrozen = (/** @type {number} */ code) => code > FROZEN && code < ELEPHANT;

/** @type {Readonly<Record<string, number>>} */
const LETTERS = Object.freeze({
  '.': NOBODY, r: 1, y: 2, b: 3, g: 4, '*': RAINBOW, R: 11, Y: 12, B: 13, G: 14, E: ELEPHANT, F: BASKET,
});
const FLOORS = '.x#o~';

/**
 * What the rules need to know of a level's floe. `floor`: one letter of `Level.floor` for each spot.
 * `floes`: the columns of each floe, `from` to `to` (not counted). `pairs`: every two neighbours,
 * the lower number first.
 * @typedef {{ width: number, height: number, size: number, floor: string,
 *             floes: readonly { from: number, to: number }[], four: boolean, pip: boolean,
 *             goal: Side|null, pairs: readonly [Spot, Spot][] }} Floe
 * @typedef {{ floe: Floe, crew: readonly Figure[], codes: readonly number[] }} Read
 */

/** @type {WeakMap<Level, { text: string, read: Read }>} */
const cache = new WeakMap();

/** A level that is changed in place (the level tools do that) is read again. */
const textOf = (/** @type {Level} */ level) =>
  `${level.rows.join('/')}|${level.floor?.join('/') ?? ''}|${level.four ?? ''}|${level.floes ?? ''}|${level.pip ?? ''}|${level.goal ?? ''}`;

/** @param {Level} level @returns {Read} */
function parse(level) {
  const fail = (/** @type {string} */ why) => { throw new Error(`level ${level.id}: ${why}`); };
  const height = level.rows.length;
  const width = level.rows[0]?.length ?? 0;
  if (!width || level.rows.some((row) => row.length !== width)) fail('rows of different length');
  const floor = level.floor?.join('') ?? '.'.repeat(width * height);
  if (floor.length !== width * height || (level.floor && level.floor.length !== height)) fail('the floor does not fit the rows');
  for (const letter of floor) if (!FLOORS.includes(letter)) fail(`floor "${letter}"`);
  if (level.floes && width % 2) fail('two floes need an even width');

  /** @type {Figure[]} */
  const crew = [];
  const codes = [...level.rows.join('')].map((letter, at) => {
    const code = LETTERS[letter];
    if (code === undefined) fail(`"${letter}"`);
    if (code === ELEPHANT) crew.push({ kind: 'elephant', at });
    else if (code === BASKET) crew.push({ kind: 'basket', at });
    else if (code) crew.push({ kind: 'penguin', hat: HATS[code % FROZEN], at });
    return code;
  });

  /** @type {[number, number][]} */
  const pairs = [];
  for (let at = 0; at < codes.length; at += 1) {
    if (at % width < width - 1) pairs.push([at, at + 1]);
    if (at + width < codes.length) pairs.push([at, at + width]);
  }
  const half = width / 2;
  const floes = level.floes ? [{ from: 0, to: half }, { from: half, to: width }] : [{ from: 0, to: width }];
  return {
    floe: {
      width, height, size: codes.length, floor, floes, four: !!level.four, pip: !!level.pip,
      goal: level.goal ?? null, pairs,
    },
    crew,
    codes,
  };
}

/** @param {Level} level @returns {Read} */
export function read(level) {
  const text = textOf(level);
  const known = cache.get(level);
  if (known?.text === text) return known.read;
  const fresh = parse(level);
  cache.set(level, { text, read: fresh });
  return fresh;
}

/** Size, floor and floes. Throws on a level that cannot be read. */
export const readLevel = (/** @type {Level} */ level) => read(level).floe;

/** Everybody on the floe at the start, in the order of the spots. Their index is their number. */
export const crewOf = (/** @type {Level} */ level) => read(level).crew;

/** The spots beside, behind and in front of one: left, right, back, front. */
export function neighbours(/** @type {Level} */ level, /** @type {Spot} */ spot) {
  const { width, size } = readLevel(level);
  const near = [];
  if (spot % width) near.push(spot - 1);
  if (spot % width < width - 1) near.push(spot + 1);
  if (spot - width >= 0) near.push(spot - width);
  if (spot + width < size) near.push(spot + width);
  return near;
}

/** @param {Level} level @param {State} state @returns {number[]} the code of every spot */
export function codesOf(level, state) {
  const { codes, crew } = read(level);
  // the code of a figure is the one it had at the start, without its ice
  const own = crew.map((figure) => codes[figure.at] % (figure.kind === 'penguin' ? FROZEN : 100));
  return state.spots.map((id) => (id == null ? NOBODY : own[id] + (state.ice.includes(id) ? FROZEN : 0)));
}

/** A position as text. Two penguins with the same hat are the same here, and where Pip stands is left out. */
export const keyOfCodes = (/** @type {readonly number[]} */ codes) => String.fromCharCode(...codes);

/** @param {Level} level @param {State} state */
export const keyOf = (level, state) => keyOfCodes(codesOf(level, state));
