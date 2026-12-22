(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonBot = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function circularDistance(count, first, second) {
    const direct = Math.abs(first - second);
    return Math.min(direct, count - direct);
  }

  function forwardDistance(count, from, to) {
    return (to - from + count) % count;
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

    const count = game.state.fields.length;
    const opponentIndex = 1 - botPlayerIndex;
    const opponentPosition = game.state.players[opponentIndex].position;

    if (level === 3) {
      const botPosition = game.activePlayer.position;
      const botNext = (botPosition + 1) % count;
      const sourceIndex = sources.includes(botNext) ? botNext : randomSource;
      const safeTargets = targets.filter(
        (index) => forwardDistance(count, botPosition, index) > 3
      );
      if (!safeTargets.length) return null;

      safeTargets.sort(
        (first, second) =>
          forwardDistance(count, opponentPosition, first) -
            forwardDistance(count, opponentPosition, second) || first - second
      );
      return { sourceIndex, targetIndex: safeTargets[0] };
    }

    targets.sort(
      (first, second) =>
        circularDistance(count, first, opponentPosition) -
          circularDistance(count, second, opponentPosition) || first - second
    );
    return { sourceIndex: randomSource, targetIndex: targets[0] };
  }

  return {
    choosePlusChoice,
    chooseCheeseMove,
    circularDistance,
    forwardDistance
  };
});
