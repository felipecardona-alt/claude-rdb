'use strict';

const MENU_TITLE_FONT = 'bold 64px monospace';
const MENU_TEXT_FONT = '18px monospace';
const MENU_MUTED_COLOR = 'rgba(255,255,255,0.65)';
const MENU_RECORD_COLOR = '#ffd34d';

function drawCenteredText(text, y, font, color) {
  context.font = font;
  context.fillStyle = color;
  context.fillText(text, CANVAS_WIDTH / 2, y);
}

function drawMenu() {
  context.textAlign = 'center';
  drawCenteredText('ASTEROIDS', CANVAS_HEIGHT / 2 - 80, MENU_TITLE_FONT, '#fff');
  drawCenteredText(`MEJOR PUNTAJE: ${highScore}`, CANVAS_HEIGHT / 2 - 10, 'bold 22px monospace', MENU_RECORD_COLOR);
  drawCenteredText('ESPACIO PARA JUGAR', CANVAS_HEIGHT / 2 + 40, MENU_TEXT_FONT, '#fff');
  drawCenteredText('← → / A D girar   ↑ / W impulso   ESPACIO disparar   B bomba nova',
    CANVAS_HEIGHT / 2 + 90, '14px monospace', MENU_MUTED_COLOR);
}

function drawGameOverStats() {
  context.textAlign = 'center';
  drawCenteredText('GAME OVER', CANVAS_HEIGHT / 2 - 50, 'bold 46px monospace', '#fff');
  drawCenteredText(`PUNTAJE: ${score}   NIVEL: ${level}`, CANVAS_HEIGHT / 2, MENU_TEXT_FONT, '#fff');
  const recordText = isNewHighScore ? `¡NUEVO RÉCORD! ${highScore}` : `MEJOR PUNTAJE: ${highScore}`;
  drawCenteredText(recordText, CANVAS_HEIGHT / 2 + 35, 'bold 20px monospace', MENU_RECORD_COLOR);
  drawCenteredText('ESPACIO PARA REINICIAR', CANVAS_HEIGHT / 2 + 80, MENU_TEXT_FONT, MENU_MUTED_COLOR);
}
