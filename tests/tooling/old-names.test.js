/** Nothing of the game this one was copied from is left in what is shipped. */
import { oldNameRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

// Penguin, ice, fish and wave are words of this game too (docs/architecture.md section 7).
const OLD = /starfish|zeester|tide pool|getijdenpoel|porthole|patrijspoort|sea map|zeekaart|octopus|anemone/i;

/** The credit is for the code, and the comment in the contract says where types come from. */
oldNameRules({ repo, old: (line) => OLD.test(line), credit: /Pip[’']s Starfish|pips-starfish/ });
