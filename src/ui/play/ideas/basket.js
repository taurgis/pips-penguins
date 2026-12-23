/** @file The fish basket, in Pip's own words (docs/onboarding.md section 5). */

const messages = {
  nl: {
    say: 'Schuif mijn vis naar de pijltjes.',
    win: 'Mmm, vis! Dankjewel.',
    refused: 'De mand schuift alleen mee.',
    wrong: 'De mand komt verkeerd uit. Eén stap terug!',
  },
  en: {
    say: 'Slide my fish to the arrows.',
    win: 'Mmm, fish! Thank you.',
    refused: 'The basket only slides along.',
    wrong: 'The basket ends up on the wrong side. One step back!',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const basket = {
  name: 'basket',
  uses: (level) => Boolean(level.goal) || level.rows.some((row) => row.includes('F')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  refused: (why) => (why === 'basket' ? { key: 'refused' } : null),
  // the arrows on the board glow at the same moment
  hopeless: () => ({ key: 'wrong' }),
};
