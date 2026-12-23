/**
 * The words of the colony and the treasures (`colony-words.js`). Dutch and English are here, the other
 * languages in the files beside this one.
 */
import asia from './colony-messages-asia.js';
import middle from './colony-messages-middle.js';
import west from './colony-messages-west.js';

export default {
  nl: {
    title: 'Pips eiland',
    newHere: 'Nieuw op Pips eiland!',
    treasure: 'Een schat voor het eiland!',
    done: 'Klaar voor nu',
    on: 'We gaan verder',
    everyone: 'Iedereen woont nu bij Pip!',
    guestFor: '{name}: voor level {from} tot en met {to}.',
    thingFor: '{name}: {did}',
    guest: {
      gentoo: 'De ezelspinguïn', rockhopper: 'De rotspinguïn', adelie: 'De adéliepinguïn', king: 'De koningspinguïn',
      little: 'De dwergpinguïn', macaroni: 'De macaronipinguïn', chinstrap: 'De stormbandpinguïn',
      african: 'De zwartvoetpinguïn', seaElephant: 'De zeeolifant', humboldt: 'De humboldtpinguïn',
      magellanic: 'De magelhaenpinguïn', royal: 'De schlegelpinguïn', yellowEyed: 'De geeloogpinguïn',
      fiordland: 'De dikbekpinguïn', snares: 'De snarespinguïn', erectCrested: 'De grote kuifpinguïn',
      galapagos: 'De galapagospinguïn', northernRockhopper: 'De noordelijke rotspinguïn',
      chicks: 'De kuikentjes', emperor: 'De keizerspinguïn met kuiken',
    },
    thing: {
      shortest: 'Een iglo', own: 'Een sneeuwpinguïn', chain: 'Een ijsglijbaan', crowd: 'Een slinger met lampjes',
      double: 'Een slee voor twee', pip: 'Een vlag', straight: 'Een ijsster', onward: 'Een warme lantaarn',
    },
    did: {
      shortest: 'Jij nam de kortste weg!',
      own: 'Jij vond je eigen weg!',
      chain: 'Eén ruil, drie rijen!',
      crowd: 'Zoveel pinguïns, en jij deed het!',
      double: 'Twee rijen tegelijk!',
      pip: 'Jij en Pip deden het samen!',
      straight: 'Zonder één stapje terug!',
      onward: 'Jij bleef het proberen!',
    },
  },
  en: {
    title: 'Pip’s island',
    newHere: 'New on Pip’s island!',
    treasure: 'A treasure for the island!',
    done: 'Done for now',
    on: 'On we go',
    everyone: 'Everybody lives with Pip now!',
    guestFor: '{name}: for levels {from} to {to}.',
    thingFor: '{name}: {did}',
    guest: {
      gentoo: 'The gentoo penguin', rockhopper: 'The rockhopper penguin', adelie: 'The Adélie penguin', king: 'The king penguin',
      little: 'The little penguin', macaroni: 'The macaroni penguin', chinstrap: 'The chinstrap penguin',
      african: 'The African penguin', seaElephant: 'The sea elephant', humboldt: 'The Humboldt penguin',
      magellanic: 'The Magellanic penguin', royal: 'The royal penguin', yellowEyed: 'The yellow-eyed penguin',
      fiordland: 'The Fiordland penguin', snares: 'The Snares penguin', erectCrested: 'The erect-crested penguin',
      galapagos: 'The Galápagos penguin', northernRockhopper: 'The northern rockhopper penguin',
      chicks: 'The chicks', emperor: 'The emperor penguin and chick',
    },
    thing: {
      shortest: 'An igloo', own: 'A snow penguin', chain: 'An ice slide', crowd: 'A string of lamps',
      double: 'A sledge for two', pip: 'A flag', straight: 'An ice star', onward: 'A warm lantern',
    },
    did: {
      shortest: 'You took the shortest way!',
      own: 'You found your own way!',
      chain: 'One swap, three rows!',
      crowd: 'So many penguins, and you did it!',
      double: 'Two rows at once!',
      pip: 'You and Pip did it together!',
      straight: 'Not one step back!',
      onward: 'You kept on trying!',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
