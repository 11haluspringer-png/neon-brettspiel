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
  const DEFAULT_SELECTIONS = Object.freeze({
    background: 'background-classic',
    playerEffect: 'effect-classic',
    cheeseSkin: 'cheese-classic',
    heartSkin: 'heart-classic',
    plusSkin: 'plus-classic'
  });
  const REWARDS = [
    { id: 'background-classic', category: 'background', name: 'Classic', icon: '🎨', botId: 0 },
    { id: 'effect-classic', category: 'playerEffect', name: 'Classic', icon: '✨', botId: 0 },
    { id: 'cheese-classic', category: 'cheeseSkin', name: 'Classic', icon: '🧀', botId: 0 },
    { id: 'heart-classic', category: 'heartSkin', name: 'Classic', icon: '♥', botId: 0 },
    { id: 'plus-classic', category: 'plusSkin', name: 'Classic', icon: '+', botId: 0 },
    { id: 'background-neon', category: 'background', name: 'Neon Grid', icon: '🎨', botId: 1 },
    { id: 'effect-sparkle', category: 'playerEffect', name: 'Sparkle', icon: '✨', botId: 2 },
    { id: 'cheese-gold', category: 'cheeseSkin', name: 'Gold', icon: '🧀', botId: 3 },
    { id: 'heart-ruby', category: 'heartSkin', name: 'Ruby', icon: '♥', botId: 4 },
    { id: 'plus-portal', category: 'plusSkin', name: 'Portal', icon: '+', botId: 5 },
    { id: 'background-synthwave', category: 'background', name: 'Synthwave', icon: '🎨', botId: 6 },
    { id: 'effect-trail', category: 'playerEffect', name: 'Trail', icon: '✨', botId: 7 },
    { id: 'cheese-void', category: 'cheeseSkin', name: 'Void', icon: '🧀', botId: 8 },
    { id: 'heart-ice', category: 'heartSkin', name: 'Ice', icon: '♥', botId: 9 },
    { id: 'plus-star', category: 'plusSkin', name: 'Star', icon: '+', botId: 10 },
    { id: 'background-midnight', category: 'background', name: 'Midnight', icon: '🎨', botId: 11 },
    { id: 'effect-rainbow', category: 'playerEffect', name: 'Rainbow', icon: '✨', botId: 12 },
    { id: 'cheese-crystal', category: 'cheeseSkin', name: 'Crystal', icon: '🧀', botId: 13 },
    { id: 'heart-gold', category: 'heartSkin', name: 'Gold', icon: '♥', botId: 14 },
    { id: 'plus-cosmic', category: 'plusSkin', name: 'Cosmic', icon: '+', botId: 15 }
  ];

  function createProgress() {
    const wins = {};
    BOTS.forEach((bot) => {
      wins[bot.id] = { red: 0, blue: 0 };
    });
    return { wins, selected: { ...DEFAULT_SELECTIONS } };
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

  function getUnlockedRewards(progress) {
    const normalized = normalizeProgress(progress);
    return REWARDS
      .filter((reward) => reward.botId === 0 || (
        isUnlockedNormalized(normalized, reward.botId) && isCompleteNormalized(normalized, reward.botId)
      ))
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
    selectReward
  };
});
