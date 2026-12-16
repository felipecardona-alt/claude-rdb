'use strict';

// Menú de pausa: reanudar, reiniciar, ver controles y elegir el nivel inicial.
// Se carga antes de game.js; las dependencias de game.js (gameMode, CHALLENGE_LEVELS...) se usan solo al ejecutar.

const MIN_STARTING_LEVEL = 1;
const MAX_CLASSIC_STARTING_LEVEL = 15;

const pauseMenu = document.getElementById('pause-menu');
const pauseMainSection = document.getElementById('pause-main');
const pauseControlsSection = document.getElementById('pause-controls');
const resumeButton = document.getElementById('resume-btn');
const pauseRestartButton = document.getElementById('pause-restart-btn');
const showControlsButton = document.getElementById('controls-btn');
const controlsBackButton = document.getElementById('controls-back-btn');
const startingLevelPicker = document.getElementById('starting-level-picker');
const startingLevelValue = document.getElementById('starting-level-value');
const startingLevelDownButton = document.getElementById('level-down-btn');
const startingLevelUpButton = document.getElementById('level-up-btn');

let startingLevel = MIN_STARTING_LEVEL;      // nivel con el que empieza la próxima partida
const keysBlockedUntilRelease = new Set();   // teclas pulsadas durante la pausa: no actúan al reanudar

function maxStartingLevel() {
  return gameMode === CHALLENGE_MODE ? CHALLENGE_LEVELS.length : MAX_CLASSIC_STARTING_LEVEL;
}

// El nivel inicial recortado al máximo del modo actual (el modo desafío tiene menos niveles)
function effectiveStartingLevel() {
  return Math.min(startingLevel, maxStartingLevel());
}

function changeStartingLevel(step) {
  startingLevel = Math.min(maxStartingLevel(), Math.max(MIN_STARTING_LEVEL, effectiveStartingLevel() + step));
  renderStartingLevel();
}

function renderStartingLevel() {
  startingLevelValue.textContent = effectiveStartingLevel();
  startingLevelDownButton.disabled = effectiveStartingLevel() <= MIN_STARTING_LEVEL;
  startingLevelUpButton.disabled = effectiveStartingLevel() >= maxStartingLevel();
}

function isShowingPauseControls() {
  return !pauseControlsSection.hidden;
}

function showPauseMainSection() {
  pauseControlsSection.hidden = true;
  pauseMainSection.hidden = false;
  renderStartingLevel();
  resumeButton.focus();
}

function showPauseControlsSection() {
  pauseMainSection.hidden = true;
  pauseControlsSection.hidden = false;
  controlsBackButton.focus();
}

function openPauseMenu() {
  pauseMenu.classList.remove('hidden');
  showPauseMainSection();
}

function closePauseMenu() {
  pauseMenu.classList.add('hidden');
  if (document.activeElement) document.activeElement.blur(); // evita que Espacio/Enter reactive un botón
}

function visiblePauseControls() {
  const section = isShowingPauseControls() ? pauseControlsSection : pauseMainSection;
  return [...section.querySelectorAll('[data-navigable]')];
}

function moveFocus(step) {
  const controls = visiblePauseControls();
  const currentIndex = controls.indexOf(document.activeElement);
  const nextIndex = (currentIndex + step + controls.length) % controls.length;
  controls[nextIndex].focus();
}

// Teclas del menú con la partida en pausa. P y Escape las gestiona togglePause().
function handlePauseMenuKey(event) {
  keysBlockedUntilRelease.add(event.code);
  if (event.code === 'ArrowUp') { event.preventDefault(); moveFocus(-1); }
  else if (event.code === 'ArrowDown') { event.preventDefault(); moveFocus(1); }
  else if (!isShowingPauseControls() && event.code === 'ArrowLeft') changeStartingLevel(-1);
  else if (!isShowingPauseControls() && event.code === 'ArrowRight') changeStartingLevel(1);
}

// Una tecla mantenida desde la pausa no mueve la pieza al reanudar hasta que se suelte
function isKeyBlockedUntilRelease(event) {
  if (!keysBlockedUntilRelease.has(event.code)) return false;
  if (event.repeat) return true;
  keysBlockedUntilRelease.delete(event.code);
  return false;
}

document.addEventListener('keyup', event => keysBlockedUntilRelease.delete(event.code));

resumeButton.addEventListener('click', () => togglePause());
pauseRestartButton.addEventListener('click', () => startNewGame());
showControlsButton.addEventListener('click', showPauseControlsSection);
controlsBackButton.addEventListener('click', showPauseMainSection);
startingLevelDownButton.addEventListener('click', () => changeStartingLevel(-1));
startingLevelUpButton.addEventListener('click', () => changeStartingLevel(1));
