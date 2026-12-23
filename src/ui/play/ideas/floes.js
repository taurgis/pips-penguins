/** @file Two floes, in Pip's own words (docs/onboarding.md section 5). */

const messages = {
  nl: {
    say: 'Elke schots kantelt voor zich.',
    win: 'Allebei leeg!',
  },
  en: {
    say: 'Each one tips by itself.',
    win: 'Both of them empty!',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const floes = {
  name: 'floes',
  uses: (level) => level.floes === 2,
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // one of the two leaned and the other did not
  turned: (turn) => (turn.links.some((link) => link.tips.filter(Boolean).length === 1) ? { key: 'say' } : null),
};
