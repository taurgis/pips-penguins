/**
 * The play screen: buttons and cards. Dutch and English are here, the other languages in the files
 * beside this one. Pip's own lines belong to the coach (`coach-messages.js`).
 */
import shared from 'pips-engine/ui/play/messages.js';
import { mergeMessages } from '../../i18n/index.js';
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default mergeMessages(shared, {
  nl: {
    level: 'Level {n}',
    restart: 'Opnieuw',
    undo: 'Stap terug',
    help: 'Help',
    offer: 'Ander level',
    solved: 'Iedereen zwemt!',
    again: 'Nog eens',
    map: 'Kaart',
    allDone: 'De hele reis is gedaan!',
    hopeless: 'Zo lukt het niet meer. Eén stap terug!',
  },
  en: {
    level: 'Level {n}',
    restart: 'Again',
    help: 'Help',
    offer: 'Another level',
    solved: 'Everybody swims!',
    again: 'Once more',
    map: 'Map',
    allDone: 'The whole journey is done!',
    hopeless: 'This won’t work any more. One step back!',
  },
  ...west,
  ...middle,
  ...asia,
});
