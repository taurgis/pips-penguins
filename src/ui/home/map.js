/**
 * @file The map: one winding way over the ice, through the places of the journey,
 * the first at the bottom. Every part of ten that can be played has a flag on a
 * floe, flying when all of it is solved. A tap on it shows the levels of that
 * part. Nothing shows what is missing: no lock, no empty place and no count.
 * Each stretch wears the picture of its place, made by `npm run map` of
 * pips-engine from tools/map-scenes.js.
 */

import 'pips-engine/ui/walk/walk.css';
import './places/places.css';
import './map.css';
import { t } from '../../i18n/index.js';
import { LEVELS_PER_PART, levelAt, partOf } from '../../shared/campaign.js';
import { el } from '../base/dom.js';
import { flagFloe, penguinSign, way } from './art.js';
import { partsOf, stretches, waitingLevel } from './progress.js';

/** Where the way is, 0 to 100 from the left, `s` parts from its start: it passes
 *  the stops in the middle, to the right, in the middle and to the left. */
const bend = (s) => 50 + 23 * Math.sin((s * Math.PI) / 2);
/** Steps of the way in one row. */
const STEPS = 12;
/** The way's places across one row, the `i`-th from the bottom. */
const acrossRow = (i) => Array.from({ length: STEPS + 3 }, (_, k) => bend(i - 0.5 + (k - 1) / STEPS));

/** "11–20", the same in every language and direction. */
const range = (part) => `${levelAt(part, 1)}–${levelAt(part, LEVELS_PER_PART)}`;

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {HTMLElement} deps.back the button to the screen before
 */
export function createMap({ callbacks, back }) {
  const { levels, solved, newest } = callbacks.getState();
  const parts = partsOf(levels, solved);
  const next = waitingLevel(levels, solved);
  const here = next === null ? null : partOf(next);
  const fresh = newest && 'part' in newest ? newest.part : null;

  const title = el('h1', { text: t('home.mapTitle') });
  const head = el('header', { class: 'home-head' }, [back, title]);
  const node = el('main', { class: 'home home--map' }, [head]);
  /** @type {HTMLElement} the way, or the levels of one part */
  let body;
  /** Takes the levels of a part off the device's back button. */
  let leavePart = null;
  /** The part that is open. */
  let open = null;
  const stops = new Map();

  function stop(part) {
    const classes = ['btn home-stop', part.finished ? 'is-done' : '', part.part === here ? 'is-here' : '', part.part === fresh ? 'is-new' : ''];
    const button = el('button', {
      class: classes.filter(Boolean).join(' '), 'data-key': `part-${part.part}`,
      // It begins with the numbers one sees, so that somebody who speaks to the device can name it.
      'aria-label': `${range(part.part)}, ${t(`home.place.${part.place}`)}, ${t('home.levels', { from: levelAt(part.part, 1), to: levelAt(part.part, LEVELS_PER_PART) })}`,
      onClick: () => {
        callbacks.onSfx('button');
        showPart(part);
      },
    }, [flagFloe(), el('span', { class: 'home-range', dir: 'ltr', text: range(part.part) })]);
    stops.set(part.part, button);
    return button;
  }

  function wayBody() {
    stops.clear();
    let index = 0;
    const sections = stretches(parts).map((stretch) => {
      const rows = stretch.parts.map((part) => {
        const i = index++;
        const at = bend(i);
        const across = acrossRow(i);
        // The way is lit from a finished flag on to the next one, so it changes
        // under a flag. Past the last part there is nothing: it ends there.
        const middle = STEPS / 2 + 1;
        const row = el('div', { class: `home-row walk-over${part.finished ? ' is-done' : ''}` },
          [way(across, { to: middle, lit: (parts[i - 1] ?? part).finished })]);
        if (i < parts.length - 1) row.append(way(across, { from: middle, lit: part.finished }));
        if (part.reached) {
          const spot = el('div', { class: 'home-spot' }, [stop(part)]);
          spot.style.left = `${at}%`;
          row.append(spot);
          if (part.part === here) {
            // On the side with the most room.
            const side = at > 51 ? 'left' : 'right';
            const pip = el('span', { class: `home-pip home-pip--${side} walk-pip`, 'aria-hidden': 'true' });
            pip.style.left = `${at}%`;
            row.append(pip);
          }
        }
        return row;
      });
      // The way comes in from below, so that the child sees something of the first place.
      if (index === rows.length) rows.unshift(el('div', { class: `home-row walk-over${parts[0].finished ? ' is-done' : ''}` }, [way(acrossRow(-1), { lit: parts[0].finished })]));
      return el('section', { class: `home-stretch walk-place walk-at--${stretch.place}`, 'aria-label': t(`home.place.${stretch.place}`) }, rows);
    });
    return field(sections);
  }

  /** What scrolls, with the stretches in it from the bottom up. @param {HTMLElement[]} sections */
  const field = (sections) => el('div', { class: 'home-field walk-field' }, [el('div', { class: 'home-way walk-way' }, sections)]);

  /** The level of the open part that waits, if one does. @type {HTMLElement|null} */
  let waiting = null;

  function levelButton({ id, state }) {
    const done = state === 'done';
    const button = el('button', {
      class: `btn home-level is-${state}`, 'data-key': `level-${id}`,
      'aria-label': done ? t('home.levelDone', { number: id }) : t('home.level', { number: id }),
      onClick: () => callbacks.onPlay(id),
    }, [...(done ? [penguinSign()] : []), el('span', { text: String(id) })]);
    if (state === 'open') waiting ??= button;
    return button;
  }

  function partBody(part) {
    return field([el('div', { class: `home-stretch home-inside walk-place walk-at--${part.place}` }, [
      el('p', { class: 'home-range walk-over', dir: 'ltr', text: range(part.part) }),
      // Only what can be played: the others come as the child gets there.
      el('div', { class: 'home-levels walk-over' }, part.slots.filter((slot) => slot.state !== 'ahead').map(levelButton)),
    ])]);
  }

  function put(page) {
    body?.remove();
    body = page;
    node.append(body);
  }

  /** Bring the stop where the child is, or the one just left, into view. */
  function look(part) {
    const button = stops.get(part ?? here) ?? [...stops.values()].at(-1);
    button?.scrollIntoView?.({ block: 'center' });
    return button;
  }

  function showPart(part) {
    open = part.part;
    title.textContent = t(`home.place.${part.place}`);
    waiting = null;
    put(partBody(part));
    // On a low screen the level that waits may be further down.
    waiting?.scrollIntoView?.({ block: 'nearest' });
    leavePart = callbacks.onLayer('part', () => {
      leavePart = null;
      closePart();
    });
    back.focus();
  }

  function closePart() {
    leavePart?.();
    leavePart = null;
    const left = open;
    open = null;
    title.textContent = t('home.mapTitle');
    put(wayBody());
    look(left)?.focus();
  }

  put(wayBody());
  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw: () => look() ?? back,
    /** The back button: from the levels of a part to the way. @returns {boolean} whether it did */
    back() {
      if (open === null) return false;
      closePart();
      return true;
    },
    close() {
      leavePart?.();
      leavePart = null;
    },
  };
}
