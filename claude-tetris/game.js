'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const COLORS = [
  null,
  '#4dd0e1', // I - cyan
  '#ffd54f', // O - yellow
  '#ba68c8', // T - purple
  '#81c784', // S - green
  '#e57373', // Z - red
  '#90caf9', // J - pale blue
  '#ffb74d', // L - orange
  '#f06292', // + - pink
  '#4db6ac', // U - teal
  '#aed581', // Y - lime
  '#fff176', // 1x1 - light yellow
  '#b0bec5', // hollow 3x3 - grey
  '#d32f2f', // bomb - dark red
  '#fbc02d', // lightning (row) - amber
  '#fbc02d', // lightning (column) - amber
  '#ab47bc', // tint - violet
  '#8d6e63', // gravity - brown
  '#80deea', // freeze - ice blue
  '#fafafa', // wildcard - white
  '#78909c', // garbage - slate
];

const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]],                               // O
  [[0,3,0],[3,3,3],[0,0,0]],                  // T
  [[0,4,4],[4,4,0],[0,0,0]],                  // S
  [[5,5,0],[0,5,5],[0,0,0]],                  // Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // J
  [[0,0,7],[7,7,7],[0,0,0]],                  // L
  [[0,8,0],[8,8,8],[0,8,0]],                  // + (pentomino)
  [[9,0,9],[9,9,9],[0,0,0]],                  // U (pentomino)
  [[0,10,0,0],[10,10,10,10],[0,0,0,0],[0,0,0,0]], // Y (pentomino)
  [[11]],                                      // 1x1 (single)
  [[12,12,12],[12,0,12],[12,12,12]],          // 3x3 hueca (reto)
  [[13]],                                      // bomba
  [[14]],                                      // rayo (fila)
  [[15]],                                      // rayo (columna)
  [[16]],                                      // tinte
  [[17]],                                      // gravedad
  [[18]],                                      // congelar
];

const STANDARD_TYPES = [1, 2, 3, 4, 5, 6, 7];
const PENTOMINO_TYPES = [8, 9, 10];
const SINGLE_TYPE = 11;
const HOLLOW_TYPE = 12;
const BOMB_TYPE = 13;
const LIGHTNING_ROW_TYPE = 14;
const LIGHTNING_COLUMN_TYPE = 15;
const TINT_TYPE = 16;
const GRAVITY_TYPE = 17;
const FREEZE_TYPE = 18;
const WILDCARD_TYPE = 19;
const GARBAGE_TYPE = 20;
const LAST_REGULAR_TYPE = HOLLOW_TYPE;
const PENTOMINO_CHANCE = 0.1;
const HOLLOW_CHANCE = 0.03;
const TETRIS_LINES = 4;

// Cada grupo es un efecto; el rayo tiene dos orientaciones dentro de su grupo.
const SPECIAL_EFFECT_GROUPS = [
  [BOMB_TYPE],
  [LIGHTNING_ROW_TYPE, LIGHTNING_COLUMN_TYPE],
  [TINT_TYPE],
  [GRAVITY_TYPE],
  [FREEZE_TYPE],
];
const SPECIAL_PIECE_LINES_INTERVAL = 5;
const BOMB_RADIUS = 1;
const FREEZE_DURATION_MILLISECONDS = 5000;
const MILLISECONDS_PER_SECOND = 1000;
const DESTROYED_BLOCK_POINTS = 10;

const BLOCK_GLYPHS = {
  [BOMB_TYPE]: '💣',
  [LIGHTNING_ROW_TYPE]: '↔',
  [LIGHTNING_COLUMN_TYPE]: '↕',
  [TINT_TYPE]: '🎨',
  [GRAVITY_TYPE]: '⬇',
  [FREEZE_TYPE]: '❄',
  [WILDCARD_TYPE]: '★',
};
const GLYPH_SIZE_RATIO = 0.6;
const FREEZE_TINT_COLOR = 'rgba(128, 222, 234, 0.15)';

const LINE_SCORES = [0, 100, 300, 500, 800];

// Bonificaciones: combo encadenado, T-spin, Back-to-Back y Perfect Clear.
const T_PIECE_TYPE = 3;
const T_SPIN_MIN_OCCUPIED_CORNERS = 3;
const T_SPIN_SCORES = [400, 800, 1200, 1600]; // indexado por líneas limpiadas (0-3)
const T_SPIN_NAMES = ['T-SPIN', 'T-SPIN SINGLE', 'T-SPIN DOUBLE', 'T-SPIN TRIPLE'];
const BACK_TO_BACK_MULTIPLIER = 1.5;
const PERFECT_CLEAR_SCORE = 2000;
const MIN_COMBO_TO_ANNOUNCE = 2;

const ANNOUNCEMENT_DURATION_MILLISECONDS = 1600;
const ANNOUNCEMENT_RISE_PIXELS = 40;
const ANNOUNCEMENT_LINE_HEIGHT = 34;
const ANNOUNCEMENT_FONT_SIZE = 24;
const ANNOUNCEMENT_HORIZONTAL_MARGIN = 20;
const LEVEL_INTRO_DURATION_MILLISECONDS = 4000;
const LEVEL_INTRO_FONT_SIZE = 14;
const ANNOUNCEMENT_BASE_Y = 200;
const FLASH_DURATION_MILLISECONDS = 350;
const PERFECT_CLEAR_FLASH_DURATION_MILLISECONDS = 900;
const FLASH_MAX_ALPHA = 0.45;
const COMBO_COLOR = '#ffd54f';
const T_SPIN_COLOR = '#ba68c8';
const BACK_TO_BACK_COLOR = '#4dd0e1';
const PERFECT_CLEAR_COLOR = '#fff176';
const LINE_CLEAR_COLOR = '#ffffff';

