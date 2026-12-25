/**
 * @file The sea elephant in Pip's words (docs/onboarding.md section 5): it is
 * far too heavy to move, and it weighs as much as six penguins.
 */

const messages = {
  nl: {
    say: 'Die is veel te zwaar!',
    win: 'Hij heeft niets gemerkt.',
    heavy: 'Veel te zwaar!',
    pulls: 'Zie je? Hij is het zwaarst.',
  },
  en: {
    say: 'That one is far too heavy!',
    win: 'It didn’t notice a thing.',
    heavy: 'Much too heavy!',
    pulls: 'See? It is the heaviest.',
  },
  de: {
    say: 'Der ist viel zu schwer!',
    win: 'Er hat nichts gemerkt.',
    heavy: 'Viel zu schwer!',
    pulls: 'Siehst du? Er ist am schwersten.',
  },
  fr: {
    say: 'Celui-là est bien trop lourd !',
    win: 'Il n’a rien remarqué.',
    heavy: 'Beaucoup trop lourd !',
    pulls: 'Tu vois ? Il pèse lourd.',
  },
  es: {
    say: '¡Ese pesa demasiado!',
    win: 'No se ha enterado de nada.',
    heavy: '¡Pesa muchísimo!',
    pulls: '¿Ves? Es el que más pesa.',
  },
  pt: {
    say: 'Esse é pesado demais!',
    win: 'Ele nem percebeu nada.',
    heavy: 'Pesado demais!',
    pulls: 'Viu? Ele é o mais pesado.',
  },
  it: {
    say: 'Quello è troppo pesante!',
    win: 'Non si è accorto di niente.',
    heavy: 'Troppo pesante!',
    pulls: 'Vedi? È il più pesante.',
  },
  pl: {
    say: 'Ten jest o wiele za ciężki!',
    win: 'Nawet nic nie zauważył.',
    heavy: 'Za ciężki!',
    pulls: 'Widzisz? On jest najcięższy.',
  },
  tr: {
    say: 'O çok ama çok ağır!',
    win: 'Hiçbir şey fark etmedi.',
    heavy: 'Fazla ağır!',
    pulls: 'Gördün mü? En ağırı o.',
  },
  id: {
    say: 'Yang itu terlalu berat!',
    win: 'Dia tidak merasa apa-apa.',
    heavy: 'Berat sekali!',
    pulls: 'Lihat? Dia paling berat.',
  },
  ru: {
    say: 'Он слишком тяжёлый!',
    win: 'Он ничего не заметил.',
    heavy: 'Тяжеленный!',
    pulls: 'Видишь? Он самый тяжёлый.',
  },
  ar: {
    say: 'هذا ثقيل جدًّا!',
    win: 'لم يلاحظ شيئًا.',
    heavy: 'ثقيل جدًّا!',
    pulls: 'أرأيت؟ هو الأثقل.',
  },
  hi: {
    say: 'वह तो बहुत भारी है!',
    win: 'उसे कुछ पता ही नहीं चला।',
    heavy: 'बहुत ही भारी!',
    pulls: 'देखा? वही सबसे भारी है।',
  },
  'zh-Hans': {
    say: '那家伙太重啦！',
    win: '它什么都没发觉。',
    heavy: '太重了！',
    pulls: '看见没？它最重。',
  },
  ja: {
    say: 'あれは おもすぎるよ！',
    win: 'ぜんぜん きづかなかったね。',
    heavy: 'おもすぎる！',
    pulls: 'ね？ いちばん おもいんだ。',
  },
  ko: {
    say: '저건 너무 무거워!',
    win: '아무것도 몰랐나 봐.',
    heavy: '너무 무거워!',
    pulls: '봤지? 쟤가 제일 무거워.',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const elephant = {
  name: 'elephant',
  uses: (level) => level.rows.some((row) => row.includes('E')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  // the floe went down where it lies, although fewer stood there
  turned: (turn) => (turn.links.some((link) => link.pulled.some(Boolean)) ? { key: 'pulls' } : null),
  refused: (why) => (why === 'elephant' ? { key: 'heavy' } : null),
};
