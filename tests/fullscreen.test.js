const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('the fullscreen shell has the reference navigation and side drawers', () => {
  for (const id of ['app-shell', 'menu-play', 'menu-achievements', 'menu-rules', 'menu-settings', 'game-stage']) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  assert.match(css, /\.app-shell\s*\{[\s\S]*?grid-template-columns: var\(--rail-width\) minmax\(0, 1fr\)/);
  assert.match(css, /\.menu-rail__button\s*\{[\s\S]*?background: #000000/);
  assert.match(css, /\.app-shell\.menu-open \.game-stage\s*\{[\s\S]*?margin-left: var\(--drawer-width\)/);
  assert.match(css, /\.achievements-panel\[open\],\s*\.rules\[open\]\s*\{[\s\S]*?position: fixed/);
});

test('the navigation controls exclusive side menus', () => {
  assert.match(app, /function syncMenuState\(\)/);
  assert.match(app, /function toggleSideMenu\(menu\)/);
  assert.match(app, /elements\.menuPlay\.addEventListener\('click', showGame\)/);
  assert.match(app, /elements\.menuAchievements\.addEventListener\('click'/);
  assert.match(app, /elements\.menuRules\.addEventListener\('click'/);
  assert.match(app, /elements\.menuSettings\.addEventListener\('click', openSettings\)/);
  assert.match(app, /closeOtherMenus\('play'\)/);
});
