/**
 * The update path in a real browser (pips-engine's test kit): a new version is
 * served while the game is open. It must not reload in plain sight, over a
 * dialog or over a level, and the progress, the settings and everything of the
 * other Pip games on the same origin stay.
 */
import { updateTests } from 'pips-engine/testing/browser/update.mjs';
import { exportSave } from '../../src/platform/store.js';

updateTests({
  folder: 'pips-penguins',
  saveKey: 'pip-penguins.v1',
  save: exportSave({ solved: [1], soundChosen: true, muted: true }),
  kept: { solved: [1], leftHanded: true, calm: true },
  others: {
    storage: {
      'pip-pocket-forts.v2': 'of Pocket Forts', 'pip-wind-ups.v1': 'of Wind-Ups',
      'pip-fireflies.v1': 'of Fireflies', 'pip-starfish.v1': 'of Starfish',
    },
    folders: ['pips-pocket-forts', 'pips-wind-ups', 'pips-fireflies', 'pips-starfish'],
  },
  settings: { choose: ['leftHanded', 'calm'], classes: ['left-handed', 'calm'] },
});
