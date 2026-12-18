const HUD_FONT = '16px monospace';
const HUD_COLOR = '#ffffff';
const HUD_TEXT_Y = 28;
const HUD_LEVEL_TEXT_Y = 46;
const HUD_MARGIN_X = 32;
const HUD_LIFE_ICON_SIZE = 16;
const HUD_LIFE_ICON_GAP = 6;
const HUD_LIVES_LABEL_GAP = 10;

class Hud {
  constructor(canvasWidth, maxLives, totalLevels) {
    this.canvasWidth = canvasWidth;
    this.maxLives = maxLives;
    this.totalLevels = totalLevels;
  }

  draw(context, score, highScore, lives, currentLevel) {
    context.fillStyle = HUD_COLOR;
    context.font = HUD_FONT;
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.fillText(`PUNTOS ${score}`, HUD_MARGIN_X, HUD_TEXT_Y);
    context.fillText(`NIVEL ${currentLevel}/${this.totalLevels}`, HUD_MARGIN_X, HUD_LEVEL_TEXT_Y);
    context.textAlign = 'center';
    context.fillText(`RÉCORD ${highScore}`, this.canvasWidth / 2, HUD_TEXT_Y);
    this.drawLives(context, lives);
  }

  drawLives(context, lives) {
    const iconStep = HUD_LIFE_ICON_SIZE + HUD_LIFE_ICON_GAP;
    const iconsWidth = this.maxLives * iconStep - HUD_LIFE_ICON_GAP;
    const iconsLeft = this.canvasWidth - HUD_MARGIN_X - iconsWidth;
    context.textAlign = 'right';
    context.fillText('VIDAS', iconsLeft - HUD_LIVES_LABEL_GAP, HUD_TEXT_Y);
    for (let index = 0; index < lives; index += 1) {
      drawSprite(
        context,
        'ball',
        iconsLeft + index * iconStep,
        HUD_TEXT_Y - HUD_LIFE_ICON_SIZE / 2,
        HUD_LIFE_ICON_SIZE,
        HUD_LIFE_ICON_SIZE,
      );
    }
  }
}
