const test = require('node:test');
const assert = require('node:assert/strict');
const { NeonGame } = require('../game.js');
const { chooseCheeseMove, choosePlusChoice, forwardDistance } = require('../bot.js');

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

test('level 3 removes cheese from the bot next field', () => {
  const game = new NeonGame();
  const botPosition = fieldIndex(game, 'r6_c1');
  const botNext = (botPosition + 1) % game.state.fields.length;
  game.state.fields[botNext].type = 'cheese';
  game.state.players[0].position = botPosition;
  game.state.players[1].position = fieldIndex(game, 'r0_c2');
  prepareCheeseSelection(game);

  const move = chooseCheeseMove(game, 0, 3, () => 0);
  assert.ok(move);
  assert.equal(move.sourceIndex, botNext);
  assert.notEqual(move.targetIndex, botNext);
});

test('level 3 avoids the next three bot fields and chooses the closest target ahead of the opponent', () => {
  const game = new NeonGame();
  const botPosition = fieldIndex(game, 'r6_c1');
  const opponentPosition = fieldIndex(game, 'r0_c2');
  game.state.players[0].position = botPosition;
  game.state.players[1].position = opponentPosition;
  prepareCheeseSelection(game);

  const move = chooseCheeseMove(game, 0, 3, () => 0);
  assert.ok(move);
  assert.ok(forwardDistance(game.state.fields.length, botPosition, move.targetIndex) > 3);
  const expectedTarget = game.getEmptyTargets()
    .filter((index) => forwardDistance(game.state.fields.length, botPosition, index) > 3)
    .sort((first, second) =>
      forwardDistance(game.state.fields.length, opponentPosition, first) -
        forwardDistance(game.state.fields.length, opponentPosition, second) || first - second
    )[0];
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
  const onlyTarget = (botPosition + 1) % game.state.fields.length;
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
  const expectedTarget = game.getEmptyTargets().sort((first, second) => {
    const count = game.state.fields.length;
    const distance = (index) => Math.min(Math.abs(index - opponentPosition), count - Math.abs(index - opponentPosition));
    return distance(first) - distance(second) || first - second;
  })[0];
  const nearMove = chooseCheeseMove(game, 1, 2, () => 0);
  assert.equal(nearMove.targetIndex, expectedTarget);
});
