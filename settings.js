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
    highlightCheese: true,
    diceSize: 'medium',
    diceRotation: 0,
    dicePosition: 'bottom',
    diceSkin: 'classic',
    boardButtonSize: 'medium',
    boardButtonRotation: 0,
    boardButtonPosition: 'top'
  });
  const LANGUAGE_CODES = ['de', 'en', 'ru', 'es', 'it', 'fr', 'pt', 'sk', 'zh', 'ja', 'ar'];
  const TEXT_SIZES = ['small', 'medium', 'large'];
  const UI_SIZES = ['compact', 'normal', 'large'];
  const CONTROL_SIZES = ['small', 'medium', 'large'];
  const CONTROL_ROTATIONS = [0, 90, 180, 270];
  const CONTROL_POSITIONS = ['left', 'right', 'top', 'bottom'];
  const DICE_SKINS = ['classic', 'neon', 'gold', 'void'];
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
        : DEFAULT_SETTINGS.highlightCheese,
      diceSize: CONTROL_SIZES.includes(source.diceSize) ? source.diceSize : DEFAULT_SETTINGS.diceSize,
      diceRotation: CONTROL_ROTATIONS.includes(Number(source.diceRotation)) ? Number(source.diceRotation) : DEFAULT_SETTINGS.diceRotation,
      dicePosition: CONTROL_POSITIONS.includes(source.dicePosition) ? source.dicePosition : DEFAULT_SETTINGS.dicePosition,
      diceSkin: DICE_SKINS.includes(source.diceSkin) ? source.diceSkin : DEFAULT_SETTINGS.diceSkin,
      boardButtonSize: CONTROL_SIZES.includes(source.boardButtonSize) ? source.boardButtonSize : DEFAULT_SETTINGS.boardButtonSize,
      boardButtonRotation: CONTROL_ROTATIONS.includes(Number(source.boardButtonRotation)) ? Number(source.boardButtonRotation) : DEFAULT_SETTINGS.boardButtonRotation,
      boardButtonPosition: CONTROL_POSITIONS.includes(source.boardButtonPosition) ? source.boardButtonPosition : DEFAULT_SETTINGS.boardButtonPosition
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
    CONTROL_SIZES,
    CONTROL_ROTATIONS,
    CONTROL_POSITIONS,
    DICE_SKINS,
    normalizeSettings,
    shouldRotate,
    normalizeProfilePictures
  };
});
