'use strict';

function draw() {
  context.fillStyle = '#000';
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  particles.forEach(particle => particle.draw());
  asteroids.forEach(asteroid => asteroid.draw());
  if (powerUp) powerUp.draw();
  bullets.forEach(bullet => bullet.draw());
  ship.draw();
  drawNovaFlash();

  drawHud();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}
