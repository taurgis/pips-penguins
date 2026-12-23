/**
 * @file Frozen penguins, in Pip's words (docs/onboarding.md section 5). A dive right beside the cube
 * melts it.
 */

const messages = {
  nl: {
    say: 'Spring vlak naast het ijs!',
    win: 'Hè hè, lekker warm!',
    refused: 'Brr, bevroren. Spring er vlak naast.',
    thawed: 'Gesmolten! Die doet weer mee.',
  },
  en: {
    say: 'Jump right beside the ice!',
    win: 'Ah, nice and warm!',
    refused: 'Brr, frozen. Jump right beside it.',
    thawed: 'Melted! Back in the game.',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const frozen = {
  name: 'frozen',
  uses: (level) => /[RYBG]/.test(level.rows.join('')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  refused: (why) => (why === 'frozen' ? { key: 'refused' } : null),
  turned: (turn) => (turn.links.some((link) => link.thaw.length) ? { key: 'thawed' } : null),
};
