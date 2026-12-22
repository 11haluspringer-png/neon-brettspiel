(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonAchievements = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BOTS = Array.from({ length: 15 }, (_, index) => ({
    id: index + 1,
    name: `Bot ${index + 1}`,
    level: (index % 3) + 1
  }));
  const COLORS = ['red', 'blue'];
  const WINS_REQUIRED = 10;
  const CATEGORIES = ['background', 'playerEffect', 'cheeseSkin', 'heartSkin', 'plusSkin'];
  const CATEGORY_ORDER = ['playerEffect', 'background', 'plusSkin', 'heartSkin', 'cheeseSkin'];
  const DEFAULT_SELECTIONS = Object.freeze({
    background: 'background-classic',
    playerEffect: 'effect-classic',
    cheeseSkin: 'cheese-classic',
    heartSkin: 'heart-classic',
    plusSkin: 'plus-classic'
  });
  function makeReward(id, category, name, icon, botId, red, blue, color, background, streakColor = null, streak = 0) {
    return { id, category, name, icon, botId, red, blue, color, background, streakColor, streak };
  }

  const REWARDS = [
    makeReward('background-classic', 'background', 'Classic', '🎨', 0, 0, 0, '#a7a0c8', '#05030f'),
    makeReward('background-neon', 'background', 'Neon Grid', '🎨', 1, 10, 10, '#00f6ff', '#05030f'),
    makeReward('background-aurora', 'background', 'Aurora', '🎨', 2, 0, 0, '#b7ff2a', '#07150d', 'red', 5),
    makeReward('background-ember', 'background', 'Ember', '🎨', 4, 0, 0, '#ff9f1c', '#1b0d05', 'blue', 5),
    makeReward('background-synthwave', 'background', 'Synthwave', '🎨', 6, 10, 10, '#ff2bd6', '#100718'),
    makeReward('background-ocean', 'background', 'Ocean', '🎨', 8, 0, 0, '#4d8dff', '#020b1a', 'red', 5),
    makeReward('background-midnight', 'background', 'Midnight', '🎨', 11, 10, 10, '#4d8dff', '#020617'),
    makeReward('background-royal', 'background', 'Royal', '🎨', 15, 10, 10, '#c4b5fd', '#100b2a'),

    makeReward('effect-classic', 'playerEffect', 'Classic', '✨', 0, 0, 0, '#a7a0c8', '#0b0920'),
    makeReward('effect-sparkle', 'playerEffect', 'Sparkle', '✨', 2, 10, 10, '#00f6ff', '#0b0920'),
    makeReward('effect-pulse', 'playerEffect', 'Pulse', '✨', 3, 0, 0, '#ff2bd6', '#210b35', 'blue', 5),
    makeReward('effect-trail', 'playerEffect', 'Trail', '✨', 7, 10, 10, '#b7ff2a', '#101a05'),
    makeReward('effect-glow', 'playerEffect', 'Glow', '✨', 8, 0, 0, '#ff9f1c', '#1b0d05', 'red', 5),
    makeReward('effect-rainbow', 'playerEffect', 'Rainbow', '✨', 12, 10, 10, '#ff2bd6', '#100718'),
    makeReward('effect-orbit', 'playerEffect', 'Orbit', '✨', 14, 0, 0, '#4d8dff', '#020b1a', 'blue', 5),
    makeReward('effect-supernova', 'playerEffect', 'Supernova', '✨', 15, 10, 10, '#ffffff', '#1e1b4b'),

    makeReward('cheese-classic', 'cheeseSkin', 'Classic', '🧀', 0, 0, 0, '#b7ff2a', '#1d2608'),
    makeReward('cheese-gold', 'cheeseSkin', 'Gold', '🧀', 3, 10, 10, '#ffd166', '#3a2a05'),
    makeReward('cheese-mint', 'cheeseSkin', 'Mint', '🧀', 4, 0, 0, '#b7ff2a', '#1d2608', 'red', 5),
    makeReward('cheese-void', 'cheeseSkin', 'Void', '🧀', 8, 10, 10, '#ff2bd6', '#210b35'),
    makeReward('cheese-pepper', 'cheeseSkin', 'Pepper', '🧀', 9, 0, 0, '#ff9f1c', '#2a1405', 'blue', 5),
    makeReward('cheese-crystal', 'cheeseSkin', 'Crystal', '🧀', 13, 10, 10, '#00f6ff', '#082b3a'),
    makeReward('cheese-obsidian', 'cheeseSkin', 'Obsidian', '🧀', 14, 0, 0, '#a7a0c8', '#05030f', 'red', 5),
    makeReward('cheese-cosmic', 'cheeseSkin', 'Cosmic', '🧀', 15, 10, 10, '#c4b5fd', '#1e1b4b'),

    makeReward('heart-classic', 'heartSkin', 'Classic', '♥', 0, 0, 0, '#ff2bd6', '#2a0b26'),
    makeReward('heart-ruby', 'heartSkin', 'Ruby', '♥', 4, 10, 10, '#ff4d6d', '#360b1c'),
    makeReward('heart-ice', 'heartSkin', 'Ice', '♥', 9, 10, 10, '#00f6ff', '#082b3a'),
    makeReward('heart-violet', 'heartSkin', 'Violet', '♥', 10, 0, 0, '#c4b5fd', '#1e1b4b', 'blue', 5),
    makeReward('heart-gold', 'heartSkin', 'Gold', '♥', 14, 10, 10, '#ffd166', '#3a2a05'),
    makeReward('heart-emerald', 'heartSkin', 'Emerald', '♥', 13, 0, 0, '#b7ff2a', '#1d2608', 'red', 5),
    makeReward('heart-rose', 'heartSkin', 'Rose', '♥', 14, 0, 0, '#ff2bd6', '#2a0b26', 'blue', 5),
    makeReward('heart-cosmic', 'heartSkin', 'Cosmic', '♥', 15, 10, 10, '#ffffff', '#100b2a'),

    makeReward('plus-classic', 'plusSkin', 'Classic', '+', 0, 0, 0, '#00f6ff', '#0b2530'),
    makeReward('plus-portal', 'plusSkin', 'Portal', '+', 5, 10, 10, '#ff2bd6', '#25103a'),
    makeReward('plus-star', 'plusSkin', 'Star', '+', 10, 10, 10, '#b7ff2a', '#1d2608'),
    makeReward('plus-cosmic', 'plusSkin', 'Cosmic', '+', 15, 10, 10, '#c4b5fd', '#1e1b4b'),
    makeReward('plus-neon', 'plusSkin', 'Neon', '+', 11, 0, 0, '#00f6ff', '#0b2530', 'blue', 5),
    makeReward('plus-emerald', 'plusSkin', 'Emerald', '+', 12, 0, 0, '#b7ff2a', '#1d2608', 'red', 5),
    makeReward('plus-sunset', 'plusSkin', 'Sunset', '+', 14, 0, 0, '#ff9f1c', '#2a1405', 'blue', 5),
    makeReward('plus-void', 'plusSkin', 'Void', '+', 15, 10, 10, '#ff2bd6', '#210b35')
  ];

  function createProgress() {
    const wins = {};
    const bestStreaks = {};
    BOTS.forEach((bot) => {
      wins[bot.id] = { red: 0, blue: 0 };
      bestStreaks[bot.id] = { red: 0, blue: 0 };
    });
    return {
      wins,
      bestStreaks,
      currentStreak: { botId: 0, color: null, count: 0 },
      selected: { ...DEFAULT_SELECTIONS }
    };
  }

  function normalizeProgress(value = {}) {
    const progress = createProgress();
    const source = value && typeof value === 'object' ? value : {};
    if (source.wins && typeof source.wins === 'object') {
      BOTS.forEach((bot) => {
        COLORS.forEach((color) => {
          const count = Number(source.wins[bot.id] && source.wins[bot.id][color]);
          if (Number.isFinite(count) && count > 0) {
            progress.wins[bot.id][color] = Math.min(999999, Math.floor(count));
          }
        });
      });
    }
    BOTS.forEach((bot) => {
      COLORS.forEach((color) => {
        const stored = source.bestStreaks && source.bestStreaks[bot.id]
          ? Number(source.bestStreaks[bot.id][color])
          : NaN;
        progress.bestStreaks[bot.id][color] = Number.isFinite(stored) && stored > 0
          ? Math.min(999999, Math.floor(stored))
          : progress.wins[bot.id][color];
      });
    });
    const streak = source.currentStreak;
    if (streak && COLORS.includes(streak.color) && BOTS.some((bot) => bot.id === Number(streak.botId))) {
      const count = Number(streak.count);
      if (Number.isFinite(count) && count > 0) {
        const botId = Number(streak.botId);
        progress.currentStreak = { botId, color: streak.color, count: Math.min(999999, Math.floor(count)) };
        progress.bestStreaks[botId][streak.color] = Math.max(
          progress.bestStreaks[botId][streak.color],
          progress.currentStreak.count
        );
      }
    }
    if (source.selected && typeof source.selected === 'object') {
      CATEGORIES.forEach((category) => {
        const reward = REWARDS.find((item) => item.category === category && item.id === source.selected[category]);
        if (reward) progress.selected[category] = reward.id;
      });
    }
    return progress;
  }

  function getBotById(id) {
    return BOTS.find((bot) => bot.id === Number(id)) || null;
  }

  function getRewardById(id) {
    return REWARDS.find((reward) => reward.id === id) || null;
  }

  function isCompleteNormalized(progress, botId) {
    const wins = progress.wins[botId];
    return Boolean(wins && wins.red >= WINS_REQUIRED && wins.blue >= WINS_REQUIRED);
  }

  function isUnlockedNormalized(progress, botId) {
    const id = Number(botId);
    if (id === 1) return true;
    if (!Number.isInteger(id) || id < 1 || id > BOTS.length) return false;
    for (let previous = 1; previous < id; previous += 1) {
      if (!isCompleteNormalized(progress, previous)) return false;
    }
    return true;
  }

  function isBotComplete(progress, botId) {
    return isCompleteNormalized(normalizeProgress(progress), botId);
  }

  function isBotUnlocked(progress, botId) {
    return isUnlockedNormalized(normalizeProgress(progress), botId);
  }

  function getUnlockedBots(progress) {
    const normalized = normalizeProgress(progress);
    return BOTS.filter((bot) => isUnlockedNormalized(normalized, bot.id)).map((bot) => bot.id);
  }

  function isRewardUnlockedNormalized(progress, reward) {
    if (reward.botId === 0) return true;
    if (!isUnlockedNormalized(progress, reward.botId)) return false;
    const wins = progress.wins[reward.botId];
    const cumulative = wins.red >= (reward.red || 0) && wins.blue >= (reward.blue || 0);
    const streak = !reward.streakColor || !reward.streak
      || progress.bestStreaks[reward.botId][reward.streakColor] >= reward.streak;
    return cumulative && streak;
  }

  function getUnlockedRewards(progress) {
    const normalized = normalizeProgress(progress);
    return REWARDS
      .filter((reward) => isRewardUnlockedNormalized(normalized, reward))
      .map((reward) => reward.id);
  }

  function normalizeSelections(progress) {
    const normalized = normalizeProgress(progress);
    const unlocked = getUnlockedRewards(normalized);
    CATEGORIES.forEach((category) => {
      if (!unlocked.includes(normalized.selected[category])) {
        normalized.selected[category] = DEFAULT_SELECTIONS[category];
      }
    });
    return normalized;
  }

  function getBotProgress(progress, botId) {
    const normalized = normalizeProgress(progress);
    const id = Number(botId);
    const wins = normalized.wins[id] || { red: 0, blue: 0 };
    const red = Math.min(wins.red, WINS_REQUIRED);
    const blue = Math.min(wins.blue, WINS_REQUIRED);
    return {
      red: wins.red,
      blue: wins.blue,
      percent: Math.round(((red + blue) / (WINS_REQUIRED * 2)) * 100),
      complete: isCompleteNormalized(normalized, id),
      unlocked: isUnlockedNormalized(normalized, id)
    };
  }

  function getOverallPercent(progress) {
    const normalized = normalizeProgress(progress);
    const total = BOTS.reduce((sum, bot) => {
      const wins = normalized.wins[bot.id];
      return sum + Math.min(wins.red, WINS_REQUIRED) + Math.min(wins.blue, WINS_REQUIRED);
    }, 0);
    return Math.round((total / (BOTS.length * WINS_REQUIRED * 2)) * 100);
  }

  function recordWin(progress, botId, color) {
    const before = normalizeProgress(progress);
    const id = Number(botId);
    if (!COLORS.includes(color) || !isUnlockedNormalized(before, id)) {
      return { progress: before, newBots: [], newRewards: [] };
    }
    const after = normalizeProgress(before);
    after.wins[id][color] = Math.min(999999, after.wins[id][color] + 1);
    if (after.currentStreak.botId === id && after.currentStreak.color === color) {
      after.currentStreak.count = Math.min(999999, after.currentStreak.count + 1);
    } else {
      after.currentStreak = { botId: id, color, count: 1 };
    }
    after.bestStreaks[id][color] = Math.max(after.bestStreaks[id][color], after.currentStreak.count);
    const previousBots = getUnlockedBots(before);
    const previousRewards = getUnlockedRewards(before);
    const next = normalizeSelections(after);
    return {
      progress: next,
      newBots: getUnlockedBots(next)
        .filter((unlockedId) => !previousBots.includes(unlockedId))
        .map((unlockedId) => getBotById(unlockedId)),
      newRewards: getUnlockedRewards(next)
        .filter((rewardId) => !previousRewards.includes(rewardId))
        .map((rewardId) => getRewardById(rewardId))
        .filter(Boolean)
    };
  }

  function recordLoss(progress) {
    const normalized = normalizeProgress(progress);
    normalized.currentStreak = { botId: 0, color: null, count: 0 };
    return normalized;
  }

  function selectReward(progress, rewardId) {
    const normalized = normalizeProgress(progress);
    const reward = getRewardById(rewardId);
    if (!reward || !getUnlockedRewards(normalized).includes(reward.id)) return normalized;
    normalized.selected[reward.category] = reward.id;
    return normalized;
  }

  return {
    BOTS,
    COLORS,
    WINS_REQUIRED,
    CATEGORIES,
    CATEGORY_ORDER,
    DEFAULT_SELECTIONS,
    REWARDS,
    createProgress,
    normalizeProgress,
    normalizeSelections,
    getBotById,
    getRewardById,
    getBotProgress,
    getOverallPercent,
    isBotComplete,
    isBotUnlocked,
    getUnlockedBots,
    getUnlockedRewards,
    recordWin,
    recordLoss,
    selectReward
  };
});
