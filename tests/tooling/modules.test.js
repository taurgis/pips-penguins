/** Every module of docs/architecture.md section 2 exists and keeps its interface. */
import test from 'node:test';
import assert from 'node:assert/strict';

const MODULES = {
  'core/board.js': ['readLevel', 'crewOf', 'neighbours'],
  'core/rows.js': ['rowsOf'],
  'core/tip.js': ['tipOf'],
  'core/slide.js': ['slideAll'],
  'core/rules.js': ['start', 'peek', 'moves', 'act', 'isWon', 'keyOf'],
  'core/solver.js': ['createStudy'],
  'core/session.js': ['createSession'],
  'core/help.js': ['nextHelp'],
  'core/feats.js': ['createVisit', 'earn'],
  'shared/campaign.js': ['partOf', 'placeOf', 'levelAt', 'isOpen', 'nextLevel', 'otherLevel'],
  'shared/guests.js': ['guestOfPart'],
  'shared/floe.js': ['planOf', 'spotAt'],
  'shared/lane.js': ['createLane'],
  'render/engine/Engine.js': ['createEngine'],
  'render/figures/index.js': ['createPenguins', 'createMarks'],
  'render/swim/index.js': ['createSwim'],
  'render/water/index.js': ['createWater'],
  'render/places/index.js': ['placeFor', 'freeScenery'],
  'render/guests/index.js': ['createGuest', 'guestSteps'],
  'render/pip/Pip.js': ['createPip', 'pipSteps'],
  'render/scene/BoardScene.js': ['createBoard'],
  'render/stage/StageView.js': ['createStage'],
  'input/SwipeInput.js': ['createSwipeInput'],
  'ui/play/index.js': ['createPlayUi'],
  'ui/play/coach.js': ['createCoach'],
  'ui/home/index.js': ['createHome'],
  'ui/settings/index.js': ['createSettings'],
  'ui/prompts/index.js': ['createPrompts'],
  'platform/store.js': ['loadStore', 'saveStore', 'exportSave', 'importSave', 'resetProgress', 'storageWorks'],
  'platform/install.js': ['createInstall'],
  'platform/play-limits.js': ['addPlayTime', 'finishLevel', 'grantExtraTime'],
  'platform/crash-reports.js': ['crashReportsAvailable', 'setCrashReports', 'watchForCrashes'],
  'platform/back-navigation.js': ['createBackNavigation'],
  'platform/pwa.js': ['registerPwa'],
  'app/state.js': ['createState'],
  'app/game.js': ['createGame'],
  'i18n/index.js': ['t', 'setLocale', 'detectLocale', 'registerMessages', 'onLocale'],
};

for (const [path, names] of Object.entries(MODULES)) {
  test(`${path} exports ${names.join(', ')}`, async () => {
    const module = await import(`../../src/${path}`);
    for (const name of names) assert.equal(typeof module[name], 'function', name);
  });
}

test('the lists that others add a line to are lists', async () => {
  for (const [path, name] of [['ui/play/ideas/index.js', 'IDEAS'], ['levels/index.js', 'LEVELS']]) {
    const module = await import(`../../src/${path}`);
    assert.ok(Array.isArray(module[name]), `${path} ${name}`);
  }
});
