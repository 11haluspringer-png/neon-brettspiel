const test = require('node:test');
const assert = require('node:assert/strict');
const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  shouldRotate,
  normalizeProfilePictures
} = require('../settings.js');

test('settings defaults preserve the existing game behavior', () => {
  assert.deepEqual(normalizeSettings(), DEFAULT_SETTINGS);
  assert.equal(DEFAULT_SETTINGS.rotatePvp, true);
  assert.equal(DEFAULT_SETTINGS.rotateBot, false);
  assert.equal(DEFAULT_SETTINGS.highlightCheese, true);
  assert.equal(DEFAULT_SETTINGS.language, 'en');
});

test('invalid stored settings fall back to safe defaults', () => {
  assert.deepEqual(
    normalizeSettings({ textSize: 'huge', uiSize: 'tiny', rotatePvp: 'yes', rotateBot: 1, highlightCheese: null }),
    DEFAULT_SETTINGS
  );
});

test('valid settings are retained', () => {
  const settings = normalizeSettings({
    textSize: 'large',
    uiSize: 'compact',
    rotatePvp: false,
    rotateBot: true,
    highlightCheese: false,
    language: 'ja'
  });
  assert.equal(settings.language, 'ja');
  assert.equal(settings.textSize, 'large');
  assert.equal(settings.uiSize, 'compact');
  assert.equal(settings.rotatePvp, false);
  assert.equal(settings.rotateBot, true);
  assert.equal(settings.highlightCheese, false);
});

test('rotation can be enabled or disabled independently for each mode', () => {
  const settings = normalizeSettings({ rotatePvp: false, rotateBot: true });
  assert.equal(shouldRotate('pvp', settings), false);
  assert.equal(shouldRotate('bot', settings), true);
  assert.equal(shouldRotate('pvp', DEFAULT_SETTINGS), true);
  assert.equal(shouldRotate('bot', DEFAULT_SETTINGS), false);
});

test('profile pictures accept local raster image data and reject other values', () => {
  const png = 'data:image/png;base64,AAEC';
  const jpeg = 'data:image/jpeg;base64,AAEC';
  assert.deepEqual(normalizeProfilePictures([png, jpeg]), [png, jpeg]);
  assert.deepEqual(
    normalizeProfilePictures(['https://example.com/avatar.png', 'data:text/html;base64,AAEC', null]),
    [null, null]
  );
  assert.deepEqual(normalizeProfilePictures(null), [null, null]);
});
