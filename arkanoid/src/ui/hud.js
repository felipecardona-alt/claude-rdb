const HUD_FONT = '16px monospace';
const HUD_COLOR = '#ffffff';
const HUD_TEXT_Y = 28;
const HUD_MARGIN_X = 32;

class Hud {
  constructor(canvasWidth) {
    this.canvasWidth = canvasWidth;
  }

  draw(context, score, highScore, lives) {
    context.fillStyle = HUD_COLOR;
    context.font = HUD_FONT;
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.fillText(`PUNTOS ${score}`, HUD_MARGIN_X, HUD_TEXT_Y);
    context.textAlign = 'center';
    context.fillText(`RÉCORD ${highScore}`, this.canvasWidth / 2, HUD_TEXT_Y);
    context.textAlign = 'right';
    context.fillText(`VIDAS ${lives}`, this.canvasWidth - HUD_MARGIN_X, HUD_TEXT_Y);
  }
}
