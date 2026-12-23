const test = require('node:test');
const assert = require('node:assert/strict');
const Achievements = require('../achievements.js');

function completeBot(progress, botId) {
  let current = progress;
  for (const color of ['red', 'blue']) {
    for (let index = 0; index < Achievements.WINS_REQUIRED; index += 1) {
      current = Achievements.recordWin(current, botId, color).progress;
    }
  }
  return current;
}

test('there are fifteen bots and only bot one is initially unlocked', () => {
  const progress = Achievements.createProgress();
  assert.equal(Achievements.BOTS.length, 15);
  assert.deepEqual(Achievements.BOTS.map((bot) => bot.level), [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3]);
  assert.deepEqual(Achievements.getUnlockedBots(progress), [1]);
  assert.equal(Achievements.getOverallPercent(progress), 0);
  assert.equal(Achievements.getBotProgress(progress, 1).percent, 0);
});

test('wins are tracked per bot and color and locked bots reject wins', () => {
  const progress = Achievements.createProgress();
  const result = Achievements.recordWin(progress, 1, 'red');
  assert.equal(result.progress.wins[1].red, 1);
  assert.equal(result.progress.wins[1].blue, 0);
  assert.equal(Achievements.recordWin(progress, 2, 'red').progress.wins[2].red, 0);
  assert.equal(Achievements.recordWin(progress, 1, 'green').progress.wins[1].red, 0);
});

test('ten wins with each color unlock the next bot and its reward', () => {
  let progress = Achievements.createProgress();
  for (let index = 0; index < 10; index += 1) {
    progress = Achievements.recordWin(progress, 1, 'red').progress;
  }
  assert.equal(Achievements.isBotUnlocked(progress, 2), false);
  const result = Achievements.recordWin(progress, 1, 'blue');
  for (let index = 1; index < 10; index += 1) {
    result.progress = Achievements.recordWin(result.progress, 1, 'blue').progress;
  }
  progress = result.progress;
  assert.equal(Achievements.isBotComplete(progress, 1), true);
  assert.deepEqual(Achievements.getUnlockedBots(progress), [1, 2]);
  assert.ok(Achievements.getUnlockedRewards(progress).includes('background-neon'));
  assert.equal(Achievements.getBotProgress(progress, 1).percent, 100);
  assert.equal(Achievements.getOverallPercent(progress), 7);
});

test('each following bot requires the previous bot completion', () => {
  let progress = completeBot(Achievements.createProgress(), 1);
  assert.deepEqual(Achievements.getUnlockedBots(progress), [1, 2]);
  progress = completeBot(progress, 2);
  assert.deepEqual(Achievements.getUnlockedBots(progress), [1, 2, 3]);
  assert.ok(Achievements.getUnlockedRewards(progress).includes('effect-sparkle'));
});

test('rewards can be selected only after unlocking', () => {
  let progress = completeBot(Achievements.createProgress(), 1);
  progress = Achievements.selectReward(progress, 'background-neon');
  assert.equal(progress.selected.background, 'background-neon');
  const locked = Achievements.selectReward(progress, 'effect-sparkle');
  assert.equal(locked.selected.playerEffect, 'effect-classic');
  progress = completeBot(progress, 2);
  progress = Achievements.selectReward(progress, 'effect-sparkle');
  assert.equal(progress.selected.playerEffect, 'effect-sparkle');
});

test('normalization repairs invalid progress and locked selections', () => {
  const progress = Achievements.normalizeSelections(Achievements.normalizeProgress({
    wins: { 1: { red: '4.8', blue: -2 }, 2: { red: 100, blue: 100 } },
    selected: { background: 'background-neon', playerEffect: 'effect-sparkle' }
  }));
  assert.equal(progress.wins[1].red, 4);
  assert.equal(progress.wins[1].blue, 0);
  assert.equal(progress.wins[2].red, 100);
  assert.equal(progress.selected.background, 'background-classic');
  assert.equal(progress.selected.playerEffect, 'effect-classic');
});

test('the catalog has eight rewards per category and more than fifteen unlockable rewards', () => {
  for (const category of Achievements.CATEGORIES) {
    assert.equal(Achievements.REWARDS.filter((reward) => reward.category === category).length, 8);
  }
  assert.equal(Achievements.REWARDS.filter((reward) => reward.botId > 0).length, 35);
});

