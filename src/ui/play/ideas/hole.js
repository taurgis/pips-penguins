/**
 * @file The hole in Pip's words (docs/onboarding.md section 5): the one without
 * friends goes through it, and nobody can stand on it. What a tap on it gets is
 * said only the first time.
 */

const messages = {
  nl: {
    say: 'Eén past nergens bij. Door het gat!',
    win: 'Plons, die is er ook!',
    in: 'Plons, door het gat!',
    empty: 'Daar kun je niet staan.',
    left: 'Er blijft er één over. Eén stap terug!',
  },
  en: {
    say: 'One has no match. Through the hole!',
    win: 'Splash, that one made it too!',
    in: 'Splash, through the hole!',
    empty: 'Nobody can stand there.',
    left: 'One will be left behind. One step back!',
  },
  de: {
    say: 'Einer passt nirgends. Ab durchs Loch!',
    win: 'Platsch, der ist auch da!',
    in: 'Platsch, durchs Loch!',
    empty: 'Da kann keiner stehen.',
    left: 'Einer bleibt übrig. Einen Schritt zurück!',
  },
  fr: {
    say: 'Un est tout seul. Par le trou !',
    win: 'Plouf, lui aussi y est !',
    in: 'Plouf, par le trou !',
    empty: 'Personne ne tient là.',
    left: 'Il en restera un. Reviens en arrière !',
  },
  es: {
    say: 'Uno no tiene pareja. ¡Por el agujero!',
    win: '¡Chof, ese también llegó!',
    in: '¡Chof, por el agujero!',
    empty: 'Ahí no se puede estar.',
    left: 'Quedará uno solo. ¡Un paso atrás!',
  },
  pt: {
    say: 'Um ficou sem par. Pelo buraco!',
    win: 'Tchibum, esse também chegou!',
    in: 'Tchibum, pelo buraco!',
    empty: 'Ali ninguém consegue ficar.',
    left: 'Vai sobrar um. Volte um passo!',
  },
  it: {
    say: 'Uno è spaiato. Giù nel buco!',
    win: 'Splash, c’è anche lui!',
    in: 'Splash, giù nel buco!',
    empty: 'Lì non ci si può stare.',
    left: 'Uno resterà da solo. Un passo indietro!',
  },
  pl: {
    say: 'Jeden nie ma pary. Przez dziurę!',
    win: 'Plusk, ten też już jest!',
    in: 'Plusk, przez dziurę!',
    empty: 'Tam nie da się stać.',
    left: 'Jeden zostanie. Cofnij o krok!',
  },
  tr: {
    say: 'Birinin eşi yok. Delikten aşağı!',
    win: 'Cup, o da geldi!',
    in: 'Cup, delikten aşağı!',
    empty: 'Orada durulmaz.',
    left: 'Biri geride kalacak. Bir adım geri!',
  },
  id: {
    say: 'Satu tidak punya teman. Lewat lubang!',
    win: 'Byur, dia juga sampai!',
    in: 'Byur, lewat lubang!',
    empty: 'Tidak bisa berdiri di situ.',
    left: 'Satu akan tertinggal. Mundur selangkah!',
  },
  ru: {
    say: 'Одному нет пары. В лунку!',
    win: 'Плюх, и он в воде!',
    in: 'Плюх, прямо в лунку!',
    empty: 'Там стоять нельзя.',
    left: 'Один останется. Сделай шаг назад!',
  },
  ar: {
    say: 'واحد بلا رفاق. من الثقب!',
    win: 'طشّ، هو أيضًا وصل!',
    in: 'طشّ، من الثقب!',
    empty: 'لا يمكن الوقوف هناك.',
    left: 'سيبقى واحد وحده. ارجع خطوة!',
  },
  hi: {
    say: 'एक का कोई जोड़ नहीं। छेद से!',
    win: 'छपाक, वह भी पहुँच गया!',
    in: 'छपाक, छेद से!',
    empty: 'वहाँ कोई खड़ा नहीं हो सकता।',
    left: 'एक पीछे रह जाएगा। एक कदम पीछे!',
  },
  'zh-Hans': {
    say: '有一只凑不成对。钻冰洞吧！',
    win: '扑通，它也下去啦！',
    in: '扑通，钻进洞里！',
    empty: '那儿站不住。',
    left: '会剩下一只。退一步吧！',
  },
  ja: {
    say: 'ひとりだけ あまるね。あなから いこう！',
    win: 'ざぶん、あの こも いけた！',
    in: 'ざぶん、あなへ！',
    empty: 'そこには 立てないよ。',
    left: 'ひとり のこっちゃう。ひとつ もどろう！',
  },
  ko: {
    say: '하나는 짝이 없어. 구멍으로!',
    win: '풍덩, 그 친구도 성공!',
    in: '풍덩, 구멍으로!',
    empty: '거기에는 설 수 없어.',
    left: '하나가 남게 돼. 한 수 뒤로!',
  },
};

/** The levels in which Pip has said why nobody can stand there. */
const told = new WeakSet();

/** @type {import('./index.js').CoachIdea} */
export const hole = {
  name: 'hole',
  uses: (level) => Boolean(level.floor?.join('').includes('o')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  turned: (turn) => (turn.links.some((link) => link.slides.some((slide) => slide.gone)) ? { key: 'in' } : null),
  refused(why, level) {
    if (why !== 'hole' || told.has(level)) return null;
    told.add(level);
    return { key: 'empty' };
  },
  hopeless: () => ({ key: 'left' }),
};
