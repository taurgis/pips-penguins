/**
 * @file How big everybody is: each figure as a string of balls `[x, y, z, radius]` in its own space,
 * the feet at 0, y up, looking along +z. This is the size that the figures of `render/figures/` are
 * drawn to, and what the gap test measures (contracts.js, `Pose` and `Balls`). Numbers only.
 */

/** @typedef {import('../../contracts.js').Balls} Balls */
/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {[number, number, number, number]} Ball */

/** Body, flippers (also when spread in flight or on the ice) and feet of a penguin. @type {Balls} */
const PENGUIN = [
  [0, 0.2, 0, 0.29], [0, 0.4, 0, 0.31], [0, 0.6, 0, 0.28],
  [0.36, 0.34, 0, 0.1], [-0.36, 0.34, 0, 0.1], [0.37, 0.2, 0, 0.09], [-0.37, 0.2, 0, 0.09],
  // the stroke of a flipper, forward and back
  [0.33, 0.3, 0.14, 0.09], [-0.33, 0.3, 0.14, 0.09], [0.33, 0.3, -0.14, 0.09], [-0.33, 0.3, -0.14, 0.09],
  [0.13, 0.05, 0.12, 0.1], [-0.13, 0.05, 0.12, 0.1],
  // the beak when the head looks up
  [0, 0.74, 0.21, 0.09],
];

/** A large hat sits higher (`up`) and pushed back (`back`, radians, about the middle of the head),
 *  so that it covers no eyes from where the camera looks. */
export const HAT_SEAT = Object.freeze({
  bobble: { up: 0.035, back: 0.14 }, party: { up: 0, back: 0 }, muffs: { up: 0, back: 0 },
  top: { up: 0.045, back: 0.2 }, rainbow: { up: 0.035, back: 0.12 },
});
export const HEAD_MIDDLE = 0.68;

/** The balls of a hat as it sits. The head turns, and the hat goes round with it: each ball stays
 *  over the middle and grows by half of how far back it went. @param {Balls} balls @returns {Balls} */
const seated = (/** @type {keyof typeof HAT_SEAT} */ hat, /** @type {Balls} */ balls) => balls.map(([x, y, z, r]) => {
  const { up, back } = HAT_SEAT[hat];
  const [c, s] = [Math.cos(back), Math.sin(back)];
  const h = y - HEAD_MIDDLE;
  return /** @type {Ball} */ ([x, HEAD_MIDDLE + h * c + z * s + up, z * c, r + 0.5 * Math.abs(h * s)]);
});

/** What a hat adds. The muffs are the widest thing, the party hat the highest. @type {Record<string, Balls>} */
const HATS = {
  bobble: seated('bobble', [[0, 0.82, 0, 0.32], [0, 1.08, 0, 0.14]]),
  party: [[0, 0.95, 0, 0.24], [0, 1.18, 0, 0.16], [0, 1.37, 0, 0.09]],
  muffs: [
    [0.27, 0.6, 0, 0.15], [-0.27, 0.6, 0, 0.15], [0.17, 0.82, 0, 0.11], [-0.17, 0.82, 0, 0.11], [0, 0.88, 0, 0.14],
    // the discs when the head turns
    [0.25, 0.6, 0.15, 0.11], [-0.25, 0.6, 0.15, 0.11], [0.25, 0.6, -0.15, 0.11], [-0.25, 0.6, -0.15, 0.11],
  ],
  top: seated('top', [
    [0.17, 0.82, 0, 0.14], [-0.17, 0.82, 0, 0.14], [0, 0.98, 0, 0.235], [0, 1.1, 0, 0.26],
    // the brim in front and behind, and at its corners
    [0, 0.82, 0.16, 0.13], [0, 0.82, -0.16, 0.135],
    [0.14, 0.82, 0.14, 0.11], [-0.14, 0.82, 0.14, 0.11], [0.14, 0.82, -0.14, 0.115], [-0.14, 0.82, -0.14, 0.115],
  ]),
  rainbow: seated('rainbow', [[0, 0.82, 0, 0.3], [0, 1.02, 0, 0.14]]),
};