// ---- Modo Desafío: niveles con objetivos y modificadores específicos ----
const CLASSIC_MODE = 'classic';
const CHALLENGE_MODE = 'challenge';
const OBJECTIVE_CLEAR_LINES = 'clear-lines';
const OBJECTIVE_SURVIVE = 'survive';
const SECONDS_PER_MINUTE = 60;
const PREFILLED_HOLES_PER_ROW = 2;
const LEVEL_COMPLETE_BONUS_POINTS = 1000;
const MIN_DROP_INTERVAL_MILLISECONDS = 100;
const BASE_DROP_INTERVAL_MILLISECONDS = 1000;
const DROP_INTERVAL_STEP_MILLISECONDS = 90;
const LINES_PER_CLASSIC_LEVEL = 10;
const LEVEL_ANNOUNCEMENT_COLOR = '#81c784';
const MODIFIER_ANNOUNCEMENT_COLOR = '#e57373';

// Cada nivel define un objetivo y, opcionalmente, modificadores:
// prefilledRows (bloques pre-colocados), garbageIntervalSeconds (basura que sube desde abajo),
// hideLockedBlocks (piezas invisibles al tocar suelo) y reverseRotation (rotación inversa).
const CHALLENGE_LEVELS = [
  {
    title: 'Calentamiento',
    description: 'Limpia 10 líneas',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 10 },
  },
  {
    title: 'Terreno minado',
    description: 'Limpia 15 líneas con bloques pre-colocados',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 15 },
    prefilledRows: 6,
  },
  {
    title: 'Contrarreloj',
    description: 'Limpia 40 líneas en 2 minutos',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 40, timeLimitSeconds: 2 * SECONDS_PER_MINUTE },
  },
  {
    title: 'Marea de basura',
    description: 'Sobrevive 60 s: sube basura cada 10 s',
    objective: { type: OBJECTIVE_SURVIVE, seconds: SECONDS_PER_MINUTE },
    garbageIntervalSeconds: 10,
  },
  {
    title: 'Fantasmas',
    description: 'Limpia 10 líneas: las piezas se vuelven invisibles al tocar suelo',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 10 },
    hideLockedBlocks: true,
  },
  {
    title: 'Ruinas',
    description: 'Limpia 20 líneas con 8 filas pre-colocadas',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 20 },
    prefilledRows: 8,
  },
  {
    title: 'Resistencia',
    description: 'Sobrevive 90 s: sube basura cada 10 s',
    objective: { type: OBJECTIVE_SURVIVE, seconds: 90 },
    garbageIntervalSeconds: 10,
  },
  {
    title: 'Mundo al revés',
    description: 'Limpia 20 líneas con la rotación inversa',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 20 },
    reverseRotation: true,
  },
  {
    title: 'Niebla inversa',
    description: 'Limpia 15 líneas: piezas invisibles y rotación inversa',
    objective: { type: OBJECTIVE_CLEAR_LINES, lines: 15 },
    hideLockedBlocks: true,
    reverseRotation: true,
  },
  {
    title: 'Final',
    description: 'Sobrevive 120 s: basura cada 10 s y rotación inversa',
    objective: { type: OBJECTIVE_SURVIVE, seconds: 2 * SECONDS_PER_MINUTE },
    garbageIntervalSeconds: 10,
    reverseRotation: true,
  },
];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restart-btn');
const specialStatusEl = document.getElementById('special-status');
const comboStatusEl = document.getElementById('combo-status');
const objectiveSectionEl = document.getElementById('objective-section');
const objectiveTitleEl = document.getElementById('objective-title');
const objectiveStatusEl = document.getElementById('objective-status');
const modeToggle = document.getElementById('mode-toggle');
const nameForm = document.getElementById('name-form');
const playerNameInput = document.getElementById('player-name');
const recordsSectionEl = document.getElementById('records-section');
const recordsListEl = document.getElementById('records-list');
const bestComboEl = document.getElementById('best-combo');
const maxLinesEl = document.getElementById('max-lines');
const resetRecordsBtn = document.getElementById('reset-records-btn');

const THEME_KEY = 'tetris-theme';
const themeToggle = document.getElementById('theme-toggle');
const themeToggleIcon = document.getElementById('theme-toggle-icon');
const themeToggleText = document.getElementById('theme-toggle-text');
let gridColor = '#22222e';

function applyTheme(theme) {
  const isLight = theme === 'light';
  if (isLight) document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeToggle.setAttribute('aria-label', isLight ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
  themeToggleIcon.textContent = isLight ? '☾' : '☀';
  themeToggleText.textContent = isLight ? 'Oscuro' : 'Claro';
  gridColor = getComputedStyle(document.documentElement).getPropertyValue('--grid-line').trim() || gridColor;
}

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (error) {}
  themeToggle.blur(); // evita que Espacio (caída) vuelva a activar el botón
});

