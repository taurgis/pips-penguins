/**
 * @file Fresh snow, in Pip's own words (docs/onboarding.md section 5).
 */

const messages = {
  nl: {
    say: 'Verse sneeuw! Daar blijf je staan.',
    win: 'Lekker zacht, die sneeuw.',
    stays: 'Die blijft in de sneeuw.',
  },
  en: {
    say: 'Fresh snow! That’s where you stop.',
    win: 'Nice and soft, that snow.',
    stays: 'That one stays in the snow.',
  },
  de: {
    say: 'Neuschnee! Da bleibst du stehen.',
    win: 'Schön weich, der Schnee.',
    stays: 'Der bleibt im Schnee.',
  },
  fr: {
    say: 'De la neige fraîche ! On s’arrête là.',
    win: 'Qu’elle est douce, cette neige.',
    stays: 'Celui-là reste dans la neige.',
  },
  es: {
    say: '¡Nieve fresca! Ahí te quedas.',
    win: 'Qué blandita está la nieve.',
    stays: 'Ese se queda en la nieve.',
  },
  pt: {
    say: 'Neve fofa! É aí que se para.',
    win: 'Que neve macia!',
    stays: 'Esse fica na neve.',
  },
  it: {
    say: 'Neve fresca! Lì ci si ferma.',
    win: 'Com’è morbida questa neve.',
    stays: 'Quello resta nella neve.',
  },
  pl: {
    say: 'Świeży śnieg! Tu się zostaje.',
    win: 'Ale miękki ten śnieg.',
    stays: 'Ten zostaje w śniegu.',
  },
  tr: {
    say: 'Taze kar! Orada durulur.',
    win: 'Ne yumuşak kar.',
    stays: 'O, karın içinde kalır.',
  },
  id: {
    say: 'Salju baru! Di situ berhenti.',
    win: 'Saljunya empuk sekali.',
    stays: 'Yang itu tetap di salju.',
  },
  ru: {
    say: 'Свежий снег! Там и остаются.',
    win: 'Какой мягкий снег!',
    stays: 'Этот останется в снегу.',
  },
  ar: {
    say: 'ثلج ناعم! هناك تتوقف.',
    win: 'ما أنعم هذا الثلج!',
    stays: 'هذا يبقى في الثلج.',
  },
  hi: {
    say: 'ताज़ी बर्फ़! यहीं रुक जाते हैं।',
    win: 'कितनी मुलायम बर्फ़ है!',
    stays: 'वह बर्फ़ में ही रहेगा।',
  },
  'zh-Hans': {
    say: '新下的雪！到那儿就停住了。',
    win: '这雪软软的，真舒服。',
    stays: '那一只要留在雪里。',
  },
  ja: {
    say: 'ふかふかの 雪！ そこで とまるよ。',
    win: 'ふわふわで きもちいいね。',
    stays: 'その こは 雪の 中に いるよ。',
  },
  ko: {
    say: '새로 온 눈이야! 거기서 멈춰.',
    win: '눈이 폭신해.',
    stays: '그 펭귄은 눈 속에 있어야 해.',
  },
};

/** Whether somebody slid or swapped into a heap in this turn. */
function into(turn, level) {
  const floor = level.floor?.join('') ?? '';
  const { a, b } = turn.move;
  const swapped = [[a, b], [b, a]].some(([to, from]) => floor[to] === '~' && turn.before.spots[from] !== null);
  return swapped || turn.links.some((link) => link.slides.some((slide) => !slide.gone && floor[slide.to] === '~'));
}

/** @type {import('./index.js').CoachIdea} */
export const snow = {
  name: 'snow',
  uses: (level) => Boolean(level.floor?.join('').includes('~')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn, level) => (into(turn, level) ? { key: 'stays' } : null),
};
