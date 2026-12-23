/**
 * @file The hole in Pip's words (docs/onboarding.md section 5): the one without
 * friends goes through it, and nobody can stand on it. What a tap on it gets is
 * said only the first time.
 */

const messages = {
  nl: {
    say: 'Eén past nergens bij. Door het gat!',
    win: 'Plons, die is er ook!',
    in: 'Plons, door het gat!',
    empty: 'Daar kun je niet staan.',
    left: 'Er blijft er één over. Eén stap terug!',
  },
  en: {
    say: 'One has no match. Through the hole!',
    win: 'Splash, that one made it too!',
    in: 'Splash, through the hole!',
    empty: 'Nobody can stand there.',
    left: 'One will be left behind. One step back!',
  },
};

/** The levels in which Pip has said why nobody can stand there. */
const told = new WeakSet();

/** @type {import('./index.js').CoachIdea} */
export const hole = {
  name: 'hole',
  uses: (level) => Boolean(level.floor?.join('').includes('o')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.links.some((link) => link.slides.some((slide) => slide.gone)) ? { key: 'in' } : null),
  refused(why, level) {
    if (why !== 'hole' || told.has(level)) return null;
    told.add(level);
    return { key: 'empty' };
  },
  hopeless: () => ({ key: 'left' }),
};
