import { homeHarness } from 'pips-engine/testing/home.js';
import { createHome } from '../../../src/ui/home/index.js';
import { placeOf } from '../../../src/shared/campaign.js';

export const { levels, upTo, open } = homeHarness({
  createHome, placeOf,
  stage: (log) => ({ showColony() {}, at: (x) => (x < 100 ? 'gentoo' : null), act(key) { log.push(['act', key]); } }),
});
