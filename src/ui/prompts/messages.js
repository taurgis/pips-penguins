/** @file The shared texts of the cards over the start screen (pips-engine), with this game's own words. */
import shared from 'pips-engine/ui/prompts/messages.js';
import { mergeMessages } from '../../i18n/index.js';
import own from './own-messages.js';

export default mergeMessages(shared, own);
