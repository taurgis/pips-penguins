/**
 * Levels 1 to 10 on a screen on its side, by swiping. In two halves, each on a device of its own:
 * in one piece it takes nearly as long on the runners of GitHub as a test is given.
 */
import test from 'node:test';
import { LANDSCAPE, serveGame } from './game.mjs';
import { FIRST_TEN, journey } from './journey.mjs';

const game = serveGame();

test('levels 1 to 5 on a screen on its side', { timeout: 300_000 }, async () => {
  const device = await game.open(LANDSCAPE);
  await journey(device, 'side', FIRST_TEN.slice(0, 5));
  await device.context.close();
});

test('levels 6 to 10 on a screen on its side', { timeout: 300_000 }, async () => {
  const device = await game.open(LANDSCAPE, { solved: FIRST_TEN.slice(0, 5).map((level) => level.id) });
  await journey(device, 'side', FIRST_TEN.slice(5));
  await device.context.close();
});
