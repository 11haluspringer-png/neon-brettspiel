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
    diceSkin: 'standard',
    boardButtonSize: 'medium',
    boardButtonRotation: 0,
    boardButtonPosition: 'top',
    diceX: 50,
    diceY: 88,
    diceScale: 1,
    boardButtonX: 50,
    boardButtonY: 12,
    boardButtonScale: 1,
    diceGlowColor: '#00f6ff',
    diceGlowIntensity: 0.65
  });
  const LANGUAGE_CODES = ['de', 'en', 'ru', 'es', 'it', 'fr', 'pt', 'sk', 'zh', 'ja', 'ar'];
  const TEXT_SIZES = ['small', 'medium', 'large'];
  const UI_SIZES = ['compact', 'normal', 'large'];
  const CONTROL_SIZES = ['small', 'medium', 'large'];
  const CONTROL_ROTATIONS = [0, 90, 180, 270];
  const CONTROL_POSITIONS = ['left', 'right', 'top', 'bottom'];
  const DICE_SKINS = ['standard', 'neon', 'gold', 'neon-editable'];
  const PROFILE_IMAGE_PATTERN = /^data:image\/(?:png|jpeg|gif|webp);base64,/i;
  const GLOW_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

  function finiteNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeCoordinate(value, fallback) {
    return clamp(finiteNumber(value, fallback), 0, 100);
  }

  function normalizeScale(value, fallback) {
    return clamp(finiteNumber(value, fallback), 0.5, 2);
  }

  function normalizeRotation(value, fallback) {
    const number = finiteNumber(value, fallback);
    return ((number % 360) + 360) % 360;
  }

  function legacyControl(position, size, fallbackPosition) {
    const positions = {
      left: [12, 50],
      right: [88, 50],
      top: [50, 12],
      bottom: [50, 88]
    };
    const [x, y] = positions[position] || positions[fallbackPosition];
    const scales = { small: 0.75, medium: 1, large: 1.25 };
    return { x, y, scale: scales[size] || 1 };
  }

  function normalizeDiceSkin(value) {
    if (value === 'classic') return 'standard';
    return DICE_SKINS.includes(value) ? value : DEFAULT_SETTINGS.diceSkin;
  }

  function normalizeSettings(value = {}) {
    const source = value && typeof value === 'object' ? value : {};
    const diceLegacy = legacyControl(source.dicePosition, source.diceSize, 'bottom');
    const boardLegacy = legacyControl(source.boardButtonPosition, source.boardButtonSize, 'top');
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
      diceRotation: normalizeRotation(source.diceRotation, DEFAULT_SETTINGS.diceRotation),
      dicePosition: CONTROL_POSITIONS.includes(source.dicePosition) ? source.dicePosition : DEFAULT_SETTINGS.dicePosition,
      diceSkin: normalizeDiceSkin(source.diceSkin),
      boardButtonSize: CONTROL_SIZES.includes(source.boardButtonSize) ? source.boardButtonSize : DEFAULT_SETTINGS.boardButtonSize,
      boardButtonRotation: normalizeRotation(source.boardButtonRotation, DEFAULT_SETTINGS.boardButtonRotation),
      boardButtonPosition: CONTROL_POSITIONS.includes(source.boardButtonPosition) ? source.boardButtonPosition : DEFAULT_SETTINGS.boardButtonPosition,
      diceX: normalizeCoordinate(source.diceX, diceLegacy.x),
      diceY: normalizeCoordinate(source.diceY, diceLegacy.y),
      diceScale: normalizeScale(source.diceScale, diceLegacy.scale),
      boardButtonX: normalizeCoordinate(source.boardButtonX, boardLegacy.x),
      boardButtonY: normalizeCoordinate(source.boardButtonY, boardLegacy.y),
      boardButtonScale: normalizeScale(source.boardButtonScale, boardLegacy.scale),
      diceGlowColor: typeof source.diceGlowColor === 'string' && GLOW_COLOR_PATTERN.test(source.diceGlowColor)
        ? source.diceGlowColor
        : DEFAULT_SETTINGS.diceGlowColor,
      diceGlowIntensity: clamp(finiteNumber(source.diceGlowIntensity, DEFAULT_SETTINGS.diceGlowIntensity), 0, 1)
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
