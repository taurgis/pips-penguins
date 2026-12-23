/** @file Wiring only. Still empty: the game comes with the rest of package A0. */

import './polyfills.js';

// public/unsupported.js sets the flag on a browser that cannot run the game.
if (!window.__PIP_UNSUPPORTED__) document.documentElement.dataset.ready = 'true';
