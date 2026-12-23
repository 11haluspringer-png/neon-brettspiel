const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_SETTINGS, normalizeSettings } = require('../settings.js');
const Achievements = require('../achievements.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('board editor settings use numeric position scale rotation and editable neon values without sliders', () => {
  const settings = normalizeSettings({
    diceX: 12.5,
    diceY: 80,
    diceScale: 1.5,
    diceRotation: 45,
    diceSkin: 'gold',
    boardButtonX: 20,
    boardButtonY: 30,
    boardButtonScale: 0.75,
    boardButtonRotation: 225,
    diceGlowColor: '#ff2bd6',
    diceGlowIntensity: 0.75
  });
  assert.equal(settings.diceX, 12.5);
  assert.equal(settings.diceY, 80);
  assert.equal(settings.diceScale, 1.5);
  assert.equal(settings.diceRotation, 45);
  assert.equal(settings.diceSkin, 'gold');
  assert.equal(settings.boardButtonX, 20);
  assert.equal(settings.boardButtonY, 30);
  assert.equal(settings.boardButtonScale, 0.75);
  assert.equal(settings.boardButtonRotation, 225);
  assert.equal(settings.diceGlowColor, '#ff2bd6');
  assert.equal(settings.diceGlowIntensity, 0.75);
  assert.equal(normalizeSettings({ diceSkin: 'classic' }).diceSkin, 'standard');
  const invalid = normalizeSettings({
    diceX: 'middle',
    diceY: 200,
    diceScale: 'huge',
    diceRotation: 'left',
    diceSkin: 'unknown',
    boardButtonX: -10,
    boardButtonY: 120,
    boardButtonScale: 0,
    diceGlowColor: 'red',
    diceGlowIntensity: 4
  });
  assert.equal(invalid.diceX, DEFAULT_SETTINGS.diceX);
  assert.equal(invalid.diceY, 100);
  assert.equal(invalid.diceScale, DEFAULT_SETTINGS.diceScale);
  assert.equal(invalid.diceRotation, DEFAULT_SETTINGS.diceRotation);
  assert.equal(invalid.diceSkin, DEFAULT_SETTINGS.diceSkin);
  assert.equal(invalid.boardButtonX, 0);
  assert.equal(invalid.boardButtonY, 100);
  assert.equal(invalid.boardButtonScale, 0.5);
  assert.equal(invalid.diceGlowColor, DEFAULT_SETTINGS.diceGlowColor);
  assert.equal(invalid.diceGlowIntensity, 1);
  assert.doesNotMatch(html, /type="range"/);
});

test('the board editor and rewards dice-skin controls are connected', () => {
  for (const id of [
    'board-canvas',
    'board-editor-stage',
    'board-editor-fields',
    'editor-dice-control',
    'editor-dice',
    'editor-dice-resize',
    'editor-dice-rotate',
    'editor-skip-control',
    'editor-skip',
    'editor-skip-resize',
    'editor-skip-rotate',
    'reward-list',
    'reward-detail',
    'glow-settings',
    'setting-dice-glow-color',
    'setting-dice-glow-intensity',
    'roll',
    'skip-cheese'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  for (const oldId of ['setting-dice-size', 'setting-dice-rotation', 'setting-dice-position', 'setting-dice-skin', 'dice-preview-die', 'board-button-preview', 'dice-skin-picker', 'dice-skin-requirement', 'achievement-tab-dice-skins', 'achievement-dice-skins-panel']) {
    assert.ok(!html.includes(`id="${oldId}"`), `${oldId} should be removed`);
  }
  assert.ok(html.indexOf('class="board-stage"') < html.indexOf('id="skip-cheese"'));
  assert.match(css, /:root\[data-dice-skin="neon"\]/);
  assert.match(css, /:root\[data-dice-skin="neon-editable"\]/);
  assert.match(css, /--dice-x/);
  assert.match(css, /--board-button-x/);
  assert.doesNotMatch(css, /data-board-button-skin/);
  assert.match(app, /function renderBoardEditor\(\)/);
  assert.match(app, /function beginBoardEditorDrag/);
  assert.match(app, /function renderDiceSkinGrid\(\)/);
  assert.match(app, /function renderDiceSkinDetail/);
});

test('dice skins require timed wins on every bot above their threshold', () => {
  assert.deepEqual(
    Achievements.DICE_SKINS.filter((skin) => skin.aboveBot).map((skin) => [skin.id, skin.aboveBot, skin.timeLimitMs]),
    [['neon', 2, 120000], ['gold', 6, 110000], ['neon-editable', 10, 60000]]
  );
  const times = (from, milliseconds) => Object.fromEntries(
    Array.from({ length: 15 - from + 1 }, (_, index) => [from + index, milliseconds])
  );
  let progress = Achievements.createProgress();
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'standard'));
  assert.deepEqual(Achievements.getUnlockedDiceSkins(progress), ['standard']);
  progress = Achievements.normalizeProgress({ bestBotWinMs: times(3, 120000) });
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'neon'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'gold'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'neon-editable'));
  progress = Achievements.normalizeProgress({ bestBotWinMs: { ...times(3, 120000), ...times(7, 110000) } });
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'gold'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'neon-editable'));
  progress = Achievements.normalizeProgress({
    bestBotWinMs: { ...times(3, 120000), ...times(7, 110000), ...times(11, 60000) }
  });
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'neon-editable'));
  assert.deepEqual(Achievements.getUnlockedDiceSkins(progress), ['standard', 'neon', 'gold', 'neon-editable']);
  const tooSlow = Achievements.normalizeProgress({ bestBotWinMs: times(3, 120001) });
  assert.ok(!Achievements.isDiceSkinUnlocked(tooSlow, 'neon'));
  const fastest = Achievements.recordWin(Achievements.createProgress(), 1, 'red', { elapsedMs: 5000 });
  assert.equal(fastest.progress.bestBotWinMs[1], 5000);
  const slower = Achievements.recordWin(fastest.progress, 1, 'blue', { elapsedMs: 9000 });
  assert.equal(slower.progress.bestBotWinMs[1], 5000);
});

test('the achievement banner links back to the achievements view', () => {
  assert.match(html, /id="achievement-banner-link"[^>]*data-i18n="toAchievements"/);
  assert.match(app, /function openAchievements\(\)/);
  assert.match(app, /achievementBannerLink\.addEventListener\('click'/);
});

test('marathon rewards also unlock above each turn threshold', () => {
  let progress = Achievements.createProgress();
  for (const [turns, reward] of [[101, 'heart-ruby'], [201, 'cheese-gold'], [301, 'plus-portal'], [401, 'effect-sparkle'], [501, 'background-neon']]) {
    progress = Achievements.recordGame(progress, turns).progress;
    assert.ok(Achievements.getUnlockedRewards(progress).includes(reward), `${turns} turns did not unlock ${reward}`);
  }
});
