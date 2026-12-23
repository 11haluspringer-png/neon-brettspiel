const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('the fullscreen shell has neon navigation and full-view menus', () => {
  for (const id of ['app-shell', 'menu-play', 'menu-achievements', 'menu-rules', 'menu-settings', 'menu-credits', 'credits-modal', 'game-stage']) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  assert.match(css, /\.app-shell\s*\{[\s\S]*?grid-template-columns: var\(--rail-width\) minmax\(0, 1fr\)/);
  assert.match(css, /\.menu-rail__button\s*\{[\s\S]*?border: 1px solid var\(--border\)/);
  assert.match(css, /\.menu-rail__button--active\s*\{[\s\S]*?box-shadow:/);
  assert.match(css, /\.app-shell\.menu-open \.game-stage\s*\{[\s\S]*?margin-left: 0/);
  assert.match(css, /\.app-shell\[data-active-menu="achievements"\] \.achievements-panel\[open\]\s*\{[\s\S]*?position: static/);
  assert.match(css, /\.app-shell\[data-active-menu="rules"\] \.rules\[open\]\s*\{[\s\S]*?height: 100%/);
  assert.match(css, /:root\s*\{[\s\S]*?--rail-width:/);
  assert.match(css, /#settings-modal:not\(\[hidden\]\)\s*\{[\s\S]*?inset: 0 0 0 var\(--rail-width, 180px\)/);
  assert.match(css, /#credits-modal:not\(\[hidden\]\)\s*\{[\s\S]*?inset: 0 0 0 var\(--rail-width, 180px\)/);
  assert.ok(html.indexOf('id="menu-settings"') < html.indexOf('id="menu-credits"'));
});

test('the navigation controls exclusive full-view menus', () => {
  assert.match(app, /function syncMenuState\(\)/);
  assert.match(app, /function toggleSideMenu\(menu\)/);
  assert.match(app, /elements\.menuPlay\.addEventListener\('click', showGame\)/);
  assert.match(app, /elements\.menuAchievements\.addEventListener\('click'/);
  assert.match(app, /elements\.menuRules\.addEventListener\('click'/);
  assert.match(app, /elements\.menuSettings\.addEventListener\('click', openSettings\)/);
  assert.match(app, /closeOtherMenus\('play'\)/);
});

test('the play view keeps the board compact and places the log below it', () => {
  assert.match(css, /\.game-stage \.topbar,[\s\S]*?display: none/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] \.layout\s*\{[\s\S]*?flex-direction: column/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] \.sidebar \.log-panel\s*\{[^}]*order: 1/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] \.sidebar > section:not\(\.log-panel\)\s*\{[^}]*order: 2/);
  assert.match(html, /id="new-game" class="button button--ghost setup-new-game"/);
});
