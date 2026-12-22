(() => {
  'use strict';

  const { NeonGame, MAX_LIVES, START_LIVES, MAX_EXTRA_HEARTS } = window.NeonGame;
  const { choosePlusChoice, chooseCheeseMove } = window.NeonBot;
  const { DEFAULT_SETTINGS, normalizeSettings, shouldRotate, normalizeProfilePictures } = window.NeonSettings;
  const game = new NeonGame();
  const elements = {
    rotor: document.getElementById('board-rotor'),
    rotationBadge: document.getElementById('rotation-badge'),
    boardTurn: document.getElementById('board-turn'),
    boardRotation: document.getElementById('board-rotation'),
    livesTop: document.getElementById('lives-top'),
    livesBottom: document.getElementById('lives-bottom'),
    players: document.getElementById('players'),
    dice: document.getElementById('dice'),
    status: document.getElementById('status'),
    turnNumber: document.getElementById('turn-number'),
    log: document.getElementById('log'),
    roll: document.getElementById('roll'),
    skipCheese: document.getElementById('skip-cheese'),
    resetCheese: document.getElementById('reset-cheese'),
    newGame: document.getElementById('new-game'),
    settingsOpen: document.getElementById('open-settings'),
    settingsModal: document.getElementById('settings-modal'),
    settingsClose: document.getElementById('close-settings'),
    settingsDone: document.getElementById('save-settings'),
    settingsReset: document.getElementById('reset-settings'),
    textSizeSelect: document.getElementById('setting-text-size'),
    uiSizeSelect: document.getElementById('setting-ui-size'),
    rotatePvpInput: document.getElementById('setting-rotate-pvp'),
    rotateBotInput: document.getElementById('setting-rotate-bot'),
    highlightCheeseInput: document.getElementById('setting-highlight-cheese'),
    profileInputs: [0, 1].map((index) => document.getElementById(`profile-input-${index}`)),
    profilePreviews: [0, 1].map((index) => document.getElementById(`profile-preview-${index}`)),
    profileRemoveButtons: [0, 1].map((index) => document.getElementById(`profile-remove-${index}`)),
    modeSelect: document.getElementById('mode-select'),
    colorSelect: document.getElementById('color-select'),
    colorSelectLabel: document.getElementById('color-select-label'),
    botLevelSelect: document.getElementById('bot-level-select'),
    botLevelLabel: document.getElementById('bot-level-label'),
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
  let cheeseAnimating = false;
  let cheeseTimer;
  let previousLives = [START_LIVES, START_LIVES];
  let botMode = false;
  let humanPlayerIndex = 0;
  let botPlayerIndex = 1;
  let humanColor = 'red';
  let botTimer = null;
  let botLevel = 1;
  const SETTINGS_STORAGE_KEY = 'hexwander-settings-v1';
  const PROFILE_STORAGE_KEY = 'hexwander-profile-pictures-v1';
  const MAX_PROFILE_IMAGE_BYTES = 1024 * 1024;
  let settings = loadSettings();
  let profilePictures = loadProfilePictures();
  let playerNameDrafts = game.state.players.map((player) => player.name);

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

  function readStoredJson(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function loadSettings() {
    return normalizeSettings(readStoredJson(SETTINGS_STORAGE_KEY, {}));
  }

  function loadProfilePictures() {
    return normalizeProfilePictures(readStoredJson(PROFILE_STORAGE_KEY, []));
  }

  function persistSettings() {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      return true;
    } catch {
      return false;
    }
  }

  function persistProfilePictures() {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profilePictures));
      return true;
    } catch {
      return false;
    }
  }

  function applySettings() {
    document.documentElement.dataset.textSize = settings.textSize;
    document.documentElement.dataset.uiSize = settings.uiSize;
    game.state.rotateBoard = shouldRotate(botMode ? 'bot' : 'pvp', settings);
  }

  function updateProfilePreviews() {
    elements.profilePreviews.forEach((preview, index) => {
      const picture = profilePictures[index];
      const removeButton = elements.profileRemoveButtons[index];
      if (picture) {
        preview.src = picture;
        preview.hidden = false;
        removeButton.hidden = false;
      } else {
        preview.hidden = true;
        preview.removeAttribute('src');
        removeButton.hidden = true;
      }
    });
  }

  function syncSettingsControls() {
    elements.textSizeSelect.value = settings.textSize;
    elements.uiSizeSelect.value = settings.uiSize;
    elements.rotatePvpInput.checked = settings.rotatePvp;
    elements.rotateBotInput.checked = settings.rotateBot;
    elements.highlightCheeseInput.checked = settings.highlightCheese;
    updateProfilePreviews();
  }

  function openSettings() {
    syncSettingsControls();
    elements.settingsModal.hidden = false;
  }

  function closeSettings() {
    elements.settingsModal.hidden = true;
  }

  function handleSettingsChange() {
    settings = normalizeSettings({
      textSize: elements.textSizeSelect.value,
      uiSize: elements.uiSizeSelect.value,
      rotatePvp: elements.rotatePvpInput.checked,
      rotateBot: elements.rotateBotInput.checked,
      highlightCheese: elements.highlightCheeseInput.checked
    });
    applySettings();
    renderBoard();
    if (!persistSettings()) {
      showToast('Einstellungen konnten nicht dauerhaft gespeichert werden.');
    }
  }

  function resetSettings() {
    settings = normalizeSettings(DEFAULT_SETTINGS);
    applySettings();
    syncSettingsControls();
    renderBoard();
    showToast(persistSettings() ? 'Einstellungen zurückgesetzt.' : 'Einstellungen nur für diese Sitzung zurückgesetzt.');
  }

  function refreshProfilePictures() {
    updateProfilePreviews();
    renderBoard();
    renderPlayers();
    renderLives();
  }

  function handleProfileUpload(index, event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Bitte PNG, JPEG, GIF oder WebP verwenden.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      showToast('Das Profilbild darf höchstens 1 MB groß sein.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const [picture] = normalizeProfilePictures([reader.result]);
      if (!picture) {
        showToast('Das Bild konnte nicht gelesen werden.');
        return;
      }
      profilePictures[index] = picture;
      const stored = persistProfilePictures();
      refreshProfilePictures();
      showToast(stored ? 'Profilbild gespeichert.' : 'Profilbild nur für diese Sitzung gespeichert.');
    });
    reader.addEventListener('error', () => showToast('Das Bild konnte nicht gelesen werden.'));
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function removeProfilePicture(index) {
    profilePictures[index] = null;
    const stored = persistProfilePictures();
    elements.profileInputs[index].value = '';
    refreshProfilePictures();
    showToast(stored ? 'Profilbild entfernt.' : 'Profilbild nur für diese Sitzung entfernt.');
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

      if (game.state.pendingAction === 'cheese' && !cheeseAnimating) {
        const occupied = game.state.players.some((player) => player.position === index);
        if (field.type === 'cheese') {
          fieldElement.classList.add('field--selectable');
          if (settings.highlightCheese) {
            fieldElement.classList.add('field--glow-cheese');
          } else {
            fieldElement.classList.add('field--selection-highlight-off');
          }
          fieldElement.addEventListener('click', () => selectCheeseSource(index));
        } else if (field.type === 'normal' && cheeseSourceIndex !== null && !occupied) {
          fieldElement.classList.add('field--glow-empty');
          fieldElement.addEventListener('click', () => selectCheeseTarget(index));
        }
        if (index === cheeseSourceIndex && settings.highlightCheese) {
          fieldElement.classList.add('field--selected-cheese');
        }
      }

      const tokens = makeElement('span', 'field__tokens');
      game.state.players
        .filter((player) => player.position === index)
        .forEach((player) => {
          const initial = player.name.trim().charAt(0).toUpperCase() || (player.id === 0 ? 'G' : 'R');
          const token = makeElement('span', `token token--${player.color}`);
          const picture = profilePictures[player.id];
          if (picture) {
            const avatar = makeElement('img', 'token__avatar');
            avatar.src = picture;
            avatar.alt = '';
            token.append(avatar);
          } else {
            token.textContent = initial;
          }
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

  function renderLivesBanner(container, player, playerIndex, isActive, large = false) {
    container.replaceChildren();
    container.classList.toggle('lives-banner--active', isActive);

    const name = makeElement(
      'span',
      `lives-banner__name${large ? ' lives-banner__name--large' : ' lives-banner__name--small'}`,
      player.name
    );
    const hearts = makeElement('span', 'lives-banner__hearts');
    for (let heartIndex = 0; heartIndex < MAX_LIVES; heartIndex += 1) {
      const heart = makeElement('span', 'life', '♥');
      if (heartIndex < player.lives) {
        heart.classList.add('life--filled');
        if (heartIndex >= START_LIVES) {
          heart.classList.add('life--extra');
        }
      }
      hearts.append(heart);
    }
    const picture = profilePictures[playerIndex];
    if (picture) {
      const avatar = makeElement('img', 'lives-banner__avatar');
      avatar.src = picture;
      avatar.alt = '';
      container.append(avatar);
    }
    container.append(name, hearts);

    const previous = previousLives[playerIndex];
    if (player.lives !== previous) {
      const gained = player.lives > previous;
      container.classList.remove('life-gain', 'life-loss');
      container.classList.add(gained ? 'life-gain' : 'life-loss');
      const float = makeElement(
        'span',
        `life-float life-float--${gained ? 'gain' : 'loss'}`,
        gained ? '+1' : '-1'
      );
      container.append(float);
      float.addEventListener('animationend', () => float.remove());
      setTimeout(() => container.classList.remove('life-gain', 'life-loss'), 900);
    }
    previousLives[playerIndex] = player.lives;
  }

  function renderLives() {
    if (botMode) {
      renderLivesBanner(
        elements.livesTop,
        game.state.players[botPlayerIndex],
        botPlayerIndex,
        game.state.activePlayer === botPlayerIndex && game.state.phase === 'playing'
      );
      renderLivesBanner(
        elements.livesBottom,
        game.state.players[humanPlayerIndex],
        humanPlayerIndex,
        game.state.activePlayer === humanPlayerIndex && game.state.phase === 'playing',
        true
      );
      return;
    }

    const activeIndex = game.state.phase === 'gameover' ? game.state.winner : game.state.activePlayer;
    const inactiveIndex = 1 - activeIndex;
    renderLivesBanner(elements.livesTop, game.state.players[inactiveIndex], inactiveIndex, false);
    renderLivesBanner(elements.livesBottom, game.state.players[activeIndex], activeIndex, true, true);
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
      input.value = playerNameDrafts[index] ?? player.name;
      input.maxLength = 16;
      const isBotPlayer = botMode && index === botPlayerIndex;
      if (isBotPlayer) {
        input.disabled = true;
      }
      input.setAttribute('aria-label', `Name von Spieler ${index + 1}`);
      input.addEventListener('input', () => {
        playerNameDrafts[index] = input.value;
      });
      const saveNameButton = makeElement('button', 'button button--ghost button--small player-name-save', 'Name speichern');
      saveNameButton.type = 'button';
      saveNameButton.disabled = isBotPlayer;
      saveNameButton.setAttribute('aria-label', `Name von Spieler ${index + 1} speichern`);
      saveNameButton.addEventListener('click', () => {
        const previousName = player.name;
        if (!game.setPlayerName(index, input.value)) {
          showToast('Der Name darf nicht leer sein.');
          playerNameDrafts[index] = previousName;
          input.value = previousName;
          return;
        }
        playerNameDrafts[index] = game.state.players[index].name;
        game.addLog(`${previousName} heißt jetzt ${game.state.players[index].name}.`);
        renderAll();
        showToast('Name gespeichert.');
      });
      const picture = profilePictures[index];
      if (picture) {
        const avatar = makeElement('img', 'player-avatar');
        avatar.src = picture;
        avatar.alt = `Profilbild von ${player.name}`;
        top.append(avatar);
      } else {
        top.append(makeElement('span', 'player-dot'));
      }
      top.append(input);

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

      card.append(top, saveNameButton, hearts, meta);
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
    if (game.state.pendingAction === 'cheese') {
      if (cheeseAnimating) {
        elements.status.textContent = 'Käse wird bewegt…';
      } else if (cheeseSourceIndex === null) {
        elements.status.textContent = 'Käsefeld anklicken.';
      } else {
        elements.status.textContent = 'Leeres Feld anklicken.';
      }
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
    elements.skipCheese.hidden = game.state.pendingAction !== 'cheese';
    elements.skipCheese.disabled = cheeseAnimating;
    elements.resetCheese.hidden = game.state.pendingAction !== 'cheese' || cheeseSourceIndex === null;
    elements.resetCheese.disabled = cheeseAnimating;
  }

  function scheduleBotTurn(delay = 800) {
    if (
      !botMode ||
      game.state.phase !== 'playing' ||
      game.state.activePlayer !== botPlayerIndex ||
      cheeseAnimating
    ) {
      return;
    }
    if (botTimer) return;
    botTimer = setTimeout(() => {
      botTimer = null;
      runBotTurn();
    }, delay);
  }

  function chooseBotPlusChoice() {
    return choosePlusChoice(botLevel);
  }

  function chooseBotCheeseMove() {
    return chooseCheeseMove(game, botPlayerIndex, botLevel);
  }

  function runBotTurn() {
    if (!botMode || game.state.phase !== 'playing' || game.state.activePlayer !== botPlayerIndex) {
      return;
    }

    if (game.state.pendingAction === 'plus') {
      const choice = chooseBotPlusChoice();
      game.armPlus(choice);
      renderAll();
      return;
    }

    if (game.state.pendingAction === 'cheese') {
      const move = chooseBotCheeseMove();
      if (!move) {
        game.skipCheeseSelection();
        renderAll();
        return;
      }

      const { sourceIndex, targetIndex } = move;
      cheeseAnimating = true;
      cheeseSourceIndex = sourceIndex;
      renderAll();
      animateCheeseMove(sourceIndex, targetIndex, () => {
        cheeseAnimating = false;
        const result = game.relocateCheese(sourceIndex, targetIndex);
        if (!result.ok) {
          game.skipCheeseSelection();
        }
        cheeseSourceIndex = null;
        renderAll();
      });
      return;
    }

    const result = game.roll();
    renderAll();
    if (result.gameOver) {
      showGameOver();
    }
  }

  function startNewGame() {
    clearTimeout(rotationTimer);
    clearTimeout(cheeseTimer);
    clearTimeout(botTimer);
    botTimer = null;
    botMode = elements.modeSelect.value === 'bot';
    botLevel = botMode ? Number(elements.botLevelSelect.value) : 1;
    cheeseAnimating = false;
    cheeseSourceIndex = null;
    game.reset();
    game.state.players[0].name = 'Greg';
    game.state.players[1].name = 'Rupert';
    previousLives = [START_LIVES, START_LIVES];

    if (botMode) {
      const choice = elements.colorSelect.value;
      humanColor = choice === 'random' ? (Math.random() < 0.5 ? 'red' : 'blue') : choice;
      humanPlayerIndex = humanColor === 'red' ? 0 : 1;
      botPlayerIndex = 1 - humanPlayerIndex;
      game.state.rotateBoard = shouldRotate('bot', settings);
      game.state.rotation = humanColor === 'blue' ? 180 : 0;
      game.state.players[botPlayerIndex].name = 'Bot';
    } else {
      humanColor = 'red';
      humanPlayerIndex = 0;
      botPlayerIndex = 1;
      game.state.rotateBoard = shouldRotate('pvp', settings);
    }

    playerNameDrafts = game.state.players.map((player) => player.name);
    closeModal();
    closeSettings();
    renderAll();
    showToast(botMode ? `Bot-Level ${botLevel}: Du bist ${humanColor}` : '2-Spieler-Modus');
  }

  function renderAll(displayRotation) {
    renderBoard(displayRotation);
    renderPlayers();
    renderLives();
    renderDice();
    renderStatus();
    renderLog();
    updateButtons();
    scheduleBotTurn();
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
      cheeseSourceIndex = null;
      renderAll();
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

  function selectCheeseSource(index) {
    if (cheeseAnimating) return;
    cheeseSourceIndex = cheeseSourceIndex === index ? null : index;
    renderAll();
  }

  function animateCheeseMove(sourceIndex, targetIndex, onComplete) {
    const source = game.state.fields[sourceIndex];
    const target = game.state.fields[targetIndex];
    const marker = makeElement('div', 'cheese-marker', '🧀');
    marker.style.left = `${source.x}%`;
    marker.style.top = `${source.y}%`;
    elements.rotor.append(marker);
    marker.offsetWidth;
    marker.style.left = `${target.x}%`;
    marker.style.top = `${target.y}%`;
    clearTimeout(cheeseTimer);
    cheeseTimer = setTimeout(() => {
      marker.remove();
      onComplete();
    }, 650);
  }

  function selectCheeseTarget(index) {
    if (cheeseAnimating || cheeseSourceIndex === null) return;
    const sourceIndex = cheeseSourceIndex;
    const previousRotation = game.state.rotation;
    cheeseAnimating = true;
    renderAll();
    animateCheeseMove(sourceIndex, index, () => {
      cheeseAnimating = false;
      const result = game.relocateCheese(sourceIndex, index);
      if (!result.ok) {
        showToast(result.error);
        renderAll();
        return;
      }
      cheeseSourceIndex = null;
      animateRotation(previousRotation);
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
          onClick: () => startNewGame()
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
      cheeseSourceIndex = null;
      renderAll();
      return;
    }
    animateRotation(previousRotation, result.gameOver ? showGameOver : undefined);
  });

  elements.resetCheese.addEventListener('click', () => {
    if (cheeseAnimating) return;
    cheeseSourceIndex = null;
    renderAll();
  });

  elements.skipCheese.addEventListener('click', () => {
    if (cheeseAnimating) return;
    const previousRotation = game.state.rotation;
    const result = game.skipCheeseSelection();
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    cheeseSourceIndex = null;
    animateRotation(previousRotation);
  });

  elements.newGame.addEventListener('click', () => {
    if (!window.confirm('Neues Spiel starten?')) {
      return;
    }
    startNewGame();
  });

  elements.modeSelect.addEventListener('change', () => {
    const isBot = elements.modeSelect.value === 'bot';
    elements.colorSelectLabel.hidden = !isBot;
    elements.botLevelLabel.hidden = !isBot;
  });

  elements.settingsOpen.addEventListener('click', openSettings);
  elements.settingsClose.addEventListener('click', closeSettings);
  elements.settingsDone.addEventListener('click', closeSettings);
  elements.settingsReset.addEventListener('click', resetSettings);
  [elements.textSizeSelect, elements.uiSizeSelect, elements.rotatePvpInput, elements.rotateBotInput, elements.highlightCheeseInput]
    .forEach((control) => control.addEventListener('change', handleSettingsChange));
  elements.profileInputs.forEach((input, index) => {
    input.addEventListener('change', (event) => handleProfileUpload(index, event));
  });
  elements.profileRemoveButtons.forEach((button, index) => {
    button.addEventListener('click', () => removeProfilePicture(index));
  });
  elements.settingsModal.addEventListener('click', (event) => {
    if (event.target === elements.settingsModal) closeSettings();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.settingsModal.hidden) closeSettings();
  });

  applySettings();
  syncSettingsControls();
  renderAll();
})();