let savedTheme = 'dark';
try { savedTheme = localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (error) {}
applyTheme(savedTheme);

let board, current, next, score, lines, level, paused, gameOver, lastTime, dropAccum, dropInterval, animId, singleRewardPending;
let specialPiecePending, nextSpecialPieceAtLines, freezeRemainingMilliseconds;
let comboCount, backToBackActive, lastActionWasRotation;
let announcements, flash;
let gameMode = CLASSIC_MODE;
let challengeLevelIndex = 0;
let activeChallengeLevel = null;
let levelElapsedMilliseconds, levelClearedLines, garbageElapsedMilliseconds;
let isStartScreen = false;
let maxComboThisGame = 0;

// ---- Tabla de records local (localStorage) ----
const RECORDS_KEY = 'tetris-records';
const MAX_RECORDS = 5;
const MAX_PLAYER_NAME_LENGTH = 12;
const DEFAULT_PLAYER_NAME = 'Anónimo';
const NO_RANK = -1;

let records = loadRecords();
let pendingRun = null;      // { score, rank } mientras el jugador aún no guarda su nombre
let highlightedRank = NO_RANK;
let isNewBestCombo = false;
let isNewMaxLines = false;

function createEmptyRecords() {
  return { scores: [], bestCombo: 0, maxLines: 0 };
}

function isValidScoreEntry(entry) {
  return Boolean(entry) && typeof entry.name === 'string' && Number.isFinite(entry.score) && entry.score > 0;
}

function toNonNegativeNumber(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function loadRecords() {
  try {
    const stored = JSON.parse(localStorage.getItem(RECORDS_KEY));
    if (!stored || typeof stored !== 'object') return createEmptyRecords();
    const scores = Array.isArray(stored.scores) ? stored.scores.filter(isValidScoreEntry) : [];
    scores.sort((first, second) => second.score - first.score);
    return {
      scores: scores.slice(0, MAX_RECORDS).map(({ name, score }) => ({ name: name.slice(0, MAX_PLAYER_NAME_LENGTH), score })),
      bestCombo: toNonNegativeNumber(stored.bestCombo),
      maxLines: toNonNegativeNumber(stored.maxLines),
    };
  } catch (error) {
    return createEmptyRecords();
  }
}

function saveRecords() {
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); } catch (error) {}
}

// Posición que ocuparía la puntuación en el top; NO_RANK si no entra. Los empates quedan por debajo.
function findRecordRank(runScore) {
  if (runScore <= 0) return NO_RANK;
  const rank = records.scores.findIndex(entry => runScore > entry.score);
  if (rank !== NO_RANK) return rank;
  return records.scores.length < MAX_RECORDS ? records.scores.length : NO_RANK;
}

function registerRunResult() {
  isNewBestCombo = maxComboThisGame > records.bestCombo;
  isNewMaxLines = lines > records.maxLines;
  if (isNewBestCombo) records.bestCombo = maxComboThisGame;
  if (isNewMaxLines) records.maxLines = lines;
  saveRecords();

  const rank = findRecordRank(score);
  pendingRun = rank === NO_RANK ? null : { score, rank };
  highlightedRank = rank;
}

function appendRecordRow(position, entry, isHighlighted) {
  const row = document.createElement('li');
  row.className = 'record-row';
  row.classList.toggle('highlight', isHighlighted);
  const positionEl = document.createElement('span');
  positionEl.className = 'record-position';
  positionEl.textContent = `${position}.`;
  const nameEl = document.createElement('span');
  nameEl.className = 'record-name';
  nameEl.textContent = entry ? entry.name : '—';
  const recordScoreEl = document.createElement('span');
  recordScoreEl.className = 'record-score';
  recordScoreEl.textContent = entry ? entry.score.toLocaleString() : '';
  row.append(positionEl, nameEl, recordScoreEl);
  recordsListEl.append(row);
}

function formatBestStat(value, prefix = '') {
  return value > 0 ? `${prefix}${value}` : '—';
}

function renderRecords() {
  const displayedScores = [...records.scores];
  if (pendingRun) {
    const typedName = playerNameInput.value.trim();
    displayedScores.splice(pendingRun.rank, 0, { name: typedName || '…', score: pendingRun.score });
  }
  recordsListEl.replaceChildren();
  for (let index = 0; index < MAX_RECORDS; index++)
    appendRecordRow(index + 1, displayedScores[index], index === highlightedRank);

  bestComboEl.textContent = formatBestStat(records.bestCombo, 'x') + (isNewBestCombo ? ' ★ nuevo' : '');
  maxLinesEl.textContent = formatBestStat(records.maxLines) + (isNewMaxLines ? ' ★ nuevo' : '');
  bestComboEl.classList.toggle('highlight', isNewBestCombo);
  maxLinesEl.classList.toggle('highlight', isNewMaxLines);
}

function commitPendingRecord() {
  if (!pendingRun) return;
  const name = playerNameInput.value.trim().slice(0, MAX_PLAYER_NAME_LENGTH) || DEFAULT_PLAYER_NAME;
  records.scores.splice(pendingRun.rank, 0, { name, score: pendingRun.score });
  records.scores.length = Math.min(records.scores.length, MAX_RECORDS);
  pendingRun = null;
  saveRecords();
  nameForm.hidden = true;
  renderRecords();
}

function resetRecords() {
  if (!confirm('¿Borrar todos los records guardados?')) return;
  records = createEmptyRecords();
  pendingRun = null;
  highlightedRank = NO_RANK;
  isNewBestCombo = false;
  isNewMaxLines = false;
  saveRecords();
  nameForm.hidden = true;
  renderRecords();
}

function showRecordsPanel() {
  recordsSectionEl.hidden = false;
  nameForm.hidden = !pendingRun;
  playerNameInput.value = '';
  renderRecords();
  if (pendingRun) playerNameInput.focus();
}

nameForm.addEventListener('submit', event => {
  event.preventDefault();
  commitPendingRecord();
  restartBtn.focus();
});
playerNameInput.addEventListener('input', renderRecords);
resetRecordsBtn.addEventListener('click', () => {
  resetRecords();
  resetRecordsBtn.blur();
});

