/** @file The fish basket, in Pip's own words (docs/onboarding.md section 5). */

const messages = {
  nl: {
    say: 'Schuif mijn vis naar de pijltjes.',
    win: 'Mmm, vis! Dankjewel.',
    refused: 'De mand schuift alleen mee.',
    wrong: 'De mand komt verkeerd uit. Eén stap terug!',
  },
  en: {
    say: 'Slide my fish to the arrows.',
    win: 'Mmm, fish! Thank you.',
    refused: 'The basket only slides along.',
    wrong: 'The basket ends up on the wrong side. One step back!',
  },
  de: {
    say: 'Schieb meinen Fisch zu den Pfeilen.',
    win: 'Mmm, Fisch! Danke.',
    refused: 'Der Korb rutscht nur mit.',
    wrong: 'Der Korb landet falsch. Einen Schritt zurück!',
  },
  fr: {
    say: 'Amène mon poisson aux flèches.',
    win: 'Miam, du poisson ! Merci.',
    refused: 'Le panier ne fait que glisser.',
    wrong: 'Le panier arrivera du mauvais côté. Reviens !',
  },
  es: {
    say: 'Lleva mi pescado a las flechas.',
    win: '¡Mmm, pescado! Gracias.',
    refused: 'La cesta solo se desliza.',
    wrong: 'La cesta acabará en el otro lado. ¡Atrás!',
  },
  pt: {
    say: 'Leve meu peixe até as setas.',
    win: 'Hum, peixe! Obrigado.',
    refused: 'O cesto só escorrega junto.',
    wrong: 'O cesto vai parar do lado errado. Volte!',
  },
  it: {
    say: 'Porta il mio pesce alle frecce.',
    win: 'Mmm, pesce! Grazie.',
    refused: 'La cesta scivola e basta.',
    wrong: 'La cesta finisce dal lato sbagliato. Indietro!',
  },
  pl: {
    say: 'Dowieź moją rybę do strzałek.',
    win: 'Mniam, ryba! Dziękuję.',
    refused: 'Koszyk tylko się zsuwa.',
    wrong: 'Koszyk trafi na złą stronę. Cofnij!',
  },
  tr: {
    say: 'Balığımı oklara doğru kaydır.',
    win: 'Mmm, balık! Teşekkürler.',
    refused: 'Sepet yalnızca birlikte kayar.',
    wrong: 'Sepet yanlış tarafa gidecek. Geri al!',
  },
  id: {
    say: 'Bawa ikanku ke tanda panah.',
    win: 'Mmm, ikan! Terima kasih.',
    refused: 'Keranjang hanya ikut meluncur.',
    wrong: 'Keranjang akan salah sisi. Mundur selangkah!',
  },
  ru: {
    say: 'Довези мою рыбу до стрелок.',
    win: 'М-м, рыбка! Спасибо.',
    refused: 'Корзина только скользит.',
    wrong: 'Корзина окажется не там. Шаг назад!',
  },
  ar: {
    say: 'أوصل سمكي إلى الأسهم.',
    win: 'ممم، سمك! شكرًا.',
    refused: 'السلة تنزلق معهم فقط.',
    wrong: 'ستصل السلة إلى الجهة الخطأ. ارجع!',
  },
  hi: {
    say: 'मेरी मछली तीरों तक पहुँचाओ।',
    win: 'म्म, मछली! धन्यवाद।',
    refused: 'टोकरी बस साथ फिसलती है।',
    wrong: 'टोकरी गलत तरफ़ पहुँचेगी। एक कदम पीछे!',
  },
  'zh-Hans': {
    say: '把我的鱼送到箭头那儿。',
    win: '嗯，是鱼！谢谢。',
    refused: '鱼篮只会跟着滑。',
    wrong: '鱼篮会跑错边。退一步吧！',
  },
  ja: {
    say: 'ぼくの さかなを やじるしまで はこんで。',
    win: 'もぐもぐ、さかな！ ありがとう。',
    refused: 'かごは すべって うごくだけ。',
    wrong: 'かごが ちがうほうへ いくよ。もどろう！',
  },
  ko: {
    say: '내 물고기를 화살표까지 옮겨 줘.',
    win: '냠냠, 물고기! 고마워.',
    refused: '바구니는 미끄러지기만 해.',
    wrong: '바구니가 반대쪽에 닿아. 한 수 뒤로!',
  },
};

/** @type {import('./index.js').CoachIdea} */
export const basket = {
  name: 'basket',
  uses: (level) => Boolean(level.goal) || level.rows.some((row) => row.includes('F')),
  messages,
  say: () => ({ key: 'say' }),
  win: () => ({ key: 'win' }),
  refused: (why) => (why === 'basket' ? { key: 'refused' } : null),
  // the arrows on the board glow at the same moment
  hopeless: () => ({ key: 'wrong' }),
};
