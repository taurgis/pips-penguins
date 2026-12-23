/**
 * @file Pip who helps, in Pip's own words (docs/onboarding.md section 5). He speaks of himself: he
 * holds a side, and a tap on him makes him walk.
 */

const messages = {
  nl: {
    say: 'Ik houd deze kant beneden!',
    win: 'Samen gaat het beter!',
    walk: 'Tik op mij, dan loop ik.',
    held: 'Zie je? Ik houd hem tegen!',
  },
  en: {
    say: 'I’ll hold this side down!',
    win: 'Better together!',
    walk: 'Tap me and I’ll walk.',
    held: 'See? I’m holding it down!',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const pip = {
  name: 'pip',
  uses: (level) => Boolean(level.pip),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.links.some((link) => link.held.includes('pip')) ? { key: 'held' } : null),
  // His first step only says where he has to be; at the second he goes there himself.
  help: (help) => ('walk' in help && help.step === 1 ? { key: 'walk' } : null),
  // A child that waits and has not seen him walk yet: he says how, and a hand taps him.
  waiting: (_level, walked) => (walked ? null : { key: 'walk', hand: { pip: null } }),
};
