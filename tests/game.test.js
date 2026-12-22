const test = require('node:test');
const assert = require('node:assert/strict');
const { NeonGame, MAX_LIVES } = require('../game.js');

function fieldIndex(game, id) {
  const index = game.state.fields.findIndex((field) => field.id === id);
  assert.notEqual(index, -1, `Feld ${id} fehlt`);
  return index;
}

function setDice(game, dice) {
  let rollIndex = 0;
  game.rng = () => {
    const die = dice[Math.min(rollIndex, dice.length - 1)];
    rollIndex += 1;
    return (die - 1 + 0.1) / 6;
  };
}

function rollActiveToId(game, id, dice = [1, 2, 3]) {
  setDice(game, dice);
  const targetIndex = fieldIndex(game, id);
  const fieldCount = game.state.fields.length;
  game.activePlayer.position = (targetIndex - 1 + fieldCount) % fieldCount;
  return game.roll();
}

test('initial state has 27 hexagonal fields and separate starts', () => {
  const game = new NeonGame();
  assert.deepEqual(game.state.players.map((player) => player.name), ['Greg', 'Rupert']);
  assert.equal(game.state.fields.length, 27);
  assert.equal(game.state.fields.filter((field) => field.type === 'cheese').length, 4);
  assert.equal(game.state.fields.filter((field) => field.type === 'heart').length, 3);
  assert.equal(game.state.fields.filter((field) => field.type === 'plus').length, 4);
  assert.equal(game.state.fields.filter((field) => field.type === 'start').length, 2);
  assert.equal(game.state.fields.filter((field) => field.type === 'normal').length, 14);
  assert.equal(game.state.players[0].position, fieldIndex(game, 'r6_c1'));
  assert.equal(game.state.players[1].position, fieldIndex(game, 'r0_c2'));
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

test('each turn moves exactly one field', () => {
  const game = new NeonGame();
  game.activePlayer.position = fieldIndex(game, 'r2_c1');
  setDice(game, [1, 2, 3]);
  const result = game.roll();
  assert.equal(result.steps, 1);
  assert.equal(result.position, fieldIndex(game, 'r1_c0'));
});

test('board rotates 180 degrees after each completed turn', () => {
  const game = new NeonGame();
  rollActiveToId(game, 'r2_c1');
  assert.equal(game.state.rotation, 180);
  assert.equal(game.state.activePlayer, 1);

  rollActiveToId(game, 'r2_c2');
  assert.equal(game.state.rotation, 0);
  assert.equal(game.state.activePlayer, 0);
});

test('heart fields restore lives and grant extra hearts up to six', () => {
  const game = new NeonGame();
  const player = game.state.players[0];
  game.applyHeart(player);
  game.applyHeart(player);
  game.applyHeart(player);
  game.applyHeart(player);
  assert.equal(player.lives, MAX_LIVES);

  const result = rollActiveToId(game, 'r0_c1');
  assert.equal(result.effect, 'heart-full');
  assert.equal(game.state.players[0].lives, MAX_LIVES);
});

test('landing on a heart field restores one life', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 2;
  const result = rollActiveToId(game, 'r0_c1');
  assert.equal(result.effect, 'heart');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[0].position, fieldIndex(game, 'r0_c1'));
  assert.equal(game.state.activePlayer, 1);
});

test('cheese fields remove one life and return to the own start', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 2;
  const result = rollActiveToId(game, 'r0_c0');
  assert.equal(result.effect, 'cheese');
  assert.equal(game.state.players[0].lives, 1);
  assert.equal(game.state.players[0].position, game.state.players[0].startPosition);
  assert.equal(game.state.activePlayer, 1);
});

test('losing the last life ends the game', () => {
  const game = new NeonGame();
  game.state.players[0].lives = 1;
  const result = rollActiveToId(game, 'r0_c0');
  assert.equal(result.gameOver, true);
  assert.equal(game.state.phase, 'gameover');
  assert.equal(game.state.winner, 1);
  assert.equal(game.state.players[0].lives, 0);
});

