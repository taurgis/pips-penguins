/**
 * @file Pip who helps, in Pip's own words (docs/onboarding.md section 5). He speaks of himself: he
 * holds a side, and a tap on him makes him walk.
 */

const messages = {
  nl: {
    say: 'Ik houd deze kant beneden!',
    win: 'Samen gaat het beter!',
    walk: 'Tik op mij, dan loop ik.',
    held: 'Zie je? Ik houd hem tegen!',
  },
  en: {
    say: 'I’ll hold this side down!',
    win: 'Better together!',
    walk: 'Tap me and I’ll walk.',
    held: 'See? I’m holding it down!',
  },
  de: {
    say: 'Ich halte diese Seite unten!',
    win: 'Zusammen geht es besser!',
    walk: 'Tipp auf mich, dann gehe ich.',
    held: 'Siehst du? Ich halte sie fest!',
  },
  fr: {
    say: 'Je retiens ce côté !',
    win: 'À deux, c’est mieux !',
    walk: 'Touche-moi, et je marche.',
    held: 'Tu vois ? Je la retiens !',
  },
  es: {
    say: '¡Yo sujeto este lado!',
    win: '¡Juntos sale mejor!',
    walk: 'Tócame y camino.',
    held: '¿Ves? ¡Lo sujeto yo!',
  },
  pt: {
    say: 'Eu seguro este lado!',
    win: 'Juntos é melhor!',
    walk: 'Toque em mim que eu ando.',
    held: 'Viu? Eu estou segurando!',
  },
  it: {
    say: 'Tengo giù io questo lato!',
    win: 'Insieme è meglio!',
    walk: 'Toccami e cammino.',
    held: 'Vedi? Lo tengo giù io!',
  },
  pl: {
    say: 'Ja przytrzymam tę stronę!',
    win: 'Razem idzie lepiej!',
    walk: 'Dotknij mnie, a pójdę.',
    held: 'Widzisz? Ja ją trzymam!',
  },
  tr: {
    say: 'Bu tarafı ben tutarım!',
    win: 'Birlikte daha güzel!',
    walk: 'Bana dokun, yürüyeyim.',
    held: 'Gördün mü? Ben tutuyorum!',
  },
  id: {
    say: 'Aku tahan sisi ini!',
    win: 'Bersama lebih baik!',
    walk: 'Ketuk aku, nanti aku jalan.',
    held: 'Lihat? Aku menahannya!',
  },
  ru: {
    say: 'Я удержу этот край!',
    win: 'Вместе лучше!',
    walk: 'Нажми на меня, и я пойду.',
    held: 'Видишь? Я держу!',
  },
  ar: {
    say: 'سأثبّت هذا الجانب!',
    win: 'معًا أحسن!',
    walk: 'المسني وسأمشي.',
    held: 'أرأيت؟ أنا أثبّته!',
  },
  hi: {
    say: 'मैं यह तरफ़ दबाकर रखूँगा!',
    win: 'साथ में और मज़ा!',
    walk: 'मुझे छुओ, मैं चलूँगा।',
    held: 'देखा? मैंने रोक रखा है!',
  },
  'zh-Hans': {
    say: '我来压住这一边！',
    win: '一起做更好！',
    walk: '点点我，我就走。',
    held: '看见没？我压住啦！',
  },
  ja: {
    say: 'こっちがわは ぼくが おさえる！',
    win: 'いっしょだと うまくいくね！',
    walk: 'ぼくを タップすると あるくよ。',
    held: 'ね？ ぼくが おさえてるよ！',
  },
  ko: {
    say: '이쪽은 내가 누르고 있을게!',
    win: '함께하니 더 좋아!',
    walk: '나를 누르면 걸어갈게.',
    held: '봤지? 내가 누르고 있어!',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const pip = {
  name: 'pip',
  uses: (level) => Boolean(level.pip),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.links.some((link) => link.held.includes('pip')) ? { key: 'held' } : null),
  // His first step only says where he has to be; at the second he goes there himself.
  help: (help) => ('walk' in help && help.step === 1 ? { key: 'walk' } : null),
  // A child that waits and has not seen him walk yet: he says how, and a hand taps him.
  waiting: (_level, walked) => (walked ? null : { key: 'walk', hand: { pip: null } }),
};
