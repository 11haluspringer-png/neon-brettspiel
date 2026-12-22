const test = require('node:test');
const assert = require('node:assert/strict');
const { NeonGame, getDirectionalDestination } = require('../game.js');
const { chooseCheeseMove, choosePlusChoice, directionalDistances } = require('../bot.js');

function fieldIndex(game, id) {
  const index = game.state.fields.findIndex((field) => field.id === id);
  assert.notEqual(index, -1, `Feld ${id} fehlt`);
  return index;
}

function prepareCheeseSelection(game, botPlayerIndex = 0) {
  game.state.activePlayer = botPlayerIndex;
  game.state.pendingAction = 'cheese';
  game.state.pendingCheeseSelection = true;
}

test('level 3 removes cheese from a directly reachable bot field', () => {
  const game = new NeonGame();
  const botPosition = fieldIndex(game, 'r6_c1');
  const immediateFields = Array.from({ length: 6 }, (_, index) =>
    getDirectionalDestination(game.state.fields, botPosition, index + 1)
  );
  immediateFields.forEach((index) => {
    if (game.state.fields[index].type === 'cheese') game.state.fields[index].type = 'normal';
  });
  const botNext = getDirectionalDestination(game.state.fields, botPosition, 3);
  game.state.fields[botNext].type = 'cheese';
  game.state.players[0].position = botPosition;
  game.state.players[1].position = fieldIndex(game, 'r0_c2');
  prepareCheeseSelection(game);

  const move = chooseCheeseMove(game, 0, 3, () => 0);
  assert.ok(move);
  assert.equal(move.sourceIndex, botNext);
  assert.notEqual(move.targetIndex, botNext);
});

test('level 3 avoids directly reachable targets and chooses the target closest to the opponent', () => {
  const game = new NeonGame();
  const botPosition = fieldIndex(game, 'r6_c1');
  const opponentPosition = fieldIndex(game, 'r0_c2');
  game.state.players[0].position = botPosition;
  game.state.players[1].position = opponentPosition;
  prepareCheeseSelection(game);

  const botDistances = directionalDistances(game.state.fields, botPosition);
  const opponentDistances = directionalDistances(game.state.fields, opponentPosition);
  const expectedTarget = game.getEmptyTargets()
    .filter((index) => botDistances[index] > 1)
    .sort((first, second) =>
      opponentDistances[first] - opponentDistances[second] || first - second
    )[0];
  const move = chooseCheeseMove(game, 0, 3, () => 0);
  assert.ok(move);
  assert.ok(botDistances[move.targetIndex] > 1);
  assert.equal(move.targetIndex, expectedTarget);
});

test('level 3 skips cheese selection when no safe target exists', () => {
  const game = new NeonGame();
  const botPosition = fieldIndex(game, 'r6_c1');
  game.state.players[0].position = botPosition;
  game.state.players[1].position = fieldIndex(game, 'r0_c2');
  game.state.fields.forEach((field) => {
    if (field.type === 'normal') field.type = 'heart';
  });
  const onlyTarget = getDirectionalDestination(game.state.fields, botPosition, 3);
  game.state.fields[onlyTarget].type = 'normal';
  prepareCheeseSelection(game);

  assert.equal(chooseCheeseMove(game, 0, 3, () => 0), null);
});

test('level 3 chooses a heart on plus fields', () => {
  assert.equal(choosePlusChoice(3), 'heart');
});

test('levels 1 and 2 keep their random source and opponent-near target behavior', () => {
  const game = new NeonGame();
  prepareCheeseSelection(game, 1);
  const randomMove = chooseCheeseMove(game, 1, 1, () => 0);
  assert.deepEqual(randomMove, {
    sourceIndex: game.getCheeseSources()[0],
    targetIndex: game.getEmptyTargets()[0]
  });

  const opponentPosition = game.state.players[0].position;
  const opponentDistances = directionalDistances(game.state.fields, opponentPosition);
  const expectedTarget = game.getEmptyTargets().sort((first, second) =>
    opponentDistances[first] - opponentDistances[second] || first - second
  )[0];
  const nearMove = chooseCheeseMove(game, 1, 2, () => 0);
  assert.equal(nearMove.targetIndex, expectedTarget);
});
