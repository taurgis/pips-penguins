/**
 * @file Fresh snow, in Pip's own words (docs/onboarding.md section 5).
 */

const messages = {
  nl: {
    say: 'Verse sneeuw! Daar blijf je staan.',
    win: 'Lekker zacht, die sneeuw.',
    stays: 'Die blijft in de sneeuw.',
  },
  en: {
    say: 'Fresh snow! That’s where you stop.',
    win: 'Nice and soft, that snow.',
    stays: 'That one stays in the snow.',
  },
};

/** Whether somebody slid or swapped into a heap in this turn. */
function into(turn, level) {
  const floor = level.floor?.join('') ?? '';
  const { a, b } = turn.move;
  const swapped = [[a, b], [b, a]].some(([to, from]) => floor[to] === '~' && turn.before.spots[from] !== null);
  return swapped || turn.links.some((link) => link.slides.some((slide) => !slide.gone && floor[slide.to] === '~'));
}

/** @type {import('./index.js').CoachIdea} */
export const snow = {
  name: 'snow',
  uses: (level) => Boolean(level.floor?.join('').includes('~')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn, level) => (into(turn, level) ? { key: 'stays' } : null),
};
