// Menú de pausa completo. Solo define constantes y funciones: el estado del juego
// (paused, level, init, togglePause...) vive en game.js y se lee únicamente dentro
// de funciones que se ejecutan después de que game.js haya cargado.

const START_LEVEL_STORAGE_KEY = 'tetris-start-level';
const MIN_START_LEVEL = 1;
const MAX_START_LEVEL = 10;
const RESUME_KEY_REPEAT_COOLDOWN_MILLISECONDS = 150;
const PAUSE_KEY_CODES = ['KeyP', 'Escape'];

const pauseMenuState = {
  startLevel: MIN_START_LEVEL,
  ignoreKeyRepeatUntil: 0,
};

function clampStartLevel(candidateLevel) {
  const level = Math.floor(Number(candidateLevel));
  if (Number.isNaN(level)) return MIN_START_LEVEL;
  return Math.min(MAX_START_LEVEL, Math.max(MIN_START_LEVEL, level));
}

function loadStoredStartLevel() {
  try {
    const storedValue = localStorage.getItem(START_LEVEL_STORAGE_KEY);
    if (storedValue !== null) return clampStartLevel(storedValue);
  } catch (error) {}
  return MIN_START_LEVEL;
}

function saveStartLevel(startLevel) {
  try {
    localStorage.setItem(START_LEVEL_STORAGE_KEY, String(startLevel));
  } catch (error) {}
}

function getStartLevel() {
  return pauseMenuState.startLevel;
}

function isPauseMenuOpen() {
  return !document.getElementById('pause-menu').classList.contains('hidden');
}

function openPauseMenu() {
  document.getElementById('pause-menu').classList.remove('hidden');
  document.getElementById('pause-resume-btn').focus();
}

function closePauseMenu() {
  document.getElementById('pause-menu').classList.add('hidden');
  document.activeElement?.blur();
}

function toggleControlsList() {
  const controlsList = document.getElementById('pause-controls-list');
  const controlsButton = document.getElementById('pause-controls-btn');
  controlsList.hidden = !controlsList.hidden;
  controlsButton.setAttribute('aria-expanded', String(!controlsList.hidden));
  controlsButton.textContent = controlsList.hidden ? 'Ver controles' : 'Ocultar controles';
}

// Reinicia una partida nueva aplicando el nivel inicial elegido (también en modo desafío).
function restartFromPauseMenu() {
  challengeLevelIndex = getStartLevel() - 1;
  init();
}

// Devuelve true si el evento fue consumido y game.js no debe procesarlo.
function handlePauseMenuKeydown(event) {
  const isEscapeOnSelect = event.code === 'Escape' && document.activeElement?.tagName === 'SELECT';
  if (isEscapeOnSelect) return true; // Esc cierra el desplegable sin reanudar
  const isPauseKey = PAUSE_KEY_CODES.includes(event.code);
  if (isPauseKey) {
    event.preventDefault();
    if (event.repeat || gameOver) return true;
    const wasPaused = paused;
    togglePause();
    if (wasPaused) pauseMenuState.ignoreKeyRepeatUntil = performance.now() + RESUME_KEY_REPEAT_COOLDOWN_MILLISECONDS;
    return true;
  }
  if (isPauseMenuOpen()) return true; // bloquea teclas de juego; la navegación nativa del menú sigue activa
  if (event.repeat && performance.now() < pauseMenuState.ignoreKeyRepeatUntil) {
    event.preventDefault();
    return true;
  }
  return false;
}

function setupPauseMenu() {
  const startLevelSelect = document.getElementById('pause-start-level');
  for (let startLevel = MIN_START_LEVEL; startLevel <= MAX_START_LEVEL; startLevel++) {
    startLevelSelect.add(new Option(String(startLevel), String(startLevel)));
  }
  pauseMenuState.startLevel = loadStoredStartLevel();
  startLevelSelect.value = String(pauseMenuState.startLevel);

  startLevelSelect.addEventListener('change', () => {
    pauseMenuState.startLevel = clampStartLevel(startLevelSelect.value);
    saveStartLevel(pauseMenuState.startLevel);
  });

  const clickHandlers = {
    'pause-resume-btn': togglePause,
    'pause-restart-btn': restartFromPauseMenu,
    'pause-controls-btn': toggleControlsList,
  };
  Object.entries(clickHandlers).forEach(([buttonId, handler]) => {
    const button = document.getElementById(buttonId);
    button.addEventListener('click', () => {
      handler();
      button.blur(); // evita que Espacio (caída) vuelva a activar el botón
    });
  });
}
