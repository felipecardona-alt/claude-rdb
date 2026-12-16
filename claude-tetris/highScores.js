// Tabla de récords local (localStorage). Solo define constantes y funciones:
// game.js las invoca más tarde, cuando el DOM y sus variables ya existen.

const HIGH_SCORES_STORAGE_KEY = 'tetris-high-scores';
const HIGH_SCORE_RECORDS_STORAGE_KEY = 'tetris-high-score-records';
const MAX_HIGH_SCORES = 5;
const MAX_PLAYER_NAME_LENGTH = 12;
const DEFAULT_PLAYER_NAME = 'Anónimo';
const HIGH_SCORE_MODE_LABELS = { classic: 'Clásico', challenge: 'Desafío' };
const HIGH_SCORE_TABLE_HEADERS = ['#', 'Nombre', 'Puntos', 'Líneas', 'Combo', 'Modo'];
const CLEAR_HIGH_SCORES_CONFIRMATION = '¿Borrar todos los récords? Esta acción no se puede deshacer.';
const NO_HIGH_SCORES_MESSAGE = 'Aún no hay récords';

// Estado de la partida terminada que espera un nombre (null si no hay nada pendiente).
const highScoreSession = { pendingEntry: null };

// ---- Almacenamiento ----

function isValidHighScoreEntry(entry) {
  return Boolean(entry)
    && typeof entry.name === 'string'
    && Number.isFinite(entry.score)
    && Number.isFinite(entry.lines)
    && Number.isFinite(entry.bestCombo);
}

function loadHighScores() {
  try {
    const parsedEntries = JSON.parse(localStorage.getItem(HIGH_SCORES_STORAGE_KEY));
    if (!Array.isArray(parsedEntries)) return [];
    return parsedEntries
      .filter(isValidHighScoreEntry)
      .map(entry => ({ ...entry, name: normalizePlayerName(entry.name) }))
      .sort((first, second) => second.score - first.score)
      .slice(0, MAX_HIGH_SCORES);
  } catch (error) {
    return [];
  }
}

