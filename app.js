(() => {
  'use strict';

  const { NeonGame, MAX_LIVES, START_LIVES, MAX_EXTRA_HEARTS, DIRECTIONS } = window.NeonGame;
  const { choosePlusChoice, chooseCheeseMove } = window.NeonBot;
  const { DEFAULT_SETTINGS, normalizeSettings, shouldRotate, normalizeProfilePictures } = window.NeonSettings;
  const i18n = window.NeonI18n;
  const Achievements = window.NeonAchievements;
  const game = new NeonGame();
  const elements = {
    appShell: document.getElementById('app-shell'),
    menuPlay: document.getElementById('menu-play'),
    menuAchievements: document.getElementById('menu-achievements'),
    menuRules: document.getElementById('menu-rules'),
    menuSettings: document.getElementById('menu-settings'),
    menuCredits: document.getElementById('menu-credits'),
    rotor: document.getElementById('board-rotor'),
    rotationBadge: document.getElementById('rotation-badge'),
    boardTurn: document.getElementById('board-turn'),
    boardRotation: document.getElementById('board-rotation'),
    livesTop: document.getElementById('lives-top'),
    livesBottom: document.getElementById('lives-bottom'),
    achievementOverall: document.getElementById('achievement-overall'),
    achievementsMenu: document.getElementById('achievements-menu'),
    achievementsContent: document.getElementById('achievements-content'),
    achievementTabBots: document.getElementById('achievement-tab-bots'),
    achievementTabRewards: document.getElementById('achievement-tab-rewards'),
    achievementBotsPanel: document.getElementById('achievement-bots-panel'),
    achievementRewardsPanel: document.getElementById('achievement-rewards-panel'),
    botAchievements: document.getElementById('bot-achievements'),
    longGameAchievements: document.getElementById('long-game-achievements'),
    rewardCategories: document.getElementById('reward-categories'),
    rewardPanel: document.getElementById('reward-panel'),
    rewardList: document.getElementById('reward-list'),
    rewardDetail: document.getElementById('reward-detail'),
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
    settingsDiceSkinsOpen: document.getElementById('open-dice-skins'),
    creditsModal: document.getElementById('credits-modal'),
    creditsClose: document.getElementById('close-credits'),
    textSizeSelect: document.getElementById('setting-text-size'),
    uiSizeSelect: document.getElementById('setting-ui-size'),
    languageSelect: document.getElementById('setting-language'),
    languageFlag: document.getElementById('language-flag'),
    rotatePvpInput: document.getElementById('setting-rotate-pvp'),
    rotateBotInput: document.getElementById('setting-rotate-bot'),
    highlightCheeseInput: document.getElementById('setting-highlight-cheese'),
    boardEditorStage: document.getElementById('board-editor-stage'),
    boardEditorFields: document.getElementById('board-editor-fields'),
    editorDiceControl: document.getElementById('editor-dice-control'),
    editorDice: document.getElementById('editor-dice'),
    editorDiceResize: document.getElementById('editor-dice-resize'),
    editorDiceRotate: document.getElementById('editor-dice-rotate'),
    editorSkipControl: document.getElementById('editor-skip-control'),
    editorSkip: document.getElementById('editor-skip'),
    editorSkipResize: document.getElementById('editor-skip-resize'),
    editorSkipRotate: document.getElementById('editor-skip-rotate'),
    glowSettings: document.getElementById('glow-settings'),
    diceGlowColorInput: document.getElementById('setting-dice-glow-color'),
    diceGlowIntensitySelect: document.getElementById('setting-dice-glow-intensity'),
    profileInputs: [0, 1].map((index) => document.getElementById(`profile-input-${index}`)),
    profileFileStatuses: [0, 1].map((index) => document.getElementById(`profile-file-status-${index}`)),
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
    rulesMenu: document.getElementById('rules-menu'),
    rulesContent: document.getElementById('rules-content'),
    rulesTemplate: document.getElementById('rules-template'),
    toast: document.getElementById('toast'),
    achievementBanner: document.getElementById('achievement-banner'),
    achievementBannerTitle: document.getElementById('achievement-banner-title'),
    achievementBannerMessage: document.getElementById('achievement-banner-message'),
    achievementBannerClose: document.getElementById('achievement-banner-close'),
    achievementBannerLink: document.getElementById('achievement-banner-link')
  };
  let toastTimer;
  let achievementBannerTimer;
  let achievementBannerQueue = [];
  let achievementBannerActive = false;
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
  let selectedBotId = 1;
  let botGameStartedAt = null;
  let winRecorded = false;
  let gameRecorded = false;
  let activeAchievementTab = 'bots';
  let activeRewardCategory = 'playerEffect';
  let detailedRewardId = null;
  let detailedDiceSkinId = null;
  let achievementsInitialized = false;
  let settingsInitialized = false;
  let boardEditorDrag = null;
  let rulesLoaded = false;
  const SETTINGS_STORAGE_KEY = 'hexwander-settings-v1';
  const PROFILE_STORAGE_KEY = 'hexwander-profile-pictures-v1';
  const ACHIEVEMENT_STORAGE_KEY = 'hexwander-achievements-v1';
  const PLAYER_NAMES_STORAGE_KEY = 'hexwander-player-names-v1';
  const DEFAULT_PLAYER_NAMES = Object.freeze(['Greg', 'Rupert']);
  const MAX_PROFILE_IMAGE_BYTES = 1024 * 1024;
  const REWARD_CATEGORY_INFO = {
    playerEffect: { label: 'rewardPlayerEffects', icon: '✨' },
    background: { label: 'rewardBackgrounds', icon: '🎨' },
    plusSkin: { label: 'rewardPlusFields', icon: '+' },
    heartSkin: { label: 'rewardHeartFields', icon: '♥' },
    cheeseSkin: { label: 'rewardCheeseFields', icon: '🧀' },
    diceSkin: { label: 'diceSkins', icon: '🎲' }
  };
  let settings = loadSettings();
  let achievementProgress = loadAchievementProgress();
  game.setTranslator((key, vars) => i18n.t(settings.language, key, vars));
  let savedPlayerNames = loadPlayerNames();
  game.state = game.createState(savedPlayerNames);
  let profilePictures = loadProfilePictures();
  let playerNameDrafts = game.state.players.map((player) => player.name);

  function t(key, vars) {
    return i18n.t(settings.language, key, vars);
  }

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

  function loadPlayerNames() {
    const stored = readStoredJson(PLAYER_NAMES_STORAGE_KEY, []);
    const values = Array.isArray(stored) ? stored : [];
    return DEFAULT_PLAYER_NAMES.map((fallback, index) => {
      const value = typeof values[index] === 'string' ? values[index].trim().slice(0, 16) : '';
      return value || fallback;
    });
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

  function persistPlayerNames() {
    try {
      window.localStorage.setItem(PLAYER_NAMES_STORAGE_KEY, JSON.stringify(savedPlayerNames));
      return true;
    } catch {
      return false;
    }
  }

  function loadAchievementProgress() {
    return Achievements.normalizeSelections(
      Achievements.normalizeProgress(readStoredJson(ACHIEVEMENT_STORAGE_KEY, {}))
    );
  }

  function persistAchievementProgress() {
    try {
      window.localStorage.setItem(ACHIEVEMENT_STORAGE_KEY, JSON.stringify(achievementProgress));
      return true;
    } catch {
      return false;
    }
  }

  function applyCosmetics() {
    const variableNames = {
      background: 'background',
      playerEffect: 'effect',
      cheeseSkin: 'cheese',
      heartSkin: 'heart',
      plusSkin: 'plus'
    };
    const style = document.documentElement.style;
    const setVariable = (name, value) => {
      if (typeof style.setProperty === 'function') style.setProperty(name, value);
      else style[name] = value;
    };
    Object.entries(achievementProgress.selected).forEach(([category, value]) => {
      document.documentElement.dataset[category] = value;
      const reward = Achievements.getRewardById(value);
      if (!reward) return;
      const prefix = `--reward-${variableNames[category]}`;
      setVariable(`${prefix}-color`, reward.color || 'var(--cyan)');
      setVariable(`${prefix}-${category === 'background' ? 'base' : 'background'}`, reward.background || '#05030f');
    });
  }

  function setRootVariable(name, value) {
    const style = document.documentElement.style;
    if (typeof style.setProperty === 'function') style.setProperty(name, value);
    else style[name] = value;
  }

  function glowShadow(color, intensity) {
    const match = /^#([0-9a-f]{6})$/i.exec(color);
    if (!match) return `rgba(0, 246, 255, ${intensity})`;
    const value = Number.parseInt(match[1], 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return `rgba(${red}, ${green}, ${blue}, ${intensity})`;
  }

  function applyControlGeometry() {
    setRootVariable('--dice-x', `${settings.diceX}%`);
    setRootVariable('--dice-y', `${settings.diceY}%`);
    setRootVariable('--dice-scale', String(settings.diceScale));
    setRootVariable('--dice-rotation', `${settings.diceRotation}deg`);
    setRootVariable('--board-button-x', `${settings.boardButtonX}%`);
    setRootVariable('--board-button-y', `${settings.boardButtonY}%`);
    setRootVariable('--board-button-scale', String(settings.boardButtonScale));
    setRootVariable('--board-button-rotation', `${settings.boardButtonRotation}deg`);
  }

  function applySettings() {
    if (!Achievements.isDiceSkinUnlocked(achievementProgress, settings.diceSkin)) {
      settings.diceSkin = 'standard';
    }
    document.documentElement.dataset.textSize = settings.textSize;
    document.documentElement.dataset.uiSize = settings.uiSize;
    document.documentElement.dataset.diceSkin = settings.diceSkin;
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    applyControlGeometry();
    setRootVariable('--dice-glow-color', settings.diceGlowColor);
    setRootVariable('--dice-glow-shadow', glowShadow(settings.diceGlowColor, settings.diceGlowIntensity));
    setRootVariable('--dice-glow-size', `${8 + settings.diceGlowIntensity * 24}px`);
    i18n.applyTranslations(document, settings.language);
    elements.languageFlag.textContent = i18n.getLanguage(settings.language).flag;
    if (botMode) {
      const bot = Achievements.getBotById(selectedBotId) || Achievements.BOTS[0];
      game.state.players[botPlayerIndex].name = bot.name;
      playerNameDrafts[botPlayerIndex] = bot.name;
    }
    game.state.rotateBoard = shouldRotate(botMode ? 'bot' : 'pvp', settings);
    applyCosmetics();
    if (settingsInitialized) renderBoardEditor();
  }

  function updateProfilePreviews() {
    elements.profilePreviews.forEach((preview, index) => {
      const picture = profilePictures[index];
      const removeButton = elements.profileRemoveButtons[index];
      const fileStatus = elements.profileFileStatuses[index];
      if (fileStatus) fileStatus.hidden = Boolean(picture);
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
    settingsInitialized = true;
    elements.textSizeSelect.value = settings.textSize;
    elements.uiSizeSelect.value = settings.uiSize;
    elements.languageSelect.value = settings.language;
    elements.languageFlag.textContent = i18n.getLanguage(settings.language).flag;
    elements.rotatePvpInput.checked = settings.rotatePvp;
    elements.rotateBotInput.checked = settings.rotateBot;
    elements.highlightCheeseInput.checked = settings.highlightCheese;
    renderBoardEditor();
    renderBotOptions();
    updateProfilePreviews();
  }

  function openSettings() {
    closeOtherMenus('settings');
    syncSettingsControls();
    elements.settingsModal.hidden = false;
    syncMenuState();
  }

  function closeSettings() {
    elements.settingsModal.hidden = true;
    syncMenuState();
  }

  function openCredits() {
    closeOtherMenus('credits');
    elements.creditsModal.hidden = false;
    syncMenuState();
  }

  function closeCredits() {
    elements.creditsModal.hidden = true;
    syncMenuState();
  }

  function handleSettingsChange() {
    const previousLanguage = settings.language;
    settings = normalizeSettings({
      ...settings,
      textSize: elements.textSizeSelect.value,
      uiSize: elements.uiSizeSelect.value,
      language: elements.languageSelect.value,
      rotatePvp: elements.rotatePvpInput.checked,
      rotateBot: elements.rotateBotInput.checked,
      highlightCheese: elements.highlightCheeseInput.checked
    });
    applySettings();
    if (previousLanguage !== settings.language) {
      renderAll();
      renderAchievements();
    } else {
      renderBoard();
    }
    if (!persistSettings()) {
      showToast(t('settingsSaveError'));
    }
  }

  function handleGlowSettingsChange() {
    settings = normalizeSettings({
      ...settings,
      diceGlowColor: elements.diceGlowColorInput.value,
      diceGlowIntensity: Number(elements.diceGlowIntensitySelect.value)
    });
    applySettings();
    if (!persistSettings()) showToast(t('settingsSaveError'));
    if (achievementsInitialized && elements.achievementsMenu.open && activeRewardCategory === 'diceSkin') {
      renderDiceSkinGrid();
      const skin = Achievements.getDiceSkinById(detailedDiceSkinId);
      if (skin) renderDiceSkinDetail(skin);
    }
  }

  function resetSettings() {
    settings = normalizeSettings(DEFAULT_SETTINGS);
    applySettings();
    syncSettingsControls();
    renderAll();
    renderAchievements();
    showToast(persistSettings() ? t('settingsReset') : t('settingsResetSession'));
  }

  function refreshProfilePictures() {
    updateProfilePreviews();
    renderBoard();
    renderPlayers();
    renderLives();
  }

  function renderBotOptions() {
    if (!Achievements.isBotUnlocked(achievementProgress, selectedBotId)) selectedBotId = 1;
    elements.botLevelSelect.replaceChildren();
    Achievements.BOTS.forEach((bot) => {
      const unlocked = Achievements.isBotUnlocked(achievementProgress, bot.id);
      const option = makeElement(
        'option',
        '',
        `${bot.id} – ${bot.name} · L${bot.level}${unlocked ? '' : ' 🔒'}`
      );
      option.value = String(bot.id);
      option.disabled = !unlocked;
      elements.botLevelSelect.append(option);
    });
    elements.botLevelSelect.value = String(selectedBotId);
  }

  function updateAchievementBadge() {
    elements.achievementOverall.textContent = `${Achievements.getOverallPercent(achievementProgress)}%`;
  }

  function showAchievementTab(tab) {
    const tabs = [
      { name: 'bots', button: elements.achievementTabBots, panel: elements.achievementBotsPanel },
      { name: 'rewards', button: elements.achievementTabRewards, panel: elements.achievementRewardsPanel }
    ];
    activeAchievementTab = tabs.some((item) => item.name === tab) ? tab : 'bots';
    tabs.forEach((item) => {
      const active = item.name === activeAchievementTab;
      item.button.classList.toggle('achievement-tab--active', active);
      item.button.setAttribute('aria-selected', String(active));
      item.panel.hidden = !active;
    });
  }

  function openDiceSkins() {
    activeAchievementTab = 'rewards';
    activeRewardCategory = 'diceSkin';
    detailedRewardId = null;
    detailedDiceSkinId = null;
    elements.rewardDetail.hidden = true;
    openAchievements();
    showAchievementTab('rewards');
    renderRewardCategories();
    renderRewardGrid();
  }

  function renderLongGameAchievements() {
    elements.longGameAchievements.replaceChildren();
    Achievements.getLongGameAchievements(achievementProgress).forEach((achievement) => {
      const info = REWARD_CATEGORY_INFO[achievement.category];
      const card = makeElement('article', `achievement-bot${achievement.unlocked ? '' : ' achievement-bot--locked'}`);
      const heading = makeElement('div', 'achievement-bot__heading');
      heading.append(
        makeElement('strong', '', `${info.icon} ${t(info.label)}`),
        makeElement('span', 'achievement-status', achievement.unlocked ? '✓' : '🔒')
      );
      card.append(
        heading,
        makeElement('small', '', t('turnNumber', { number: achievement.turns })),
        makeElement('span', 'achievement-percent', `${achievement.current}/${achievement.turns}`)
      );
      elements.longGameAchievements.append(card);
    });
  }

  function renderAchievements() {
    updateAchievementBadge();
    if (!achievementsInitialized || !elements.achievementsMenu.open) return;
    elements.botAchievements.replaceChildren();
    Achievements.BOTS.forEach((bot) => {
      const progress = Achievements.getBotProgress(achievementProgress, bot.id);
      const card = makeElement('article', `achievement-bot${progress.unlocked ? '' : ' achievement-bot--locked'}`);
      const heading = makeElement('div', 'achievement-bot__heading');
      heading.append(
        makeElement('strong', '', `${bot.id}. ${bot.name}`),
        makeElement('span', 'achievement-status', progress.unlocked ? '✓' : '🔒')
      );
      card.append(heading);
      Achievements.COLORS.forEach((color) => {
        const count = progress[color];
        const row = makeElement('div', 'achievement-color');
        const track = makeElement('span', 'achievement-track');
        const fill = makeElement('span', 'achievement-fill');
        fill.style.width = `${Math.min(100, (count / Achievements.WINS_REQUIRED) * 100)}%`;
        track.append(fill);
        row.append(
          makeElement('span', 'achievement-color__label', t(color)),
          track,
          makeElement('span', 'achievement-count', `${Math.min(count, Achievements.WINS_REQUIRED)}/${Achievements.WINS_REQUIRED}`)
        );
        card.append(row);
      });
      card.append(makeElement('span', 'achievement-percent', `${progress.percent}%`));
      elements.botAchievements.append(card);
    });

    renderLongGameAchievements();
    renderRewardCategories();
    renderRewardGrid();
    if (activeRewardCategory === 'diceSkin') {
      const detailedSkin = Achievements.getDiceSkinById(detailedDiceSkinId);
      if (detailedSkin) renderDiceSkinDetail(detailedSkin);
      else elements.rewardDetail.hidden = true;
    } else {
      const detailedReward = Achievements.getRewardById(detailedRewardId);
      if (detailedReward) renderRewardDetail(detailedReward);
      else elements.rewardDetail.hidden = true;
    }
    showAchievementTab(activeAchievementTab);
  }

  function syncMenuState() {
    const achievementsOpen = Boolean(elements.achievementsMenu.open);
    const rulesOpen = Boolean(elements.rulesMenu.open);
    const settingsVisible = !elements.settingsModal.hidden;
    const creditsVisible = !elements.creditsModal.hidden;
    const activeMenu = settingsVisible ? 'settings' : creditsVisible ? 'credits' : achievementsOpen ? 'achievements' : rulesOpen ? 'rules' : 'play';
    elements.appShell.classList.toggle('menu-open', activeMenu !== 'play');
    elements.appShell.dataset.activeMenu = activeMenu;
    elements.menuPlay.classList.toggle('menu-rail__button--active', activeMenu === 'play');
    elements.menuAchievements.classList.toggle('menu-rail__button--active', activeMenu === 'achievements');
    elements.menuRules.classList.toggle('menu-rail__button--active', activeMenu === 'rules');
    elements.menuSettings.classList.toggle('menu-rail__button--active', activeMenu === 'settings');
    elements.menuCredits.classList.toggle('menu-rail__button--active', activeMenu === 'credits');
    elements.menuPlay.setAttribute('aria-pressed', String(activeMenu === 'play'));
    elements.menuAchievements.setAttribute('aria-pressed', String(activeMenu === 'achievements'));
    elements.menuRules.setAttribute('aria-pressed', String(activeMenu === 'rules'));
    elements.menuSettings.setAttribute('aria-pressed', String(activeMenu === 'settings'));
    elements.menuCredits.setAttribute('aria-pressed', String(activeMenu === 'credits'));
  }

  function closeOtherMenus(except) {
    const closeAchievements = except !== 'achievements' && elements.achievementsMenu.open;
    const closeRules = except !== 'rules' && elements.rulesMenu.open;
    if (except !== 'achievements') elements.achievementsMenu.open = false;
    if (except !== 'rules') elements.rulesMenu.open = false;
    if (except !== 'settings') elements.settingsModal.hidden = true;
    if (except !== 'credits') elements.creditsModal.hidden = true;
    if (closeAchievements) handleAchievementsToggle();
    if (closeRules) handleRulesToggle();
  }

  function handleAchievementsToggle() {
    const open = Boolean(elements.achievementsMenu.open);
    const wasHidden = elements.achievementsContent.hidden;
    elements.achievementsContent.hidden = !open;
    if (!open) {
      syncMenuState();
      return;
    }
    if (!achievementsInitialized || wasHidden) {
      achievementsInitialized = true;
      renderAchievements();
    }
    syncMenuState();
  }

  function handleRulesToggle() {
    if (elements.rulesMenu.open) loadRules();
    syncMenuState();
  }

  function toggleSideMenu(menu) {
    const menuName = menu === elements.achievementsMenu ? 'achievements' : 'rules';
    const open = !menu.open;
    closeOtherMenus(menuName);
    menu.open = open;
    if (menuName === 'achievements') handleAchievementsToggle();
    else handleRulesToggle();
    syncMenuState();
  }

  function openAchievements() {
    closeOtherMenus('achievements');
    elements.achievementsMenu.open = true;
    handleAchievementsToggle();
    syncMenuState();
  }

  function showGame() {
    closeOtherMenus('play');
    syncMenuState();
    if (typeof elements.roll.focus === 'function') elements.roll.focus();
  }

  function selectRewardCategory(category) {
    activeRewardCategory = category;
    detailedRewardId = null;
    detailedDiceSkinId = null;
    elements.rewardDetail.hidden = true;
    renderRewardCategories();
    renderRewardGrid();
  }

  function renderRewardCategories() {
    elements.rewardCategories.replaceChildren();
    Achievements.CATEGORY_ORDER.forEach((category) => {
      const info = REWARD_CATEGORY_INFO[category];
      const active = activeRewardCategory === category;
      const button = makeElement('button', `reward-category${active ? ' reward-category--active' : ''}`, `${info.icon} ${t(info.label)}`);
      button.id = `reward-tab-${category}`;
      button.type = 'button';
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(active));
      button.setAttribute('aria-controls', 'reward-panel');
      button.setAttribute('tabindex', active ? '0' : '-1');
      button.addEventListener('click', () => selectRewardCategory(category));
      button.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const currentIndex = Achievements.CATEGORY_ORDER.indexOf(activeRewardCategory);
        let nextIndex = currentIndex;
        if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + Achievements.CATEGORY_ORDER.length) % Achievements.CATEGORY_ORDER.length;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % Achievements.CATEGORY_ORDER.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = Achievements.CATEGORY_ORDER.length - 1;
        selectRewardCategory(Achievements.CATEGORY_ORDER[nextIndex]);
        const nextButton = elements.rewardCategories.children[nextIndex];
        if (nextButton && typeof nextButton.focus === 'function') nextButton.focus();
      });
      elements.rewardCategories.append(button);
    });
    elements.rewardPanel.setAttribute('aria-labelledby', `reward-tab-${activeRewardCategory}`);
    elements.rewardPanel.removeAttribute('aria-label');
  }

  function renderRewardGrid() {
    if (activeRewardCategory === 'diceSkin') {
      renderDiceSkinGrid();
      return;
    }
    elements.glowSettings.hidden = true;
    const unlockedRewards = Achievements.getUnlockedRewards(achievementProgress);
    elements.rewardList.replaceChildren();
    Achievements.REWARDS
      .filter((reward) => reward.category === activeRewardCategory)
      .forEach((reward) => {
        const unlocked = unlockedRewards.includes(reward.id);
        const selected = achievementProgress.selected[reward.category] === reward.id;
        const card = makeElement(
          'button',
          `reward-card${unlocked ? '' : ' reward-card--locked'}${selected ? ' reward-card--selected' : ''}${detailedRewardId === reward.id ? ' reward-card--details' : ''}`
        );
        card.type = 'button';
        card.setAttribute('aria-label', unlocked ? reward.name : `??? · ${t('lockedReward')}`);
        const preview = makeElement('span', 'reward-card__preview', unlocked ? reward.icon : '?');
        preview.style.color = unlocked ? reward.color : 'var(--muted)';
        const info = makeElement('span', 'reward-card__info');
        info.append(
          makeElement('strong', '', unlocked ? reward.name : '???'),
          makeElement('small', '', unlocked ? (selected ? '✓' : '✓') : '🔒')
        );
        card.append(preview, info);
        card.addEventListener('click', () => showRewardDetails(reward));
        elements.rewardList.append(card);
      });
  }

  function renderRewardDetail(reward) {
    const unlocked = Achievements.getUnlockedRewards(achievementProgress).includes(reward.id);
    const bot = Achievements.getBotById(reward.botId);
    const wins = bot ? achievementProgress.wins[bot.id] : { red: 0, blue: 0 };
    const requirements = [];
    if (reward.red) requirements.push(`${Math.min(wins.red, reward.red)}/${reward.red} ${t('red')}`);
    if (reward.blue) requirements.push(`${Math.min(wins.blue, reward.blue)}/${reward.blue} ${t('blue')}`);
    if (reward.streakColor && reward.streak) {
      const best = achievementProgress.bestStreaks[reward.botId][reward.streakColor];
      requirements.push(`${Math.min(best, reward.streak)}/${reward.streak} ${t(reward.streakColor)} ${t('inRow')}`);
    }
    const requirement = reward.botId === 0
      ? t('normal')
      : `Bot ${reward.botId}${requirements.length ? ` · ${requirements.join(' · ')}` : ''}`;
    const longGameThreshold = Achievements.CATEGORY_TURNS[reward.category];
    const longGameProgress = reward.botId > 0
      ? `${t('longGameTitle')}: ${Math.min(achievementProgress.bestGameTurns, longGameThreshold)}/${longGameThreshold} · ${t('turnNumber', { number: longGameThreshold })}`
      : '';
    const heading = makeElement('div', 'reward-detail__heading');
    heading.append(
      makeElement('strong', '', unlocked ? `${reward.icon} ${reward.name}` : '???'),
      makeElement('span', '', unlocked ? '✓' : '🔒')
    );
    const preview = makeElement('div', 'reward-detail__preview', unlocked ? reward.icon : '?');
    preview.style.color = unlocked ? reward.color : 'var(--muted)';
    const info = makeElement(
      'p',
      'reward-detail__info',
      `${REWARD_CATEGORY_INFO[reward.category].label ? t(REWARD_CATEGORY_INFO[reward.category].label) : reward.category} · ${requirement}`
    );
    const details = [heading, preview, info];
    if (longGameProgress) details.push(makeElement('p', 'reward-detail__info', longGameProgress));
    elements.rewardDetail.replaceChildren(...details);
    if (unlocked) {
      const selected = achievementProgress.selected[reward.category] === reward.id;
      const button = makeElement('button', 'button button--small button--primary', selected ? `✓ ${t('done')}` : `✓ ${reward.name}`);
      button.type = 'button';
      button.disabled = selected;
      button.addEventListener('click', () => selectCosmetic(reward));
      elements.rewardDetail.append(button);
    }
    elements.rewardDetail.hidden = false;
  }

  function showRewardDetails(reward) {
    detailedRewardId = reward.id;
    renderRewardDetail(reward);
    renderRewardGrid();
  }

  function selectCosmetic(reward) {
    const next = Achievements.selectReward(achievementProgress, reward.id);
    if (next.selected[reward.category] !== reward.id) return;
    achievementProgress = next;
    persistAchievementProgress();
    applyCosmetics();
    renderAchievements();
    showToast(`${reward.name} ✓`);
  }

  function recordLongGameIfNeeded() {
    if (gameRecorded || game.state.phase !== 'gameover') return;
    gameRecorded = true;
    const result = Achievements.recordGame(achievementProgress, game.state.turn);
    achievementProgress = result.progress;
    persistAchievementProgress();
    applyCosmetics();
    renderAchievements();
    result.newAchievements.forEach((achievement) => {
      const info = REWARD_CATEGORY_INFO[achievement.category];
      showAchievementBanner(`${info.icon} ${t(info.label)} · ${t('turnNumber', { number: achievement.turns })}`);
    });
  }

  function recordHumanWinIfNeeded() {
    if (winRecorded || game.state.phase !== 'gameover') return;
    winRecorded = true;
    if (!botMode) return;
    if (game.state.winner !== humanPlayerIndex) {
      achievementProgress = Achievements.recordLoss(achievementProgress);
      botGameStartedAt = null;
      persistAchievementProgress();
      renderAchievements();
      return;
    }
    const elapsedMs = botGameStartedAt === null ? null : Date.now() - botGameStartedAt;
    const result = Achievements.recordWin(achievementProgress, selectedBotId, humanColor, { elapsedMs });
    botGameStartedAt = null;
    achievementProgress = result.progress;
    persistAchievementProgress();
    applyCosmetics();
    renderAchievements();
    if (settingsInitialized) renderBotOptions();
    const unlocks = [
      ...result.newBots.map((bot) => bot.name),
      ...result.newRewards.map((reward) => reward.name),
      ...result.newDiceSkins.map((skin) => diceSkinName(skin))
    ];
    unlocks.forEach((name) => showAchievementBanner(name));
  }

  function handleProfileUpload(index, event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast(t('profileTypeError'));
      event.target.value = '';
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      showToast(t('profileSizeError'));
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      const [picture] = normalizeProfilePictures([reader.result]);
      if (!picture) {
        showToast(t('profileReadError'));
        return;
      }
      profilePictures[index] = picture;
      const stored = persistProfilePictures();
      refreshProfilePictures();
      showToast(stored ? t('profileSaved') : t('profileSavedSession'));
    });
    reader.addEventListener('error', () => showToast(t('profileReadError')));
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function removeProfilePicture(index) {
    profilePictures[index] = null;
    const stored = persistProfilePictures();
    elements.profileInputs[index].value = '';
    refreshProfilePictures();
    showToast(stored ? t('profileRemoved') : t('profileRemovedSession'));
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
    if (field.type === 'start') return t(field.startPlayer === 0 ? 'startRed' : 'startBlue');
    if (field.type === 'heart') return t('heart');
    if (field.type === 'cheese') return t('cheese');
    if (field.type === 'plus') return field.armed ? t('later') : '+';
    return '';
  }

  function fieldTitle(field) {
    const names = {
      start: t(field.startPlayer === 0 ? 'startRedTitle' : 'startBlueTitle'),
      normal: t('normalField'),
      heart: t('heartField'),
      cheese: t('cheeseField'),
      plus: t('plusField')
    };
    let title = t('fieldTitle', {
      row: field.row + 1,
      column: field.col + 1,
      type: names[field.type]
    });
    if (field.type === 'plus' && field.armed) {
      title += t('fieldArmedTitle', { type: t(field.armed === 'heart' ? 'heartField' : 'cheeseField') });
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
    elements.boardRotation.textContent = t('rotationValue', { degrees: displayRotation });
    elements.boardTurn.textContent =
      game.state.phase === 'gameover'
        ? t('winnerText', { name: game.state.players[game.state.winner].name })
        : t('playerTurnText', { name: game.activePlayer.name });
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
      input.setAttribute('aria-label', t('playerNameLabel', { number: index + 1 }));
      input.addEventListener('input', () => {
        playerNameDrafts[index] = input.value;
      });
      const saveNameButton = makeElement('button', 'button button--ghost button--small player-name-save', t('saveName'));
      saveNameButton.type = 'button';
      saveNameButton.disabled = isBotPlayer;
      saveNameButton.setAttribute('aria-label', t('saveNameLabel', { number: index + 1 }));
      saveNameButton.addEventListener('click', () => {
        const previousName = player.name;
        if (!game.setPlayerName(index, input.value)) {
          showToast(t('nameEmptyError'));
          playerNameDrafts[index] = previousName;
          input.value = previousName;
          return;
        }
        playerNameDrafts[index] = game.state.players[index].name;
        savedPlayerNames[index] = game.state.players[index].name;
        const namesPersisted = persistPlayerNames();
        game.addLog('nameChanged', { previousName, name: game.state.players[index].name });
        renderAll();
        showToast(namesPersisted ? t('nameSaved') : t('settingsSaveError'));
      });
      const picture = profilePictures[index];
      if (picture) {
        const avatar = makeElement('img', 'player-avatar');
        avatar.src = picture;
        avatar.alt = t('profileAlt', { name: player.name });
        top.append(avatar);
      } else {
        top.append(makeElement('span', 'player-dot'));
      }
      top.append(input);

      const hearts = makeElement('div', 'hearts');
      hearts.setAttribute('aria-label', t('livesLabel', { lives: player.lives, max: MAX_LIVES }));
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
        t('playerMeta', {
          lives: player.lives,
          max: MAX_LIVES,
          extra: extraHearts,
          maxExtra: MAX_EXTRA_HEARTS,
          active: game.state.activePlayer === index && game.state.phase === 'playing' ? t('activeSuffix') : ''
        })
      );

      card.append(top, saveNameButton, hearts, meta);
      elements.players.append(card);
    });
  }

  const DICE_PIPS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  function renderDiceFace(element, value, showDirection = true) {
    const direction = showDirection ? DIRECTIONS[value] : null;
    const visiblePips = DICE_PIPS[value] || DICE_PIPS[6];
    element.replaceChildren();
    element.dataset.direction = direction ? direction.arrow : '';
    for (let index = 0; index < 9; index += 1) {
      const visible = visiblePips.includes(index);
      element.append(makeElement('span', `dice__pip${visible ? ' dice__pip--visible' : ''}`));
    }
  }

  function renderDice() {
    const value = game.state.dice[0] || 6;
    renderDiceFace(elements.dice, value, game.state.dice.length > 0);
    elements.dice.classList.toggle('dice--empty', !game.state.dice.length);
  }

  function formatBotTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function diceSkinName(skin) {
    return skin.editable ? `${skin.name} (${t('editable')})` : skin.name;
  }

  function syncGlowIntensityOptions() {
    const current = Number(settings.diceGlowIntensity);
    const values = Array.from(new Set([0.25, 0.5, 0.75, 1, current])).sort((a, b) => a - b);
    elements.diceGlowIntensitySelect.replaceChildren();
    values.forEach((value) => {
      const option = makeElement('option', '', `${Math.round(value * 100)}%`);
      option.value = String(value);
      elements.diceGlowIntensitySelect.append(option);
    });
    elements.diceGlowIntensitySelect.value = String(current);
    elements.diceGlowColorInput.value = settings.diceGlowColor;
    elements.glowSettings.hidden = settings.diceSkin !== 'neon-editable' || activeRewardCategory !== 'diceSkin';
  }

  function diceSkinRequirement(skin) {
    if (skin.id === 'standard') return t('skinAlwaysAvailable');
    return t('skinTimedRequirement', { bot: skin.aboveBot, time: formatBotTime(skin.timeLimitMs) });
  }

  function diceSkinColor(skin) {
    return skin.id === 'neon-editable' ? settings.diceGlowColor : skin.color || 'var(--cyan)';
  }

  function selectDiceSkin(skin) {
    if (!Achievements.isDiceSkinUnlocked(achievementProgress, skin.id)) return;
    settings = normalizeSettings({ ...settings, diceSkin: skin.id });
    applySettings();
    if (!persistSettings()) showToast(t('settingsSaveError'));
    detailedDiceSkinId = skin.id;
    renderDiceSkinGrid();
    renderDiceSkinDetail(skin);
  }

  function renderDiceSkinGrid() {
    const unlocked = Achievements.getUnlockedDiceSkins(achievementProgress);
    elements.rewardList.replaceChildren();
    Achievements.DICE_SKINS.forEach((skin) => {
      const isUnlocked = unlocked.includes(skin.id);
      const selected = settings.diceSkin === skin.id;
      const progress = Achievements.getDiceSkinProgress(achievementProgress, skin.id);
      const card = makeElement(
        'button',
        `reward-card${selected ? ' reward-card--selected' : ''}${isUnlocked ? '' : ' reward-card--locked'}${detailedDiceSkinId === skin.id ? ' reward-card--details' : ''}`
      );
      card.type = 'button';
      card.dataset.skin = skin.id;
      card.setAttribute('aria-pressed', String(selected));
      card.setAttribute('aria-label', isUnlocked ? diceSkinName(skin) : `??? · ${t('lockedReward')} · ${diceSkinRequirement(skin)}`);
      card.title = isUnlocked ? `${diceSkinName(skin)} · ${diceSkinRequirement(skin)}` : `??? · ${diceSkinRequirement(skin)}`;
      const preview = makeElement('span', 'reward-card__preview', isUnlocked ? skin.icon : '?');
      preview.style.color = isUnlocked ? diceSkinColor(skin) : 'var(--muted)';
      const info = makeElement('span', 'reward-card__info');
      info.append(
        makeElement('strong', '', isUnlocked ? diceSkinName(skin) : '???'),
        makeElement('small', '', isUnlocked ? '✓' : `${progress.completed}/${progress.total} 🔒`)
      );
      card.append(preview, info);
      card.addEventListener('click', () => showDiceSkinDetails(skin));
      elements.rewardList.append(card);
    });
    elements.glowSettings.hidden = settings.diceSkin !== 'neon-editable';
    if (!elements.glowSettings.hidden) syncGlowIntensityOptions();
  }

  function showDiceSkinDetails(skin) {
    detailedDiceSkinId = skin.id;
    detailedRewardId = null;
    renderDiceSkinGrid();
    renderDiceSkinDetail(skin);
  }

  function renderDiceSkinDetail(skin) {
    const unlocked = Achievements.isDiceSkinUnlocked(achievementProgress, skin.id);
    const progress = Achievements.getDiceSkinProgress(achievementProgress, skin.id);
    const heading = makeElement('div', 'reward-detail__heading');
    heading.append(
      makeElement('strong', '', unlocked ? `${skin.icon} ${diceSkinName(skin)}` : '???'),
      makeElement('span', '', unlocked ? '✓' : '🔒')
    );
    const preview = makeElement('div', 'reward-detail__preview', unlocked ? skin.icon : '?');
    preview.style.color = unlocked ? diceSkinColor(skin) : 'var(--muted)';
    const details = [
      heading,
      preview,
      makeElement('p', 'reward-detail__info', `${t('diceSkins')} · ${diceSkinRequirement(skin)}`)
    ];
    if (skin.id !== 'standard') {
      details.push(makeElement('p', 'reward-detail__info', `${progress.completed}/${progress.total} · ${progress.percent}%`));
      const botTimes = progress.required
        .map((bot) => `Bot ${bot.id}: ${bot.bestMs === null ? '—' : formatBotTime(bot.bestMs)} ${bot.qualified ? '✓' : '🔒'}`)
        .join(' · ');
      details.push(makeElement('p', 'reward-detail__info', botTimes));
    }
    elements.rewardDetail.replaceChildren(...details);
    if (unlocked) {
      const selected = settings.diceSkin === skin.id;
      const button = makeElement('button', 'button button--small button--primary', selected ? `✓ ${t('done')}` : `✓ ${diceSkinName(skin)}`);
      button.type = 'button';
      button.disabled = selected;
      button.addEventListener('click', () => selectDiceSkin(skin));
      elements.rewardDetail.append(button);
    }
    elements.rewardDetail.hidden = false;
    elements.glowSettings.hidden = settings.diceSkin !== 'neon-editable';
    if (!elements.glowSettings.hidden) syncGlowIntensityOptions();
  }

  function renderBoardEditorFields() {
    elements.boardEditorFields.replaceChildren();
    game.state.fields.forEach((field) => {
      const element = makeElement('span', `board-editor__field board-editor__field--${field.type}`);
      element.style.left = `${field.x}%`;
      element.style.top = `${field.y}%`;
      element.style.width = `${field.width}%`;
      element.style.height = `${field.height}%`;
      element.textContent = fieldIcon(field);
      elements.boardEditorFields.append(element);
    });
  }

  function renderBoardEditor() {
    renderDiceFace(elements.editorDice, game.state.dice[0] || 5);
    renderBoardEditorFields();
  }

  function renderStatus() {
    elements.turnNumber.textContent = t('turnNumber', { number: game.state.turn });
    if (game.state.phase === 'gameover') {
      elements.status.textContent = t('gameWinnerStatus', { name: game.state.players[game.state.winner].name });
      return;
    }
    if (game.state.pendingAction === 'plus') {
      elements.status.textContent = t('plusChoiceStatus');
      return;
    }
    if (game.state.pendingAction === 'cheese') {
      if (cheeseAnimating) {
        elements.status.textContent = t('cheeseMoving');
      } else if (cheeseSourceIndex === null) {
        elements.status.textContent = t('clickCheese');
      } else {
        elements.status.textContent = t('clickEmpty');
      }
      return;
    }
    elements.status.textContent = t('playerTurnStatus', { name: game.activePlayer.name });
  }

  function renderLog() {
    elements.log.replaceChildren();
    const entries = game.state.logEntries || game.state.log.map((message) => ({ message }));
    entries.forEach((entry) => {
      const message = entry.key ? t(entry.key, entry.vars) : entry.message;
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
    closeOtherMenus('play');
    syncMenuState();
    botTimer = null;
    botMode = elements.modeSelect.value === 'bot';
    const requestedBotId = botMode ? Number(elements.botLevelSelect.value) : 1;
    selectedBotId = Achievements.isBotUnlocked(achievementProgress, requestedBotId) ? requestedBotId : 1;
    const selectedBot = Achievements.getBotById(selectedBotId) || Achievements.BOTS[0];
    botLevel = botMode ? selectedBot.level : 1;
    botGameStartedAt = botMode ? Date.now() : null;
    winRecorded = false;
    gameRecorded = false;
    cheeseAnimating = false;
    cheeseSourceIndex = null;
    game.state.players[0].name = savedPlayerNames[0];
    game.state.players[1].name = savedPlayerNames[1];
    game.reset();
    previousLives = [START_LIVES, START_LIVES];

    if (botMode) {
      const choice = elements.colorSelect.value;
      humanColor = choice === 'random' ? (Math.random() < 0.5 ? 'red' : 'blue') : choice;
      humanPlayerIndex = humanColor === 'red' ? 0 : 1;
      botPlayerIndex = 1 - humanPlayerIndex;
      game.state.rotateBoard = shouldRotate('bot', settings);
      game.state.rotation = humanColor === 'blue' ? 180 : 0;
      game.state.players[botPlayerIndex].name = selectedBot.name;
    } else {
      humanColor = 'red';
      humanPlayerIndex = 0;
      botPlayerIndex = 1;
      game.state.rotateBoard = shouldRotate('pvp', settings);
    }

    playerNameDrafts = game.state.players.map((player) => player.name);
    renderBotOptions();
    closeModal();
    closeSettings();
    renderAll();
    showToast(
      botMode
        ? t('botStartToast', { level: botLevel, color: t(humanColor === 'red' ? 'redColor' : 'blueColor') })
        : t('pvpStartToast')
    );
  }

  function renderAll(displayRotation) {
    renderBoard(displayRotation);
    renderPlayers();
    renderLives();
    renderDice();
    if (settingsInitialized) renderBoardEditor();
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

  function hideAchievementBanner() {
    clearTimeout(achievementBannerTimer);
    achievementBannerTimer = null;
    elements.achievementBanner.hidden = true;
    achievementBannerActive = false;
    if (achievementBannerQueue.length) showNextAchievementBanner();
  }

  function showNextAchievementBanner() {
    if (!achievementBannerQueue.length) {
      elements.achievementBanner.hidden = true;
      achievementBannerActive = false;
      return;
    }
    const message = achievementBannerQueue.shift();
    achievementBannerActive = true;
    elements.achievementBannerTitle.textContent = t('achievements');
    elements.achievementBannerMessage.textContent = message;
    elements.achievementBanner.hidden = false;
    clearTimeout(achievementBannerTimer);
    achievementBannerTimer = setTimeout(hideAchievementBanner, 4200);
  }

  function showAchievementBanner(message) {
    achievementBannerQueue.push(message);
    if (!achievementBannerActive) showNextAchievementBanner();
  }

  function openModal({ kicker, title, description, content, actions }) {
    closeOtherMenus('play');
    syncMenuState();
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

  function loadRules() {
    if (rulesLoaded || !elements.rulesTemplate.content) return;
    rulesLoaded = true;
    elements.rulesContent.append(elements.rulesTemplate.content.cloneNode(true));
    i18n.applyTranslations(elements.rulesContent, settings.language);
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
      kicker: t('plusModalKicker'),
      title: t('plusModalTitle'),
      description: t('plusModalDescription'),
      actions: [
        {
          label: t('cheeseField'),
          style: 'button--secondary',
          onClick: () => completePlusAction(() => game.armPlus('cheese'))
        },
        {
          label: t('heartField'),
          style: 'button--primary',
          onClick: () => completePlusAction(() => game.armPlus('heart'))
        },
        {
          label: t('cancel'),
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
    recordLongGameIfNeeded();
    recordHumanWinIfNeeded();
    const winner = game.state.players[game.state.winner];
    openModal({
      kicker: t('gameOverKicker'),
      title: t('gameOverTitle', { name: winner.name }),
      description: t('gameOverDescription'),
      actions: [
        {
          label: t('playAgain'),
          style: 'button--primary',
          onClick: () => startNewGame()
        },
        {
          label: t('viewBoard'),
          onClick: closeModal
        }
      ]
    });
  }

  function editorValues(control) {
    return control === 'dice'
      ? { x: settings.diceX, y: settings.diceY, scale: settings.diceScale, rotation: settings.diceRotation }
      : { x: settings.boardButtonX, y: settings.boardButtonY, scale: settings.boardButtonScale, rotation: settings.boardButtonRotation };
  }

  function editorCenter(control, rect, values) {
    return {
      x: rect.left + (rect.width * values.x) / 100,
      y: rect.top + (rect.height * values.y) / 100
    };
  }

  function beginBoardEditorDrag(event, control, mode) {
    if (event.button !== undefined && event.button !== 0) return;
    const rect = elements.boardEditorStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    const values = editorValues(control);
    boardEditorDrag = {
      pointerId: event.pointerId,
      control,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      startValues: values,
      center: editorCenter(control, rect, values),
      startDistance: Math.max(1, Math.hypot(event.clientX - editorCenter(control, rect, values).x, event.clientY - editorCenter(control, rect, values).y)),
      startAngle: (Math.atan2(event.clientY - editorCenter(control, rect, values).y, event.clientX - editorCenter(control, rect, values).x) * 180) / Math.PI
    };
    const target = event.currentTarget;
    if (target && typeof target.setPointerCapture === 'function' && event.pointerId !== undefined) {
      try {
        target.setPointerCapture(event.pointerId);
      } catch {}
    }
  }

  function moveBoardEditorDrag(event) {
    if (!boardEditorDrag || event.pointerId !== boardEditorDrag.pointerId) return;
    const drag = boardEditorDrag;
    const rect = elements.boardEditorStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const prefix = drag.control === 'dice' ? 'dice' : 'boardButton';
    if (drag.mode === 'move') {
      const x = Math.min(100, Math.max(0, drag.startValues.x + ((event.clientX - drag.startX) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, drag.startValues.y + ((event.clientY - drag.startY) / rect.height) * 100));
      settings = normalizeSettings({
        ...settings,
        [`${prefix}X`]: x,
        [`${prefix}Y`]: y
      });
    } else if (drag.mode === 'resize') {
      const distance = Math.max(1, Math.hypot(event.clientX - drag.center.x, event.clientY - drag.center.y));
      const scale = Math.min(2, Math.max(0.5, drag.startValues.scale * (distance / drag.startDistance)));
      settings = normalizeSettings({ ...settings, [`${prefix}Scale`]: scale });
    } else {
      const angle = (Math.atan2(event.clientY - drag.center.y, event.clientX - drag.center.x) * 180) / Math.PI;
      const rotation = ((drag.startValues.rotation + angle - drag.startAngle) % 360 + 360) % 360;
      settings = normalizeSettings({ ...settings, [`${prefix}Rotation`]: rotation });
    }
    applyControlGeometry();
  }

  function endBoardEditorDrag(event) {
    if (!boardEditorDrag || event.pointerId !== boardEditorDrag.pointerId) return;
    boardEditorDrag = null;
    persistSettings();
    syncSettingsControls();
  }

  elements.editorDiceControl.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'dice', 'move'));
  elements.editorSkipControl.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'skip', 'move'));
  elements.editorDiceResize.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'dice', 'resize'));
  elements.editorSkipResize.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'skip', 'resize'));
  elements.editorDiceRotate.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'dice', 'rotate'));
  elements.editorSkipRotate.addEventListener('pointerdown', (event) => beginBoardEditorDrag(event, 'skip', 'rotate'));
  window.addEventListener('pointermove', moveBoardEditorDrag);
  window.addEventListener('pointerup', endBoardEditorDrag);
  window.addEventListener('pointercancel', endBoardEditorDrag);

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
    if (!window.confirm(t('newGameConfirm'))) {
      return;
    }
    startNewGame();
  });

  elements.modeSelect.addEventListener('change', () => {
    const isBot = elements.modeSelect.value === 'bot';
    elements.colorSelectLabel.hidden = !isBot;
    elements.botLevelLabel.hidden = !isBot;
    if (isBot) renderBotOptions();
  });

  elements.botLevelSelect.addEventListener('change', () => {
    const botId = Number(elements.botLevelSelect.value);
    if (Achievements.isBotUnlocked(achievementProgress, botId)) selectedBotId = botId;
    renderBotOptions();
  });

  elements.achievementsMenu.addEventListener('toggle', handleAchievementsToggle);
  elements.achievementTabBots.addEventListener('click', () => showAchievementTab('bots'));
  elements.achievementTabRewards.addEventListener('click', () => showAchievementTab('rewards'));
  elements.rulesMenu.addEventListener('toggle', handleRulesToggle);
  elements.menuPlay.addEventListener('click', showGame);
  elements.menuAchievements.addEventListener('click', () => toggleSideMenu(elements.achievementsMenu));
  elements.menuRules.addEventListener('click', () => toggleSideMenu(elements.rulesMenu));
  elements.menuSettings.addEventListener('click', openSettings);
  elements.menuCredits.addEventListener('click', openCredits);
  elements.settingsOpen.addEventListener('click', openSettings);
  elements.settingsClose.addEventListener('click', closeSettings);
  elements.creditsClose.addEventListener('click', closeCredits);
  elements.achievementBannerClose.addEventListener('click', hideAchievementBanner);
  elements.achievementBannerLink.addEventListener('click', () => {
    achievementBannerQueue = [];
    hideAchievementBanner();
    openAchievements();
  });
  elements.settingsDone.addEventListener('click', closeSettings);
  elements.settingsReset.addEventListener('click', resetSettings);
  elements.settingsDiceSkinsOpen.addEventListener('click', openDiceSkins);
  [elements.textSizeSelect, elements.uiSizeSelect, elements.languageSelect, elements.rotatePvpInput, elements.rotateBotInput, elements.highlightCheeseInput]
    .forEach((control) => control.addEventListener('change', handleSettingsChange));
  [elements.diceGlowColorInput, elements.diceGlowIntensitySelect]
    .forEach((control) => control.addEventListener('change', handleGlowSettingsChange));
  elements.profileInputs.forEach((input, index) => {
    input.addEventListener('change', (event) => handleProfileUpload(index, event));
  });
  elements.profileRemoveButtons.forEach((button, index) => {
    button.addEventListener('click', () => removeProfilePicture(index));
  });
  elements.settingsModal.addEventListener('click', (event) => {
    if (event.target === elements.settingsModal) closeSettings();
  });
  elements.creditsModal.addEventListener('click', (event) => {
    if (event.target === elements.creditsModal) closeCredits();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!elements.creditsModal.hidden) closeCredits();
    else if (!elements.settingsModal.hidden) closeSettings();
  });

  applySettings();
  updateAchievementBadge();
  renderAll();
  syncMenuState();

  if (
    typeof window !== 'undefined'
    && typeof navigator !== 'undefined'
    && 'serviceWorker' in navigator
    && typeof location !== 'undefined'
    && location.protocol !== 'file:'
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
