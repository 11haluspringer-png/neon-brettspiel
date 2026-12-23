const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_SETTINGS, normalizeSettings } = require('../settings.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('dice and board control settings are normalized without sliders', () => {
  const settings = normalizeSettings({
    diceSize: 'large',
    diceRotation: '90',
    dicePosition: 'left',
    diceSkin: 'gold',
    boardButtonSize: 'small',
    boardButtonRotation: '180',
    boardButtonPosition: 'right'
  });
  assert.equal(settings.diceSize, 'large');
  assert.equal(settings.diceRotation, 90);
  assert.equal(settings.dicePosition, 'left');
  assert.equal(settings.diceSkin, 'gold');
  assert.equal(settings.boardButtonSize, 'small');
  assert.equal(settings.boardButtonRotation, 180);
  assert.equal(settings.boardButtonPosition, 'right');
  const invalid = normalizeSettings({
    diceSize: 'huge',
    diceRotation: 45,
    dicePosition: 'middle',
    diceSkin: 'unknown',
    boardButtonSize: 'huge',
    boardButtonRotation: 45,
    boardButtonPosition: 'middle'
  });
  assert.equal(invalid.diceSize, DEFAULT_SETTINGS.diceSize);
  assert.equal(invalid.diceRotation, DEFAULT_SETTINGS.diceRotation);
  assert.equal(invalid.dicePosition, DEFAULT_SETTINGS.dicePosition);
  assert.equal(invalid.diceSkin, DEFAULT_SETTINGS.diceSkin);
  assert.equal(invalid.boardButtonSize, DEFAULT_SETTINGS.boardButtonSize);
  assert.equal(invalid.boardButtonRotation, DEFAULT_SETTINGS.boardButtonRotation);
  assert.equal(invalid.boardButtonPosition, DEFAULT_SETTINGS.boardButtonPosition);
  assert.doesNotMatch(html, /type="range"/);
});

test('dice previews, skins and the board skip control are connected', () => {
  for (const id of [
    'setting-dice-size',
    'setting-dice-rotation',
    'setting-dice-position',
    'setting-dice-skin',
    'setting-board-button-size',
    'setting-board-button-rotation',
    'setting-board-button-position',
    'dice-preview-die',
    'board-button-preview',
    'skip-cheese'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  assert.ok(html.indexOf('class="board-stage"') < html.indexOf('id="skip-cheese"'));
  assert.match(css, /:root\[data-dice-skin="neon"\]/);
  assert.match(css, /:root\[data-dice-position="left"\]/);
  assert.match(css, /:root\[data-board-button-position="right"\]/);
  assert.doesNotMatch(css, /data-board-button-skin/);
  assert.match(app, /function renderDicePreview\(\)/);
});

test('the achievement banner links back to the achievements view', () => {
  assert.match(html, /id="achievement-banner-link"[^>]*data-i18n="toAchievements"/);
  assert.match(app, /function openAchievements\(\)/);
  assert.match(app, /achievementBannerLink\.addEventListener\('click'/);
});

test('marathon rewards also unlock above each turn threshold', () => {
  const Achievements = require('../achievements.js');
  let progress = Achievements.createProgress();
  for (const [turns, reward] of [[101, 'heart-ruby'], [201, 'cheese-gold'], [301, 'plus-portal'], [401, 'effect-sparkle'], [501, 'background-neon']]) {
    progress = Achievements.recordGame(progress, turns).progress;
    assert.ok(Achievements.getUnlockedRewards(progress).includes(reward), `${turns} turns did not unlock ${reward}`);
  }
});
