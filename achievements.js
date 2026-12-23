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
  const CATEGORY_ORDER = ['playerEffect', 'background', 'plusSkin', 'heartSkin', 'cheeseSkin', 'diceSkin'];
  const CATEGORY_WINS = Object.freeze({
    background: 5,
    playerEffect: 4,
    plusSkin: 3,
    cheeseSkin: 2,
    heartSkin: 1
  });
  const CATEGORY_TURNS = Object.freeze({
    heartSkin: 100,
    cheeseSkin: 200,
    plusSkin: 300,
    playerEffect: 400,
    background: 500
  });
  const LONG_GAME_ACHIEVEMENTS = Object.freeze([
    { id: 'heart-100', category: 'heartSkin', turns: 100 },
    { id: 'cheese-200', category: 'cheeseSkin', turns: 200 },
    { id: 'plus-300', category: 'plusSkin', turns: 300 },
    { id: 'effects-400', category: 'playerEffect', turns: 400 },
    { id: 'background-500', category: 'background', turns: 500 }
  ]);
  const DICE_SKINS = Object.freeze([
    { id: 'standard', name: 'Standard', icon: '🎲', color: '#a7a0c8' },
    { id: 'neon', name: 'Neon', icon: '⚡', color: '#00f6ff', aboveBot: 2, timeLimitMs: 120000 },
    { id: 'gold', name: 'Gold', icon: '🪙', color: '#ffd166', aboveBot: 6, timeLimitMs: 110000 },
    { id: 'neon-editable', name: 'Neon', icon: '🎨', color: '#ff2bd6', aboveBot: 10, timeLimitMs: 60000, editable: true }
  ]);
  const DEFAULT_SELECTIONS = Object.freeze({
    background: 'background-classic',
    playerEffect: 'effect-classic',
    cheeseSkin: 'cheese-classic',
    heartSkin: 'heart-classic',
    plusSkin: 'plus-classic'
  });
  function makeReward(id, category, name, icon, botId, color, background, streakColor = null) {
    const streak = botId === 0 ? 0 : CATEGORY_WINS[category];
    const requiredColor = botId === 0 ? null : streakColor;
    return { id, category, name, icon, botId, red: 0, blue: 0, color, background, streakColor: requiredColor, streak };
  }

  const REWARDS = [
    makeReward('background-classic', 'background', 'Classic', '🎨', 0, '#a7a0c8', '#05030f'),
    makeReward('background-neon', 'background', 'Neon Grid', '🎨', 1, '#00f6ff', '#05030f', 'red'),
    makeReward('background-aurora', 'background', 'Aurora', '🎨', 2, '#b7ff2a', '#07150d', 'blue'),
    makeReward('background-ember', 'background', 'Ember', '🎨', 4, '#ff9f1c', '#1b0d05', 'red'),
    makeReward('background-synthwave', 'background', 'Synthwave', '🎨', 6, '#ff2bd6', '#100718', 'blue'),
    makeReward('background-ocean', 'background', 'Ocean', '🎨', 8, '#4d8dff', '#020b1a', 'red'),
    makeReward('background-midnight', 'background', 'Midnight', '🎨', 11, '#4d8dff', '#020617', 'blue'),
    makeReward('background-royal', 'background', 'Royal', '🎨', 15, '#c4b5fd', '#100b2a', 'red'),

    makeReward('effect-classic', 'playerEffect', 'Classic', '✨', 0, '#a7a0c8', '#0b0920'),
    makeReward('effect-sparkle', 'playerEffect', 'Sparkle', '✨', 2, '#00f6ff', '#0b0920', 'red'),
    makeReward('effect-pulse', 'playerEffect', 'Pulse', '✨', 3, '#ff2bd6', '#210b35', 'blue'),
    makeReward('effect-trail', 'playerEffect', 'Trail', '✨', 7, '#b7ff2a', '#101a05', 'red'),
    makeReward('effect-glow', 'playerEffect', 'Glow', '✨', 8, '#ff9f1c', '#1b0d05', 'blue'),
    makeReward('effect-rainbow', 'playerEffect', 'Rainbow', '✨', 12, '#ff2bd6', '#100718', 'red'),
    makeReward('effect-orbit', 'playerEffect', 'Orbit', '✨', 14, '#4d8dff', '#020b1a', 'blue'),
    makeReward('effect-supernova', 'playerEffect', 'Supernova', '✨', 15, '#ffffff', '#1e1b4b', 'red'),

    makeReward('cheese-classic', 'cheeseSkin', 'Classic', '🧀', 0, '#b7ff2a', '#1d2608'),
    makeReward('cheese-gold', 'cheeseSkin', 'Gold', '🧀', 3, '#ffd166', '#3a2a05', 'red'),
    makeReward('cheese-mint', 'cheeseSkin', 'Mint', '🧀', 4, '#b7ff2a', '#1d2608', 'blue'),
    makeReward('cheese-void', 'cheeseSkin', 'Void', '🧀', 8, '#ff2bd6', '#210b35', 'red'),
    makeReward('cheese-pepper', 'cheeseSkin', 'Pepper', '🧀', 9, '#ff9f1c', '#2a1405', 'blue'),
    makeReward('cheese-crystal', 'cheeseSkin', 'Crystal', '🧀', 13, '#00f6ff', '#082b3a', 'red'),
    makeReward('cheese-obsidian', 'cheeseSkin', 'Obsidian', '🧀', 14, '#a7a0c8', '#05030f', 'blue'),
    makeReward('cheese-cosmic', 'cheeseSkin', 'Cosmic', '🧀', 15, '#c4b5fd', '#1e1b4b', 'red'),

    makeReward('heart-classic', 'heartSkin', 'Classic', '♥', 0, '#ff2bd6', '#2a0b26'),
    makeReward('heart-ruby', 'heartSkin', 'Ruby', '♥', 4, '#ff4d6d', '#360b1c', 'red'),
    makeReward('heart-ice', 'heartSkin', 'Ice', '♥', 9, '#00f6ff', '#082b3a', 'blue'),
    makeReward('heart-violet', 'heartSkin', 'Violet', '♥', 10, '#c4b5fd', '#1e1b4b', 'red'),
    makeReward('heart-gold', 'heartSkin', 'Gold', '♥', 14, '#ffd166', '#3a2a05', 'blue'),
    makeReward('heart-emerald', 'heartSkin', 'Emerald', '♥', 13, '#b7ff2a', '#1d2608', 'red'),
    makeReward('heart-rose', 'heartSkin', 'Rose', '♥', 14, '#ff2bd6', '#2a0b26', 'blue'),
    makeReward('heart-cosmic', 'heartSkin', 'Cosmic', '♥', 15, '#ffffff', '#100b2a', 'red'),

    makeReward('plus-classic', 'plusSkin', 'Classic', '+', 0, '#00f6ff', '#0b2530'),
    makeReward('plus-portal', 'plusSkin', 'Portal', '+', 5, '#ff2bd6', '#25103a', 'red'),
    makeReward('plus-star', 'plusSkin', 'Star', '+', 10, '#b7ff2a', '#1d2608', 'blue'),
    makeReward('plus-cosmic', 'plusSkin', 'Cosmic', '+', 15, '#c4b5fd', '#1e1b4b', 'red'),
    makeReward('plus-neon', 'plusSkin', 'Neon', '+', 11, '#00f6ff', '#0b2530', 'blue'),
    makeReward('plus-emerald', 'plusSkin', 'Emerald', '+', 12, '#b7ff2a', '#1d2608', 'red'),
    makeReward('plus-sunset', 'plusSkin', 'Sunset', '+', 14, '#ff9f1c', '#2a1405', 'blue'),
    makeReward('plus-void', 'plusSkin', 'Void', '+', 15, '#ff2bd6', '#210b35', 'red')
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
      bestGameTurns: 0,
      bestBotWinMs: {},
      currentStreak: { botId: 0, color: null, count: 0 },
      selected: { ...DEFAULT_SELECTIONS }
    };
  }

  function normalizeProgress(value = {}) {
    const progress = createProgress();
    const source = value && typeof value === 'object' ? value : {};
    const bestGameTurns = Number(source.bestGameTurns);
    if (Number.isFinite(bestGameTurns) && bestGameTurns > 0) {
      progress.bestGameTurns = Math.min(999999, Math.floor(bestGameTurns));
    }
    BOTS.forEach((bot) => {
      const stored = Number(source.bestBotWinMs && source.bestBotWinMs[bot.id]);
      if (Number.isFinite(stored) && stored > 0) {
        progress.bestBotWinMs[bot.id] = Math.min(86400000, Math.floor(stored));
      }
    });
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
    if (progress.bestGameTurns >= CATEGORY_TURNS[reward.category]) return true;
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

  function getLongGameAchievements(progress) {
    const normalized = normalizeProgress(progress);
    return LONG_GAME_ACHIEVEMENTS.map((achievement) => ({
      ...achievement,
      current: Math.min(normalized.bestGameTurns, achievement.turns),
      unlocked: normalized.bestGameTurns >= achievement.turns
    }));
  }

  function recordGame(progress, turns) {
    const before = normalizeProgress(progress);
    const count = Number(turns);
    if (!Number.isFinite(count) || count <= 0) {
      return { progress: before, newRewards: [], newAchievements: [] };
    }
    const after = normalizeProgress(before);
    after.bestGameTurns = Math.max(after.bestGameTurns, Math.min(999999, Math.floor(count)));
    const previousRewards = getUnlockedRewards(before);
    const previousAchievements = getLongGameAchievements(before)
      .filter((achievement) => achievement.unlocked)
      .map((achievement) => achievement.id);
    const next = normalizeSelections(after);
    return {
      progress: next,
      newRewards: getUnlockedRewards(next)
        .filter((rewardId) => !previousRewards.includes(rewardId))
        .map((rewardId) => getRewardById(rewardId))
        .filter(Boolean),
      newAchievements: getLongGameAchievements(next)
        .filter((achievement) => achievement.unlocked && !previousAchievements.includes(achievement.id))
    };
  }

  function getDiceSkinById(id) {
    return DICE_SKINS.find((skin) => skin.id === id) || null;
  }

  function getDiceSkinRequiredBots(skin) {
    if (!skin || !skin.aboveBot) return [];
    return BOTS.filter((bot) => bot.id > skin.aboveBot);
  }

  function getDiceSkinProgress(progress, id) {
    const normalized = normalizeProgress(progress);
    const skin = getDiceSkinById(id);
    if (!skin) return { required: [], completed: 0, total: 0, percent: 0, unlocked: false };
    if (skin.id === 'standard') return { required: [], completed: 0, total: 0, percent: 100, unlocked: true };
    const required = getDiceSkinRequiredBots(skin).map((bot) => {
      const bestMs = normalized.bestBotWinMs[bot.id] || null;
      return {
        id: bot.id,
        bestMs,
        qualified: bestMs !== null && bestMs <= skin.timeLimitMs
      };
    });
    const completed = required.filter((bot) => bot.qualified).length;
    const total = required.length;
    return {
      required,
      completed,
      total,
      percent: total ? Math.round((completed / total) * 100) : 100,
      unlocked: completed === total
    };
  }

  function isDiceSkinUnlocked(progress, id) {
    return getDiceSkinProgress(progress, id).unlocked;
  }

  function getUnlockedDiceSkins(progress) {
    const normalized = normalizeProgress(progress);
    return DICE_SKINS.filter((skin) => getDiceSkinProgress(normalized, skin.id).unlocked).map((skin) => skin.id);
  }

  function recordWin(progress, botId, color, options = {}) {
    const before = normalizeProgress(progress);
    const id = Number(botId);
    if (!COLORS.includes(color) || !isUnlockedNormalized(before, id)) {
      return { progress: before, newBots: [], newRewards: [], newDiceSkins: [] };
    }
    const previousDiceSkins = getUnlockedDiceSkins(before);
    const after = normalizeProgress(before);
    const elapsedMs = Number(options.elapsedMs);
    if (Number.isFinite(elapsedMs) && elapsedMs > 0) {
      const recorded = Math.min(86400000, Math.floor(elapsedMs));
      after.bestBotWinMs[id] = after.bestBotWinMs[id]
        ? Math.min(after.bestBotWinMs[id], recorded)
        : recorded;
    }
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
        .filter(Boolean),
      newDiceSkins: getUnlockedDiceSkins(next)
        .filter((skinId) => !previousDiceSkins.includes(skinId))
        .map((skinId) => getDiceSkinById(skinId))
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
    CATEGORY_WINS,
    CATEGORY_TURNS,
    LONG_GAME_ACHIEVEMENTS,
    DICE_SKINS,
    DEFAULT_SELECTIONS,
    REWARDS,
    createProgress,
    normalizeProgress,
    normalizeSelections,
    getBotById,
    getRewardById,
    getBotProgress,
    getOverallPercent,
    getLongGameAchievements,
    getDiceSkinById,
    getDiceSkinProgress,
    getDiceSkinRequiredBots,
    getUnlockedDiceSkins,
    isDiceSkinUnlocked,
    isBotComplete,
    isBotUnlocked,
    getUnlockedBots,
    getUnlockedRewards,
    recordGame,
    recordWin,
    recordLoss,
    selectReward
  };
});
