/** The start screen and the map. Dutch and English are here, the other languages in the files beside this one. */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    name: 'Pip’s Penguins',
    play: 'Spelen',
    level: 'Level {number}',
    map: 'Kaart',
    colony: 'Kolonie',
    mapTitle: 'Over het ijs',
    back: 'Terug',
    soundOn: 'Geluid aan',
    askSound: 'Geluid aan?',
    language: 'Taal',
    settings: 'Instellingen',
    update: 'Bijwerken',
    levels: 'Level {from} tot en met {to}',
    levelDone: 'Level {number}, klaar',
    place: {
      floe: 'De zonnige schots', slide: 'De glijbaan', crystal: 'De ijsgrot', bay: 'De walvisbaai',
      aurora: 'Het noorderlicht', storm: 'De sneeuwstorm', party: 'Het pinguïnfeest',
    },
  },
  en: {
    name: 'Pip’s Penguins',
    play: 'Play',
    level: 'Level {number}',
    map: 'Map',
    colony: 'Colony',
    mapTitle: 'Across the ice',
    back: 'Back',
    soundOn: 'Sound on',
    askSound: 'Sound on?',
    language: 'Language',
    settings: 'Settings',
    update: 'Update',
    levels: 'Levels {from} to {to}',
    levelDone: 'Level {number}, done',
    place: {
      floe: 'The sunny floe', slide: 'The snow slide', crystal: 'The ice grotto', bay: 'Whale bay',
      aurora: 'The northern lights', storm: 'The snowstorm', party: 'The penguin party',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
