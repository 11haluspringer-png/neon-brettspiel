const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('the mobile layout keeps game controls below the board', () => {
  const html = read('index.html');
  const board = html.indexOf('class="panel board-panel"');
  const sidebar = html.indexOf('<aside class="sidebar">');
  const achievements = html.indexOf('id="achievements-menu"');
  assert.ok(board >= 0 && sidebar > board && achievements > sidebar);
  const css = read('styles.css');
  assert.match(css, /\.app-shell\[data-active-menu="play"\] \.layout\s*\{[\s\S]*?flex-direction: column/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] \.sidebar \.log-panel\s*\{[^}]*order: 1/);
  assert.match(css, /@media \(max-width: 520px\)/);
  assert.match(css, /touch-action: manipulation/);
});

test('lives stay visible at the top and bottom of the play view', () => {
  const css = read('styles.css');
  assert.match(css, /\.app-shell\[data-active-menu="play"\] #lives-top\s*\{[^}]*top: 0/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] #lives-bottom\s*\{[^}]*bottom: 0/);
  assert.match(css, /\.app-shell\[data-active-menu="play"\] #lives-top,[\s\S]*?position: fixed/);
});

test('the PWA manifest and mobile metadata reference existing assets', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.theme_color, '#05030f');
  assert.ok(manifest.icons.length >= 1);
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(root, icon.src)), icon.src);
  }
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /name="apple-mobile-web-app-capable"/);
  assert.match(html, /name="viewport"/);
});

test('the service worker caches the complete local app shell', () => {
  const worker = read('sw.js');
  for (const file of [
    'index.html',
    'styles.css',
    'app.js',
    'game.js',
    'bot.js',
    'settings.js',
    'achievements.js',
    'i18n.js',
    'translations.js',
    'manifest.webmanifest',
    'icon.svg'
  ]) {
    assert.ok(worker.includes(`'./${file}'`), `${file} is not cached`);
    assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing`);
  }
  assert.match(worker, /self\.addEventListener\('fetch'/);
  assert.match(read('app.js'), /navigator\.serviceWorker\.register\('\.\/sw\.js'\)/);
  assert.match(read('app.js'), /location\.protocol !== 'file:'/);
});
