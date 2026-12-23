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
  de: {
    say: 'Der Block hält dich auf.',
    win: 'Bonk! Gut genutzt.',
    knock: 'Bonk! Gegen den Eisblock.',
    stays: 'Der Eisblock bleibt stehen.',
  },
  fr: {
    say: 'Ce bloc t’arrête.',
    win: 'Boum ! Bien joué.',
    knock: 'Boum ! Contre le bloc de glace.',
    stays: 'Ce bloc de glace ne bouge pas.',
  },
  es: {
    say: 'Ese bloque te frena.',
    win: '¡Pum! Bien usado.',
    knock: '¡Pum! Contra el bloque de hielo.',
    stays: 'Ese bloque de hielo no se mueve.',
  },
  pt: {
    say: 'Esse bloco segura você.',
    win: 'Tum! Bem usado.',
    knock: 'Tum! No bloco de gelo.',
    stays: 'Esse bloco de gelo fica parado.',
  },
  it: {
    say: 'Quel blocco ti ferma.',
    win: 'Bonk! Usato bene.',
    knock: 'Bonk! Contro il blocco di ghiaccio.',
    stays: 'Quel blocco di ghiaccio non si muove.',
  },
  pl: {
    say: 'Ten blok cię zatrzyma.',
    win: 'Bum! Dobrze to wyszło.',
    knock: 'Bum! W blok lodu.',
    stays: 'Ten blok lodu ani drgnie.',
  },
  tr: {
    say: 'O blok seni durdurur.',
    win: 'Tok! İyi kullandın.',
    knock: 'Tok! Buz bloğuna.',
    stays: 'O buz bloğu yerinde kalır.',
  },
  id: {
    say: 'Balok itu menahanmu.',
    win: 'Duk! Pintar memakainya.',
    knock: 'Duk! Kena balok es.',
    stays: 'Balok es itu tidak bergerak.',
  },
  ru: {
    say: 'Этот кубик остановит.',
    win: 'Бум! Отлично придумано.',
    knock: 'Бум! Прямо в ледяную глыбу.',
    stays: 'Эта глыба не двигается.',
  },
  ar: {
    say: 'ذلك المكعّب يوقفك.',
    win: 'طق! استعملته جيدًا.',
    knock: 'طق! في مكعّب الجليد.',
    stays: 'مكعّب الجليد هذا لا يتحرك.',
  },
  hi: {
    say: 'वह सिल्ली तुम्हें रोकती है।',
    win: 'धप! बढ़िया इस्तेमाल।',
    knock: 'धप! बर्फ़ की सिल्ली से।',
    stays: 'वह सिल्ली अपनी जगह रहती है।',
  },
  'zh-Hans': {
    say: '那块冰会挡住你。',
    win: '咚！用得好。',
    knock: '咚！撞上大冰块了。',
    stays: '那块大冰块动不了。',
  },
  ja: {
    say: 'あの ブロックで とまるよ。',
    win: 'ゴン！ うまく つかったね。',
    knock: 'ゴン！ こおりの ブロックだ。',
    stays: 'あの ブロックは うごかないよ。',
  },
  ko: {
    say: '저 얼음 덩어리가 막아 줘.',
    win: '쿵! 잘 썼어.',
    knock: '쿵! 얼음 덩어리에 부딪혔어.',
    stays: '저 얼음 덩어리는 안 움직여.',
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
