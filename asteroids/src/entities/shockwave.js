'use strict';

const SHOCKWAVE_DURATION = 0.35;   // s

// Anillo que se expande y se desvanece; comparte interfaz con Particle (update/draw/dead)
class Shockwave {
  constructor(x, y, maximumRadius, color) {
    this.x = x;
    this.y = y;
    this.maximumRadius = maximumRadius;
    this.color = color;
    this.elapsedTime = 0;
    this.dead = false;
  }

  update(deltaTime) {
    this.elapsedTime += deltaTime;
    if (this.elapsedTime >= SHOCKWAVE_DURATION) this.dead = true;
  }

  draw() {
    const progress = Math.min(this.elapsedTime / SHOCKWAVE_DURATION, 1);
    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = this.color;
    context.lineWidth = 3 * (1 - progress) + 1;
    context.beginPath();
    context.arc(this.x, this.y, this.maximumRadius * progress, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}
