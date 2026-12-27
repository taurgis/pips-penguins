/** What the buttons over the floe are called, on every level and in every language. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../../src/core/session.js';
import { getLocale, LOCALE_IDS, setLocale } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/index.js';
import { boardStops, chose, happened, walked } from '../../../src/ui/play/board-names.js';

const at = () => ({ x: 1, y: 2 });
const stopsOf = (level, session = createSession(level), picked = null) => boardStops({ level, state: session.state, crew: session.crew, picked, at });

test('every spot of the floe has one button, and Pip where he can walk', () => {
  for (const level of LEVELS) {
    const floor = level.floor?.join('') ?? '';
    const spots = level.rows.join('').split('').filter((_, i) => floor[i] !== 'x').length;
    const stops = stopsOf(level);
    assert.equal(stops.length, spots + (level.pip ? 1 : 0), `level ${level.id}`);
    assert.equal(new Set(stops.map((stop) => stop.id)).size, stops.length, `level ${level.id}`);
  }
});

test('no two buttons of a level are called alike, and every text is filled in', (t) => {
  const was = getLocale();
  t.after(() => setLocale(was));
  const filled = (text, where) => assert.ok(text && !/[{}]|board\./.test(text), `${where}: ${text}`);
  for (const locale of LOCALE_IDS) {
    setLocale(locale);
    for (const level of LEVELS) {
      const session = createSession(level);
      const all = stopsOf(level, session).map((stop) => stop.name);
      assert.equal(new Set(all).size, all.length, `${locale} level ${level.id}: ${all.join(' | ')}`);
      for (const name of all) filled(name, `${locale} level ${level.id}`);
    }
    const session = createSession(LEVELS[0]);
    const spot = session.state.spots.findIndex((id) => id !== null);
    filled(chose(LEVELS[0], session.state, session.crew, spot), locale);
    filled(walked('left'), locale);
    filled(happened(session.play(LEVELS[0].plan[0]), session.crew), locale);
  }
});

test('a name says where a place is and what is there, and a swap says what it brought', (t) => {
  const was = getLocale();
  t.after(() => setLocale(was));
  setLocale('en');
  const [first] = LEVELS;
  const session = createSession(first);
  for (const stop of stopsOf(first, session)) assert.match(stop.name, /^Row \d, column \d: (penguin with |empty)/);
  const spot = session.state.spots.findIndex((id) => id !== null);
  assert.ok(stopsOf(first, session, spot).find((stop) => stop.id === `spot-${spot}`).name.endsWith(', picked'));
  assert.match(happened(session.play(first.plan[0]), session.crew), /^In the water: .*\. the floe [^.]+\. Still on the ice: 0$/);
});
