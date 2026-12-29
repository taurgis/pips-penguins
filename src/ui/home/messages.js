/** The start screen and the map. Dutch and English are here, the other languages in the files beside this one. */
import { mergeMessages } from '../../i18n/index.js';
import shared from 'pips-engine/ui/home/messages.js';
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default mergeMessages(shared, {
  nl: {
    name: 'Pip’s Penguins',
    colony: 'Kolonie',
    mapTitle: 'Over het ijs',
    place: {
      floe: 'De zonnige schots', slide: 'De glijbaan', crystal: 'De ijsgrot', bay: 'De walvisbaai',
      aurora: 'Het noorderlicht', storm: 'De sneeuwstorm', party: 'Het pinguïnfeest',
    },
  },
  en: {
    name: 'Pip’s Penguins',
    colony: 'Colony',
    mapTitle: 'Across the ice',
    place: {
      floe: 'The sunny floe', slide: 'The snow slide', crystal: 'The ice grotto', bay: 'Whale bay',
      aurora: 'The northern lights', storm: 'The snowstorm', party: 'The penguin party',
    },
  },
  ...west,
  ...middle,
  ...asia,
});
