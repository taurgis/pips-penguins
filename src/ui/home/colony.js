/**
 * @file The colony: Pip's island with every guest and treasure that was earned,
 * and nothing else (docs/design.md sections 8 and 9). A tap makes one do
 * something of its own, and the line under the island says who it is and what it
 * was for. No count, outline or empty place anywhere.
 */

import './colony.css';
import { t } from '../../i18n/index.js';
import { partOf } from '../../shared/campaign.js';
import { guestOfPart } from '../../shared/guests.js';
import { guestLine, guestName, treasureLine } from '../base/colony-words.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { partsOf } from './progress.js';

/**
 * `draw` is called once the node is on the page and answers what to focus.
 * `back` says whether the back button had a page of its own to leave.
 * @typedef {(deps: {
 *   callbacks: import('../../contracts.js').HomeCallbacks, back: HTMLElement,
 *   stage: ReturnType<typeof import('pips-engine/ui/home/stage.js').createStageHost>
 * }) => { node: HTMLElement, draw(): HTMLElement, back?(): boolean, close?(): void }} ColonyScreen
 */

/** Who and what is there. @param {ReturnType<import('../../contracts.js').HomeCallbacks['getState']>} state */
export function colonyOf({ levels, solved, feats }) {
  const guests = partsOf(levels, solved).filter((part) => part.finished)
    .map((part) => guestOfPart(part.part)?.name).filter(Boolean);
  return { guests, treasures: [...feats] };
}

/** What is said of one of them. @param {string} key a guest, or `treasure:name` */
function lineOf(key, levels) {
  if (key.startsWith('treasure:')) return treasureLine(key.slice('treasure:'.length));
  const part = levels.map((level) => partOf(level.id)).find((number) => guestOfPart(number)?.name === key);
  return part ? guestLine(part) : guestName(key);
}

/** What the button of one is called. @param {string} key */
const nameOf = (key) => (key.startsWith('treasure:') ? t(`colony.thing.${key.slice('treasure:'.length)}`) : guestName(key));

/** @type {ColonyScreen} */
export function createColonyScreen({ callbacks, back, stage: host }) {
  const state = callbacks.getState();
  const colony = colonyOf(state);
  const keys = [...colony.guests, ...colony.treasures.map((feat) => `treasure:${feat}`)];
  let mounted = false;

  const words = el('span', { class: 'home-say-words' });
  const speaker = icon('soundOn', 'home');
  // The line is there once something was tapped; it can be heard again.
  const say = el('button', { class: 'home-colony-say', 'data-key': 'say' }, [words, speaker]);
  say.hidden = true;
  say.addEventListener('click', () => {
    if (callbacks.canReadAloud()) callbacks.onReadAloud(words.textContent);
  });

  function tap(key) {
    words.textContent = lineOf(key, state.levels);
    speaker.style.display = callbacks.canReadAloud() ? '' : 'none';
    say.hidden = false;
    if (mounted) host.act(key);
    if (key.startsWith('treasure:')) callbacks.onSfx('treasure');
  }

  const island = el('div', { class: 'home-colony-stage' });
  // For keys and a screen reader: one button each, seen when it has the focus.
  const list = el('div', { class: 'home-colony-list' }, keys.map((key) => el('button', {
    class: 'btn btn--small home-colony-thing', 'data-key': `colony-${key}`, text: nameOf(key), onClick: () => tap(key),
  })));

  const node = el('main', { class: 'home home--colony' }, [
    el('header', { class: 'home-head' }, [back, el('h1', { text: t('colony.title') })]),
    island,
    el('div', { class: 'home-colony-foot' }, [say]),
    list,
  ]);

  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw() {
      mounted = Boolean(host.mount(island, (/** @type {import('../../contracts.js').StageView} */ view) => view.showColony(colony, (name) => callbacks.onSfx(`guest-${name}`)), { quality: state.quality }));
      // Without pictures the buttons are the island.
      if (!mounted) list.classList.add('is-shown');
      else {
        island.onclick = (event) => {
          const key = host.at(event.clientX, event.clientY);
          if (key) tap(key);
        };
      }
      return back;
    },
  };
}
