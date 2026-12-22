(function (root, factory) {
  const i18n = root.NeonI18n || (typeof module === 'object' && module.exports ? require('./i18n.js') : null);
  const api = factory(i18n);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.NeonGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (i18n) {
  'use strict';

  const START_LIVES = 3;
  const MAX_LIVES = 6;
  const MAX_EXTRA_HEARTS = MAX_LIVES - START_LIVES;
  const HEX_SIZE = 56;
  const HEX_WIDTH = Math.sqrt(3) * HEX_SIZE;
  const HEX_HEIGHT = 2 * HEX_SIZE;
  const ROW_STEP = 1.5 * HEX_SIZE;
  const ROW_COUNTS = [4, 3, 4, 5, 4, 3, 4];
  const MARGIN = 20;
  const BOARD_SIZE = 11 * HEX_SIZE + 2 * MARGIN;
  const BOARD_WIDTH = BOARD_SIZE;
  const BOARD_HEIGHT = BOARD_SIZE;

  function fieldCenter(field) {
    const rowWidth = ROW_COUNTS[field.row] * HEX_WIDTH;
    const rowLeft = (BOARD_WIDTH - rowWidth) / 2;
    return {
      x: rowLeft + (field.col + 0.5) * HEX_WIDTH,
      y: MARGIN + HEX_SIZE + field.row * ROW_STEP
    };
  }

  const DIRECTIONS = [
    null,
    { arrow: '↖', x: (-HEX_WIDTH / 2 / BOARD_WIDTH) * 100, y: (-ROW_STEP / BOARD_HEIGHT) * 100, row: -1 },
    { arrow: '↗', x: (HEX_WIDTH / 2 / BOARD_WIDTH) * 100, y: (-ROW_STEP / BOARD_HEIGHT) * 100, row: -1 },
    { arrow: '→', x: (HEX_WIDTH / BOARD_WIDTH) * 100, y: 0, row: 0 },
    { arrow: '↘', x: (HEX_WIDTH / 2 / BOARD_WIDTH) * 100, y: (ROW_STEP / BOARD_HEIGHT) * 100, row: 1 },
    { arrow: '↙', x: (-HEX_WIDTH / 2 / BOARD_WIDTH) * 100, y: (ROW_STEP / BOARD_HEIGHT) * 100, row: 1 },
    { arrow: '←', x: (-HEX_WIDTH / BOARD_WIDTH) * 100, y: 0, row: 0 }
  ];
  const POSITION_EPSILON = 0.001;
  const OPPOSITE_DIRECTIONS = [null, 4, 5, 6, 1, 2, 3];

  function getMovementDie(die, rotation = 0) {
    return Math.abs(rotation % 360) === 180 ? OPPOSITE_DIRECTIONS[die] || die : die;
  }

  function closestField(fields, x, preferRight) {
    return fields.reduce((closest, field) => {
      if (!closest) return field;
      const distance = Math.abs(field.x - x);
      const closestDistance = Math.abs(closest.x - x);
      if (distance < closestDistance - POSITION_EPSILON) return field;
      if (Math.abs(distance - closestDistance) <= POSITION_EPSILON) {
        if (preferRight && field.x > closest.x) return field;
        if (!preferRight && field.x < closest.x) return field;
      }
      return closest;
    }, null);
  }

  function getDirectionalMove(fields, fromIndex, die, rotation = 0) {
    const from = fields[fromIndex];
    const movementDie = getMovementDie(die, rotation);
    const direction = DIRECTIONS[movementDie] || DIRECTIONS[1];
    if (!from) return { position: fromIndex, wrapped: false };

    const targetX = from.x + direction.x;
    const targetY = from.y + direction.y;
    const exact = fields.find((field) =>
      Math.abs(field.x - targetX) <= POSITION_EPSILON &&
      Math.abs(field.y - targetY) <= POSITION_EPSILON
    );
    if (exact) return { position: exact.index, wrapped: false };

    let targetRow = from.row + direction.row;
    const verticalWrap = targetRow < 0 || targetRow >= ROW_COUNTS.length;
    if (targetRow < 0) targetRow = ROW_COUNTS.length - 1;
    if (targetRow >= ROW_COUNTS.length) targetRow = 0;
    const rowFields = fields.filter((field) => field.row === targetRow);
    if (!rowFields.length) return { position: fromIndex, wrapped: false };

    if (verticalWrap) {
      const target = closestField(rowFields, targetX, direction.x >= 0);
      return { position: target.index, wrapped: true };
    }

    const minX = Math.min(...rowFields.map((field) => field.x));
    const maxX = Math.max(...rowFields.map((field) => field.x));
    if (targetX < minX - POSITION_EPSILON || targetX > maxX + POSITION_EPSILON) {
      const edgeField = rowFields.reduce((selected, field) => {
        if (!selected) return field;
        if (direction.x < 0) return field.x > selected.x ? field : selected;
        return field.x < selected.x ? field : selected;
      }, null);
      return { position: edgeField.index, wrapped: true };
    }

    const target = closestField(rowFields, targetX, direction.x >= 0);
    return { position: target.index, wrapped: true };
  }

  function getDirectionalDestination(fields, fromIndex, die, rotation = 0) {
    return getDirectionalMove(fields, fromIndex, die, rotation).position;
  }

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
      this.t = options.t || ((key, vars) => (i18n ? i18n.t('en', key, vars) : key));
      this.state = this.createState();
    }

    setTranslator(translator) {
      this.t = translator;
    }

    createState() {
      const startPositions = [0, 1].map((playerId) =>
        TRACK_LAYOUT.findIndex((field) => field.startPlayer === playerId)
      );
      const fields = TRACK_LAYOUT.map((field, index) => {
        const center = fieldCenter(field);
        return {
          ...field,
          index,
          x: (center.x / BOARD_WIDTH) * 100,
          y: (center.y / BOARD_HEIGHT) * 100,
          width: (HEX_WIDTH / BOARD_WIDTH) * 100,
          height: (HEX_HEIGHT / BOARD_HEIGHT) * 100,
          armed: null
        };
      });

      const initialMessage = this.t('playerTurn', { name: 'Greg' });

      return {
        fields,
        players: [
          {
            id: 0,
            name: 'Greg',
            color: 'red',
            lives: START_LIVES,
            position: startPositions[0],
            startPosition: startPositions[0],
            lastRoll: null
          },
          {
            id: 1,
            name: 'Rupert',
            color: 'blue',
            lives: START_LIVES,
            position: startPositions[1],
            startPosition: startPositions[1],
            lastRoll: null
          }
        ],
        activePlayer: 0,
        rotation: 0,
        rotateBoard: true,
        turn: 1,
        dice: [],
        pendingAction: null,
        pendingCheeseSelection: false,
        phase: 'playing',
        winner: null,
        log: [initialMessage],
        logEntries: [
          { key: 'playerTurn', vars: { name: 'Greg' }, message: initialMessage }
        ]
      };
    }

    get activePlayer() {
      return this.state.players[this.state.activePlayer];
    }

    addLog(key, vars = {}) {
      const message = this.t(key, vars);
      this.state.log.unshift(message);
      this.state.log = this.state.log.slice(0, 12);
      this.state.logEntries.unshift({ key, vars, message });
      this.state.logEntries = this.state.logEntries.slice(0, 12);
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

    roll() {
      if (this.state.phase !== 'playing') {
        return { ok: false, error: this.t('errorGameOver') };
      }
      if (this.state.pendingAction) {
        return { ok: false, error: this.t('errorPendingAction') };
      }

      const die = this.randomDie();
      const player = this.activePlayer;
      const isDouble = player.lastRoll === die;
      player.lastRoll = die;
      this.state.pendingCheeseSelection = isDouble;
      const movementDie = getMovementDie(die, this.state.rotation);
      const move = getDirectionalMove(this.state.fields, player.position, die, this.state.rotation);
      player.position = move.position;
      this.state.dice = [die];

      const field = this.state.fields[player.position];
      const result = {
        ok: true,
        die,
        direction: die,
        moveDirection: movementDie,
        wrapped: move.wrapped,
        steps: 1,
        position: player.position,
        fieldType: field.type,
        needsPlusChoice: false,
        needsCheeseSelection: false,
        effect: null,
        gameOver: false
      };

      this.addLog('playerRoll', { name: player.name, die });

      if (field.type === 'plus' && !field.armed) {
        this.state.pendingAction = 'plus';
        result.needsPlusChoice = true;
        this.addLog('landedPlus', { name: player.name });
        return result;
      }

      result.effect = this.applyLandingEffect(player.position);

      if (this.state.phase === 'gameover') {
        result.gameOver = true;
        return result;
      }

      if (this.state.pendingCheeseSelection) {
        this.state.pendingAction = 'cheese';
        result.needsCheeseSelection = true;
        this.addLog('doubleRollCheese');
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
        this.addLog(armedType === 'heart' ? 'armedHeartTriggered' : 'armedCheeseTriggered');
        return armedType === 'heart' ? this.applyHeart(player) : this.applyCheese(player);
      }
      return null;
    }

    applyHeart(player) {
      if (player.lives >= MAX_LIVES) {
        this.addLog('heartFull', { name: player.name });
        return 'heart-full';
      }

      player.lives += 1;
      this.addLog(player.lives > START_LIVES ? 'extraHeart' : 'heartRestored', { name: player.name });
      return 'heart';
    }

    applyCheese(player) {
      player.lives = Math.max(0, player.lives - 1);
      player.position = player.startPosition;
      this.addLog('cheeseLanded', { name: player.name });

      if (player.lives === 0) {
        if (this.state.rotateBoard) {
          this.state.rotation = (this.state.rotation + 180) % 360;
        }
        this.state.phase = 'gameover';
        this.state.winner = 1 - this.state.activePlayer;
        this.state.pendingAction = null;
        this.addLog('winner', { name: this.state.players[this.state.winner].name });
        return 'cheese-gameover';
      }
      return 'cheese';
    }

    armPlus(choice) {
      if (this.state.pendingAction !== 'plus') {
        return { ok: false, error: this.t('errorNoPlusAction') };
      }
      if (!['cheese', 'heart'].includes(choice)) {
        return { ok: false, error: this.t('errorInvalidFieldType') };
      }

      const player = this.activePlayer;
      const field = this.state.fields[player.position];
      field.armed = choice;
      this.state.pendingAction = null;
      this.addLog(choice === 'heart' ? 'armPlusHeart' : 'armPlusCheese', { name: player.name });
      return this.completePendingTurn();
    }

    skipPlus() {
      if (this.state.pendingAction !== 'plus') {
        return { ok: false, error: this.t('errorNoPlusAction') };
      }

      this.state.pendingAction = null;
      this.addLog('plusSkipped');
      return this.completePendingTurn();
    }

    completePendingTurn() {
      if (this.state.pendingCheeseSelection) {
        this.state.pendingAction = 'cheese';
        return { ok: true, needsCheeseSelection: true, gameOver: false };
      }
      this.finishTurn();
      return { ok: true, gameOver: false };
    }

    getCheeseSources() {
      return this.state.fields
        .filter((field) => field.type === 'cheese')
        .map((field) => field.index);
    }

    getEmptyTargets() {
      return this.state.fields
        .filter(
          (field) =>
            field.type === 'normal' &&
            !this.state.players.some((player) => player.position === field.index)
        )
        .map((field) => field.index);
    }

    relocateCheese(sourceIndex, targetIndex) {
      if (this.state.pendingAction !== 'cheese') {
        return { ok: false, error: this.t('errorNoCheeseAction') };
      }

      const source = this.state.fields[sourceIndex];
      const target = this.state.fields[targetIndex];
      if (!source || source.type !== 'cheese') {
        return { ok: false, error: this.t('errorSelectCheese') };
      }
      if (
        !target ||
        target.type !== 'normal' ||
        this.state.players.some((player) => player.position === targetIndex)
      ) {
        return { ok: false, error: this.t('errorSelectEmptyNormal') };
      }
      if (sourceIndex === targetIndex) {
        return { ok: false, error: this.t('errorSourceTargetSame') };
      }

      source.type = 'normal';
      target.type = 'cheese';
      source.armed = null;
      target.armed = null;
      this.addLog('cheeseMoved', {
        sourceRow: source.row + 1,
        sourceColumn: source.col + 1,
        targetRow: target.row + 1,
        targetColumn: target.col + 1
      });
      this.state.pendingAction = null;
      this.state.pendingCheeseSelection = false;
      this.finishTurn();
      return { ok: true };
    }

    skipCheeseSelection() {
      if (this.state.pendingAction !== 'cheese') {
        return { ok: false, error: this.t('errorNoCheeseAction') };
      }

      this.state.pendingAction = null;
      this.state.pendingCheeseSelection = false;
      this.addLog('cheeseSkipped');
      this.finishTurn();
      return { ok: true };
    }

    finishTurn() {
      if (this.state.phase === 'gameover') {
        return;
      }

      this.state.activePlayer = 1 - this.state.activePlayer;
      this.state.turn += 1;
      this.state.pendingCheeseSelection = false;
      if (this.state.rotateBoard) {
        this.state.rotation = (this.state.rotation + 180) % 360;
        this.addLog('boardRotated');
      }
      this.addLog('playerTurn', { name: this.activePlayer.name });
    }

    reset() {
      const names = this.state.players.map((player) => player.name);
      this.state = this.createState();
      this.state.players[0].name = names[0] || 'Greg';
      this.state.players[1].name = names[1] || 'Rupert';
      this.addLog('gameStarted');
    }
  }

  return {
    NeonGame,
    TRACK_LAYOUT,
    DIRECTIONS,
    getMovementDie,
    getDirectionalMove,
    getDirectionalDestination,
    START_LIVES,
    MAX_LIVES,
    MAX_EXTRA_HEARTS
  };
});