/**
 * A sea elephant lies down: inside one spot, and as wide all round, because it turns to where it
 * looks and crawls head first whatever way the pose faces.
 * @type {Balls}
 */
const ELEPHANT = [
  // (no lower: balls that reach into the floe would say that it lies in the ice)
  [0, 0.4, 0, 0.48], [0, 0.52, 0, 0.48],
  // its head, also when it yawns
  [0, 0.66, 0, 0.47], [0, 0.8, 0, 0.4],
  // its flippers and hind end, low round it
  ...Array.from({ length: 16 }, (_, i) => /** @type {Ball} */ ([0.302 * Math.cos((i * Math.PI) / 8), 0.14, 0.302 * Math.sin((i * Math.PI) / 8), 0.18])),
];

/** The basket with fish. @type {Balls} */
const BASKET = [[0, 0.25, 0, 0.33], [0, 0.45, 0, 0.26], [0, 0.6, 0, 0.14]];

/** A frozen penguin in its cube of 0.82 wide, 1.08 high and 0.78 deep, its edges rounded by 0.16:
 *  its middle, and a ball at every height in each of its four corners. @type {Balls} */
const CUBE = [
  [0, 0.3, 0, 0.42], [0, 0.66, 0, 0.42],
  ...[-0.25, 0.25].flatMap((x) => [-0.23, 0.23].flatMap((z) => [0.16, 0.54, 0.92].map((y) => /** @type {Ball} */ ([x, y, z, 0.16])))),
];

/** An ice block that stays. @type {Balls} */
export const BLOCK = [[0, 0.22, 0, 0.42], [0, 0.55, 0, 0.36], [-0.14, 0.8, -0.06, 0.18]];

/** Pip sitting or standing on his small floe: about 1.55 high. @type {Balls} */
export const PIP = [[0, 0.4, 0, 0.57], [0, 0.91, 0, 0.43], [0, 1.37, 0, 0.46]];

/** Penguins, who have a head to tip back. @type {WeakSet<Balls>} */
const HEADS = new WeakSet();
/** @type {Map<string, Balls>} */
const made = new Map();

/** @param {Figure} figure @param {boolean} [frozen] @returns {Balls} always the same list for the same figure */
export function ballsOf(figure, frozen = false) {
  if (figure.kind === 'elephant') return ELEPHANT;
  if (figure.kind === 'basket') return BASKET;
  const key = `${figure.hat}${frozen}`;
  let balls = made.get(key);
  if (!balls) {
    balls = [...PENGUIN, ...(HATS[figure.hat ?? ''] ?? []), ...(frozen ? CUBE : [])];
    HEADS.add(balls);
    made.set(key, balls);
  }
  return balls;
}

/** Lying on the ice or in the water a penguin looks ahead: the head, with its hat, tips back about
 *  this height, by so much of the pitch of the body and at most so far. */
const NECK = 0.56;
const ABOVE = 0.6;
const BACK = 0.55;
const MOST = 0.8;

/** @type {WeakMap<Balls, Balls[]>} */
const tipped = new WeakMap();

/**
 * The balls of a figure as it holds itself in a pose.
 * @param {Balls} balls @param {Pose['how']} how @param {number} pitch @returns {Balls}
 */
export function posture(balls, how, pitch) {
  if (!HEADS.has(balls) || pitch <= 0 || (how !== 'belly' && how !== 'swim' && how !== 'leap')) return balls;
  // asked very often: the head is kept for every thousandth of a turn
  const step = Math.round(Math.min(MOST, BACK * pitch) * 1000);
  let kept = tipped.get(balls);
  if (!kept) tipped.set(balls, (kept = []));
  if (!kept[step]) {
    const [c, s] = [Math.cos(step / 1000), Math.sin(step / 1000)];
    kept[step] = balls.map((ball) => {
      const [x, y, z, r] = ball;
      if (y <= ABOVE) return ball;
      return [x, NECK + (y - NECK) * c + z * s, z * c - (y - NECK) * s, r];
    });
  }
  return kept[step];
}
