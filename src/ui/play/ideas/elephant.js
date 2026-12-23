/**
 * @file The sea elephant in Pip's words (docs/onboarding.md section 5): it is
 * far too heavy to move, and its side does not come up.
 */

const messages = {
  nl: {
    say: 'Die is veel te zwaar!',
    win: 'Hij heeft niets gemerkt.',
    heavy: 'Veel te zwaar!',
    held: 'Zie je? Niemand schuift.',
  },
  en: {
    say: 'That one is far too heavy!',
    win: 'It didn’t notice a thing.',
    heavy: 'Much too heavy!',
    held: 'See? Nobody slides.',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const elephant = {
  name: 'elephant',
  uses: (level) => level.rows.some((row) => row.includes('E')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // it kept its side down, so the floe stayed level
  turned: (turn) => (turn.links.some((link) => link.held.includes('elephant')) ? { key: 'held' } : null),
  refused: (why) => (why === 'elephant' ? { key: 'heavy' } : null),
};
