/**
 * @file The king: tall and slender, silver-grey on its back, with a black head, a
 * long thin bill with an orange stripe, a golden spoon on each side of its neck
 * and a yellow breast. It stands very upright. At a tap it holds out its
 * flippers, lifts its bill to the sky and trumpets. Sources: docs/progress/K1.md.
 */

import { both, during, penguinKind, REST } from './stance.js';

const HEAD = '#1c2430';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 1.18,
  profile: [
    [0.02, 0], [0.035, 0.12], [0.08, 0.195], [0.17, 0.245], [0.3, 0.258], [0.43, 0.238], [0.55, 0.196],
    [0.64, 0.156], [0.72, 0.138], [0.8, 0.152], [0.87, 0.152], [0.94, 0.124], [0.98, 0.078], [1, 0],
  ],
  neck: 0.7,
  coat: '#66748f',
  hood: { from: 0.71, colour: HEAD },
  belly: { half: 1.0, low: 0.06, high: 0.67 },
  eye: { y: 0.875, phi: 0.56, r: 0.033, iris: '#8f6248', soft: true },
  bill: { y: 0.83, long: 0.23, thick: 0.038, colour: '#444b5c', lower: '#ff8a26', droop: 0.022 },
  feet: { colour: '#4a4754', long: 0.12, wide: 0.08 },
  flipper: { colour: '#55627c', long: 0.34, wide: 0.066 },
  tail: { long: 0.09 },
  marks(surface, detail, fine) {
    const cols = (n) => Math.max(4, Math.round(n * fine));
    const round = (u) => Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    const gold = [-1, 1].flatMap((side) => [
      // The bowl of the spoon, behind the eye, and its handle down to the breast.
      surface.patch({
        from: 0.56 * side, to: 1.65 * side, low: (u) => 0.82 - 0.075 * round(u), high: (u) => 0.82 + 0.075 * round(u),
        cols: cols(8), rows: cols(5), lift: 0.016,
      }, '#ff9a1f'),
      surface.patch({
        from: 0.3 * side, to: 1.0 * side, low: (u) => 0.65 + 0.11 * u, high: (u) => 0.675 + 0.16 * u,
        cols: cols(8), rows: 2, lift: 0.018,
      }, '#ffab24'),
    ]);
    // From orange at the throat over yellow into white.
    const breast = [[0.655, 0.69, '#ffac26', 0.62], [0.61, 0.665, '#ffcb45', 0.74], [0.555, 0.62, '#ffe68a', 0.82]]
      .map(([low, high, colour, half], i) => surface.patch({
        from: -half, to: half, low: (u) => low - 0.035 * (1 - (2 * u - 1) ** 2), high: () => high,
        cols: cols(8), rows: 2, lift: 0.019 - i * 0.002,
      }, colour));
    return { head: { details: gold }, body: { details: breast } };
  },
};

/** Flippers out, bill to the sky, a long call, and then it shakes its head. */
function act(p, t) {
  const up = during(0.3, 2.9, t, 0.55);
  p.pitch = -1.4 * up;
  p.stretch = 0.055 * up;
  p.jaw = during(0.95, 1.65, t, 0.15) + during(1.85, 2.55, t, 0.15);
  p.jaw *= 0.8 + 0.2 * Math.sin(t * 30);
  p.eyes = 1 - 0.7 * during(0.9, 2.6, t, 0.2);
  const wide = during(0.2, 4.3, t, 0.5);
  both(p, 'spread', REST.spreadL + 0.55 * wide);
  both(p, 'sweep', 0.3 * wide);
  const nod = during(2.95, 4.3, t, 0.3);
  p.yaw = Math.sin((t - 2.95) * 9.5) * 0.7 * nod;
  p.pitch += 0.2 * nod;
  p.lean = 0.1 * during(4.0, 4.9, t, 0.35);
}

export const king = penguinKind({
  look,
  seed: 5.1,
  long: 5,
  sounds: [[0.95, 'call'], [1.85, 'call']],
  doings: [['preen', 0.22], ['stretch', 0.16], ['flap', 0.1], ['shuffle', 0.12], ['shake', 0.08]],
  act,
});
