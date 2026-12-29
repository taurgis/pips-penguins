/**
 * @file The play screen: Home and the level at the top; Again, Step back and the
 * help button with Pip's face at the bottom; his bubble, the offer of another
 * level and the card after a level (docs/design.md sections 5, 8 and 9). A button
 * appears when it is first of use; a level that was solved before shows them all.
 *
 * What Pip says and when he helps is the coach's business (`coach.js`). This file
 * shows it and says it aloud, so the coach gets no voice of its own.
 */

import './play.css';
import { registerMessages, t } from '../../i18n/index.js';
import { createCard } from './card.js';
import { createCoach } from './coach.js';
import { createHud } from './hud.js';
import messages from './messages.js';
import { createPartEnd } from './part-end.js';
import 'pips-engine/ui/play/sound-offer.css';
import { createSoundOffer } from 'pips-engine/ui/play/sound-offer.js';
import { createSettle } from 'pips-engine/ui/play/settle.js';
// Last, so that its rules win.
import 'pips-engine/ui/play/words.css';

registerMessages('play', messages);

/** So often stuck in one level, and another level is offered. */
const OFFER_AFTER = 3;
/** Up to here the levels open one at a time, so there is no other one. */
const ONE_AT_A_TIME = 4;

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').PipMood} PipMood */
/**
 * What the screen asks of the coach. Only `line` and `say` have to be there.
 * `line`: a message key, or one with values and a mood; null when Pip is silent.
 * `pulse` lights a button up, `point` puts a hand on Step back. `askPip` gives the
 * next step of help and says it. `solved` may give a heading and a line for the
 * card. `update` answers whether there is something else to show. A coach without
 * `hopeless`, `sayAfter` or `askPip` gets the screen's own answer.
 *
 * @typedef {string | { key: string, vars?: Record<string, string|number>, mood?: PipMood }} CoachLine
 */
/** @typedef {{
 *   readonly line: CoachLine|null, readonly pulse?: 'undo'|'help'|null, readonly point?: 'undo'|null,
 *   say(key: string|null, mood?: PipMood): void, sayAfter?(key: string, mood?: PipMood): void,
 *   start?(level: Level, visit: { resumed: boolean, isNew: boolean, canHelp: boolean }): void,
 *   sync?(state: Parameters<import('../../contracts.js').PlayUi['sync']>[0]): void,
 *   held?(peek: import('../../contracts.js').Peek|null): void,
 *   turned?(turn: import('../../contracts.js').Turn, seenBefore: boolean): void,
 *   walked?(side: import('../../contracts.js').Side): void,
 *   refused?(why: import('../../contracts.js').Why): void, hopeless?(on: boolean, because?: string|null): void,
 *   partying?(on: boolean): void,
 *   solved?(result: import('./card.js').Result): { title?: string, line?: CoachLine } | void,
 *   askPip?(): void, hold?(held: boolean): void, update?(dt: number): boolean, stop?(): void
 * }} CoachForm */

/**
 * Which buttons a level has from the start (docs/onboarding.md section 2).
 * @param {Level} level @param {boolean} isNew never solved before
 */
