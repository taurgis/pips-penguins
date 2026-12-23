/**
 * @file Front and back, in Pip's words (docs/onboarding.md section 5): the floe tips four ways.
 */

const messages = {
  nl: {
    say: 'Nu kan het vier kanten op.',
    win: 'Naar voren en terug!',
    front: 'Kijk, hij kantelt naar voren!',
    back: 'Kijk, hij kantelt naar achteren!',
  },
  en: {
    say: 'Now it tips four ways.',
    win: 'To the front and back!',
    front: 'Look, it tips to the front!',
    back: 'Look, it tips to the back!',
  },
  de: {
    say: 'Jetzt kippt sie nach vier Seiten.',
    win: 'Nach vorn und zurück!',
    front: 'Schau, sie kippt nach vorn!',
    back: 'Schau, sie kippt nach hinten!',
  },
  fr: {
    say: 'Maintenant, ça penche des quatre côtés.',
    win: 'Devant et derrière !',
    front: 'Regarde, ça penche vers l’avant !',
    back: 'Regarde, ça penche vers l’arrière !',
  },
  es: {
    say: 'Ahora se inclina hacia cuatro lados.',
    win: '¡Adelante y atrás!',
    front: '¡Mira, se inclina hacia delante!',
    back: '¡Mira, se inclina hacia atrás!',
  },
  pt: {
    say: 'Agora inclina para quatro lados.',
    win: 'Para a frente e para trás!',
    front: 'Olha, inclina para a frente!',
    back: 'Olha, inclina para trás!',
  },
  it: {
    say: 'Ora pende da quattro parti.',
    win: 'Avanti e indietro!',
    front: 'Guarda, pende in avanti!',
    back: 'Guarda, pende all’indietro!',
  },
  pl: {
    say: 'Teraz przechyla się w cztery strony.',
    win: 'W przód i w tył!',
    front: 'Patrz, przechyla się do przodu!',
    back: 'Patrz, przechyla się do tyłu!',
  },
  tr: {
    say: 'Artık dört yana yatabilir.',
    win: 'Öne de arkaya da!',
    front: 'Bak, öne yatıyor!',
    back: 'Bak, arkaya yatıyor!',
  },
  id: {
    say: 'Sekarang bisa miring ke empat arah.',
    win: 'Ke depan dan ke belakang!',
    front: 'Lihat, miring ke depan!',
    back: 'Lihat, miring ke belakang!',
  },
  ru: {
    say: 'Теперь кренится в четыре стороны.',
    win: 'Вперёд и назад!',
    front: 'Смотри, кренится вперёд!',
    back: 'Смотри, кренится назад!',
  },
  ar: {
    say: 'الآن يميل إلى أربع جهات.',
    win: 'إلى الأمام وإلى الخلف!',
    front: 'انظر، يميل إلى الأمام!',
    back: 'انظر، يميل إلى الخلف!',
  },
  hi: {
    say: 'अब यह चारों ओर झुकती है।',
    win: 'आगे भी, पीछे भी!',
    front: 'देखो, आगे झुक रही है!',
    back: 'देखो, पीछे झुक रही है!',
  },
  'zh-Hans': {
    say: '现在能往四边歪了。',
    win: '往前又往后！',
    front: '看，它往前歪了！',
    back: '看，它往后歪了！',
  },
  ja: {
    say: 'こんどは 4つの ほうに かたむくよ。',
    win: 'まえにも うしろにも！',
    front: '見て、まえに かたむくよ！',
    back: '見て、うしろに かたむくよ！',
  },
  ko: {
    say: '이제 네 쪽으로 기울어.',
    win: '앞으로도 뒤로도!',
    front: '봐, 앞으로 기울어!',
    back: '봐, 뒤로 기울어!',
  },
};

/** The first way to the front or back that a floe tips in this turn, or null. */
const deep = (/** @type {import('../../../contracts.js').Turn} */ turn) =>
  turn.links.flatMap((link) => link.tips).find((tip) => tip === 'front' || tip === 'back') ?? null;

/** @type {import('./index.js').CoachIdea} */
export const four = {
  name: 'four',
  uses: (level) => Boolean(level.four),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => {
    const way = deep(turn);
    return way ? { key: way } : null;
  },
};
