/**
 * @file The friends that look on at the penguin party, each moving like the
 * real one does, one at a time, and shifting from foot to foot in between:
 *
 *   emperor     bows its head low and calls
 *               (https://pinguins.info/Engels/Taal_balts_eng.html)
 *   Adélie      the ecstatic display: beak to the sky, flippers out and beating
 *               (https://blog.calacademy.org/explore-science/common-penguin-behaviors?amp)
 *   gentoo      bows forward with its face to the ground (first source)
 *   rockhopper  hops with both feet together
 *               (https://ebsco.com/research-starters/zoology/rockhopper-penguin)
 *   sea elephant  lies on its belly, and lifts its head and yawns
 *               (https://sites.google.com/site/elephantsealnotes/shore-based-traits)
 *
 * They are scenery: no hats, no ink line, and they do nothing for the puzzle.
 * Every friend stands at [0, 0] on `feet`, looking towards +z.
 */

import { blob, cyl } from '../engine/geo.js';
import { MOVE, tag } from './moving.js';

const ORANGE = '#ff8f2e';
const SIDEWAYS = [1, 0, 0];
const FORWARD = [0, 0, 1];
/** How far a head of 0.7 high shifts when the weight goes to one foot. */
const ROCK = 0.035;

const LOOKS = {
  emperor: { size: 1.45, back: '#2b3440', beak: '#3a3f48', foot: '#4a4f57' },
  adelie: { size: 1.15, back: '#222a36', beak: '#3a3f48', foot: '#f29a86' },
  gentoo: { size: 1.2, back: '#2a3342', beak: ORANGE, foot: ORANGE },
  rockhopper: { size: 1.05, back: '#2a3342', beak: '#e85d3c', foot: '#f29a86' },
};

/** What only this kind has on its head, in the numbers of a bird of size 1. */
function marks(kind, ball) {
  const both = (make) => [make(-1), make(1)];
  if (kind === 'emperor') return both((s) => ball([s * 0.11, 0.63, 0.04], [0.045, 0.07, 0.065], '#ffa62b'));
  if (kind === 'gentoo') {
    return [ball([0, 0.765, 0.035], [0.11, 0.035, 0.05], '#ffffff'),
      ...both((s) => ball([s * 0.095, 0.72, 0.07], [0.045, 0.045, 0.045], '#ffffff'))];
  }
  if (kind === 'rockhopper') {
    return both((s) => [0, 1, 2].map((n) => ball(
      [s * (0.1 + n * 0.035), 0.75 + n * 0.012 - n * n * 0.012, 0.06 - n * 0.03], [0.035, 0.018, 0.024], '#ffd43b',
    ))).flat();
  }
  return [];
}

/**
 * @param {keyof typeof LOOKS} kind @param {any} d detail @param {number} feet @param {number} turn
 * @param {number} of how many friends take turns
 */
