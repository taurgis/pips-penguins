/** Nothing of the game this one was copied from is left in what is shipped. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesIn, root } from '../helpers/files.mjs';

// Penguin, ice, fish and wave are words of this game too (docs/architecture.md section 7).
const OLD = /starfish|zeester|tide pool|getijdenpoel|porthole|patrijspoort|sea map|zeekaart|octopus|anemone/i;
/** The credit for the code, and the comment in the contract that says where types come from. */
const CREDIT = /Pip[’']s Starfish|pips-starfish/;

test('no name or thing of the other game in src/, public/ or index.html', () => {
  const files = ['index.html', ...filesIn('src', ['.js', '.css', '.html']), ...filesIn('public', ['.js', '.txt', '.svg', '.html'])];
  const found = files.flatMap((file) => readFileSync(join(root, file), 'utf8').split('\n')
    .filter((line) => OLD.test(line) && !(CREDIT.test(line) && (file === 'src/contracts.js' || file.endsWith('THIRD_PARTY_NOTICES.txt'))))
    .map((line) => `${file}: ${line.trim()}`));
  assert.deepEqual(found, []);
});