// ---- Sonido (Web Audio, sin archivos externos) ----
const MUTE_KEY = 'tetris-muted';
const BASE_CLEAR_FREQUENCY = 440;
const SEMITONE_RATIO = Math.pow(2, 1 / 12);
const MAX_COMBO_SEMITONES = 12;
let audioContext = null;
let isMuted = false;
try { isMuted = localStorage.getItem(MUTE_KEY) === '1'; } catch (error) {}

function ensureAudioContext() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function playTone(frequency, delaySeconds, durationSeconds, waveType = 'square', volume = 0.06) {
  if (isMuted || !audioContext) return;
  const startTime = audioContext.currentTime + delaySeconds;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = waveType;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSeconds);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + durationSeconds);
}

function playArpeggio(baseFrequency, semitoneSteps, stepSeconds, waveType) {
  semitoneSteps.forEach((semitones, index) => {
    playTone(baseFrequency * Math.pow(SEMITONE_RATIO, semitones), index * stepSeconds, stepSeconds * 2, waveType);
  });
}

// El tono sube un semitono por cada combo encadenado.
function playLineClearSound(currentCombo) {
  const comboSemitones = Math.min(currentCombo - 1, MAX_COMBO_SEMITONES);
  const baseFrequency = BASE_CLEAR_FREQUENCY * Math.pow(SEMITONE_RATIO, comboSemitones);
  const steps = currentCombo >= MIN_COMBO_TO_ANNOUNCE ? [0, 4, 7, 12] : [0, 7];
  playArpeggio(baseFrequency, steps, 0.06, 'square');
}

function playTSpinSound() {
  playArpeggio(330, [0, 3, 7, 10, 14], 0.05, 'sawtooth');
}

function playBackToBackSound() {
  playArpeggio(523, [0, 5, 12], 0.07, 'triangle');
}

function playPerfectClearSound() {
  playArpeggio(392, [0, 4, 7, 12, 16, 19, 24], 0.08, 'triangle');
}

function toggleMute() {
  isMuted = !isMuted;
  try { localStorage.setItem(MUTE_KEY, isMuted ? '1' : '0'); } catch (error) {}
  announce(isMuted ? 'SONIDO OFF' : 'SONIDO ON', LINE_CLEAR_COLOR);
}

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function pickRandom(types) {
  return types[Math.floor(Math.random() * types.length)];
}

function chooseNextType() {
  if (singleRewardPending) {
    singleRewardPending = false;
    return SINGLE_TYPE;
  }
  if (specialPiecePending) {
    specialPiecePending = false;
    return pickRandom(pickRandom(SPECIAL_EFFECT_GROUPS));
  }
  const roll = Math.random();
  if (roll < HOLLOW_CHANCE) return HOLLOW_TYPE;
  if (roll < HOLLOW_CHANCE + PENTOMINO_CHANCE) return pickRandom(PENTOMINO_TYPES);
  return pickRandom(STANDARD_TYPES);
}

function randomPiece() {
  const type = chooseNextType();
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function rotateCounterClockwise(shape) {
  return rotateCW(rotateCW(rotateCW(shape)));
}

function tryRotate() {
  const isReversed = activeChallengeLevel?.reverseRotation;
  const rotated = isReversed ? rotateCounterClockwise(current.shape) : rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      lastActionWasRotation = true;
      return;
    }
  }
}

// T-spin: la T bloquea justo tras una rotación con 3+ esquinas de su caja 3x3 ocupadas.
function isTSpin(piece) {
  if (piece.type !== T_PIECE_TYPE || !lastActionWasRotation) return false;
  const cornerOffsets = [[0, 0], [0, 2], [2, 0], [2, 2]];
  let occupiedCorners = 0;
  for (const [rowOffset, columnOffset] of cornerOffsets) {
    const row = piece.y + rowOffset;
    const column = piece.x + columnOffset;
    const isOutsideBoard = column < 0 || column >= COLS || row >= ROWS;
    if (isOutsideBoard || (row >= 0 && board[row][column])) occupiedCorners++;
  }
  return occupiedCorners >= T_SPIN_MIN_OCCUPIED_CORNERS;
}

function merge() {
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        board[current.y + r][current.x + c] = current.shape[r][c];
}

function isSpecialType(type) {
  return type > LAST_REGULAR_TYPE && type < WILDCARD_TYPE;
}

function isRegularBlock(cellValue) {
  return cellValue > 0 && cellValue <= LAST_REGULAR_TYPE;
}

// Cada comodín cubre un hueco vacío de su propia fila.
function isRowComplete(row) {
  let emptyCells = 0;
  let wildcards = 0;
  for (const cellValue of row) {
    if (cellValue === 0) emptyCells++;
    else if (cellValue === WILDCARD_TYPE) wildcards++;
  }
  return emptyCells <= wildcards;
}

function addDestroyedBlocksScore(destroyedBlocks) {
  score += destroyedBlocks * DESTROYED_BLOCK_POINTS * level;
}

function destroyCell(row, column) {
  const isInsideBoard = row >= 0 && row < ROWS && column >= 0 && column < COLS;
  if (!isInsideBoard || board[row][column] === 0) return 0;
  board[row][column] = 0;
  return 1;
}

function explodeBomb(centerRow, centerColumn) {
  let destroyedBlocks = 0;
  for (let rowOffset = -BOMB_RADIUS; rowOffset <= BOMB_RADIUS; rowOffset++)
    for (let columnOffset = -BOMB_RADIUS; columnOffset <= BOMB_RADIUS; columnOffset++)
      destroyedBlocks += destroyCell(centerRow + rowOffset, centerColumn + columnOffset);
  return destroyedBlocks;
}

