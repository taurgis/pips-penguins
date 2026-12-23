/**
 * @file The ice block, in Pip's own words (docs/onboarding.md section 5).
 */

const messages = {
  nl: {
    say: 'Dat blok houdt je tegen.',
    win: 'Bonk! Goed gebruikt.',
    knock: 'Bonk! Tegen het ijsblok.',
    stays: 'Dat ijsblok blijft staan.',
  },
  en: {
    say: 'That block stops you.',
    win: 'Bonk! Well used.',
    knock: 'Bonk! Into the ice block.',
    stays: 'That ice block stays put.',
  },
};

const WAYS = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };

/** Whether somebody slid up against a block in this turn. */
function knocked(turn, level) {
  const floor = level.floor?.join('') ?? '';
  const width = level.rows[0].length;
  return turn.links.some((link) => link.slides.some((slide) => {
    const tip = link.tips[slide.floe];
    if (slide.gone || !tip) return false;
    const [dx, dz] = WAYS[tip];
    // a step to the side may not wrap round to the next row
    if (dx && Math.floor((slide.to + dx) / width) !== Math.floor(slide.to / width)) return false;
    return floor[slide.to + dx + dz * width] === '#';
  }));
}

/** The levels in which Pip has said that a block stays: words only the first time (design.md 5). */
const told = new WeakSet();

/** @type {import('./index.js').CoachIdea} */
export const block = {
  name: 'block',
  uses: (level) => Boolean(level.floor?.join('').includes('#')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn, level) => (knocked(turn, level) ? { key: 'knock' } : null),
  refused(why, level) {
    if (why !== 'block' || told.has(level)) return null;
    told.add(level);
    return { key: 'stays' };
  },
};
