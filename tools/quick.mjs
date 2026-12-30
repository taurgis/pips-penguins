/**
 * The quick check (`npm run quick`, run by the pre-commit hook): lint, types, dead code and the tests that
 * belong to what changed since origin/main. Of a test file below that takes long it runs a part, unless the
 * file changed. GitHub runs everything.
 */
import { quickCli } from 'pips-engine/check/quick.mjs';

quickCli({
  root: new URL('../', import.meta.url),
  long: [
    'tests/render/guests/guests.test.js',
    'tests/render/places/living-places.test.js',
    'tests/render/scene/cheer.test.js',
    'tests/render/scene/ideas/basket.test.js',
    'tests/render/scene/ideas/floes.test.js',
    'tests/render/scene/ideas/rainbow.test.js',
    'tests/render/scene/play.test.js',
    'tests/render/scene/tumbles.test.js',
    'tests/render/swim/balance.test.js',
    ['tests/render/swim/clip.test.js', ['tools/clip/']],
  ],
});
