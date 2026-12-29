/**
 * @file The start screen: Pip on a small floe in the light of the place of the
 * next level, the name, one large yellow Play and the small buttons. The parts
 * that the Pip games share are pips-engine's; until it is answered, the sound
 * button asks about sound.
 */

import { updateBanner } from 'pips-engine/ui/update/index.js';
import {
  languageButton, placeButton, playButton, playLine, settingsButton, soundButton, titleOf, topRow,
} from 'pips-engine/ui/home/parts.js';
import { t } from '../../i18n/index.js';
import { nextLevel } from '../../shared/campaign.js';
import { wordmark } from '../base/brand.js';
import { el } from '../base/dom.js';
import { colonySign, mapSign, placeSign } from './art.js';
import { guestsBeside, partsOf } from './progress.js';

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {(name: 'map'|'colony') => void} deps.go
 * @param {boolean} deps.hasMore there is a screen for the colony
 * @param {ReturnType<typeof import('pips-engine/ui/home/stage.js').createStageHost>} deps.stage
 * @param {'start'|'map'|'colony'|null} deps.from the screen that was left, whose button gets the focus
 */
export function createStart({ callbacks, go, hasMore, stage: host, from }) {
  const { levels, solved, feats, newest, updateReady, quality } = callbacks.getState();
  // With every level solved, the journey starts again at level 1.
  const next = nextLevel(solved, levels.length);
  const { place } = levels.find((level) => level.id === next);
  const guests = guestsBeside(partsOf(levels, solved), newest);

  const play = playButton({
    words: playLine(placeSign(place), el('span', { text: t('home.level', { number: next }) })),
    onClick: () => callbacks.onPlay(next),
  });
  const small = (name, sign) => placeButton(name, sign, t(`home.${name}`), () => {
    callbacks.onSfx('button');
    go(name);
  });
  const places = { map: small('map', mapSign()) };
  // The colony is there once a guest or a treasure lives in it.
  if (hasMore && (guests.length || feats.length)) places.colony = small('colony', colonySign());

  const stage = el('div', { class: 'home-stage' });
  // The whole screen, behind all the rest: what swims past has the room for it.
  const sea = el('div', { class: 'home-open', 'aria-hidden': 'true' });
  const node = el('main', { class: `home home--start home-at--${place}` }, [
    el('div', { class: 'home-sky', 'aria-hidden': 'true' }),
    sea,
    topRow(languageButton(callbacks.onLanguage), soundButton(callbacks).node, settingsButton(callbacks.onSettings)),
    titleOf({ mark: wordmark(), words: t('home.name') }),
    stage,
    el('div', { class: 'home-actions' }, [play, el('div', { class: 'home-places' }, Object.values(places))]),
    ...(updateReady ? [updateBanner({ onUpdate: () => callbacks.onUpdate() })] : []),
  ]);

  /** Pip in the canvas of the start screen: a tap on him or on a guest is answered. */
  function showPip() {
    if (!host.mount(sea, (view) => view.showPip(place, guests), { quality, room: stage })) return;
    stage.onclick = (event) => {
      const guest = host.at(event.clientX, event.clientY);
      host.act(guest ?? undefined);
      // A sound, so that with calm motion there is still an answer.
      callbacks.onSfx(guest ? 'guest-call' : 'button');
    };
  }

  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw() {
      showPip();
      return places[from] ?? play;
    },
  };
}
