/** Levels 1 to 10 on a screen on its side, by swiping. */
import test from 'node:test';
import { LANDSCAPE, serveGame } from './game.mjs';
import { journey } from './journey.mjs';

const game = serveGame();

test('the first ten levels on a screen on its side', { timeout: 300_000 }, async () => {
  const device = await game.open(LANDSCAPE);
  await journey(device, 'side');
  await device.context.close();
});
