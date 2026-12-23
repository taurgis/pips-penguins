/**
 * @file Front and back, in Pip's words (docs/onboarding.md section 5): the floe tips four ways.
 */

const messages = {
  nl: {
    say: 'Nu kan het vier kanten op.',
    win: 'Naar voren en terug!',
    front: 'Kijk, hij kantelt naar voren!',
    back: 'Kijk, hij kantelt naar achteren!',
  },
  en: {
    say: 'Now it tips four ways.',
    win: 'To the front and back!',
    front: 'Look, it tips to the front!',
    back: 'Look, it tips to the back!',
  },
};

/** The first way to the front or back that a floe tips in this turn, or null. */
const deep = (/** @type {import('../../../contracts.js').Turn} */ turn) =>
  turn.links.flatMap((link) => link.tips).find((tip) => tip === 'front' || tip === 'back') ?? null;

/** @type {import('./index.js').CoachIdea} */
export const four = {
  name: 'four',
  uses: (level) => Boolean(level.four),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => {
    const way = deep(turn);
    return way ? { key: way } : null;
  },
};
