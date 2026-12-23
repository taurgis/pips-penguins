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
  de: {
    say: 'Die Mütze passt zu allen.',
    win: 'Bei denen passte sie am besten!',
  },
  fr: {
    say: 'Ce bonnet va avec tout le monde.',
    win: 'C’est là qu’il allait le mieux !',
  },
  es: {
    say: 'Ese gorro combina con todos.',
    win: '¡Ahí es donde mejor quedaba!',
  },
  pt: {
    say: 'Esse gorro combina com todos.',
    win: 'Foi ali que ele combinou melhor!',
  },
  it: {
    say: 'Quel berretto va bene con tutti.',
    win: 'Era proprio lì che stava meglio!',
  },
  pl: {
    say: 'Ta czapka pasuje do każdego.',
    win: 'Tam pasowała najlepiej!',
  },
  tr: {
    say: 'O bere herkese uyar.',
    win: 'En çok oraya yakıştı!',
  },
  id: {
    say: 'Topi itu cocok dengan semua.',
    win: 'Di situ paling cocok!',
  },
  ru: {
    say: 'Эта шапка подходит всем.',
    win: 'Там она подошла лучше всего!',
  },
  ar: {
    say: 'هذه القبعة تليق بالجميع.',
    win: 'هناك كانت أنسب ما تكون!',
  },
  hi: {
    say: 'यह टोपी सबके साथ जमती है।',
    win: 'वहाँ यह सबसे अच्छी जमी!',
  },
  'zh-Hans': {
    say: '这顶帽子和谁都能配。',
    win: '配在那儿正合适！',
  },
  ja: {
    say: 'その ぼうしは だれとでも なかま。',
    win: 'そこが いちばん ぴったりだったね！',
  },
  ko: {
    say: '그 모자는 누구와도 짝이 돼.',
    win: '거기가 가장 잘 맞았어!',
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
