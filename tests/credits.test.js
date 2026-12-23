const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const i18n = require('../i18n.js');

test('the independent credits tab contains structured, translatable details below settings', () => {
  assert.match(html, /id="menu-credits"/);
  assert.match(html, /id="credits-modal"/);
  assert.ok(html.indexOf('id="menu-settings"') < html.indexOf('id="menu-credits"'));
  assert.doesNotMatch(html, /id="settings-tab-credits"/);
  assert.doesNotMatch(html, /id="settings-credits-panel"/);
  assert.doesNotMatch(html, /id="achievement-tab-credits"/);
  assert.doesNotMatch(html, /id="achievement-credits-panel"/);
  assert.equal((html.match(/class="credits-section"/g) || []).length, 4);
  for (const key of ['creditsProjectTitle', 'creditsProject', 'creditsMistral', 'creditsYouTube', 'creditsGDTitle', 'creditsGD']) {
    assert.match(html, new RegExp(`data-i18n="${key}"`));
  }
  assert.ok(html.includes('https://www.youtube.com/@jonky-h'));
  assert.ok(html.includes('Hansludwig10'));
  assert.match(app, /function openCredits\(\)/);
  assert.match(app, /elements\.menuCredits\.addEventListener\('click', openCredits\)/);
});

test('credits are translated in every language', () => {
  const keys = ['creditsProjectTitle', 'creditsProject', 'creditsMistral', 'creditsYouTube', 'creditsGDTitle', 'creditsGD'];
  for (const [code, dictionary] of Object.entries(i18n.dictionaries)) {
    for (const key of keys) {
      assert.equal(typeof dictionary[key], 'string', `${code}.${key}`);
      assert.ok(dictionary[key].length > 0, `${code}.${key} is empty`);
    }
  }
  assert.notEqual(i18n.dictionaries.de.creditsProject, i18n.dictionaries.en.creditsProject);
  assert.match(i18n.dictionaries.de.creditsMistral, /Mit Mistral/);
  assert.match(i18n.dictionaries.de.creditsYouTube, /YouTube-Kanal/);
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
