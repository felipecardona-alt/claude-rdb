'use strict';

const BULLET_SPEED = 520;

class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.velocityX = Math.cos(angle) * BULLET_SPEED;
    this.velocityY = Math.sin(angle) * BULLET_SPEED;
    this.timeToLive = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.timeToLive -= deltaTime;
    if (this.timeToLive <= 0) this.dead = true;
  }

  draw() {
    context.fillStyle = '#fff';
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();
  }
}
