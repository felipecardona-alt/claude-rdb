'use strict';

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const direction = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(30, 130);
    this.velocityX = Math.cos(direction) * speed;
    this.velocityY = Math.sin(direction) * speed;
    this.lifetime = randomBetween(0.4, 1.1);
    this.remainingLifetime = this.lifetime;
    this.dead = false;
  }

  update(deltaTime) {
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;
    this.remainingLifetime -= deltaTime;
    if (this.remainingLifetime <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.remainingLifetime / this.lifetime;
    context.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(this.x, this.y);
    context.lineTo(this.x - this.velocityX * 0.05, this.y - this.velocityY * 0.05);
    context.stroke();
  }
}
