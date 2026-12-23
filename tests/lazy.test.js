const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('heavy menus are empty during startup', () => {
  const startup = app.slice(app.lastIndexOf('  applySettings();'));
  assert.ok(!startup.includes('syncSettingsControls();'));
  assert.ok(!startup.includes('renderAchievements();'));
  assert.ok(startup.includes('updateAchievementBadge();'));
  assert.match(html, /id="achievements-content"[^>]*hidden/);
  assert.match(html, /id="rules-content"/);
  assert.match(html, /<template id="rules-template">/);
});

test('menu open handlers initialize their content on demand', () => {
  assert.match(app, /function openSettings\(\) \{[\s\S]*?syncSettingsControls\(\);/);
  assert.match(app, /function handleAchievementsToggle\(\)/);
  assert.match(app, /achievementsInitialized = true/);
  assert.match(app, /if \(!achievementsInitialized \|\| !elements\.achievementsMenu\.open\) return;/);
  assert.match(app, /function loadRules\(\)/);
  assert.match(app, /rulesTemplate\.content\.cloneNode\(true\)/);
});