test('plus fields only trigger on a later landing', () => {
  const game = new NeonGame();
  const plusIndex = fieldIndex(game, 'r6_c0');
  const firstRoll = rollActiveToId(game, 'r6_c0');
  assert.equal(firstRoll.needsPlusChoice, true);
  assert.equal(game.state.fields[plusIndex].armed, null);

  const armed = game.armPlus('heart');
  assert.equal(armed.ok, true);
  assert.equal(game.state.fields[plusIndex].armed, 'heart');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.activePlayer, 1);

  const secondRoll = rollActiveToId(game, 'r6_c0');
  assert.equal(secondRoll.effect, 'heart');
  assert.equal(game.state.players[1].lives, 4);
  assert.equal(game.state.fields[plusIndex].type, 'plus');
  assert.equal(game.state.fields[plusIndex].armed, null);
});

test('an armed cheese plus field removes a life and returns to the blue start', () => {
  const game = new NeonGame();
  rollActiveToId(game, 'r6_c0');
  game.armPlus('cheese');
  game.state.players[1].lives = 2;

  const secondRoll = rollActiveToId(game, 'r6_c0');
  assert.equal(secondRoll.effect, 'cheese');
  assert.equal(game.state.players[1].lives, 1);
  assert.equal(game.state.players[1].position, fieldIndex(game, 'r0_c2'));
  assert.equal(game.state.fields[fieldIndex(game, 'r6_c0')].armed, null);
});

test('a triple allows cheese relocation with protected targets', () => {
  const game = new NeonGame();
  const result = rollActiveToId(game, 'r2_c1', [2, 2, 2]);
  assert.equal(result.isTriple, true);
  assert.equal(result.needsCheeseRelocation, true);
  assert.equal(game.state.pendingAction, 'cheese');
  assert.equal(game.getCheeseSources().length, 4);

  const sourceIndex = fieldIndex(game, 'r0_c0');
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r6_c1')).ok, false);
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r0_c2')).ok, false);
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r6_c0')).ok, false);
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r2_c1')).ok, false);
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r5_c1')).ok, false);
  assert.equal(game.validateCheeseMove(sourceIndex, fieldIndex(game, 'r4_c1')).ok, true);

  const relocation = game.relocateCheese(sourceIndex, fieldIndex(game, 'r4_c1'));
  assert.equal(relocation.ok, true);
  assert.equal(game.state.fields[sourceIndex].type, 'normal');
  assert.equal(game.state.fields[fieldIndex(game, 'r4_c1')].type, 'cheese');
  assert.equal(game.state.activePlayer, 1);
  assert.equal(game.state.pendingAction, null);
});

test('a triple on a plus field combines both special actions', () => {
  const game = new NeonGame();
  const result = rollActiveToId(game, 'r3_c4', [3, 3, 3]);
  assert.equal(result.needsPlusChoice, true);

  const armed = game.armPlus('heart');
  assert.equal(armed.needsCheeseRelocation, true);
  assert.equal(game.state.pendingAction, 'cheese');

  game.skipCheeseRelocation();
  assert.equal(game.state.activePlayer, 1);
  assert.equal(game.state.pendingAction, null);
});

test('rolling past the last field wraps to the other side', () => {
  const game = new NeonGame();
  setDice(game, [1, 1, 2]);
  game.activePlayer.position = game.state.fields.length - 1;
  const result = game.roll();
  assert.equal(result.position, 0);
  assert.equal(result.effect, null);
  assert.equal(game.state.activePlayer, 1);
});

test('reset preserves names and restores the initial hexagonal board', () => {
  const game = new NeonGame();
  game.setPlayerName(0, 'Ada');
  rollActiveToId(game, 'r2_c1', [2, 2, 2]);
  game.relocateCheese(fieldIndex(game, 'r0_c0'), fieldIndex(game, 'r4_c1'));
  game.reset();

  assert.equal(game.state.players[0].name, 'Ada');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[0].position, fieldIndex(game, 'r6_c1'));
  assert.equal(game.state.players[1].position, fieldIndex(game, 'r0_c2'));
  assert.equal(game.state.rotation, 0);
  assert.equal(game.state.fields.filter((field) => field.type === 'cheese').length, 4);
});
