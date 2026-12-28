/** The privacy page in a real browser (pips-engine's test kit). */
import { privacyTests } from 'pips-engine/testing/browser/privacy.mjs';
import { serveGame } from './game.mjs';

privacyTests(serveGame(), { name: 'Pip’s Penguins' });
