/** The play screen on the fake page, with a record of everything it asks the game. */
import { setLocale } from '../../../src/i18n/index.js';
import { createPlayUi } from '../../../src/ui/play/index.js';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

/** What the fake page lacks: sizes, all nothing unless a test sets them. */
function addSizes(node) {
  const proto = Object.getPrototypeOf(node);
  if ('offsetHeight' in proto) return;
  for (const name of ['clientWidth', 'clientHeight', 'offsetHeight', 'offsetWidth', 'offsetLeft']) {
    Object.defineProperty(proto, name, { writable: true, configurable: true, value: 0 });
  }
}

export const level = (id = 7, extra = {}) => ({
  id, place: 'floe', rows: ['.r..', 'r.r.'], plan: [{ a: 1, b: 5 }], role: 'show', dots: 1, ...extra,
});

export const result = (extra = {}) => ({ isNew: true, last: false, rest: null, earned: null, other: null, ...extra });

export const state = (extra = {}) => ({ canUndo: true, pip: null, left: 3, ...extra });

/**
 * @param {{ read?: boolean, silenced?: boolean, leftHanded?: boolean, skip?: () => boolean, coach?: any,
 *   canOther?: () => boolean, showPart?: (parent: HTMLElement, part: number) => () => void }} [options]
 */
export function open({ read = false, silenced = false, leftHanded = false, skip = () => false, coach, canOther, showPart } = {}) {
  const browser = installBrowser();
  addSizes(browser.document.body);
  setLocale('en');
  /** Every call to the game, as `[name, ...arguments]`. */
  const calls = [];
  const record = (name) => (...args) => { calls.push([name, ...args]); };
  const callbacks = {
    onUndo: record('undo'), onRestart: record('restart'), onHand: record('hand'),
    onHelp() {
      calls.push(['help']);
      return null;
    },
    onNext: record('next'), onOther: record('other'), onAgain: record('again'),
    onHome: record('home'), onMap: record('map'), onMoreTime: record('moreTime'),
    known: () => 0, onKnown: record('known'),
    onReadAloud: record('read'), canReadAloud: () => read, readingSilenced: () => silenced,
    leftHanded: () => leftHanded, locate: () => ({ x: 0, y: 0 }), onPipSay: record('say'), skip, canOther, showPart,
  };
  const ui = createPlayUi(/** @type {any} */ (browser.document.body), callbacks, coach ? { coach } : {});
  const byClass = (name) => browser.byClass(name);
  return {
    browser,
    ui,
    calls,
    callbacks,
    /** @param {string} name the arguments of each call */
    called: (name) => calls.filter(([n]) => n === name).map(([, ...args]) => args),
    find: browser.find,
    byClass,
    /** Whether a button is not of use yet, or gone with its parent. */
    away: (key) => browser.find(key).classList.contains('play-away'),
    /** The words under a node, in order. */
    words: (node) => [node, ...node.walk()].map((child) => child.textContent).filter(Boolean).join('|'),
  };
}