test('each category uses the same consecutive-win requirement for its styles', () => {
  for (const reward of Achievements.REWARDS) {
    if (reward.botId === 0) {
      assert.equal(reward.streak, 0);
      assert.equal(reward.streakColor, null);
      continue;
    }
    assert.equal(reward.streak, Achievements.CATEGORY_WINS[reward.category]);
    assert.ok(Achievements.COLORS.includes(reward.streakColor));
    assert.equal(reward.red, 0);
    assert.equal(reward.blue, 0);
  }
  assert.deepEqual(Achievements.CATEGORY_WINS, {
    background: 5,
    playerEffect: 4,
    plusSkin: 3,
    cheeseSkin: 2,
    heartSkin: 1
  });
});

test('category streaks need consecutive wins and reset after a loss', () => {
  const pulse = Achievements.getRewardById('effect-pulse');
  assert.equal(pulse.botId, 3);
  assert.equal(pulse.streakColor, 'blue');
  assert.equal(pulse.streak, 4);
  let progress = Achievements.createProgress();
  progress = completeBot(progress, 1);
  progress = completeBot(progress, 2);
  for (let index = 0; index < 3; index += 1) {
    progress = Achievements.recordWin(progress, 3, 'blue').progress;
  }
  assert.equal(Achievements.getUnlockedRewards(progress).includes('effect-pulse'), false);
  progress = Achievements.recordLoss(progress);
  for (let index = 0; index < 3; index += 1) {
    progress = Achievements.recordWin(progress, 3, 'blue').progress;
  }
  assert.equal(Achievements.getUnlockedRewards(progress).includes('effect-pulse'), false);
  progress = Achievements.recordWin(progress, 3, 'blue').progress;
  assert.equal(Achievements.getUnlockedRewards(progress).includes('effect-pulse'), true);
});

test('all bots and rewards can be completed and reach one hundred percent', () => {
  let progress = Achievements.createProgress();
  for (let botId = 1; botId <= 15; botId += 1) {
    progress = completeBot(progress, botId);
  }
  assert.equal(Achievements.getUnlockedBots(progress).length, 15);
  assert.equal(Achievements.getUnlockedRewards(progress).length, Achievements.REWARDS.length);
  assert.equal(Achievements.getOverallPercent(progress), 100);
});

test('long games unlock rewards at 100, 200, 300, 400 and 500 turns regardless of color', () => {
  const expected = [
    { turns: 100, reward: 'heart-ruby', achievement: 'heart-100' },
    { turns: 200, reward: 'cheese-gold', achievement: 'cheese-200' },
    { turns: 300, reward: 'plus-portal', achievement: 'plus-300' },
    { turns: 400, reward: 'effect-sparkle', achievement: 'effects-400' },
    { turns: 500, reward: 'background-neon', achievement: 'background-500' }
  ];
  let progress = Achievements.createProgress();
  expected.forEach(({ turns, reward, achievement }) => {
    const result = Achievements.recordGame(progress, turns);
    progress = result.progress;
    assert.equal(progress.bestGameTurns, turns);
    assert.ok(Achievements.getUnlockedRewards(progress).includes(reward));
    assert.ok(result.newAchievements.some((item) => item.id === achievement));
  });
  assert.equal(Achievements.getUnlockedRewards(progress).length, Achievements.REWARDS.length);
});

test('long-game progress keeps the best single game and normalizes stored values', () => {
  const normalized = Achievements.normalizeProgress({ bestGameTurns: '250.9' });
  assert.equal(normalized.bestGameTurns, 250);
  let result = Achievements.recordGame(normalized, 100);
  assert.equal(result.progress.bestGameTurns, 250);
  result = Achievements.recordGame(result.progress, 500);
  assert.equal(result.progress.bestGameTurns, 500);
  result = Achievements.recordGame(result.progress, 50);
  assert.equal(result.progress.bestGameTurns, 500);
  assert.equal(Achievements.recordLoss(result.progress).bestGameTurns, 500);
  assert.equal(Achievements.recordGame(result.progress, -1).progress.bestGameTurns, 500);
});
