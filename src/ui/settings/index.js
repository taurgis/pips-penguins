/** @file Settings, the language picker and the grown-ups corner (pips-engine), with this game's styles and words. */

import './settings.css';
import '../base/dialog.js';
import '../base/gate.js';
import './corner.css';
import 'pips-engine/ui/settings/progress.css';
import 'pips-engine/ui/settings/volume.css';
import { registerMessages } from '../../i18n/index.js';
import { createSettings } from 'pips-engine/ui/settings/index.js';
import messages from './messages.js';

registerMessages('settings', messages);

export { createSettings };
