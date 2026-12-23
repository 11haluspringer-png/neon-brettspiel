const test = require('node:test');
const assert = require('node:assert/strict');
const { NeonGame, MAX_LIVES, getDirectionalDestination } = require('../game.js');

function fieldIndex(game, id) {
  const index = game.state.fields.findIndex((field) => field.id === id);
  assert.notEqual(index, -1, `Feld ${id} fehlt`);
  return index;
}

function setDie(game, die) {
  game.rng = () => (die - 1 + 0.1) / 6;
}

function rollActiveToId(game, id, die = 3) {
  setDie(game, die);
  const targetIndex = fieldIndex(game, id);
  const sourceIndex = game.state.fields.findIndex((field, index) =>
    getDirectionalDestination(game.state.fields, index, die, game.state.rotation) === targetIndex
  );
  assert.notEqual(sourceIndex, -1, `Kein Startfeld für ${id} mit Richtung ${die}`);
  game.activePlayer.position = sourceIndex;
  return game.roll();
}

test('initial state has 27 hexagonal fields and separate starts', () => {
  const game = new NeonGame();
  assert.deepEqual(game.state.players.map((player) => player.name), ['Greg', 'Rupert']);
  assert.equal(game.state.fields.length, 27);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((row) => game.state.fields.filter((field) => field.row === row).length),
    [4, 3, 4, 5, 4, 3, 4]
  );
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

test('hexagons form a regular honeycomb grid', () => {
  const game = new NeonGame();
  const topLeft = game.state.fields.find((field) => field.id === 'r0_c0');
  const topRight = game.state.fields.find((field) => field.id === 'r0_c1');
  const below = game.state.fields.find((field) => field.id === 'r1_c0');

  assert.ok(Math.abs(topRight.x - topLeft.x - topLeft.width) < 1e-9);
  assert.ok(Math.abs(topRight.y - topLeft.y) < 1e-9);
  assert.ok(Math.abs(Math.abs(below.x - topLeft.x) - topLeft.width / 2) < 1e-9);
  assert.ok(Math.abs(Math.abs(below.y - topLeft.y) - topLeft.height * 0.75) < 1e-9);
});

test('player names can be edited but not left empty', () => {
  const game = new NeonGame();
  assert.equal(game.setPlayerName(0, '  Ada  '), true);
  assert.equal(game.state.players[0].name, 'Ada');
  assert.equal(game.setPlayerName(0, '   '), false);
  assert.equal(game.state.players[0].name, 'Ada');
});

test('reset preserves custom names in the players and turn log', () => {
  const game = new NeonGame();
  game.setPlayerName(0, 'Ada');
  game.setPlayerName(1, 'Grace');
  game.reset();
  assert.deepEqual(game.state.players.map((player) => player.name), ['Ada', 'Grace']);
  const turnEntry = game.state.logEntries.find((entry) => entry.key === 'playerTurn');
  assert.equal(turnEntry.vars.name, 'Ada');
});

test('one die roll moves exactly one field in the chosen direction', () => {
  const game = new NeonGame();
  game.activePlayer.position = fieldIndex(game, 'r2_c1');
  setDie(game, 3);
  const result = game.roll();
  assert.equal(result.die, 3);
  assert.equal(result.direction, 3);
  assert.equal(result.steps, 1);
  assert.equal(result.position, fieldIndex(game, 'r2_c2'));
  assert.equal(result.wrapped, false);
  assert.deepEqual(game.state.dice, [3]);
});

test('die directions stay screen-relative when the board is rotated', () => {
  const game = new NeonGame();
  const source = fieldIndex(game, 'r2_c1');
  game.activePlayer.position = source;
  game.state.rotation = 180;
  setDie(game, 2);
  const result = game.roll();
  assert.equal(result.direction, 2);
  assert.equal(result.moveDirection, 5);
  assert.equal(result.position, getDirectionalDestination(game.state.fields, source, 5));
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

test('board does not rotate when rotation is disabled', () => {
  const game = new NeonGame();
  game.state.rotateBoard = false;
  rollActiveToId(game, 'r2_c1');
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
  assert.equal(game.state.rotation, 180);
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

test('two same rolls in a row allow moving cheese to an empty field', () => {
  const game = new NeonGame();
  rollActiveToId(game, 'r2_c1', 3);
  rollActiveToId(game, 'r2_c2', 4);
  const result = rollActiveToId(game, 'r1_c0', 3);

  assert.equal(result.needsCheeseSelection, true);
  assert.equal(game.state.pendingAction, 'cheese');
  assert.equal(game.getCheeseSources().length, 4);

  const targetIndex = fieldIndex(game, 'r4_c1');
  assert.ok(game.getEmptyTargets().includes(targetIndex));

  const relocation = game.relocateCheese(fieldIndex(game, 'r0_c0'), targetIndex);
  assert.equal(relocation.ok, true);
  assert.equal(game.state.fields[fieldIndex(game, 'r0_c0')].type, 'normal');
  assert.equal(game.state.fields[targetIndex].type, 'cheese');
  assert.equal(game.state.activePlayer, 1);
  assert.equal(game.state.pendingAction, null);
});

test('different rolls do not open cheese selection', () => {
  const game = new NeonGame();
  rollActiveToId(game, 'r2_c1', 3);
  rollActiveToId(game, 'r2_c2', 4);
  const result = rollActiveToId(game, 'r1_c0', 5);

  assert.equal(result.needsCheeseSelection, false);
  assert.equal(game.state.pendingAction, null);
  assert.equal(game.state.activePlayer, 1);
});

test('rolling into the top edge loops to the corresponding bottom field', () => {
  const game = new NeonGame();
  game.activePlayer.position = fieldIndex(game, 'r0_c0');
  setDie(game, 2);
  const result = game.roll();
  assert.equal(result.position, fieldIndex(game, 'r6_c1'));
  assert.equal(result.wrapped, true);
  assert.equal(result.steps, 1);
  assert.equal(result.effect, null);
  assert.equal(game.state.activePlayer, 1);
});

test('rolling off the right edge loops to the left side of the same row', () => {
  const game = new NeonGame();
  game.activePlayer.position = fieldIndex(game, 'r2_c3');
  setDie(game, 3);
  const result = game.roll();
  assert.equal(result.position, fieldIndex(game, 'r2_c0'));
  assert.equal(result.wrapped, true);
  assert.equal(result.effect, null);
});

test('reset preserves names and restores the initial hexagonal board', () => {
  const game = new NeonGame();
  game.setPlayerName(0, 'Ada');
  rollActiveToId(game, 'r0_c1');
  game.reset();

  assert.equal(game.state.players[0].name, 'Ada');
  assert.equal(game.state.players[0].lives, 3);
  assert.equal(game.state.players[0].position, fieldIndex(game, 'r6_c1'));
  assert.equal(game.state.players[1].position, fieldIndex(game, 'r0_c2'));
  assert.equal(game.state.rotation, 0);
  assert.equal(game.state.fields.filter((field) => field.type === 'cheese').length, 4);
});