function saveHighScores(entries) {
  try {
    localStorage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {}
}

function loadHighScoreRecords() {
  const emptyRecords = { bestCombo: 0, maxLines: 0 };
  try {
    const parsedRecords = JSON.parse(localStorage.getItem(HIGH_SCORE_RECORDS_STORAGE_KEY));
    if (!parsedRecords) return emptyRecords;
    return {
      bestCombo: Number.isFinite(parsedRecords.bestCombo) ? parsedRecords.bestCombo : 0,
      maxLines: Number.isFinite(parsedRecords.maxLines) ? parsedRecords.maxLines : 0,
    };
  } catch (error) {
    return emptyRecords;
  }
}

function updateHighScoreRecords(gameLines, gameBestCombo) {
  const records = loadHighScoreRecords();
  records.bestCombo = Math.max(records.bestCombo, gameBestCombo);
  records.maxLines = Math.max(records.maxLines, gameLines);
  try {
    localStorage.setItem(HIGH_SCORE_RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch (error) {}
}

function clearHighScoreStorage() {
  try {
    localStorage.removeItem(HIGH_SCORES_STORAGE_KEY);
    localStorage.removeItem(HIGH_SCORE_RECORDS_STORAGE_KEY);
  } catch (error) {}
}

// ---- Reglas de la tabla ----

function scoreQualifiesForHighScores(gameScore, entries) {
  if (gameScore <= 0) return false;
  if (entries.length < MAX_HIGH_SCORES) return true;
  return gameScore > entries[entries.length - 1].score;
}

function normalizePlayerName(rawName) {
  const trimmedName = String(rawName).trim().slice(0, MAX_PLAYER_NAME_LENGTH);
  return trimmedName || DEFAULT_PLAYER_NAME;
}

// Inserta la entrada tras las de igual puntuación y devuelve la tabla y su posición.
function insertHighScore(entries, newEntry) {
  const insertionIndex = entries.filter(entry => entry.score >= newEntry.score).length;
  const updatedEntries = [...entries];
  updatedEntries.splice(insertionIndex, 0, newEntry);
  return { entries: updatedEntries.slice(0, MAX_HIGH_SCORES), index: insertionIndex };
}

// ---- Interfaz ----

function createHighScoreCell(tagName, text) {
  const cell = document.createElement(tagName);
  cell.textContent = text;
  return cell;
}

function renderHighScoresTable(container, entries, highlightedIndex = -1) {
  container.replaceChildren();
  if (entries.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'high-scores-empty';
    emptyMessage.textContent = NO_HIGH_SCORES_MESSAGE;
    container.appendChild(emptyMessage);
    return;
  }
  const table = document.createElement('table');
  table.className = 'high-scores-table';
  const headerRow = table.createTHead().insertRow();
  HIGH_SCORE_TABLE_HEADERS.forEach(header => headerRow.appendChild(createHighScoreCell('th', header)));
  const body = table.createTBody();
  entries.forEach((entry, index) => {
    const row = body.insertRow();
    if (index === highlightedIndex) row.classList.add('highlight');
    const modeLabel = HIGH_SCORE_MODE_LABELS[entry.mode] || '—';
    [index + 1, entry.name, entry.score.toLocaleString(), entry.lines, entry.bestCombo, modeLabel]
      .forEach(value => row.appendChild(createHighScoreCell('td', value)));
  });
  container.appendChild(table);
}

function renderHighScoreRecords() {
  const records = loadHighScoreRecords();
  document.getElementById('record-best-combo').textContent = records.bestCombo;
  document.getElementById('record-max-lines').textContent = records.maxLines;
}

function renderStartScreenHighScores() {
  renderHighScoresTable(document.getElementById('start-high-scores'), loadHighScores());
  renderHighScoreRecords();
}

function setHighScoreFormVisible(isVisible) {
  document.getElementById('high-score-form').hidden = !isVisible;
  document.getElementById('new-record-message').hidden = !isVisible;
}

function hideGameOverHighScores() {
  highScoreSession.pendingEntry = null;
  document.getElementById('high-score-section').hidden = true;
}

// Llamar al terminar la partida: registra récords globales y muestra tabla (y formulario si clasifica).
function showGameOverHighScores(gameScore, gameLines, gameBestCombo, gameMode) {
  updateHighScoreRecords(gameLines, gameBestCombo);
  const entries = loadHighScores();
  const qualifies = scoreQualifiesForHighScores(gameScore, entries);
  highScoreSession.pendingEntry = qualifies
    ? { score: gameScore, lines: gameLines, bestCombo: gameBestCombo, mode: gameMode }
    : null;
  renderHighScoresTable(document.getElementById('overlay-high-scores'), entries);
  setHighScoreFormVisible(qualifies);
  document.getElementById('high-score-section').hidden = false;
  if (qualifies) {
    const nameInput = document.getElementById('player-name');
    nameInput.value = '';
    nameInput.focus();
  }
}

function submitHighScore() {
  const pendingEntry = highScoreSession.pendingEntry;
  if (!pendingEntry) return;
  const nameInput = document.getElementById('player-name');
  const newEntry = {
    name: normalizePlayerName(nameInput.value),
    ...pendingEntry,
    date: new Date().toISOString(),
  };
  const result = insertHighScore(loadHighScores(), newEntry);
  saveHighScores(result.entries);
  highScoreSession.pendingEntry = null;
  setHighScoreFormVisible(false);
  renderHighScoresTable(document.getElementById('overlay-high-scores'), result.entries, result.index);
  nameInput.blur();
}

function clearHighScores() {
  if (!confirm(CLEAR_HIGH_SCORES_CONFIRMATION)) return;
  clearHighScoreStorage();
  highScoreSession.pendingEntry = null;
  setHighScoreFormVisible(false);
  renderHighScoresTable(document.getElementById('overlay-high-scores'), []);
  renderStartScreenHighScores();
}

function setupHighScoreControls() {
  const nameInput = document.getElementById('player-name');
  nameInput.maxLength = MAX_PLAYER_NAME_LENGTH;
  nameInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submitHighScore();
    }
  });
  document.getElementById('high-score-form').addEventListener('submit', event => {
    event.preventDefault();
    submitHighScore();
  });
  document.querySelectorAll('.clear-scores-btn').forEach(button => {
    button.addEventListener('click', () => {
      clearHighScores();
      button.blur(); // evita que Espacio (caída) vuelva a activar el botón
    });
  });
}
