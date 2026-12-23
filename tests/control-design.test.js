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

test('board editor settings use numeric position scale rotation and glow values without sliders', () => {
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

test('the full board editor, skin picker and glow controls are connected', () => {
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
    'dice-skin-picker',
    'dice-skin-requirement',
    'glow-settings',
    'setting-dice-glow-color',
    'setting-dice-glow-intensity',
    'roll',
    'skip-cheese'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  for (const oldId of ['setting-dice-size', 'setting-dice-rotation', 'setting-dice-position', 'setting-dice-skin', 'dice-preview-die', 'board-button-preview']) {
    assert.ok(!html.includes(`id="${oldId}"`), `${oldId} should be removed`);
  }
  assert.ok(html.indexOf('class="board-stage"') < html.indexOf('id="skip-cheese"'));
  assert.match(css, /:root\[data-dice-skin="neon"\]/);
  assert.match(css, /:root\[data-dice-skin="glow"\]/);
  assert.match(css, /--dice-x/);
  assert.match(css, /--board-button-x/);
  assert.doesNotMatch(css, /data-board-button-skin/);
  assert.match(app, /function renderBoardEditor\(\)/);
  assert.match(app, /function beginBoardEditorDrag/);
  assert.match(app, /Achievements\.isDiceSkinUnlocked/);
});

test('dice skins unlock through bots or long games and glow requires every bot', () => {
  let progress = Achievements.createProgress();
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'classic'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'neon'));
  progress = Achievements.recordGame(progress, 100).progress;
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'neon'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'gold'));
  progress = Achievements.recordGame(progress, 300).progress;
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'gold'));
  progress = Achievements.recordGame(progress, 500).progress;
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'void'));
  assert.ok(!Achievements.isDiceSkinUnlocked(progress, 'glow'));
  for (const bot of Achievements.BOTS) {
    for (const color of Achievements.COLORS) {
      for (let win = 0; win < 10; win += 1) {
        progress = Achievements.recordWin(progress, bot.id, color).progress;
      }
    }
  }
  assert.ok(Achievements.isDiceSkinUnlocked(progress, 'glow'));
  assert.deepEqual(Achievements.getUnlockedDiceSkins(progress), ['classic', 'neon', 'gold', 'void', 'glow']);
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
