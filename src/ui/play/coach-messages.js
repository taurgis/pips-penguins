/**
 * Pip's own lines (docs/onboarding.md sections 2 to 4). Dutch leads. At most six words where
 * possible, twelve where he explains. Every later idea keeps its own words in `ideas/`.
 * Dutch and English are here, the other languages in the files beside this one.
 */
import asia from './coach-messages-asia.js';
import middle from './coach-messages-middle.js';
import west from './coach-messages-west.js';

export default {
  nl: {
    level1: { say: 'Veeg de pinguïn naar beneden!', win: 'Drie dezelfde mutsen, en plons!' },
    level2: { say: 'Kijk wat de schots doet.', win: 'De rest glijdt vanzelf weg!' },
    level3: { say: 'Waar ze springen, komt het omhoog.', win: 'Heen en weer, dat kan jij!' },
    level4: { say: 'Wie laat je eerst springen?', win: 'De volgorde telt. Goed gezien!' },
    level5: { say: 'Eén sprong kan een feestje worden.', win: 'Drie rijtjes in één keer!' },
    level6: { say: 'Houd je vinger even stil. Wat gebeurt er?', win: 'Eerst kijken, dan loslaten. Slim!' },
    level7: { say: 'Uit het midden? Dan blijft hij recht.', win: 'Mooi recht gehouden!' },
    level8: { say: 'Zoek de sprong die vanzelf doorgaat.', win: 'Dat ging vanzelf!' },
    level9: { say: 'Een lastige! Terug mag altijd.', win: 'Wauw, dat was goed bedacht!' },
    level10: { say: 'Iedereen is er. Zwemfeest!', win: 'Allemaal in het water!' },
    stuck: 'Zo lukt het niet meer. Eén stap terug!',
    noRow: 'Zo staan er geen drie naast elkaar.',
    same: 'Die twee zijn hetzelfde.',
    while: {
      tip: 'De schots kantelt. Glijden maar!',
      level: 'Recht gebleven. Niemand glijdt.',
      rows2: 'Twee rijtjes in één keer!',
      rows3: 'Drie rijtjes in één keer!',
      rows4: 'Vier rijtjes in één keer!',
      rowsMore: 'Heel veel rijtjes in één keer!',
    },
    help: {
      row: 'Deze kunnen samen springen.',
      penguin: 'Deze pinguïn moet verhuizen.',
      move: 'Kijk, zo doe ik het.',
      walk: 'Ik moet naar de overkant.',
      walks: 'Ik loop even naar de overkant.',
    },
  },
  en: {
    level1: { say: 'Swipe the penguin down!', win: 'Three of the same hats, and splash!' },
    level2: { say: 'Watch what the ice does.', win: 'The others slide away!' },
    level3: { say: 'Where they jump, it comes up.', win: 'To and fro, you can do it!' },
    level4: { say: 'Who do you let jump first?', win: 'The order counts. Well spotted!' },
    level5: { say: 'One jump can start a party.', win: 'Three rows in one go!' },
    level6: { say: 'Hold your finger still. What happens?', win: 'Look first, then let go. Clever!' },
    level7: { say: 'From the middle? Then it stays level.', win: 'Nicely kept level!' },
    level8: { say: 'Find the jump that keeps going.', win: 'It went all by itself!' },
    level9: { say: 'A tricky one! You can always go back.', win: 'Wow, that was well planned!' },
    level10: { say: 'Everybody is here. Swimming party!', win: 'Everyone is in the water!' },
    stuck: 'This won’t work any more. One step back!',
    noRow: 'That makes no row of three.',
    same: 'Those two are the same.',
    while: {
      tip: 'The ice tips. Off they slide!',
      level: 'Still level. Nobody slides.',
      rows2: 'Two rows in one go!',
      rows3: 'Three rows in one go!',
      rows4: 'Four rows in one go!',
      rowsMore: 'So many rows in one go!',
    },
    help: {
      row: 'These can jump together.',
      penguin: 'This penguin has to move.',
      move: 'Look, this is how.',
      walk: 'I have to go across.',
      walks: 'I’ll walk to the other side.',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
