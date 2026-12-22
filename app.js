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
  let rotationTimer;
  let cheeseSourceIndex = null;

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

  function renderBoard(displayRotation = game.state.rotation) {
    const fields = game.state.fields;
    elements.rotor.style.transform = `rotate(${displayRotation}deg)`;
    elements.rotor.replaceChildren();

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
      content.style.transform = `rotate(${-displayRotation}deg)`;
      content.append(
        makeElement('span', 'field__icon', fieldIcon(field)),
        makeElement('span', 'field__label', fieldLabel(field)),
        tokens
      );
      fieldElement.append(content);
      elements.rotor.append(fieldElement);
    });

    elements.rotationBadge.textContent = `${displayRotation}°`;
    elements.boardRotation.textContent = `Drehung ${displayRotation}°`;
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

  function renderAll(displayRotation) {
    renderBoard(displayRotation);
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
    cheeseSourceIndex = null;
    elements.modal.hidden = true;
  }

  function showModalError(message) {
    elements.modalError.textContent = message;
    elements.modalError.hidden = false;
  }

  function animateRotation(previousRotation, onComplete) {
    const nextRotation = game.state.rotation;
    renderAll(previousRotation);
    clearTimeout(rotationTimer);
    if (previousRotation === nextRotation) {
      if (onComplete) onComplete();
      return;
    }
    rotationTimer = setTimeout(() => {
      renderAll(nextRotation);
      if (onComplete) onComplete();
    }, 650);
  }

  function completePlusAction(action) {
    const previousRotation = game.state.rotation;
    const result = action();
    if (!result.ok) {
      showModalError(result.error);
      return;
    }
    closeModal();
    if (result.needsCheeseSelection) {
      renderAll();
      cheeseSourceIndex = null;
      openCheeseModal();
      return;
    }
    animateRotation(previousRotation);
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
          onClick: () => completePlusAction(() => game.armPlus('cheese'))
        },
        {
          label: 'Herzfeld',
          style: 'button--primary',
          onClick: () => completePlusAction(() => game.armPlus('heart'))
        },
        {
          label: 'Abbrechen',
          onClick: () => completePlusAction(() => game.skipPlus())
        }
      ]
    });
  }

  function openCheeseModal() {
    const content = makeElement('div');
    if (cheeseSourceIndex === null) {
      content.append(makeElement('p', '', 'Wähle zuerst ein Käsefeld.'));
      const options = makeElement('div', 'modal__actions');
      game.getCheeseSources().forEach((index) => {
        const field = game.state.fields[index];
        const button = makeElement(
          'button',
          'button button--secondary',
          `Reihe ${field.row + 1}, Position ${field.col + 1}`
        );
        button.type = 'button';
        button.addEventListener('click', () => {
          cheeseSourceIndex = index;
          openCheeseModal();
        });
        options.append(button);
      });
      content.append(options);
    } else {
      const source = game.state.fields[cheeseSourceIndex];
      content.append(
        makeElement(
          'p',
          '',
          `Käsefeld gewählt: Reihe ${source.row + 1}, Position ${source.col + 1}. Wähle nun ein leeres Feld.`
        )
      );
      const targets = game.getEmptyTargets();
      if (!targets.length) {
        content.append(makeElement('p', '', 'Es sind keine leeren Felder verfügbar.'));
      } else {
        const options = makeElement('div', 'modal__actions');
        targets.forEach((index) => {
          const field = game.state.fields[index];
          const button = makeElement(
            'button',
            'button button--ghost',
            `Reihe ${field.row + 1}, Position ${field.col + 1}`
          );
          button.type = 'button';
          button.addEventListener('click', () => selectCheeseTarget(index));
          options.append(button);
        });
        content.append(options);
      }
    }

    openModal({
      kicker: 'Zwei gleiche Zahlen',
      title: 'Käsefeld versetzen',
      description: 'Wähle ein Käsefeld und danach ein leeres Feld.',
      content,
      actions: [
        {
          label: 'Auswahl zurücksetzen',
          onClick: () => {
            cheeseSourceIndex = null;
            openCheeseModal();
          }
        },
        {
          label: 'Überspringen',
          onClick: () => {
            const previousRotation = game.state.rotation;
            const result = game.skipCheeseSelection();
            if (!result.ok) {
              showModalError(result.error);
              return;
            }
            closeModal();
            animateRotation(previousRotation);
          }
        }
      ]
    });
  }

  function selectCheeseTarget(index) {
    const previousRotation = game.state.rotation;
    const result = game.relocateCheese(cheeseSourceIndex, index);
    if (!result.ok) {
      showModalError(result.error);
      return;
    }
    closeModal();
    animateRotation(previousRotation);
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
    const previousRotation = game.state.rotation;
    const result = game.roll();
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    if (result.needsPlusChoice) {
      renderAll();
      openPlusModal();
      return;
    }
    if (result.needsCheeseSelection) {
      renderAll();
      cheeseSourceIndex = null;
      openCheeseModal();
      return;
    }
    animateRotation(previousRotation, result.gameOver ? showGameOver : undefined);
  });

  elements.newGame.addEventListener('click', () => {
    if (!window.confirm('Neues Spiel starten?')) {
      return;
    }
    clearTimeout(rotationTimer);
    game.reset();
    closeModal();
    renderAll();
    showToast('Neues Spiel gestartet');
  });

  renderAll();
})();
