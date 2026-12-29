/**
 * The screens around a level as this game wires them, with screens that only note what they are asked. What
 * they do is tested in pips-engine (`tests/app/menus.test.js`, `around.test.js`).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMenus } from '../../src/app/menus.js';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

function setUp(save = {}) {
  installBrowser();
  const seen = { played: [], tired: 0, opened: [], forgot: 0, home: [], sounds: [], crash: null };
  let home = null;
  let settings = null;
  const colonies = [];
  let data = { solved: [], feats: [], newest: null, muted: true, soundChosen: false, parental: {}, crashReports: false, ...save };
  const state = {
    get save() { return data; },
    change: (patch) => { data = { ...data, ...patch }; },
    keep: (patch) => { data = { ...data, ...patch }; },
    store() {},
    replace: (next) => { data = next; },
  };
  const menus = createMenus({
    root: null,
    back: { push: () => () => {} },
    reader: { speak() {}, canSpeak: () => false, hasVoice: () => false, onVoices() {} },
    install: {},
    levels: Array.from({ length: 20 }, (_, i) => ({ id: i + 1, place: 'floe', dots: 1 })),
    state: () => state,
    onPlay: (id) => seen.played.push(id),
    playing: () => false,
    onUpdate() {},
    onSettled() {},
    onForget: () => { seen.forgot += 1; },
    sfx: (name) => seen.sounds.push(name),
    createStage: () => null,
    screens: {
      createHome: (_root, callbacks) => {
        home = callbacks;
        const picture = (_parent, setup) => {
          setup({ showColony: (colony) => colonies.push(colony) });
          return () => {};
        };
        return { open: (name) => seen.home.push(name), close() {}, refresh() {}, picture };
      },
      createSettings: (_root, callbacks, options) => {
        settings = callbacks;
        seen.options = options;
        return { open: (name) => seen.opened.push(name), close() {} };
      },
      createPrompts: () => ({
        askGrownUp: (onPass) => onPass(),
        tired: () => { seen.tired += 1; },
        added() {},
        crash: (answers) => { seen.crash = answers; },
      }),
    },
  });
  return { menus, seen, state, colonies, home: () => home, settings: () => settings };
}

test('the settings have the privacy page and Extra clear, and starting again forgets what was half way', () => {
  const { settings, seen } = setUp();
  assert.equal(settings().privacyPage(), './privacy.html');
  assert.deepEqual(seen.options, { extraClear: true });
  settings().onReset();
  assert.equal(seen.forgot, 1);
});

test('Play opens the level, and the map lies over the start screen', () => {
  const { menus, home, seen } = setUp();
  home().onPlay(1);
  assert.deepEqual(seen.played, [1]);
  menus.showHome('map');
  assert.deepEqual(seen.home, ['start', 'map']);
});

test('the card of a part shows its guest; at the end of the journey it shows the whole colony', () => {
  const { menus, colonies } = setUp({ solved: Array.from({ length: 20 }, (_, i) => i + 1), feats: ['shortest'] });
  menus.showPart(null, 2);
  menus.showPart(null, 2, true);
  assert.deepEqual(colonies[0], { guests: ['rockhopper'], treasures: [], arriving: 'rockhopper' });
  assert.deepEqual(colonies[1], { guests: ['gentoo', 'rockhopper'], treasures: ['shortest'] });
});
