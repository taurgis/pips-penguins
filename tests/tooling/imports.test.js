/** The import rules of docs/architecture.md section 3. */
import { importRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

/** What each part of src/ may import, besides itself. main.js and app/ may import everything. */
const SHARED = ['core/', 'levels/', 'i18n/', 'shared/', 'contracts.js'];

importRules({
  repo,
  table: {
    rules: {
      core: [], levels: [], i18n: [], shared: [], render: SHARED, audio: SHARED, platform: SHARED, input: SHARED,
      ui: ['ui/base/', 'i18n/', 'shared/', 'contracts.js'],
    },
    packages: {
      i18n: ['pips-engine/i18n/'], shared: ['pips-engine/look/pace.js', 'pips-engine/platform/', 'pips-engine/shared/', 'pips-engine/ui/settings/choices.js'],
      audio: ['pips-engine/audio/'], render: ['three', 'pips-engine/'], platform: ['pips-engine/platform/', '@sentry/', 'virtual:pwa-register'],
      app: ['three', 'pips-engine/'], ui: ['pips-engine/ui/'], input: ['pips-engine/input/'],
    },
  },
});