export function buttonsFor(level, isNew) {
  return { undo: !isNew || level.id >= 3, help: !isNew || level.id >= 4, restart: !isNew || level.id >= 5 };
}

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ coach?: (callbacks: import('../../contracts.js').PlayCallbacks) => CoachForm }} [parts]
 *   a test passes its own coach
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, callbacks, { coach: makeCoach = createCoach } = {}) {
  const coach = /** @type {CoachForm} */ (makeCoach({ ...callbacks, onPipSay() {} }));
  const settle = createSettle(root.ownerDocument);
  /** @type {ReturnType<typeof createHud> | null} */
  let hud = null;
  /** @type {ReturnType<typeof createSoundOffer>} */
  let soundOffer;
  /** @type {import('./card.js').Card | null} */
  let card = null;
  /** @type {Level | null} */
  let level = null;
  let shows = { undo: true, restart: true, help: true };
  let canUndo = false;
  let isNew = false;
  let party = false;
  /** A level is coming in: Pip waits with his words. */
  let arriving = false;
  /** The line Pip last said aloud, so that he says it once. */
  let said = '';
  /** The mood that came with each line: a coach may give the key alone. */
  const moods = new Map();
  /** How often each level got stuck, kept while the game is open. */
  const visits = new Map();
  let visit = { times: 0, lost: false };

  const canOther = () => callbacks.canOther?.() ?? (!isNew || level.id > ONE_AT_A_TIME);

  /** A button that is not of use yet keeps its place, so that Help never moves. */
  const away = (node, on) => node.classList.toggle('play-away', on);

  /** @returns {{ key: string, vars?: Record<string, string|number>, mood?: PipMood } | null} */
  const line = () => {
    const next = card ? null : coach.line;
    return typeof next === 'string' ? { key: next, mood: moods.get(next) } : next;
  };

  /** A line that the game gives Pip. @param {'say'|'sayAfter'} how @param {string|null} key @param {PipMood} [mood] */
  function give(how, key, mood) {
    moods.set(key, mood);
    (coach[how] ?? coach.say)(key, mood);
  }

  /** The buttons and the bubble as things are now. */
  function render() {
    if (!hud) return;
    const { bar, offer, restart, undo, help, hand, bubble, speaker, speakerOff } = hud;
    const { pulse = null, point = null } = coach;
    bar.hidden = Boolean(card) || party;
    offer.hidden = visit.times < OFFER_AFTER || Boolean(card) || party || !canOther();

    away(restart, !shows.restart);
    // A way back is always there once it is the only way on.
    away(undo, !(shows.undo || visit.lost || pulse === 'undo' || point === 'undo'));
    away(help, !(shows.help || pulse === 'help'));
    restart.disabled = !canUndo;
    undo.disabled = !canUndo;
    undo.classList.toggle('is-glowing', canUndo && (visit.lost || pulse === 'undo'));
    help.classList.toggle('is-glowing', pulse === 'help');
    hand.hidden = point !== 'undo' || !canUndo;

    const next = line();
    const text = next ? t(next.key, next.vars) : '';
    if (!text) said = '';
    bubble.hidden = !text || arriving;
    hud.line.textContent = text;
    const readable = callbacks.canReadAloud();
    // Without a voice a tap has Pip chirp his line, so the bubble is not named after reading.
    if (readable) bubble.setAttribute('title', t('play.readAloud'));
    else bubble.removeAttribute('title');
    speaker.style.display = readable ? '' : 'none';
    // Sound off: the speaker stays, struck through, until a tap offers the sound.
    const offered = soundOffer.show(bubble, text);
    speakerOff.style.display = !readable && callbacks.readingSilenced() && !offered ? '' : 'none';
    if (!bubble.hidden && said !== text) {
      said = text;
      callbacks.onPipSay(text, next.mood ?? 'talk');
    }
  }

  /** The help button: an end to the party, or the next step of help. */
  function askPip() {
    if (!hud || card || callbacks.skip()) return;
    said = '';
    if (coach.askPip) coach.askPip();
    else callbacks.onHelp();
    render();
  }

  function tapBubble() {
    if (callbacks.skip()) return;
    soundOffer.tap(said, line()?.mood ?? 'talk');
    render();
  }

  function removeCard() {
    card?.dispose?.();
    card?.node.remove();
    card = null;
  }

  function close() {
    removeCard();
    hud?.node.remove();
    hud = null;
    level = null;
    said = '';
    moods.clear();
    party = false;
    arriving = false;
    coach.say(null);
    coach.stop?.();
  }

  /** Something the coach wants to hear about, and then the screen as it is after that. */
  function tell(change) {
    change?.();
    render();
  }

  const leftHanded = () => hud?.node.classList.toggle('play--left', callbacks.leftHanded());

  return {
    start(next, resumed = false, fresh = false) {
      close();
      level = next;
      isNew = fresh;
      shows = buttonsFor(next, fresh);
      canUndo = false;
      visit = (resumed && visits.get(next.id)) || { times: 0, lost: false };
      visits.set(next.id, visit);
      soundOffer = createSoundOffer(callbacks);
      hud = createHud(next, {
        onHome: () => callbacks.onHome(),
        onUndo: () => callbacks.onUndo(),
        onRestart: () => callbacks.onRestart(),
        onOther: () => callbacks.onOther(),
        onHelp: askPip,
        onBubble: tapBubble,
      });
      hud.bubble.append(soundOffer.node);
      leftHanded();
      settle.guard(hud.node);
      settle.wait([hud.offer, hud.restart, hud.undo, hud.help, hud.bubble]);
      root.append(hud.node);
      coach.start?.(next, { resumed, isNew: fresh, canHelp: shows.help });
      render();
    },
    sync(state) {
      if (!hud) return;
      canUndo = state.canUndo;
      tell(() => coach.sync?.(state));
    },
    held: (peek) => tell(() => coach.held?.(peek)),
    turned: (turn, seenBefore) => tell(() => coach.turned?.(turn, seenBefore)),
    walked: (side) => tell(() => coach.walked?.(side)),
    refused(why) {
      // The same words as last time are said again: it is a new tap.
      said = '';
      tell(() => coach.refused?.(why));
    },
    hopeless(on, because) {
      if (on && !visit.lost) visit.times += 1;
      visit.lost = on;
      tell(() => {
        if (coach.hopeless) coach.hopeless(on, because);
        else give('say', on ? 'play.hopeless' : null, 'shake');
      });
    },
    partying(on) {
      party = on;
      tell(() => {
        if (on) give('say', null);
        coach.partying?.(on);
      });
    },
    solved(result) {
      if (!hud) return;
      removeCard();
      visits.delete(level.id);
      const extra = coach.solved?.(result) || {};
      const own = typeof extra.line === 'string' ? { key: extra.line } : extra.line;
      const words = { title: t(extra.title ?? 'play.solved'), line: own ? t(own.key, own.vars) : null };
      card = createPartEnd(result, words, callbacks) ?? createCard(result, words, callbacks);
      render();
      hud.node.append(card.node);
      settle.wait(card.node.querySelectorAll('button'), { card: true });
      // Without scrolling: on a low screen the heading would leave the card.
      card.primary.focus({ preventScroll: true });
      if (result.rest === 'limit') callbacks.onPipSay(t('play.tired'), 'tired');
      else callbacks.onPipSay(card.say ?? words.line ?? words.title, card.mood ?? own?.mood ?? 'cheer');
    },
    pipSays: (key, mood) => tell(() => give('say', key, mood)),
    pipSaysAfter: (key, mood) => tell(() => give('sayAfter', key, mood)),
    // The help button is in the bottom row, so where Pip stands moves nothing here.
    pipAt() { leftHanded(); },
    askPip,
    hold(on) {
      arriving = on;
      tell(() => coach.hold?.(on));
    },
    covers() {
      if (!card) return null;
      // Offsets do not change while the card pops up.
      const { clientWidth, clientHeight } = hud.node;
      const { offsetLeft, offsetTop, offsetWidth } = card.node;
      // At the foot of an upright screen, else beside the board (card.css).
      if (clientWidth <= clientHeight) return { bottom: clientHeight - offsetTop };
      if (offsetLeft > clientWidth / 2) return { right: clientWidth - offsetLeft };
      return { left: offsetLeft + offsetWidth };
    },
    update(dt) {
      if (hud && coach.update?.(dt)) render();
    },
    close,
  };
}
