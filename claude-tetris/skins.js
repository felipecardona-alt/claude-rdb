'use strict';

// ---- Skins visuales ----
// Cada skin: { name, colors[], boardBackground, gridColor, drawBlock(context, x, y, color, size, alpha) }.
// `colors` conserva los mismos indices que COLORS de game.js (0 = null, 19 = comodin, 20 = basura).
// boardBackground / gridColor en null significan "usar el tema claro/oscuro de la pagina".

const SKIN_KEY = 'tetris-skin';
const DEFAULT_SKIN_ID = 'retro';

const BLOCK_PADDING = 1;
const HIGHLIGHT_HEIGHT = 4;
const HIGHLIGHT_COLOR = 'rgba(255,255,255,0.12)';

const NEON_BOARD_BACKGROUND = '#000000';
const NEON_GRID_COLOR = '#1a1a2e';
const NEON_GLOW_BLUR_RATIO = 0.5;
const NEON_FILL_ALPHA = 0.85;

const PASTEL_CORNER_RADIUS_RATIO = 0.3;
const PASTEL_SHINE_COLOR = 'rgba(255,255,255,0.35)';
const PASTEL_SHINE_HEIGHT_RATIO = 0.3;

const PIXEL_GRID_DIVISIONS = 3;
const PIXEL_LIGHT_COLOR = 'rgba(255,255,255,0.28)';
const PIXEL_DARK_COLOR = 'rgba(0,0,0,0.28)';
const PIXEL_SHADE_PATTERN = [
  [1, 1, 0],
  [1, 0, -1],
  [0, -1, -1],
];

const NEON_COLORS = [
  null,
  '#00f0ff', '#fff700', '#d400ff', '#39ff14', '#ff1744', '#4d7cff', '#ff9100', // piezas 1-7
  '#ff2bd6', '#00ffc8', '#b6ff00',                                             // pentominos 8-10
  '#ffff66', '#9fb8c4',                                                        // 1x1 y hueca
  '#ff4d4d', '#ffc400', '#ffc400', '#c44dff', '#c49a6c', '#7df9ff',            // especiales 13-18
  '#ffffff',                                                                   // comodin
  '#8fa3ad',                                                                   // basura
];

const PASTEL_COLORS = [
  null,
  '#a8e6ef', '#fff1b8', '#d9b8e6', '#bfe6c4', '#f5b8b8', '#bcd8f5', '#fbd3a3', // piezas 1-7
  '#f8bbd0', '#a8dcd6', '#d4eab8',                                             // pentominos 8-10
  '#fff8c4', '#d3dde2',                                                        // 1x1 y hueca
  '#ef9a9a', '#ffe082', '#ffe082', '#ce93d8', '#bcaaa4', '#b2ebf2',            // especiales 13-18
  '#fdfdfd',                                                                   // comodin
  '#b0bec5',                                                                   // basura
];

function getBlockBounds(x, y, size) {
  return {
    left: x * size + BLOCK_PADDING,
    top: y * size + BLOCK_PADDING,
    side: size - BLOCK_PADDING * 2,
  };
}

function drawRetroBlock(context, x, y, color, size) {
  const { left, top, side } = getBlockBounds(x, y, size);
  context.fillStyle = color;
  context.fillRect(left, top, side, side);
  context.fillStyle = HIGHLIGHT_COLOR;
  context.fillRect(left, top, side, HIGHLIGHT_HEIGHT);
}

function drawNeonBlock(context, x, y, color, size) {
  const { left, top, side } = getBlockBounds(x, y, size);
  context.save();
  context.shadowColor = color;
  context.shadowBlur = size * NEON_GLOW_BLUR_RATIO;
  context.fillStyle = color;
  context.globalAlpha *= NEON_FILL_ALPHA;
  context.fillRect(left, top, side, side);
  context.restore(); // restablece shadowBlur, shadowColor y globalAlpha
  context.fillStyle = HIGHLIGHT_COLOR;
  context.fillRect(left, top, side, HIGHLIGHT_HEIGHT);
}

