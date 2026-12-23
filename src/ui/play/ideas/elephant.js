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
  de: {
    say: 'Der ist viel zu schwer!',
    win: 'Er hat nichts gemerkt.',
    heavy: 'Viel zu schwer!',
    held: 'Siehst du? Keiner rutscht.',
  },
  fr: {
    say: 'Celui-là est bien trop lourd !',
    win: 'Il n’a rien remarqué.',
    heavy: 'Beaucoup trop lourd !',
    held: 'Tu vois ? Personne ne glisse.',
  },
  es: {
    say: '¡Ese pesa demasiado!',
    win: 'No se ha enterado de nada.',
    heavy: '¡Pesa muchísimo!',
    held: '¿Ves? Nadie resbala.',
  },
  pt: {
    say: 'Esse é pesado demais!',
    win: 'Ele nem percebeu nada.',
    heavy: 'Pesado demais!',
    held: 'Viu? Ninguém escorrega.',
  },
  it: {
    say: 'Quello è troppo pesante!',
    win: 'Non si è accorto di niente.',
    heavy: 'Troppo pesante!',
    held: 'Vedi? Nessuno scivola.',
  },
  pl: {
    say: 'Ten jest o wiele za ciężki!',
    win: 'Nawet nic nie zauważył.',
    heavy: 'Za ciężki!',
    held: 'Widzisz? Nikt nie jedzie.',
  },
  tr: {
    say: 'O çok ama çok ağır!',
    win: 'Hiçbir şey fark etmedi.',
    heavy: 'Fazla ağır!',
    held: 'Gördün mü? Kimse kaymıyor.',
  },
  id: {
    say: 'Yang itu terlalu berat!',
    win: 'Dia tidak merasa apa-apa.',
    heavy: 'Berat sekali!',
    held: 'Lihat? Tak ada yang meluncur.',
  },
  ru: {
    say: 'Он слишком тяжёлый!',
    win: 'Он ничего не заметил.',
    heavy: 'Тяжеленный!',
    held: 'Видишь? Никто не скользит.',
  },
  ar: {
    say: 'هذا ثقيل جدًّا!',
    win: 'لم يلاحظ شيئًا.',
    heavy: 'ثقيل جدًّا!',
    held: 'أرأيت؟ لا أحد ينزلق.',
  },
  hi: {
    say: 'वह तो बहुत भारी है!',
    win: 'उसे कुछ पता ही नहीं चला।',
    heavy: 'बहुत ही भारी!',
    held: 'देखा? कोई नहीं फिसला।',
  },
  'zh-Hans': {
    say: '那家伙太重啦！',
    win: '它什么都没发觉。',
    heavy: '太重了！',
    held: '看见没？谁也不滑。',
  },
  ja: {
    say: 'あれは おもすぎるよ！',
    win: 'ぜんぜん きづかなかったね。',
    heavy: 'おもすぎる！',
    held: 'ね？ だれも すべらないよ。',
  },
  ko: {
    say: '저건 너무 무거워!',
    win: '아무것도 몰랐나 봐.',
    heavy: '너무 무거워!',
    held: '봤지? 아무도 안 미끄러져.',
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
