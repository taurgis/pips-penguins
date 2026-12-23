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
  de: {
    say: 'Jede Scholle kippt für sich.',
    win: 'Beide leer!',
  },
  fr: {
    say: 'Chaque banquise penche toute seule.',
    win: 'Les deux sont vides !',
  },
  es: {
    say: 'Cada témpano se inclina solo.',
    win: '¡Los dos vacíos!',
  },
  pt: {
    say: 'Cada bloco de gelo inclina sozinho.',
    win: 'Os dois vazios!',
  },
  it: {
    say: 'Ogni lastrone pende per conto suo.',
    win: 'Tutti e due vuoti!',
  },
  pl: {
    say: 'Każda kra przechyla się osobno.',
    win: 'Obie puste!',
  },
  tr: {
    say: 'Her buz kendi başına yatar.',
    win: 'İkisi de boşaldı!',
  },
  id: {
    say: 'Tiap bongkah es miring sendiri.',
    win: 'Dua-duanya kosong!',
  },
  ru: {
    say: 'Каждая льдина кренится сама.',
    win: 'Обе пустые!',
  },
  ar: {
    say: 'كل طوف يميل وحده.',
    win: 'الاثنان فارغان!',
  },
  hi: {
    say: 'हर बर्फ़ अलग-अलग झुकती है।',
    win: 'दोनों खाली!',
  },
  'zh-Hans': {
    say: '两块浮冰各歪各的。',
    win: '两块都空啦！',
  },
  ja: {
    say: 'こおりは べつべつに かたむくよ。',
    win: 'どっちも からっぽ！',
  },
  ko: {
    say: '얼음판은 따로따로 기울어.',
    win: '둘 다 비었어!',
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
