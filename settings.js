(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonSettings = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEFAULT_SETTINGS = Object.freeze({
    textSize: 'medium',
    uiSize: 'normal',
    language: 'en',
    rotatePvp: true,
    rotateBot: false,
    highlightCheese: true
  });
  const LANGUAGE_CODES = ['de', 'en', 'ru', 'es', 'it', 'fr', 'pt', 'sk', 'zh', 'ja', 'ar'];
  const TEXT_SIZES = ['small', 'medium', 'large'];
  const UI_SIZES = ['compact', 'normal', 'large'];
  const PROFILE_IMAGE_PATTERN = /^data:image\/(?:png|jpeg|gif|webp);base64,/i;

  function normalizeSettings(value = {}) {
    const source = value && typeof value === 'object' ? value : {};
    return {
      textSize: TEXT_SIZES.includes(source.textSize) ? source.textSize : DEFAULT_SETTINGS.textSize,
      uiSize: UI_SIZES.includes(source.uiSize) ? source.uiSize : DEFAULT_SETTINGS.uiSize,
      language: LANGUAGE_CODES.includes(source.language) ? source.language : DEFAULT_SETTINGS.language,
      rotatePvp: typeof source.rotatePvp === 'boolean' ? source.rotatePvp : DEFAULT_SETTINGS.rotatePvp,
      rotateBot: typeof source.rotateBot === 'boolean' ? source.rotateBot : DEFAULT_SETTINGS.rotateBot,
      highlightCheese: typeof source.highlightCheese === 'boolean'
        ? source.highlightCheese
        : DEFAULT_SETTINGS.highlightCheese
    };
  }

  function shouldRotate(mode, value) {
    const settings = normalizeSettings(value);
    return mode === 'bot' ? settings.rotateBot : settings.rotatePvp;
  }

  function normalizeProfilePictures(value) {
    return [0, 1].map((index) => {
      const picture = Array.isArray(value) ? value[index] : null;
      return typeof picture === 'string' && PROFILE_IMAGE_PATTERN.test(picture) ? picture : null;
    });
  }

  return {
    DEFAULT_SETTINGS,
    normalizeSettings,
    shouldRotate,
    normalizeProfilePictures
  };
});