function strikeRow(targetRow) {
  let destroyedBlocks = 0;
  for (let column = 0; column < COLS; column++) destroyedBlocks += destroyCell(targetRow, column);
  return destroyedBlocks;
}

function strikeColumn(targetColumn) {
  let destroyedBlocks = 0;
  for (let row = 0; row < ROWS; row++) destroyedBlocks += destroyCell(row, targetColumn);
  return destroyedBlocks;
}

function findMostFrequentRegularColor() {
  const countByColor = {};
  let mostFrequentColor = 0;
  for (const row of board) {
    for (const cellValue of row) {
      if (!isRegularBlock(cellValue)) continue;
      countByColor[cellValue] = (countByColor[cellValue] || 0) + 1;
      if (countByColor[cellValue] > (countByColor[mostFrequentColor] || 0)) mostFrequentColor = cellValue;
    }
  }
  return mostFrequentColor;
}

// Tiñe el color del bloque sobre el que aterriza; si cae al suelo, el color más frecuente.
function turnColorIntoWildcards(landingRow, landingColumn) {
  const blockBelow = landingRow + 1 < ROWS ? board[landingRow + 1][landingColumn] : 0;
  const targetColor = isRegularBlock(blockBelow) ? blockBelow : findMostFrequentRegularColor();
  if (!targetColor) return;
  for (const row of board)
    for (let column = 0; column < COLS; column++)
      if (row[column] === targetColor) row[column] = WILDCARD_TYPE;
}

function compactColumnsDownward() {
  for (let column = 0; column < COLS; column++) {
    let writeRow = ROWS - 1;
    for (let row = ROWS - 1; row >= 0; row--) {
      const cellValue = board[row][column];
      if (cellValue === 0) continue;
      board[row][column] = 0;
      board[writeRow][column] = cellValue;
      writeRow--;
    }
  }
}

function applySpecialEffect(piece) {
  const landingRow = piece.y;
  const landingColumn = piece.x;
  switch (piece.type) {
    case BOMB_TYPE:
      addDestroyedBlocksScore(explodeBomb(landingRow, landingColumn));
      break;
    case LIGHTNING_ROW_TYPE:
      addDestroyedBlocksScore(strikeRow(landingRow));
      break;
    case LIGHTNING_COLUMN_TYPE:
      addDestroyedBlocksScore(strikeColumn(landingColumn));
      break;
    case TINT_TYPE:
      turnColorIntoWildcards(landingRow, landingColumn);
      break;
    case GRAVITY_TYPE:
      compactColumnsDownward();
      break;
    case FREEZE_TYPE:
      freezeRemainingMilliseconds = FREEZE_DURATION_MILLISECONDS;
      break;
  }
}

function scheduleSpecialPiece() {
  if (lines < nextSpecialPieceAtLines) return;
  specialPiecePending = true;
  while (nextSpecialPieceAtLines <= lines) nextSpecialPieceAtLines += SPECIAL_PIECE_LINES_INTERVAL;
}

function announce(text, color, durationMilliseconds = ANNOUNCEMENT_DURATION_MILLISECONDS, fontSize = ANNOUNCEMENT_FONT_SIZE) {
  announcements.push({ text, color, fontSize, durationMilliseconds, remainingMilliseconds: durationMilliseconds });
}

function triggerFlash(color, durationMilliseconds) {
  flash = { color, durationMilliseconds, remainingMilliseconds: durationMilliseconds };
}

function isBoardEmpty() {
  return board.every(row => row.every(cellValue => cellValue === 0));
}

// Un clear "difícil" (Tetris o T-spin con líneas) mantiene/encadena el Back-to-Back.
function scoreLineClear(clearedLines, tSpinDetected) {
  if (clearedLines === 0) {
    comboCount = 0;
    if (tSpinDetected) {
      score += T_SPIN_SCORES[0] * level;
      announce(T_SPIN_NAMES[0], T_SPIN_COLOR);
      playTSpinSound();
      triggerFlash(T_SPIN_COLOR, FLASH_DURATION_MILLISECONDS);
    }
    return;
  }

  comboCount++;
  maxComboThisGame = Math.max(maxComboThisGame, comboCount);
  const baseScore = tSpinDetected
    ? T_SPIN_SCORES[Math.min(clearedLines, T_SPIN_SCORES.length - 1)]
    : LINE_SCORES[clearedLines] || 0;
  let multiplier = comboCount;

  const isDifficultClear = tSpinDetected || clearedLines === TETRIS_LINES;
  const earnsBackToBack = isDifficultClear && backToBackActive;
  if (earnsBackToBack) multiplier *= BACK_TO_BACK_MULTIPLIER;
  backToBackActive = isDifficultClear;

  score += Math.round(baseScore * level * multiplier);

  if (tSpinDetected) {
    announce(T_SPIN_NAMES[Math.min(clearedLines, T_SPIN_NAMES.length - 1)], T_SPIN_COLOR);
    playTSpinSound();
  } else if (clearedLines === TETRIS_LINES) {
    announce('TETRIS', LINE_CLEAR_COLOR);
  }
  if (earnsBackToBack) {
    announce(`BACK-TO-BACK x${BACK_TO_BACK_MULTIPLIER}`, BACK_TO_BACK_COLOR);
    playBackToBackSound();
  }
  if (comboCount >= MIN_COMBO_TO_ANNOUNCE) announce(`COMBO x${comboCount}`, COMBO_COLOR);
  playLineClearSound(comboCount);

  if (isBoardEmpty()) {
    score += PERFECT_CLEAR_SCORE * level;
    announce('PERFECT CLEAR!', PERFECT_CLEAR_COLOR);
    playPerfectClearSound();
    triggerFlash(PERFECT_CLEAR_COLOR, PERFECT_CLEAR_FLASH_DURATION_MILLISECONDS);
  } else {
    triggerFlash(tSpinDetected ? T_SPIN_COLOR : LINE_CLEAR_COLOR, FLASH_DURATION_MILLISECONDS);
  }
}

