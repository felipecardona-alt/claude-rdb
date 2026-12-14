'use strict';

const HUD_EFFECT_LINE_HEIGHT = 20;

function drawLifeIcon(x, y) {
  context.save();
  context.translate(x, y);
  context.rotate(-Math.PI / 2);
  context.strokeStyle = '#fff';
  context.lineWidth   = 1.2;
  context.lineJoin    = 'round';
  context.beginPath();
  context.moveTo( 9,  0);
  context.lineTo(-6, -5);
  context.lineTo(-3,  0);
  context.lineTo(-6,  5);
  context.closePath();
  context.stroke();
  context.restore();
}

function drawHud() {
  context.fillStyle = '#fff';
  context.font = '15px monospace';

  context.textAlign = 'left';
  context.fillText(`SCORE  ${score}`, 14, 26);

  const activeEffects = [
    ['TRIPLE', 'tripleShot', ship.tripleShotTime],
    ['ESCUDO', 'shield', ship.shieldTime],
    ['LENTO',  'slowMotion', ship.slowMotionTime],
    ['HIPER',  'hyperThrust', ship.hyperThrustTime],
    ['BERSERK', 'berserk', ship.berserkTime],
  ].filter(([, , remainingTime]) => remainingTime > 0);
  activeEffects.forEach(([label, type, remainingTime], index) => {
    context.fillStyle = POWER_UP_COLORS[type];
    context.fillText(`${label}  ${Math.ceil(remainingTime)}s`, 14, 46 + index * HUD_EFFECT_LINE_HEIGHT);
  });
  if (novaBombStored) {
    context.fillStyle = POWER_UP_COLORS.novaBomb;
    context.fillText('NOVA [B]', 14, 46 + activeEffects.length * HUD_EFFECT_LINE_HEIGHT);
  }
  context.fillStyle = '#fff';

  context.textAlign = 'center';
  context.fillText(`NIVEL ${level}`, CANVAS_WIDTH / 2, 26);
  context.font = '12px monospace';
  context.fillStyle = 'rgba(255,255,255,0.6)';
  context.fillText(`MEJOR ${Math.max(highScore, score)}`, CANVAS_WIDTH / 2, 44);

  for (let index = 0; index < lives; index++)
    drawLifeIcon(CANVAS_WIDTH - 16 - index * 22, 18);
}

function drawOverlay(title, subtitle) {
  context.textAlign = 'center';
  context.fillStyle = '#fff';
  context.font      = 'bold 46px monospace';
  context.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 18);
  context.font      = '18px monospace';
  context.fillStyle = 'rgba(255,255,255,0.65)';
  context.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 22);
}
