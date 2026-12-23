const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const i18n = require('../i18n.js');
const { NeonGame } = require('../game.js');
const { DEFAULT_SETTINGS, normalizeSettings } = require('../settings.js');

const expectedLanguages = ['de', 'en', 'ru', 'es', 'it', 'fr', 'pt', 'sk', 'zh', 'ja', 'ar'];
const expectedLanguageLabels = {
  de: 'Deutsch',
  en: 'English',
  ru: 'Русский',
  es: 'Español',
  it: 'Italiano',
  fr: 'Français',
  pt: 'Português',
  sk: 'Slovenčina',
  zh: '中文',
  ja: '日本語',
  ar: 'العربية'
};
const placeholders = (text) => (text.match(/\{[^}]+\}/g) || []).sort();

test('English is the default and all eleven languages have flags', () => {
  assert.equal(DEFAULT_SETTINGS.language, 'en');
  assert.equal(normalizeSettings({ language: 'invalid' }).language, 'en');
  assert.deepEqual(i18n.LANGUAGES.map((language) => language.code), expectedLanguages);
  for (const language of i18n.LANGUAGES) {
    assert.ok(language.flag.length > 0, `${language.code} has no flag`);
    assert.equal(language.label, expectedLanguageLabels[language.code]);
    assert.equal(i18n.getLanguage(language.code).code, language.code);
  }
  assert.equal(i18n.getLanguage('invalid').code, 'en');
});

test('every language has complete dictionaries with matching placeholders', () => {
  const keys = Object.keys(i18n.dictionaries.en);
  assert.deepEqual(Object.keys(i18n.dictionaries).sort(), [...expectedLanguages].sort());
  for (const code of expectedLanguages) {
    const dictionary = i18n.dictionaries[code];
    assert.deepEqual(Object.keys(dictionary).sort(), [...keys].sort(), code);
    for (const key of keys) {
      assert.equal(typeof dictionary[key], 'string', `${code}.${key}`);
      assert.ok(dictionary[key].length > 0, `${code}.${key} is empty`);
      assert.deepEqual(placeholders(dictionary[key]), placeholders(i18n.dictionaries.en[key]), `${code}.${key}`);
    }
  }
});

test('translation variables and English fallback work', () => {
  assert.equal(i18n.t('en', 'playerTurn', { name: 'Ada' }), 'Ada is on turn.');
  assert.equal(i18n.t('de', 'playerTurn', { name: 'Ada' }), 'Ada ist am Zug.');
  assert.equal(i18n.t('zh', 'settings'), '设置');
  assert.equal(i18n.t('ja', 'settings'), '設定');
  assert.equal(i18n.t('ar', 'settings'), 'الإعدادات');
  assert.equal(i18n.t('ru', 'browse'), 'Обзор...');
  assert.equal(i18n.t('ru', 'noFileSelected'), 'Файл не выбран');
  assert.equal(i18n.t('invalid', 'settings'), 'Settings');
  assert.equal(i18n.t('en', 'missingKey'), 'missingKey');
});

test('the HTML contains all language options and flag icons', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /id="setting-language"/);
  assert.match(html, /id="language-flag" class="flag-icon"/);
  for (const language of i18n.LANGUAGES) {
    assert.match(html, new RegExp(`<option value="${language.code}"`));
    assert.ok(html.includes(`${language.flag} ${expectedLanguageLabels[language.code]}`), `${language.code} label or flag missing from HTML`);
  }
  assert.ok(html.indexOf('translations.js') < html.indexOf('i18n.js'));
  assert.ok(html.indexOf('i18n.js') < html.indexOf('game.js'));
  assert.equal((html.match(/data-i18n="browse"/g) || []).length, 2);
  assert.equal((html.match(/data-i18n="noFileSelected"/g) || []).length, 2);
  assert.equal((html.match(/class="profile-file-input"/g) || []).length, 2);
});

test('the die is a pip-based button beside the board', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<div class="board-stage">/);
  assert.match(html, /<button id="roll" class="dice-roll"/);
  assert.match(html, /<span id="dice" class="dice"/);
  assert.ok(!html.includes('data-i18n="roll">Roll 1 die</button>'));
});

test('the achievement panel and module are connected below the board', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.indexOf('achievements.js') < html.indexOf('app.js'));
  assert.match(html, /id="achievements-title"/);
  assert.match(html, /id="achievement-overall"/);
  assert.match(html, /id="bot-achievements"/);
  assert.match(html, /id="reward-categories"/);
  assert.match(html, /id="reward-list"/);
  assert.match(html, /id="reward-detail"/);
});

test('game logs and errors use the active translator and retain retranslation keys', () => {
  const game = new NeonGame({
    t: (key, vars) => i18n.t('de', key, vars),
    rng: () => 0
  });
  assert.equal(game.state.log[0], 'Greg ist am Zug.');
  game.activePlayer.position = game.state.fields.findIndex((field) => field.id === 'r2_c1');
  game.roll();
  assert.equal(game.state.log[0], 'Rupert ist am Zug.');
  assert.equal(game.state.logEntries[0].key, 'playerTurn');
  assert.deepEqual(game.state.logEntries[0].vars, { name: 'Rupert' });
  assert.equal(i18n.t('en', game.state.logEntries[0].key, game.state.logEntries[0].vars), 'Rupert is on turn.');

  game.state.phase = 'gameover';
  assert.equal(game.roll().error, 'Das Spiel ist beendet.');
  game.setTranslator((key, vars) => i18n.t('en', key, vars));
  assert.equal(game.roll().error, 'The game is over.');
});
