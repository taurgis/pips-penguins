/**
 * @file Frozen penguins, in Pip's words (docs/onboarding.md section 5). A dive right beside the cube
 * melts it.
 */

const messages = {
  nl: {
    say: 'Spring vlak naast het ijs!',
    win: 'Hè hè, lekker warm!',
    refused: 'Brr, bevroren. Spring er vlak naast.',
    thawed: 'Gesmolten! Die doet weer mee.',
  },
  en: {
    say: 'Jump right beside the ice!',
    win: 'Ah, nice and warm!',
    refused: 'Brr, frozen. Jump right beside it.',
    thawed: 'Melted! Back in the game.',
  },
  de: {
    say: 'Spring direkt neben das Eis!',
    win: 'Aah, schön warm!',
    refused: 'Brr, gefroren. Spring direkt daneben.',
    thawed: 'Geschmolzen! Wieder dabei.',
  },
  fr: {
    say: 'Saute juste à côté de la glace !',
    win: 'Ah, on est au chaud !',
    refused: 'Brr, c’est gelé. Saute juste à côté.',
    thawed: 'Fondu ! Le revoilà dans le jeu.',
  },
  es: {
    say: '¡Salta justo al lado del hielo!',
    win: '¡Ay, qué calentito!',
    refused: 'Brr, congelado. Salta justo al lado.',
    thawed: '¡Derretido! Vuelve a jugar.',
  },
  pt: {
    say: 'Pule bem ao lado do gelo!',
    win: 'Ah, que quentinho!',
    refused: 'Brr, congelado. Pule bem ao lado.',
    thawed: 'Derreteu! Voltou para o jogo.',
  },
  it: {
    say: 'Salta proprio accanto al ghiaccio!',
    win: 'Ah, che bel calduccio!',
    refused: 'Brr, congelato. Salta proprio accanto.',
    thawed: 'Sciolto! Torna in gioco.',
  },
  pl: {
    say: 'Skocz tuż obok lodu!',
    win: 'Ach, jak ciepło!',
    refused: 'Brr, zamarzło. Skocz tuż obok.',
    thawed: 'Lód stopniał! Gramy dalej.',
  },
  tr: {
    say: 'Buzun hemen yanına atla!',
    win: 'Oh, ne güzel sıcak!',
    refused: 'Brr, donmuş. Hemen yanına atla.',
    thawed: 'Eridi! Yine oyunda.',
  },
  id: {
    say: 'Lompat tepat di samping es!',
    win: 'Ah, hangatnya!',
    refused: 'Brr, beku. Lompat tepat di sampingnya.',
    thawed: 'Mencair! Ikut main lagi.',
  },
  ru: {
    say: 'Прыгни прямо рядом со льдом!',
    win: 'Ах, как тепло!',
    refused: 'Бр-р, замёрз. Прыгни прямо рядом.',
    thawed: 'Растаял! Снова в игре.',
  },
  ar: {
    say: 'اقفز بجانب الجليد تمامًا!',
    win: 'آه، دفء جميل!',
    refused: 'برر، متجمّد. اقفز بجانبه تمامًا.',
    thawed: 'ذاب! عاد إلى اللعب.',
  },
  hi: {
    say: 'बर्फ़ के ठीक पास कूदो!',
    win: 'आह, कितनी गरमी!',
    refused: 'बर्र, जमा हुआ। ठीक पास कूदो।',
    thawed: 'पिघल गई! फिर खेल में।',
  },
  'zh-Hans': {
    say: '跳到冰块旁边去！',
    win: '啊，真暖和！',
    refused: '嘶，冻住了。要跳在它旁边。',
    thawed: '化开啦！又能玩了。',
  },
  ja: {
    say: 'こおりの すぐ となりで とぼう！',
    win: 'ああ、あったかい！',
    refused: 'ブルル、こおってる。すぐ となりで とぼう。',
    thawed: 'とけた！ また あそべるね。',
  },
  ko: {
    say: '얼음 바로 옆에서 뛰어!',
    win: '아, 따뜻해!',
    refused: '덜덜, 꽁꽁 얼었어. 바로 옆에서 뛰어.',
    thawed: '녹았다! 다시 같이 놀자.',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const frozen = {
  name: 'frozen',
  uses: (level) => /[RYBG]/.test(level.rows.join('')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  refused: (why) => (why === 'frozen' ? { key: 'refused' } : null),
  turned: (turn) => (turn.links.some((link) => link.thaw.length) ? { key: 'thawed' } : null),
};
