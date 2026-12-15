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

function tryRotate() {
  const rotated = rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      return;
    }
  }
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

function clearLines() {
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
  if (cleared) {
    lines += cleared;
    score += (LINE_SCORES[cleared] || 0) * level;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 90);
    scheduleSpecialPiece();
    updateHUD();
  }
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  score += (gy - current.y) * 2;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    score += 1;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  if (isSpecialType(current.type)) applySpecialEffect(current);
  else merge();
  clearLines();
  updateHUD();
  spawn();
}

function spawn() {
  current = next;
  next = randomPiece();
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

  // board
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

function endGame() {
  gameOver = true;
  cancelAnimationFrame(animId);
  draw();
  overlayTitle.textContent = 'GAME OVER';
  overlayScore.textContent = `Puntuación: ${score.toLocaleString()}`;
  overlay.classList.remove('hidden');
}

function togglePause() {
  if (gameOver) return;
  paused = !paused;
  if (!paused) {
    lastTime = performance.now();
    loop(lastTime);
  } else {
    cancelAnimationFrame(animId);
    overlayTitle.textContent = 'PAUSA';
    overlayScore.textContent = '';
    overlay.classList.remove('hidden');
  }
}

function loop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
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
    } else {
      lockPiece();
      // lockPiece -> spawn may have ended the game; don't schedule another frame
      if (gameOver) return;
    }
  }
  draw();
  animId = requestAnimationFrame(loop);
}

function init() {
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
  lastTime = performance.now();
  next = randomPiece();
  spawn();
  updateHUD();
  overlay.classList.add('hidden');
  cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.code === 'KeyP') { togglePause(); return; }
  if (paused || gameOver) return;
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) current.x--;
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) current.x++;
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

restartBtn.addEventListener('click', init);

init();
