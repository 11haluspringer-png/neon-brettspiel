(function (root, factory) {
  const getDirectionalDestination = root.NeonGame
    ? root.NeonGame.getDirectionalDestination
    : (typeof module === 'object' && module.exports ? require('./game.js').getDirectionalDestination : null);
  const api = factory(getDirectionalDestination);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonBot = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (getDirectionalDestination) {
  'use strict';

  function circularDistance(count, first, second) {
    const direct = Math.abs(first - second);
    return Math.min(direct, count - direct);
  }

  function forwardDistance(count, from, to) {
    return (to - from + count) % count;
  }

  function directionalDistances(fields, from, rotation = 0) {
    const distances = Array(fields.length).fill(fields.length);
    if (!fields[from]) return distances;
    distances[from] = 0;
    const queue = [from];
    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const current = queue[cursor];
      for (let die = 1; die <= 6; die += 1) {
        const next = getDirectionalDestination(fields, current, die, rotation);
        if (distances[next] !== fields.length) continue;
        distances[next] = distances[current] + 1;
        queue.push(next);
      }
    }
    return distances;
  }

  function choosePlusChoice(level, rng = Math.random) {
    if (level === 3) return 'heart';
    return rng() < 0.5 ? 'heart' : 'cheese';
  }

  function chooseCheeseMove(game, botPlayerIndex, level, rng = Math.random) {
    const sources = game.getCheeseSources();
    const targets = game.getEmptyTargets();
    if (!sources.length || !targets.length) return null;

    const randomSource = sources[Math.floor(rng() * sources.length)];
    if (level === 1) {
      return {
        sourceIndex: randomSource,
        targetIndex: targets[Math.floor(rng() * targets.length)]
      };
    }

    const opponentIndex = 1 - botPlayerIndex;
    const opponentPosition = game.state.players[opponentIndex].position;
    const opponentDistances = directionalDistances(game.state.fields, opponentPosition, game.state.rotation);

    if (level === 3) {
      const botPosition = game.activePlayer.position;
      const botDestinations = new Set(
        Array.from({ length: 6 }, (_, index) =>
          getDirectionalDestination(game.state.fields, botPosition, index + 1, game.state.rotation)
        )
      );
      const sourceIndex = sources.find((index) => botDestinations.has(index)) ?? randomSource;
      const botDistances = directionalDistances(game.state.fields, botPosition, game.state.rotation);
      const safeTargets = targets.filter((index) => botDistances[index] > 1);
      if (!safeTargets.length) return null;

      safeTargets.sort(
        (first, second) =>
          opponentDistances[first] - opponentDistances[second] || first - second
      );
      return { sourceIndex, targetIndex: safeTargets[0] };
    }

    targets.sort(
      (first, second) =>
        opponentDistances[first] - opponentDistances[second] || first - second
    );
    return { sourceIndex: randomSource, targetIndex: targets[0] };
  }

  return {
    choosePlusChoice,
    chooseCheeseMove,
    directionalDistances,
    circularDistance,
    forwardDistance
  };
});