export function penguin(kind, d, feet, turn, of) {
  const look = LOOKS[kind];
  const k = look.size;
  const at = ([x, y, z]) => [x * k, feet + y * k, z * k];
  const by = (r) => r.map((n) => n * k);
  const ball = (c, r, colour, seg = d.tiny) => blob({ c: at(c), r: by(r), seg }, colour);
  const rock = { feet, by: ROCK };

  const hop = kind === 'rockhopper' ? { kind: MOVE.hop, amp: 0.2, turn, of } : { turn };
  const body = [
    ball([0, 0.32, 0], [0.2, 0.3, 0.18], look.back, d.mid),
    ball([0, 0.3, 0.075], [0.155, 0.25, 0.12], '#f7f9fc', d.mid),
  ];
  if (kind === 'emperor') body.push(ball([0, 0.49, 0.125], [0.1, 0.075, 0.07], '#ffe29a', d.small));
  const feetParts = [-1, 1].map((s) => ball([s * 0.085, 0.025, 0.07], [0.065, 0.028, 0.11], look.foot));

  const head = [
    ball([0, 0.66, 0.005], [0.14, 0.135, 0.13], look.back, d.mid),
    ...marks(kind, ball),
    ...[-1, 1].flatMap((s) => {
      const eye = kind === 'rockhopper' ? '#e0402f' : '#141a22';
      const parts = [ball([s * 0.062, 0.685, 0.118], [0.022, 0.024, 0.016], eye)];
      // The Adélie has a white ring round its eye; the others a spark in it.
      parts.unshift(kind === 'adelie'
        ? ball([s * 0.062, 0.685, 0.11], [0.038, 0.04, 0.016], '#ffffff')
        : ball([s * 0.056, 0.694, 0.133], [0.007, 0.007, 0.005], '#ffffff'));
      return parts;
    }),
    cyl({ c: at([0, 0.645, 0.17]), r: 0.045 * k, top: 0.008 * k, len: 0.12 * k, axis: 'z', sides: 5 }, look.beak),
  ];
  const flippers = [-1, 1].map((s) => blob({
    c: at([s * 0.205, 0.33, 0]), r: by([0.034, 0.17, 0.075]), seg: d.tiny, rot: [0, 0, s * 0.28],
  }, look.back));

  const neck = at([0, 0.56, 0]);
  // Down is positive: the emperor and the gentoo bow, the Adélie looks to the sky.
  const nod = { emperor: 0.85, adelie: -0.85, gentoo: 1.15, rockhopper: 0 }[kind];
  return [
    ...tag(body, { ...hop, rock }),
    ...tag(feetParts, hop),
    ...tag(head, nod ? { kind: MOVE.act, pivot: neck, axis: SIDEWAYS, amp: nod, turn, of, rock } : { ...hop, rock }),
    ...flippers.flatMap((flipper, n) => tag([flipper], kind === 'adelie'
      ? { kind: MOVE.beat, pivot: at([(n ? 1 : -1) * 0.17, 0.46, 0]), axis: FORWARD, amp: (n ? 1 : -1) * 1.35, turn, of, rock }
      : { ...hop, rock })),
  ];
}

/** A young sea elephant seal that rests on its belly. */
export function seaElephant(d, feet, turn, of) {
  const skin = '#8d7a72';
  const at = (x, y, z) => [x, feet + y, z];
  const ball = (x, y, z, r, colour, seg = d.small) => blob({ c: at(x, y, z), r, seg }, colour);
  const lying = [
    ball(0, 0.19, -0.24, [0.29, 0.22, 0.52], skin, d.big),
    ball(0, 0.2, 0.1, [0.25, 0.23, 0.3], skin, d.mid),
    ball(-0.09, 0.07, -0.76, [0.08, 0.045, 0.17], '#6f5f59'),
    ball(0.09, 0.07, -0.76, [0.08, 0.045, 0.17], '#6f5f59'),
    ball(-0.27, 0.05, 0.08, [0.14, 0.035, 0.085], '#6f5f59'),
    ball(0.27, 0.05, 0.08, [0.14, 0.035, 0.085], '#6f5f59'),
  ];
  const neck = at(0, 0.24, 0.14);
  const head = [
    ball(0, 0.39, 0.3, [0.18, 0.165, 0.18], skin, d.mid),
    ball(0, 0.37, 0.47, [0.1, 0.085, 0.1], '#9b857c'),
    ball(-0.085, 0.46, 0.43, [0.026, 0.03, 0.022], '#1d1a1c', d.tiny),
    ball(0.085, 0.46, 0.43, [0.026, 0.03, 0.022], '#1d1a1c', d.tiny),
  ];
  const mouth = [ball(0, 0.31, 0.38, [0.095, 0.035, 0.1], '#a8404f')];
  const jaw = [ball(0, 0.275, 0.39, [0.115, 0.05, 0.12], '#9b857c')];
  const lift = (amp) => ({ kind: MOVE.act, pivot: neck, axis: SIDEWAYS, amp, turn, of });
  // The head goes up further than the jaw: the mouth opens.
  return [
    ...tag(lying, { turn }),
    ...tag(head, lift(-0.75)),
    ...tag(mouth, lift(-0.45)),
    ...tag(jaw, lift(-0.16)),
  ];
}
