(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const START_LIVES = 3;
  const MAX_LIVES = 6;
  const MAX_EXTRA_HEARTS = MAX_LIVES - START_LIVES;
  const BOARD_WIDTH = 522;
  const BOARD_HEIGHT = 389;
  const ROW_Y = [37, 89, 140, 194, 246, 298, 350];
  const ROW_X = [
    [103, 209, 314, 416],
    [158, 264, 365],
    [106, 209, 313, 416],
    [55, 158, 262, 364, 468],
    [106, 210, 314, 416],
    [158, 262, 365],
    [106, 208, 314, 416]
  ];

  const TRACK_LAYOUT = [
    { id: 'r6_c1', row: 6, col: 1, type: 'start', startPlayer: 0 },
    { id: 'r6_c0', row: 6, col: 0, type: 'plus' },
    { id: 'r5_c0', row: 5, col: 0, type: 'normal' },
    { id: 'r4_c0', row: 4, col: 0, type: 'normal' },
    { id: 'r3_c0', row: 3, col: 0, type: 'plus' },
    { id: 'r2_c0', row: 2, col: 0, type: 'normal' },
    { id: 'r3_c1', row: 3, col: 1, type: 'normal' },
    { id: 'r4_c1', row: 4, col: 1, type: 'normal' },
    { id: 'r5_c1', row: 5, col: 1, type: 'cheese' },
    { id: 'r4_c2', row: 4, col: 2, type: 'normal' },
    { id: 'r3_c2', row: 3, col: 2, type: 'heart' },
    { id: 'r2_c1', row: 2, col: 1, type: 'normal' },
    { id: 'r1_c0', row: 1, col: 0, type: 'normal' },
    { id: 'r0_c0', row: 0, col: 0, type: 'cheese' },
    { id: 'r0_c1', row: 0, col: 1, type: 'heart' },
    { id: 'r0_c2', row: 0, col: 2, type: 'start', startPlayer: 1 },
    { id: 'r0_c3', row: 0, col: 3, type: 'plus' },
    { id: 'r1_c2', row: 1, col: 2, type: 'normal' },
    { id: 'r1_c1', row: 1, col: 1, type: 'cheese' },
    { id: 'r2_c2', row: 2, col: 2, type: 'normal' },
    { id: 'r2_c3', row: 2, col: 3, type: 'normal' },
    { id: 'r3_c3', row: 3, col: 3, type: 'normal' },
    { id: 'r3_c4', row: 3, col: 4, type: 'plus' },
    { id: 'r4_c3', row: 4, col: 3, type: 'normal' },
    { id: 'r5_c2', row: 5, col: 2, type: 'normal' },
    { id: 'r6_c3', row: 6, col: 3, type: 'cheese' },
    { id: 'r6_c2', row: 6, col: 2, type: 'heart' }
  ];

  class NeonGame {
    constructor(options = {}) {
      this.rng = options.rng || Math.random;
      this.state = this.createState();
    }

    createState() {
      const startPositions = [0, 1].map((playerId) =>
        TRACK_LAYOUT.findIndex((field) => field.startPlayer === playerId)
      );
      const fields = TRACK_LAYOUT.map((field, index) => ({
        ...field,
        index,
        x: (ROW_X[field.row][field.col] / BOARD_WIDTH) * 100,
        y: (ROW_Y[field.row] / BOARD_HEIGHT) * 100,
        armed: null
      }));

      return {
        fields,
        players: [
          {
            id: 0,
            name: 'Greg',
            color: 'red',
            lives: START_LIVES,
            position: startPositions[0],
            startPosition: startPositions[0]
          },
          {
            id: 1,
            name: 'Rupert',
            color: 'blue',
            lives: START_LIVES,
            position: startPositions[1],
            startPosition: startPositions[1]
          }
        ],
        activePlayer: 0,
        rotation: 0,
        turn: 1,
        dice: [],
        cardDrawnThisTurn: false,
        pendingAction: null,
        pendingTriple: false,
        phase: 'playing',
        winner: null,
        log: ['Greg ist am Zug.']
      };
    }

    get activePlayer() {
      return this.state.players[this.state.activePlayer];
    }

    addLog(message) {
      this.state.log.unshift(message);
      this.state.log = this.state.log.slice(0, 12);
    }

    setPlayerName(index, name) {
      const player = this.state.players[index];
      const cleanName = String(name ?? '').trim().slice(0, 16);
      if (!player || !cleanName) {
        return false;
      }
      player.name = cleanName;
      return true;
    }

    randomDie() {
      const value = Math.max(0, Math.min(0.999999999, this.rng()));
      return Math.floor(value * 6) + 1;
    }

    drawPlayerCard() {
      if (this.state.phase !== 'playing') {
        return { ok: false, error: 'Das Spiel ist beendet.' };
      }
      if (this.state.pendingAction) {
        return { ok: false, error: 'Bitte zuerst die offene Aktion abschließen.' };
      }
      if (this.state.cardDrawnThisTurn) {
        return { ok: false, error: 'Pro Zug kann nur eine Spielerkarte gezogen werden.' };
      }

      const cardIndex = this.rng() < 0.5 ? 0 : 1;
      const card = this.state.players[cardIndex];
      this.state.rotation = (this.state.rotation + 180) % 360;
      this.state.cardDrawnThisTurn = true;
      this.addLog(`${card.name}: Spielerkarte gezogen. Brett um 180° gedreht.`);

      return {
        ok: true,
        card: { ...card },
        rotation: this.state.rotation
      };
    }

    roll() {
      if (this.state.phase !== 'playing') {
        return { ok: false, error: 'Das Spiel ist beendet.' };
      }
      if (this.state.pendingAction) {
        return { ok: false, error: 'Bitte zuerst die offene Aktion abschließen.' };
      }

      const dice = [this.randomDie(), this.randomDie(), this.randomDie()];
      const total = dice.reduce((sum, die) => sum + die, 0);
      const isTriple = dice.every((die) => die === dice[0]);
      const player = this.activePlayer;

      player.position = (player.position + total) % this.state.fields.length;
      this.state.dice = dice;
      this.state.pendingTriple = isTriple;

      const field = this.state.fields[player.position];
      const result = {
        ok: true,
        dice,
        total,
        isTriple,
        position: player.position,
        fieldType: field.type,
        needsPlusChoice: false,
        needsCheeseRelocation: false,
        effect: null,
        gameOver: false
      };

      this.addLog(`${player.name} würfelt ${dice.join(' + ')} = ${total}.`);

      if (field.type === 'plus' && !field.armed) {
        this.state.pendingAction = 'plus';
        result.needsPlusChoice = true;
        this.addLog(`${player.name} landet auf einem +-Feld.`);
        return result;
      }

      result.effect = this.applyLandingEffect(player.position);

      if (this.state.phase === 'gameover') {
        result.gameOver = true;
        return result;
      }

      if (isTriple) {
        this.state.pendingAction = 'cheese';
        result.needsCheeseRelocation = true;
        this.addLog('Dreifach! Ein Käsefeld kann versetzt werden.');
      } else {
        this.finishTurn();
      }

      return result;
    }

    applyLandingEffect(position) {
      const field = this.state.fields[position];
      const player = this.activePlayer;

      if (field.type === 'heart') {
        return this.applyHeart(player);
      }
      if (field.type === 'cheese') {
        return this.applyCheese(player);
      }
      if (field.type === 'plus' && field.armed) {
        const armedType = field.armed;
        field.armed = null;
        this.addLog(`Das vorgesehene ${armedType === 'heart' ? 'Herz' : 'Käse'}-Feld wird ausgelöst.`);
        return armedType === 'heart' ? this.applyHeart(player) : this.applyCheese(player);
      }
      return null;
    }

    applyHeart(player) {
      if (player.lives >= MAX_LIVES) {
        this.addLog(`${player.name} hat bereits 3 Basis- und 3 Extra-Herzen.`);
        return 'heart-full';
      }

      player.lives += 1;
      this.addLog(
        player.lives > START_LIVES
          ? `${player.name} erhält ein Extra-Herz.`
          : `${player.name} erhält ein Leben zurück.`
      );
      return 'heart';
    }

    applyCheese(player) {
      player.lives = Math.max(0, player.lives - 1);
      player.position = player.startPosition;
      this.addLog(`${player.name} landet auf Käse, verliert ein Leben und kehrt zu seinem Start zurück.`);

      if (player.lives === 0) {
        this.state.phase = 'gameover';
        this.state.winner = 1 - this.state.activePlayer;
        this.state.pendingAction = null;
        this.addLog(`${this.state.players[this.state.winner].name} gewinnt!`);
        return 'cheese-gameover';
      }
      return 'cheese';
    }

    armPlus(choice) {
      if (this.state.pendingAction !== 'plus') {
        return { ok: false, error: 'Kein +-Feld ist offen.' };
      }
      if (!['cheese', 'heart'].includes(choice)) {
        return { ok: false, error: 'Ungültige Feldart.' };
      }

      const player = this.activePlayer;
      const field = this.state.fields[player.position];
      field.armed = choice;
      this.state.pendingAction = null;
      this.addLog(
        `${player.name} wählt ${choice === 'heart' ? 'Herz' : 'Käse'} für das +-Feld. Wirkung erst beim nächsten Betreten.`
      );

      return this.completePendingTurn();
    }

    skipPlus() {
      if (this.state.pendingAction !== 'plus') {
        return { ok: false, error: 'Kein +-Feld ist offen.' };
      }

      this.state.pendingAction = null;
      this.addLog('Das +-Feld bleibt unverändert.');
      return this.completePendingTurn();
    }

    completePendingTurn() {
      const result = {
        ok: true,
        needsCheeseRelocation: false,
        gameOver: this.state.phase === 'gameover'
      };

      if (this.state.phase === 'gameover') {
        return result;
      }

      if (this.state.pendingTriple) {
        this.state.pendingAction = 'cheese';
        result.needsCheeseRelocation = true;
        this.addLog('Dreifach! Ein Käsefeld kann versetzt werden.');
      } else {
        this.finishTurn();
      }

      return result;
    }

    getCheeseSources() {
      return this.state.fields
        .filter((field) => field.type === 'cheese')
        .map((field) => field.index);
    }

    getCheeseTargets(sourceIndex) {
      return this.state.fields
        .map((field) => field.index)
        .filter((targetIndex) => this.validateCheeseMove(sourceIndex, targetIndex).ok);
    }

    validateCheeseMove(sourceIndex, targetIndex) {
      const fields = this.state.fields;
      if (!Number.isInteger(sourceIndex) || !fields[sourceIndex]) {
        return { ok: false, error: 'Quellfeld ungültig.' };
      }
      if (!Number.isInteger(targetIndex) || !fields[targetIndex]) {
        return { ok: false, error: 'Zielfeld ungültig.' };
      }
      if (sourceIndex === targetIndex) {
        return { ok: false, error: 'Quelle und Ziel müssen verschieden sein.' };
      }
      if (fields[sourceIndex].type !== 'cheese') {
        return { ok: false, error: 'Das Quellfeld ist kein Käsefeld.' };
      }

      const target = fields[targetIndex];
      if (target.type === 'start' || target.type === 'plus') {
        return { ok: false, error: 'Start- und +-Felder sind geschützt.' };
      }
      if (target.type === 'cheese') {
        return { ok: false, error: 'Das Zielfeld ist bereits ein Käsefeld.' };
      }
      if (this.state.players.some((player) => player.position === targetIndex)) {
        return { ok: false, error: 'Auf Spielerfeldern darf kein Käsefeld platziert werden.' };
      }
      return { ok: true };
    }

    relocateCheese(sourceIndex, targetIndex) {
      if (this.state.pendingAction !== 'cheese') {
        return { ok: false, error: 'Kein Käsefeld-Versetzen ist offen.' };
      }

      const validation = this.validateCheeseMove(sourceIndex, targetIndex);
      if (!validation.ok) {
        return validation;
      }

      const source = this.state.fields[sourceIndex];
      const target = this.state.fields[targetIndex];
      source.type = 'normal';
      source.armed = null;
      target.type = 'cheese';
      target.armed = null;

      this.addLog(
        `Käsefeld von Reihe ${source.row + 1}, Position ${source.col + 1} nach Reihe ${target.row + 1}, Position ${target.col + 1} versetzt.`
      );
      this.state.pendingAction = null;
      this.state.pendingTriple = false;
      this.finishTurn();
      return { ok: true };
    }

    skipCheeseRelocation() {
      if (this.state.pendingAction !== 'cheese') {
        return { ok: false, error: 'Kein Käsefeld-Versetzen ist offen.' };
      }

      this.state.pendingAction = null;
      this.state.pendingTriple = false;
      this.addLog('Käsefeld bleibt unverändert.');
      this.finishTurn();
      return { ok: true };
    }

    finishTurn() {
      if (this.state.phase === 'gameover') {
        return;
      }

      this.state.activePlayer = 1 - this.state.activePlayer;
      this.state.turn += 1;
      this.state.cardDrawnThisTurn = false;
      this.state.pendingAction = null;
      this.state.pendingTriple = false;
      this.addLog(`${this.activePlayer.name} ist am Zug.`);
    }

    reset() {
      const names = this.state.players.map((player) => player.name);
      this.state = this.createState();
      this.state.players[0].name = names[0] || 'Greg';
      this.state.players[1].name = names[1] || 'Rupert';
      this.addLog('Neues Spiel gestartet.');
    }
  }

  return {
    NeonGame,
    TRACK_LAYOUT,
    START_LIVES,
    MAX_LIVES,
    MAX_EXTRA_HEARTS
  };
});