function addRoundedRectanglePath(context, left, top, width, height, radius) {
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(left, top, width, height, radius);
    return;
  }
  // Alternativa para navegadores sin roundRect
  const right = left + width;
  const bottom = top + height;
  context.moveTo(left + radius, top);
  context.arcTo(right, top, right, bottom, radius);
  context.arcTo(right, bottom, left, bottom, radius);
  context.arcTo(left, bottom, left, top, radius);
  context.arcTo(left, top, right, top, radius);
  context.closePath();
}

function drawPastelBlock(context, x, y, color, size) {
  const { left, top, side } = getBlockBounds(x, y, size);
  const radius = size * PASTEL_CORNER_RADIUS_RATIO;
  context.fillStyle = color;
  addRoundedRectanglePath(context, left, top, side, side, radius);
  context.fill();
  context.fillStyle = PASTEL_SHINE_COLOR;
  addRoundedRectanglePath(context, left + radius / 2, top + 2, side - radius, side * PASTEL_SHINE_HEIGHT_RATIO, radius / 2);
  context.fill();
}

function drawPixelBlock(context, x, y, color, size) {
  const { left, top, side } = getBlockBounds(x, y, size);
  const cellSide = side / PIXEL_GRID_DIVISIONS;
  context.fillStyle = color;
  context.fillRect(left, top, side, side);
  for (let row = 0; row < PIXEL_GRID_DIVISIONS; row++) {
    for (let column = 0; column < PIXEL_GRID_DIVISIONS; column++) {
      const shade = PIXEL_SHADE_PATTERN[row][column];
      if (shade === 0) continue;
      context.fillStyle = shade > 0 ? PIXEL_LIGHT_COLOR : PIXEL_DARK_COLOR;
      context.fillRect(left + column * cellSide, top + row * cellSide, cellSide, cellSide);
    }
  }
}

const SKINS = {
  retro: {
    name: 'Retro',
    get colors() { return COLORS; }, // evaluado de forma diferida: COLORS vive en game.js
    boardBackground: null,
    gridColor: null,
    drawBlock: drawRetroBlock,
  },
  neon: {
    name: 'Neón',
    colors: NEON_COLORS,
    boardBackground: NEON_BOARD_BACKGROUND,
    gridColor: NEON_GRID_COLOR,
    drawBlock: drawNeonBlock,
  },
  pastel: {
    name: 'Pastel',
    colors: PASTEL_COLORS,
    boardBackground: null,
    gridColor: null,
    drawBlock: drawPastelBlock,
  },
  pixel: {
    name: 'Pixel art',
    get colors() { return COLORS; },
    boardBackground: null,
    gridColor: null,
    drawBlock: drawPixelBlock,
  },
};

let activeSkinId = DEFAULT_SKIN_ID;

function getActiveSkin() {
  return SKINS[activeSkinId];
}

function isKnownSkinId(skinId) {
  return Object.prototype.hasOwnProperty.call(SKINS, skinId);
}

function loadSavedSkinId() {
  try {
    const savedSkinId = localStorage.getItem(SKIN_KEY);
    if (isKnownSkinId(savedSkinId)) return savedSkinId;
  } catch (error) {}
  return DEFAULT_SKIN_ID;
}

function saveSkinId(skinId) {
  try { localStorage.setItem(SKIN_KEY, skinId); } catch (error) {}
}

// Cambia la skin activa y ajusta el fondo de los canvas (null = el del tema de la pagina).
function setActiveSkin(skinId, canvasElements) {
  activeSkinId = isKnownSkinId(skinId) ? skinId : DEFAULT_SKIN_ID;
  const background = getActiveSkin().boardBackground ?? '';
  canvasElements.forEach(canvasElement => { canvasElement.style.background = background; });
}

function populateSkinSelect(selectElement) {
  Object.keys(SKINS).forEach(skinId => {
    const option = document.createElement('option');
    option.value = skinId;
    option.textContent = SKINS[skinId].name;
    selectElement.appendChild(option);
  });
  selectElement.value = activeSkinId;
}

function resolveGridColor(themeGridColor) {
  return getActiveSkin().gridColor ?? themeGridColor;
}
