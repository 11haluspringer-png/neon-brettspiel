const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('the settings credits tab contains structured project, Mistral, YouTube and GD details', () => {
  assert.match(html, /id="settings-tab-credits"/);
  assert.match(html, /id="settings-credits-panel"/);
  assert.doesNotMatch(html, /id="achievement-tab-credits"/);
  assert.doesNotMatch(html, /id="achievement-credits-panel"/);
  assert.equal((html.match(/class="credits-section"/g) || []).length, 4);
  assert.ok(html.includes('Created with Mistral, but the idea is mine.'));
  assert.ok(html.includes('https://www.youtube.com/@jonky-h'));
  assert.ok(html.includes('Hansludwig10'));
  assert.ok(html.includes('school projekt'));
  assert.ok(html.includes('cheese is a hazard'));
  assert.match(app, /function showSettingsTab\(tab\)/);
  assert.match(app, /showSettingsTab\('credits'\)/);
});

test('saved player names are loaded, persisted and reused for new games', () => {
  assert.match(app, /PLAYER_NAMES_STORAGE_KEY = 'hexwander-player-names-v1'/);
  assert.match(app, /function loadPlayerNames\(\)/);
  assert.match(app, /function persistPlayerNames\(\)/);
  assert.match(app, /game\.state = game\.createState\(savedPlayerNames\)/);
  assert.match(app, /savedPlayerNames\[index\] = game\.state\.players\[index\]\.name/);
  assert.doesNotMatch(app, /game\.state\.players\[0\]\.name = 'Greg'/);
  assert.doesNotMatch(app, /game\.state\.players\[1\]\.name = 'Rupert'/);
});
