/**
 * @file One turn acted out by hand for the gallery (`?view=play`): a swipe, a
 * swap, three that dive, the others that slide, and the swimmers. It is only
 * there to judge the figures: where everybody really goes is for `render/swim/`
 * and the board.
 */

const ease = (from, to, x) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, k) => a + (b - a) * k;

export const SECONDS = 12;

/** @param {any} g the gallery */
export function play(g) {
  // Back row: two red and a yellow. The yellow one in front changes places with the red one behind it.
  g.cast(['bobble', 'bobble', 'party', 'bobble', 'top', 'muffs', 'top']);
  g.ice(5.2, 3.8, 0, 0);
  g.look(6.1, 7.4, 0, 0.1);
  const at = [[-1, -1.2], [0, -1.2], [1, -1.2], [1, 0], [-2, 0], [0, 1.2], [-1, 1.2]];
  const LANE = g.water - 0.02;
  /** Round the floe, one behind the other. */
  const lane = (s) => {
    const rx = 3.0;
    const rz = 3.15;
    const a = s;
    const x = Math.sin(a) * rx;
    const z = Math.cos(a) * rz;
    return { x, z, turn: Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz) };
  };

  return (time) => {
    const t = time % SECONDS;
    const penguins = g.penguins;
    const swipe = t > 1.2 && t < 2.6;
    const swapped = ease(2.6, 3.1, t);
    g.marks.set({
      hand: swipe ? { from: [1, 0], to: [1, -1.2] } : null,
      rings: t > 2.0 && t < 3.6 ? [0, 1, 2].map((i) => ({ x: i - 1, z: -1.2 })) : [],
    });

    // Those that stay look at who jumps.
    const watched = t > 3.3 && t < 5 ? [0, -2.1] : undefined;
    for (const [id, [x, z]] of at.entries()) {
      let pose = g.stand(x, z, { look: id >= 4 || id === 2 ? watched : undefined });
      // The swap: the one that is picked goes over the other.
      if (id === 3) pose = g.stand(1, mix(0, -1.2, swapped), swapped > 0 && swapped < 1 ? { y: Math.sin(Math.PI * swapped) * 1.2, how: 'held', k: 1 } : {});
      if (id === 2) pose = g.stand(1, mix(-1.2, 0, swapped), { look: swapped >= 1 ? watched : undefined });
      if (id === 3 && t > 1.6 && t <= 2.6) pose = g.stand(1, mix(0, -0.4, ease(1.6, 2.6, t)), { y: 0.35, how: 'held', k: ease(1.6, 2, t) });

      // Three in a row: they dive off the back, one after the other.
      const order = [0, 1, 3].indexOf(id);
      if (order >= 0) {
        const start = 3.5 + order * 0.22;
        const u = (t - start) / 0.75;
        const bx = order === 2 ? 1 : order - 1;
        if (u >= 0 && u < 1) {
          const go = ease(0.25, 1, u);
          const pitch = go * 2.7;
          const y = mix(0.45, g.water - 0.35, ease(0.55, 1, u)) + Math.sin(Math.PI * go) * 0.7;
          pose = g.byMiddle(bx, u < 0.25 ? 0.45 : y, mix(-1.2, -2.6, go), Math.PI, pitch, 'dive', u);
        } else if (u >= 1) {
          const place = lane(Math.PI * 1.02 + (t - start - 0.75) * 0.36 - order * 0.5);
          const up = 1 - ease(0, 0.35, t - start - 0.75);
          pose = { ...g.byMiddle(place.x, LANE - up * 0.6, place.z, place.turn, 1.4, 'swim', 0) };
          // The first one porpoises once.
          const bow = (t - 7.4) / 0.9;
          if (order === 0 && bow > 0 && bow < 1) {
            pose = g.byMiddle(place.x, LANE + Math.sin(Math.PI * bow) * 0.9, place.z, place.turn, mix(0.6, 2.5, bow), 'leap', bow);
          }
        }
      }

      // The floe comes up where they jumped, and the others slide forward.
      if (id === 5 || id === 6 || id === 2) {
        const to = id === 2 ? 1.2 : null;
        if (to !== null) {
          const u = (t - 4.7) / 1.1;
          if (u > 0 && u < 1) {
            const lie = ease(0, 0.18, u) * (1 - ease(0.82, 1, u));
            const go = ease(0.1, 0.9, u);
            // At a slant: head first at the viewer, the hat would be all one sees.
            pose = g.byMiddle(mix(1, 2.1, go), mix(0.45, 0.29, lie), mix(0, to, go), Math.atan2(1.1, to), 1.5 * lie, 'belly', u);
          } else if (u >= 1) pose = g.stand(2.1, to);
        }
      }
      // And one slides sideways, so that its side is seen too.
      if (id === 4) {
        const u = (t - 5.4) / 1.3;
        if (u > 0 && u < 1) {
          const lie = ease(0, 0.18, u) * (1 - ease(0.82, 1, u));
          pose = g.byMiddle(mix(-2, 0, ease(0.1, 0.9, u)), mix(0.45, 0.29, lie), 0, Math.PI / 2, 1.5 * lie, 'belly', u);
        } else if (u >= 1) pose = g.stand(0, 0);
      }
      penguins.set(id, pose);
    }
  };
}
