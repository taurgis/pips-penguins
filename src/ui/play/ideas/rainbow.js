/** @file The rainbow hat, in Pip's own words (docs/onboarding.md section 5). */

const messages = {
  nl: {
    say: 'Die muts past bij iedereen.',
    win: 'Bij hen paste hij het best!',
  },
  en: {
    say: 'That hat goes with everyone.',
    win: 'That’s where it fitted best!',
  },
};

/** Who wears it: the figures are numbered in the order of the letters of the level. */
const starsOf = (/** @type {import('../../../contracts.js').Level} */ level) =>
  [...level.rows.join('')].filter((letter) => letter !== '.').flatMap((letter, id) => (letter === '*' ? [id] : []));

/** @type {import('./index.js').CoachIdea} */
export const rainbow = {
  name: 'rainbow',
  uses: (level) => starsOf(level).length > 0,
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // it has just helped a row
  turned: (turn, level) => {
    const stars = starsOf(level);
    return turn.links.some((link) => link.out.some(({ id }) => stars.includes(id))) ? { key: 'say' } : null;
  },
};