function updateEffects(elapsedMilliseconds) {
  for (const announcement of announcements) announcement.remainingMilliseconds -= elapsedMilliseconds;
  announcements = announcements.filter(announcement => announcement.remainingMilliseconds > 0);
  if (flash) {
    flash.remainingMilliseconds -= elapsedMilliseconds;
    if (flash.remainingMilliseconds <= 0) flash = null;
  }
}

function drawEffects() {
  if (flash) {
    const progress = flash.remainingMilliseconds / flash.durationMilliseconds;
    ctx.globalAlpha = FLASH_MAX_ALPHA * progress;
    ctx.fillStyle = flash.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Los anuncios más recientes quedan abajo; los viejos suben y se desvanecen.
  announcements.forEach((announcement, index) => {
    const progress = 1 - announcement.remainingMilliseconds / announcement.durationMilliseconds;
    const x = canvas.width / 2;
    const y = ANNOUNCEMENT_BASE_Y + index * ANNOUNCEMENT_LINE_HEIGHT - progress * ANNOUNCEMENT_RISE_PIXELS;
    const maxWidth = canvas.width - ANNOUNCEMENT_HORIZONTAL_MARGIN;
    ctx.globalAlpha = Math.min(1, (1 - progress) * 2);
    ctx.font = `bold ${announcement.fontSize}px system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.strokeText(announcement.text, x, y, maxWidth);
    ctx.fillStyle = announcement.color;
    ctx.fillText(announcement.text, x, y, maxWidth);
  });
  ctx.globalAlpha = 1;
}

function clearLines(tSpinDetected) {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (isRowComplete(board[r])) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  if (cleared === TETRIS_LINES) singleRewardPending = true;
  scoreLineClear(cleared, tSpinDetected);
  if (cleared) {
    lines += cleared;
    levelClearedLines += cleared;
    if (gameMode === CLASSIC_MODE) {
      level = Math.floor(lines / LINES_PER_CLASSIC_LEVEL) + 1;
      dropInterval = computeDropInterval(level);
    }
    scheduleSpecialPiece();
    updateHUD();
  }
}

function computeDropInterval(levelNumber) {
  return Math.max(
    MIN_DROP_INTERVAL_MILLISECONDS,
    BASE_DROP_INTERVAL_MILLISECONDS - (levelNumber - 1) * DROP_INTERVAL_STEP_MILLISECONDS
  );
}

function fillPrefilledRows(rowCount) {
  for (let row = ROWS - rowCount; row < ROWS; row++) {
    const holeColumns = new Set();
    while (holeColumns.size < PREFILLED_HOLES_PER_ROW) holeColumns.add(Math.floor(Math.random() * COLS));
    for (let column = 0; column < COLS; column++)
      board[row][column] = holeColumns.has(column) ? 0 : pickRandom(STANDARD_TYPES);
  }
}

// Sube todo el tablero una fila y añade una fila de basura con un hueco aleatorio.
function riseGarbageRow() {
  const topRowHasBlocks = board[0].some(cellValue => cellValue !== 0);
  const holeColumn = Math.floor(Math.random() * COLS);
  board.shift();
  board.push(Array.from({ length: COLS }, (_, column) => (column === holeColumn ? 0 : GARBAGE_TYPE)));
  if (topRowHasBlocks) {
    endGame('GAME OVER');
    return;
  }
  if (collide(current.shape, current.x, current.y)) {
    current.y--;
    if (collide(current.shape, current.x, current.y)) endGame('GAME OVER');
  }
}

function startChallengeLevel(levelIndex) {
  activeChallengeLevel = CHALLENGE_LEVELS[levelIndex];
  challengeLevelIndex = levelIndex;
  level = levelIndex + 1;
  dropInterval = computeDropInterval(level);
  dropAccum = 0;
  board = createBoard();
  if (activeChallengeLevel.prefilledRows) fillPrefilledRows(activeChallengeLevel.prefilledRows);
  levelElapsedMilliseconds = 0;
  levelClearedLines = 0;
  garbageElapsedMilliseconds = 0;
  freezeRemainingMilliseconds = 0;
  comboCount = 0;
  backToBackActive = false;
  announce(`NIVEL ${level}: ${activeChallengeLevel.title.toUpperCase()}`, LEVEL_ANNOUNCEMENT_COLOR, LEVEL_INTRO_DURATION_MILLISECONDS);
  announce(activeChallengeLevel.description, MODIFIER_ANNOUNCEMENT_COLOR, LEVEL_INTRO_DURATION_MILLISECONDS, LEVEL_INTRO_FONT_SIZE);
  updateHUD();
}

function completeChallengeLevel() {
  score += LEVEL_COMPLETE_BONUS_POINTS * level;
  if (challengeLevelIndex + 1 >= CHALLENGE_LEVELS.length) {
    challengeLevelIndex = 0;
    endGame('¡DESAFÍO COMPLETADO!', true);
    return;
  }
  playPerfectClearSound();
  triggerFlash(LEVEL_ANNOUNCEMENT_COLOR, PERFECT_CLEAR_FLASH_DURATION_MILLISECONDS);
  announce('¡NIVEL COMPLETADO!', LEVEL_ANNOUNCEMENT_COLOR);
  startChallengeLevel(challengeLevelIndex + 1);
}

function updateChallenge(elapsedMilliseconds) {
  levelElapsedMilliseconds += elapsedMilliseconds;

  const garbageIntervalSeconds = activeChallengeLevel.garbageIntervalSeconds;
  if (garbageIntervalSeconds) {
    garbageElapsedMilliseconds += elapsedMilliseconds;
    const garbageIntervalMilliseconds = garbageIntervalSeconds * MILLISECONDS_PER_SECOND;
    while (garbageElapsedMilliseconds >= garbageIntervalMilliseconds && !gameOver) {
      garbageElapsedMilliseconds -= garbageIntervalMilliseconds;
      riseGarbageRow();
    }
    if (gameOver) return;
  }

  const objective = activeChallengeLevel.objective;
  if (objective.type === OBJECTIVE_CLEAR_LINES) {
    if (levelClearedLines >= objective.lines) {
      completeChallengeLevel();
    } else if (objective.timeLimitSeconds && levelElapsedMilliseconds >= objective.timeLimitSeconds * MILLISECONDS_PER_SECOND) {
      endGame('TIEMPO AGOTADO');
    }
  } else if (levelElapsedMilliseconds >= objective.seconds * MILLISECONDS_PER_SECOND) {
    completeChallengeLevel();
  }
  if (!gameOver) updateObjectiveStatus();
}

function formatClock(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / MILLISECONDS_PER_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = String(totalSeconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateObjectiveStatus() {
  const isChallenge = gameMode === CHALLENGE_MODE && activeChallengeLevel;
  objectiveSectionEl.hidden = !isChallenge;
  if (!isChallenge) return;

  const objective = activeChallengeLevel.objective;
  const parts = [activeChallengeLevel.description];
  if (objective.type === OBJECTIVE_CLEAR_LINES) {
    parts.push(`Líneas ${Math.min(levelClearedLines, objective.lines)}/${objective.lines}`);
    if (objective.timeLimitSeconds)
      parts.push(`⏱ ${formatClock(objective.timeLimitSeconds * MILLISECONDS_PER_SECOND - levelElapsedMilliseconds)}`);
  } else {
    parts.push(`⏱ ${formatClock(objective.seconds * MILLISECONDS_PER_SECOND - levelElapsedMilliseconds)}`);
  }
  if (activeChallengeLevel.garbageIntervalSeconds) {
    const secondsToGarbage = activeChallengeLevel.garbageIntervalSeconds - Math.floor(garbageElapsedMilliseconds / MILLISECONDS_PER_SECOND);
    parts.push(`Basura en ${secondsToGarbage}s`);
  }

  const titleText = `Nivel ${level}: ${activeChallengeLevel.title}`;
  if (objectiveTitleEl.textContent !== titleText) objectiveTitleEl.textContent = titleText;
  const statusText = parts.join('\n');
  if (objectiveStatusEl.textContent !== statusText) objectiveStatusEl.textContent = statusText;
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  if (gy > current.y) lastActionWasRotation = false;
  score += (gy - current.y) * 2;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    lastActionWasRotation = false;
    score += 1;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  const tSpinDetected = isTSpin(current);
  if (isSpecialType(current.type)) applySpecialEffect(current);
  else merge();
  clearLines(tSpinDetected);
  updateHUD();
  spawn();
}

function spawn() {
  current = next;
  next = randomPiece();
  lastActionWasRotation = false;
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawNext();
}

function updateHUD() {
  scoreEl.textContent = score.toLocaleString();
  linesEl.textContent = lines;
  levelEl.textContent = level;
  updateSpecialStatus();
  updateComboStatus();
  updateObjectiveStatus();
}

function updateComboStatus() {
  const parts = [];
  parts.push(comboCount >= MIN_COMBO_TO_ANNOUNCE ? `x${comboCount}` : '—');
  if (backToBackActive) parts.push('B2B');
  const statusText = parts.join(' · ');
  if (comboStatusEl.textContent !== statusText) comboStatusEl.textContent = statusText;
  comboStatusEl.classList.toggle('active', comboCount >= MIN_COMBO_TO_ANNOUNCE || backToBackActive);
}

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  const color = COLORS[colorIndex];
  context.globalAlpha = alpha ?? 1;
  context.fillStyle = color;
  context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  // highlight
  context.fillStyle = 'rgba(255,255,255,0.12)';
  context.fillRect(x * size + 1, y * size + 1, size - 2, 4);
  drawBlockGlyph(context, x, y, colorIndex, size);
  context.globalAlpha = 1;
}

function drawBlockGlyph(context, x, y, colorIndex, size) {
  const glyph = BLOCK_GLYPHS[colorIndex];
  if (!glyph) return;
  context.font = `${Math.floor(size * GLYPH_SIZE_RATIO)}px sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#1a1a25';
  context.fillText(glyph, x * size + size / 2, y * size + size / 2 + 1);
}

function updateSpecialStatus() {
  let statusText;
  if (freezeRemainingMilliseconds > 0) {
    statusText = `❄ Congelado ${Math.ceil(freezeRemainingMilliseconds / MILLISECONDS_PER_SECOND)}s`;
  } else if (specialPiecePending) {
    statusText = '★ Especial en camino';
  } else {
    statusText = `Especial en ${nextSpecialPieceAtLines - lines} líneas`;
  }
  if (specialStatusEl.textContent !== statusText) specialStatusEl.textContent = statusText;
}

function drawGrid() {
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // board (invisible en los niveles con hideLockedBlocks)
  if (!activeChallengeLevel?.hideLockedBlocks)
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        drawBlock(ctx, c, r, board[r][c], BLOCK);

  // ghost
  const gy = ghostY();
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, 0.2);

  // current piece
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);

  if (freezeRemainingMilliseconds > 0) {
    ctx.fillStyle = FREEZE_TINT_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  drawEffects();
}

function drawNext() {
  const NB = 30;
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  const shape = next.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(nextCtx, offX + c, offY + r, shape[r][c], NB);
}

function showOverlay({ title, detail = '', isAccentTitle = false, showRecords = false, buttonText = 'Reiniciar' }) {
  overlayTitle.textContent = title;
  overlayTitle.classList.toggle('victory', isAccentTitle);
  overlayScore.textContent = detail;
  restartBtn.textContent = buttonText;
  if (showRecords) {
    showRecordsPanel();
  } else {
    recordsSectionEl.hidden = true;
    nameForm.hidden = true;
  }
  overlay.classList.remove('hidden');
}

function showStartScreen() {
  pendingRun = null;
  highlightedRank = NO_RANK;
  isNewBestCombo = false;
  isNewMaxLines = false;
  showOverlay({
    title: 'TETRIS',
    detail: gameMode === CHALLENGE_MODE ? 'Modo Desafío · C para cambiar' : 'Modo Clásico · C para cambiar',
    isAccentTitle: true,
    showRecords: true,
    buttonText: 'Jugar',
  });
}

function endGame(title = 'GAME OVER', isVictory = false) {
  if (gameOver) return;
  gameOver = true;
  cancelAnimationFrame(animId);
  draw();
  registerRunResult();
  const levelPrefix = gameMode === CHALLENGE_MODE && !isVictory ? `Nivel ${level} · ` : '';
  showOverlay({
    title,
    detail: `${levelPrefix}Puntuación: ${score.toLocaleString()}`,
    isAccentTitle: isVictory,
    showRecords: true,
  });
}

function togglePause() {
  if (gameOver || isStartScreen) return;
  paused = !paused;
  if (!paused) {
    overlay.classList.add('hidden');
    lastTime = performance.now();
    loop(lastTime);
  } else {
    cancelAnimationFrame(animId);
    showOverlay({ title: 'PAUSA' });
  }
}

function loop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
  updateEffects(dt);
  if (gameMode === CHALLENGE_MODE) {
    updateChallenge(dt);
    if (gameOver) return;
  }
  if (freezeRemainingMilliseconds > 0) {
    freezeRemainingMilliseconds = Math.max(0, freezeRemainingMilliseconds - dt);
    updateSpecialStatus();
  } else {
    dropAccum += dt;
  }
  if (dropAccum >= dropInterval) {
    dropAccum = 0;
    if (!collide(current.shape, current.x, current.y + 1)) {
      current.y++;
      lastActionWasRotation = false;
    } else {
      lockPiece();
      // lockPiece -> spawn may have ended the game; don't schedule another frame
      if (gameOver) return;
    }
  }
  draw();
  animId = requestAnimationFrame(loop);
}

function init(startImmediately = true) {
  commitPendingRecord(); // no perder un record si se reinicia sin pulsar "Guardar"
  maxComboThisGame = 0;
  isStartScreen = !startImmediately;
  board = createBoard();
  score = 0;
  lines = 0;
  level = 1;
  paused = false;
  gameOver = false;
  dropInterval = 1000;
  dropAccum = 0;
  singleRewardPending = false;
  specialPiecePending = false;
  nextSpecialPieceAtLines = SPECIAL_PIECE_LINES_INTERVAL;
  freezeRemainingMilliseconds = 0;
  comboCount = 0;
  backToBackActive = false;
  lastActionWasRotation = false;
  announcements = [];
  flash = null;
  lastTime = performance.now();
  next = randomPiece();
  spawn();
  activeChallengeLevel = null;
  levelElapsedMilliseconds = 0;
  levelClearedLines = 0;
  garbageElapsedMilliseconds = 0;
  if (gameMode === CHALLENGE_MODE) startChallengeLevel(challengeLevelIndex);
  updateHUD();
  updateModeToggle();
  cancelAnimationFrame(animId);
  if (isStartScreen) {
    draw();
    showStartScreen();
    return;
  }
  overlay.classList.add('hidden');
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.target === playerNameInput) return; // escribir el nombre no debe disparar atajos del juego
  ensureAudioContext(); // los navegadores exigen un gesto del usuario para iniciar el audio
  if (e.code === 'KeyP') { togglePause(); return; }
  if (e.code === 'KeyM') { toggleMute(); return; }
  if (e.code === 'KeyC') { toggleGameMode(); return; }
  if (paused || gameOver || isStartScreen) return;
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) {
        current.x--;
        lastActionWasRotation = false;
      }
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) {
        current.x++;
        lastActionWasRotation = false;
      }
      break;
    case 'ArrowDown':
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
  }
  updateHUD();
});

function updateModeToggle() {
  const isChallenge = gameMode === CHALLENGE_MODE;
  modeToggle.textContent = isChallenge ? 'Modo: Desafío' : 'Modo: Clásico';
  modeToggle.setAttribute('aria-pressed', String(isChallenge));
}

function toggleGameMode() {
  gameMode = gameMode === CHALLENGE_MODE ? CLASSIC_MODE : CHALLENGE_MODE;
  challengeLevelIndex = 0;
  init(!isStartScreen);
}

modeToggle.addEventListener('click', () => {
  toggleGameMode();
  modeToggle.blur(); // evita que Espacio (caída) vuelva a activar el botón
});

restartBtn.addEventListener('click', () => {
  restartBtn.blur(); // evita que Espacio (caída) vuelva a activar el botón
  init();
});

init(false);
