(() => {
  'use strict';

  const { NeonGame, MAX_LIVES, START_LIVES, MAX_EXTRA_HEARTS } = window.NeonGame;
  const game = new NeonGame();
  const elements = {
    rotor: document.getElementById('board-rotor'),
    rotationBadge: document.getElementById('rotation-badge'),
    boardTurn: document.getElementById('board-turn'),
    boardRotation: document.getElementById('board-rotation'),
    players: document.getElementById('players'),
    dice: document.getElementById('dice'),
    status: document.getElementById('status'),
    turnNumber: document.getElementById('turn-number'),
    log: document.getElementById('log'),
    roll: document.getElementById('roll'),
    newGame: document.getElementById('new-game'),
    modal: document.getElementById('modal'),
    modalKicker: document.getElementById('modal-kicker'),
    modalTitle: document.getElementById('modal-title'),
    modalDescription: document.getElementById('modal-description'),
    modalContent: document.getElementById('modal-content'),
    modalError: document.getElementById('modal-error'),
    modalActions: document.getElementById('modal-actions'),
    toast: document.getElementById('toast')
  };
  let toastTimer;

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function fieldIcon(field) {
    if (field.type === 'start') return 'S';
    if (field.type === 'heart') return '♥';
    if (field.type === 'cheese') return '🧀';
    if (field.type === 'plus') {
      if (field.armed === 'heart') return '♥';
      if (field.armed === 'cheese') return '🧀';
      return '+';
    }
    return '';
  }

  function fieldLabel(field) {
    if (field.type === 'start') return field.startPlayer === 0 ? 'START ROT' : 'START BLAU';
    if (field.type === 'heart') return 'HERZ';
    if (field.type === 'cheese') return 'KÄSE';
    if (field.type === 'plus') return field.armed ? 'SPÄTER' : '+';
    return '';
  }

  function fieldTitle(field) {
    const names = {
      start: field.startPlayer === 0 ? 'Start rot' : 'Start blau',
      normal: 'Normales Feld',
      heart: 'Herzfeld',
      cheese: 'Käsefeld',
      plus: 'Plusfeld'
    };
    let title = `Reihe ${field.row + 1}, Position ${field.col + 1}: ${names[field.type]}`;
    if (field.type === 'plus' && field.armed) {
      title += ` · wirkt später als ${field.armed === 'heart' ? 'Herz' : 'Käse'}`;
    }
    return title;
  }

  function areNeighbors(first, second) {
    const dx = Math.abs(first.x - second.x);
    const dy = Math.abs(first.y - second.y);
    const horizontal = dy < 2 && dx > 15 && dx < 24;
    const diagonal = Math.abs(dy - 13.4) < 3 && dx > 6 && dx < 14;
    return horizontal || diagonal;
  }

  function renderBoard() {
    const fields = game.state.fields;
    elements.rotor.style.transform = `rotate(${game.state.rotation}deg)`;
    elements.rotor.replaceChildren();

    const svgNamespace = 'http://www.w3.org/2000/svg';
    const lines = document.createElementNS(svgNamespace, 'svg');
    lines.setAttribute('class', 'board__lines');
    lines.setAttribute('viewBox', '0 0 100 100');
    lines.setAttribute('preserveAspectRatio', 'none');

    fields.forEach((field, index) => {
      fields.slice(index + 1).forEach((otherField) => {
        if (!areNeighbors(field, otherField)) {
          return;
        }
        const line = document.createElementNS(svgNamespace, 'line');
        line.setAttribute('x1', field.x);
        line.setAttribute('y1', field.y);
        line.setAttribute('x2', otherField.x);
        line.setAttribute('y2', otherField.y);
        line.setAttribute('class', 'board__line');
        lines.append(line);
      });
    });

    fields.forEach((field, index) => {
      const fieldElement = makeElement('div', `field field--hex field--${field.type}`);
      fieldElement.style.left = `${field.x}%`;
      fieldElement.style.top = `${field.y}%`;
      fieldElement.style.width = `${field.width}%`;
      fieldElement.style.height = `${field.height}%`;
      fieldElement.title = fieldTitle(field);

      if (field.armed) {
        fieldElement.classList.add(`field--armed-${field.armed}`);
      }
      if (game.state.phase === 'playing' && game.activePlayer.position === index) {
        fieldElement.classList.add('field--active');
      }

      const tokens = makeElement('span', 'field__tokens');
      game.state.players
        .filter((player) => player.position === index)
        .forEach((player) => {
          const initial = player.name.trim().charAt(0).toUpperCase() || (player.id === 0 ? 'G' : 'R');
          const token = makeElement('span', `token token--${player.color}`, initial);
          token.title = player.name;
          tokens.append(token);
        });

      const content = makeElement('div', 'field__content');
      content.style.transform = `rotate(${-game.state.rotation}deg)`;
      content.append(
        makeElement('span', 'field__icon', fieldIcon(field)),
        makeElement('span', 'field__label', fieldLabel(field)),
        tokens
      );
      fieldElement.append(content);
      elements.rotor.append(fieldElement);
    });
    elements.rotor.append(lines);

    elements.rotationBadge.textContent = `${game.state.rotation}°`;
    elements.boardRotation.textContent = `Drehung ${game.state.rotation}°`;
    elements.boardTurn.textContent =
      game.state.phase === 'gameover'
        ? `${game.state.players[game.state.winner].name} gewinnt`
        : `${game.activePlayer.name} ist am Zug`;
  }

  function renderPlayers() {
    elements.players.replaceChildren();

    game.state.players.forEach((player, index) => {
      const card = makeElement('article', `player-card player-card--${player.color}`);
      if (game.state.activePlayer === index && game.state.phase === 'playing') {
        card.classList.add('player-card--active');
      }

      const top = makeElement('div', 'player-card__top');
      const input = document.createElement('input');
      input.className = 'player-name';
      input.value = player.name;
      input.maxLength = 16;
      input.setAttribute('aria-label', `Name von Spieler ${index + 1}`);
      input.addEventListener('input', () => {
        if (game.setPlayerName(index, input.value)) {
          renderBoard();
        }
      });
      input.addEventListener('blur', () => {
        if (!input.value.trim()) {
          input.value = game.state.players[index].name;
        }
      });
      top.append(makeElement('span', 'player-dot'), input);

      const hearts = makeElement('div', 'hearts');
      hearts.setAttribute('aria-label', `${player.lives} von ${MAX_LIVES} Leben`);
      for (let heartIndex = 0; heartIndex < MAX_LIVES; heartIndex += 1) {
        const heart = makeElement('span', 'heart', '♥');
        if (heartIndex < player.lives) {
          heart.classList.add('heart--filled');
          if (heartIndex >= START_LIVES) {
            heart.classList.add('heart--extra');
          }
        }
        hearts.append(heart);
      }

      const extraHearts = Math.max(0, player.lives - START_LIVES);
      const meta = makeElement(
        'p',
        'player-meta',
        `${player.lives}/${MAX_LIVES} Leben · ${extraHearts}/${MAX_EXTRA_HEARTS} Extra-Herzen${game.state.activePlayer === index && game.state.phase === 'playing' ? ' · am Zug' : ''}`
      );

      card.append(top, hearts, meta);
      elements.players.append(card);
    });
  }

  function renderDice() {
    elements.dice.replaceChildren();
    const dice = game.state.dice.length ? game.state.dice : [null];
    dice.forEach((value) => {
      elements.dice.append(makeElement('span', 'die', value ?? '–'));
    });
  }

  function renderStatus() {
    elements.turnNumber.textContent = `Zug ${game.state.turn}`;
    if (game.state.phase === 'gameover') {
      elements.status.textContent = `${game.state.players[game.state.winner].name} hat gewonnen.`;
      return;
    }
    if (game.state.pendingAction === 'plus') {
      elements.status.textContent = '+-Feld: Käse oder Herz wählen.';
      return;
    }
    elements.status.textContent = `${game.activePlayer.name} ist am Zug.`;
  }

  function renderLog() {
    elements.log.replaceChildren();
    game.state.log.forEach((message) => {
      elements.log.append(makeElement('li', '', message));
    });
  }

  function updateButtons() {
    elements.roll.disabled = game.state.phase !== 'playing' || Boolean(game.state.pendingAction);
  }

  function renderAll() {
    renderBoard();
    renderPlayers();
    renderDice();
    renderStatus();
    renderLog();
    updateButtons();
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elements.toast.hidden = true;
    }, 2800);
  }

  function openModal({ kicker, title, description, content, actions }) {
    elements.modalKicker.textContent = kicker;
    elements.modalTitle.textContent = title;
    elements.modalDescription.textContent = description;
    elements.modalContent.replaceChildren();
    if (content) {
      elements.modalContent.append(content);
    }
    elements.modalError.hidden = true;
    elements.modalActions.replaceChildren();

    actions.forEach((action) => {
      const button = makeElement('button', `button ${action.style || 'button--ghost'}`, action.label);
      button.type = 'button';
      button.disabled = Boolean(action.disabled);
      button.addEventListener('click', action.onClick);
      elements.modalActions.append(button);
    });

    elements.modal.hidden = false;
  }

  function closeModal() {
    elements.modal.hidden = true;
  }

  function showModalError(message) {
    elements.modalError.textContent = message;
    elements.modalError.hidden = false;
  }

  function afterPendingAction() {
    renderAll();
    if (game.state.phase === 'gameover') {
      showGameOver();
      return;
    }
    if (game.state.pendingAction === 'plus') {
      openPlusModal();
      return;
    }
    closeModal();
  }

  function openPlusModal() {
    openModal({
      kicker: '+-Feld',
      title: 'Was wird daraus?',
      description: 'Die Wahl wirkt erst, wenn jemand dieses Feld später erneut betritt.',
      actions: [
        {
          label: 'Käsefeld',
          style: 'button--secondary',
          onClick: () => {
            const result = game.armPlus('cheese');
            if (!result.ok) {
              showModalError(result.error);
              return;
            }
            closeModal();
            afterPendingAction();
          }
        },
        {
          label: 'Herzfeld',
          style: 'button--primary',
          onClick: () => {
            const result = game.armPlus('heart');
            if (!result.ok) {
              showModalError(result.error);
              return;
            }
            closeModal();
            afterPendingAction();
          }
        },
        {
          label: 'Abbrechen',
          onClick: () => {
            game.skipPlus();
            closeModal();
            afterPendingAction();
          }
        }
      ]
    });
  }

  function showGameOver() {
    const winner = game.state.players[game.state.winner];
    openModal({
      kicker: 'Spiel beendet',
      title: `${winner.name} gewinnt!`,
      description: 'Der andere Spieler hat alle Leben verloren.',
      actions: [
        {
          label: 'Nochmal spielen',
          style: 'button--primary',
          onClick: () => {
            game.reset();
            closeModal();
            renderAll();
          }
        },
        {
          label: 'Board ansehen',
          onClick: closeModal
        }
      ]
    });
  }

  elements.roll.addEventListener('click', () => {
    const result = game.roll();
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    renderAll();
    if (result.gameOver) {
      showGameOver();
      return;
    }
    if (result.needsPlusChoice) {
      openPlusModal();
    }
  });

  elements.newGame.addEventListener('click', () => {
    if (!window.confirm('Neues Spiel starten?')) {
      return;
    }
    game.reset();
    closeModal();
    renderAll();
    showToast('Neues Spiel gestartet');
  });

  renderAll();
})();
