const SCREEN_OVERLAY_COLOR = 'rgba(11, 11, 20, 0.75)';
const SCREEN_TEXT_COLOR = '#ffffff';
const SCREEN_TITLE_FONT = 'bold 48px monospace';
const SCREEN_SUBTITLE_FONT = '20px monospace';
const SCREEN_DETAIL_FONT = '16px monospace';
const SCREEN_TITLE_OFFSET_Y = -40;
const SCREEN_SUBTITLE_OFFSET_Y = 10;
const SCREEN_DETAIL_OFFSET_Y = 50;
const SCREEN_PROMPT_OFFSET_Y = 80;
const RESTART_PROMPT = 'Espacio o clic para jugar';
const CONTINUE_PROMPT = 'Espacio o clic para continuar';
const PAUSE_TITLE = 'Pausa';
const PAUSE_HINT = 'P o Esc para continuar';
const PAUSE_OVERLAY_COLOR = 'rgba(0, 0, 0, 0.6)';

class ScreenRenderer {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  draw(context, state, score, highScore, currentLevel) {
    if (state === GAME_STATES.START) {
      this.drawStartScreen(context, highScore);
    } else if (state === GAME_STATES.LEVEL_COMPLETE) {
      this.drawLevelCompleteScreen(context, score, currentLevel);
    } else if (state === GAME_STATES.GAME_OVER) {
      this.drawGameOverScreen(context, score, highScore);
    } else if (state === GAME_STATES.VICTORY) {
      this.drawVictoryScreen(context, score, highScore);
    } else if (state === GAME_STATES.PAUSED) {
      this.drawPauseScreen(context);
    }
  }

  drawPauseScreen(context) {
    this.drawOverlay(context, PAUSE_OVERLAY_COLOR);
    this.drawText(context, PAUSE_TITLE, SCREEN_TITLE_FONT, SCREEN_TITLE_OFFSET_Y);
    this.drawText(context, PAUSE_HINT, SCREEN_SUBTITLE_FONT, SCREEN_SUBTITLE_OFFSET_Y);
  }

  drawStartScreen(context, highScore) {
    this.drawOverlay(context);
    this.drawText(context, 'Ladrillazo', SCREEN_TITLE_FONT, SCREEN_TITLE_OFFSET_Y);
    this.drawText(context, RESTART_PROMPT, SCREEN_SUBTITLE_FONT, SCREEN_SUBTITLE_OFFSET_Y);
    this.drawText(context, `Récord: ${highScore}`, SCREEN_DETAIL_FONT, SCREEN_DETAIL_OFFSET_Y);
  }

  drawLevelCompleteScreen(context, score, currentLevel) {
    const nextLevel = LEVEL_DEFINITIONS[currentLevel];
    this.drawOverlay(context);
    this.drawText(context, `Nivel ${currentLevel} completado`, SCREEN_TITLE_FONT, SCREEN_TITLE_OFFSET_Y);
    this.drawText(context, `Siguiente: ${nextLevel.name}`, SCREEN_SUBTITLE_FONT, SCREEN_SUBTITLE_OFFSET_Y);
    this.drawText(context, `Puntaje: ${score}`, SCREEN_DETAIL_FONT, SCREEN_DETAIL_OFFSET_Y);
    this.drawText(context, CONTINUE_PROMPT, SCREEN_DETAIL_FONT, SCREEN_PROMPT_OFFSET_Y);
  }

  drawGameOverScreen(context, score, highScore) {
    this.drawOverlay(context);
    this.drawText(context, 'Fin de la partida', SCREEN_TITLE_FONT, SCREEN_TITLE_OFFSET_Y);
    this.drawText(context, `Puntaje final: ${score}`, SCREEN_SUBTITLE_FONT, SCREEN_SUBTITLE_OFFSET_Y);
    this.drawText(context, `Récord: ${highScore}`, SCREEN_DETAIL_FONT, SCREEN_DETAIL_OFFSET_Y);
    this.drawText(context, RESTART_PROMPT, SCREEN_DETAIL_FONT, SCREEN_PROMPT_OFFSET_Y);
  }

  drawVictoryScreen(context, score, highScore) {
    this.drawOverlay(context);
    this.drawText(context, '¡Victoria!', SCREEN_TITLE_FONT, SCREEN_TITLE_OFFSET_Y);
    this.drawText(context, `Puntaje final: ${score}`, SCREEN_SUBTITLE_FONT, SCREEN_SUBTITLE_OFFSET_Y);
    this.drawText(context, `Récord: ${highScore}`, SCREEN_DETAIL_FONT, SCREEN_DETAIL_OFFSET_Y);
    this.drawText(context, RESTART_PROMPT, SCREEN_DETAIL_FONT, SCREEN_PROMPT_OFFSET_Y);
  }

  drawOverlay(context, color = SCREEN_OVERLAY_COLOR) {
    context.fillStyle = color;
    context.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  drawText(context, text, font, offsetY) {
    context.fillStyle = SCREEN_TEXT_COLOR;
    context.font = font;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, this.canvasWidth / 2, this.canvasHeight / 2 + offsetY);
  }
}
