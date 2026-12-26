/**
 * The play screen: buttons and cards. Dutch and English are here, the other languages in the files
 * beside this one. Pip's own lines belong to the coach (`coach-messages.js`).
 */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    home: 'Naar het begin',
    level: 'Level {n}',
    restart: 'Opnieuw',
    undo: 'Stap terug',
    help: 'Help',
    offer: 'Ander level',
    readAloud: 'Lees voor',
    soundOn: 'Geluid aan',
    solved: 'Iedereen zwemt!',
    next: 'Volgende',
    again: 'Nog eens',
    map: 'Kaart',
    allDone: 'De hele reis is gedaan!',
    hopeless: 'Zo lukt het niet meer. Eén stap terug!',
    tired: 'Pip is moe. Even rusten.',
    restBreak: 'Even rekken en wat water drinken!',
    lastOne: 'Nog deze, dan rusten we.',
  },
  en: {
    home: 'To the start',
    level: 'Level {n}',
    restart: 'Again',
    undo: 'Step back',
    help: 'Help',
    offer: 'Another level',
    readAloud: 'Read to me',
    soundOn: 'Sound on',
    solved: 'Everybody swims!',
    next: 'Next',
    again: 'Once more',
    map: 'Map',
    allDone: 'The whole journey is done!',
    hopeless: 'This won’t work any more. One step back!',
    tired: 'Pip is tired. Rest now.',
    restBreak: 'Stretch and drink some water!',
    lastOne: 'This one, then we rest.',
  },
  ...west,
  ...middle,
  ...asia,
};
