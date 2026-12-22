const test = require('node:test');
const assert = require('node:assert/strict');
const { NeonGame, MAX_LIVES } = require('../game.js');

function rollActiveTo(game, targetIndex, dice = [1, 2, 3]) {
  let rollIndex = 0;
  game.rng = () => {
    const die = dice[Math.min(rollIndex, dice.length - 1)];
    rollIndex += 1;
    return (die - 1 + 0.1) / 6;
  };

  const total = dice.reduce((sum, die) => sum + die, 0);
  const fieldCount = game.state.fields.length;
  game.activePlayer.position = (targetIndex - total + fieldCount * 2) % fieldCount;
  return game.roll();
}

test('initial state has two players and four cheese fields', () => {
  const game = new NeonGame();
  assert.deepEqual(game.state.players.map((player) => player.name), ['Greg', 'Rupert']);
  assert.equal(game.state.fields.length, 21);
  assert.equal(game.state.fields.filter((field) => field.type === 'cheese').length, 4);
  assert.equal(game.state.fields.filter((field) => field.type === 'heart').length, 4);
  assert.equal(game.state.fields.filter((field) => field.type === 'plus').length, 3);
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[1].lives, 3);
});

test('player names can be edited but not left empty', () => {
  const game = new NeonGame();
  assert.equal(game.setPlayerName(0, '  Ada  '), true);
  assert.equal(game.state.players[0].name, 'Ada');
  assert.equal(game.setPlayerName(0, '   '), false);
  assert.equal(game.state.players[0].name, 'Ada');
});

test('drawing a player card rotates the board by 180 degrees once per turn', () => {
  const game = new NeonGame();
  game.rng = () => 0.25;
  const first = game.drawPlayerCard();
  assert.equal(first.ok, true);
  assert.equal(first.card.name, 'Greg');
  assert.equal(game.state.rotation, 180);
  assert.equal(game.drawPlayerCard().ok, false);

  game.finishTurn();
  game.rng = () => 0.75;
  const second = game.drawPlayerCard();
  assert.equal(second.card.name, 'Rupert');
  assert.equal(game.state.rotation, 0);
});

test('heart fields restore lives and grant extra hearts up to six', () => {
  const game = new NeonGame();
  const player = game.state.players[0];
  game.applyHeart(player);
  game.applyHeart(player);
  game.applyHeart(player);
  game.applyHeart(player);
  assert.equal(player.lives, MAX_LIVES);

  const result = rollActiveTo(game, 2);
  assert.equal(result.effect, 'heart-full');
  assert.equal(game.state.players[0].lives, MAX_LIVES);
});

test('landing on a heart field restores one life', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 2;
  const result = rollActiveTo(game, 2);
  assert.equal(result.effect, 'heart');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[0].position, 2);
  assert.equal(game.state.activePlayer, 1);
});

test('cheese fields remove one life and return the player to start', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 2;
  const result = rollActiveTo(game, 4);
  assert.equal(result.effect, 'cheese');
  assert.equal(game.state.players[0].lives, 1);
  assert.equal(game.state.players[0].position, 0);
  assert.equal(game.state.activePlayer, 1);
});

test('losing the last life ends the game', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 1;
  const result = rollActiveTo(game, 4);
  assert.equal(result.gameOver, true);
  assert.equal(game.state.phase, 'gameover');
  assert.equal(game.state.winner, 1);
  assert.equal(game.state.players[0].lives, 0);
});

test('plus fields only trigger on a later landing', () => {
  const game = new NeonGame();
  const firstRoll = rollActiveTo(game, 5);
  assert.equal(firstRoll.needsPlusChoice, true);
  assert.equal(game.state.fields[5].armed, null);

  const armed = game.armPlus('heart');
  assert.equal(armed.ok, true);
  assert.equal(game.state.fields[5].armed, 'heart');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.activePlayer, 1);

  const secondRoll = rollActiveTo(game, 5);
  assert.equal(secondRoll.effect, 'heart');
  assert.equal(game.state.players[1].lives, 4);
  assert.equal(game.state.fields[5].type, 'plus');
  assert.equal(game.state.fields[5].armed, null);
});

test('an armed cheese plus field removes a life and returns to start', () => {
  const game = new NeonGame();
  rollActiveTo(game, 5);
  game.armPlus('cheese');
  game.state.players[1].lives = 2;

  const secondRoll = rollActiveTo(game, 5);
  assert.equal(secondRoll.effect, 'cheese');
  assert.equal(game.state.players[1].lives, 1);
  assert.equal(game.state.players[1].position, 0);
  assert.equal(game.state.fields[5].armed, null);
});

test('a triple allows cheese relocation with protected targets', () => {
  const game = new NeonGame();
  const result = rollActiveTo(game, 1, [2, 2, 2]);
  assert.equal(result.isTriple, true);
  assert.equal(result.position, 1);
  assert.equal(result.needsCheeseRelocation, true);
  assert.equal(game.state.pendingAction, 'cheese');
  assert.equal(game.getCheeseSources().length, 4);

  assert.equal(game.validateCheeseMove(4, 0).ok, false);
  assert.equal(game.validateCheeseMove(4, 5).ok, false);
  assert.equal(game.validateCheeseMove(4, 1).ok, false);
  assert.equal(game.validateCheeseMove(4, 4).ok, false);
  assert.equal(game.validateCheeseMove(4, 9).ok, false);
  assert.equal(game.validateCheeseMove(4, 3).ok, true);

  const relocation = game.relocateCheese(4, 3);
  assert.equal(relocation.ok, true);
  assert.equal(game.state.fields[4].type, 'normal');
  assert.equal(game.state.fields[3].type, 'cheese');
  assert.equal(game.state.activePlayer, 1);
  assert.equal(game.state.pendingAction, null);
});

test('a triple on a plus field combines both special actions', () => {
  const game = new NeonGame();
  const result = rollActiveTo(game, 5, [3, 3, 3]);
  assert.equal(result.needsPlusChoice, true);

  const armed = game.armPlus('heart');
  assert.equal(armed.needsCheeseRelocation, true);
  assert.equal(game.state.pendingAction, 'cheese');

  game.skipCheeseRelocation();
  assert.equal(game.state.activePlayer, 1);
  assert.equal(game.state.pendingAction, null);
});

test('reset preserves names and restores the initial board', () => {
  const game = new NeonGame();
  game.setPlayerName(0, 'Ada');
  rollActiveTo(game, 1, [2, 2, 2]);
  game.relocateCheese(4, 3);
  game.reset();

  assert.equal(game.state.players[0].name, 'Ada');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[0].position, 0);
  assert.equal(game.state.rotation, 0);
  assert.equal(game.state.fields.filter((field) => field.type === 'cheese').length, 4);
});
