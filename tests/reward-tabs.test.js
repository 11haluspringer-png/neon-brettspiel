const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('achievement and reward categories have browser-tab semantics', () => {
  for (const id of [
    'achievement-tab-bots',
    'achievement-tab-rewards',
    'achievement-bots-panel',
    'achievement-rewards-panel',
    'reward-categories',
    'reward-panel'
  ]) {
    assert.ok(html.includes(`id="${id}"`), `${id} is missing`);
  }
  assert.match(html, /id="achievement-bots-panel"[^>]*role="tabpanel"/);
  assert.match(html, /id="achievement-rewards-panel"[^>]*role="tabpanel"/);
  assert.match(html, /id="reward-panel"[^>]*role="tabpanel"/);
  assert.match(app, /function showAchievementTab\(tab\)/);
  assert.ok(app.includes("button.setAttribute('aria-controls', 'reward-panel')"));
  assert.ok(app.includes("elements.rewardPanel.setAttribute('aria-labelledby'"));
  assert.match(css, /\.achievement-tab--active\s*\{/);
  assert.match(css, /\.reward-category--active\s*\{/);
  assert.match(css, /\.reward-tab-panel\s*\{/);
});

test('reward category tabs support keyboard navigation', () => {
  for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
    assert.ok(app.includes(`'${key}'`), `${key} navigation is missing`);
  }
  assert.match(app, /function selectRewardCategory\(category\)/);
});

test('achievement unlocks show a macOS-style banner at the bottom right', () => {
  assert.match(html, /id="achievement-banner"[^>]*role="status"/);
  assert.match(html, /id="achievement-banner-message"/);
  assert.match(css, /\.achievement-banner\s*\{[\s\S]*?right: 24px/);
  assert.match(css, /\.achievement-banner\s*\{[\s\S]*?bottom: 24px/);
  assert.match(app, /function showAchievementBanner\(message\)/);
  assert.match(app, /setTimeout\(hideAchievementBanner, 4200\)/);
});
