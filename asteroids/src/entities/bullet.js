'use strict';

const BULLET_SPEED = 520;

class Bullet {
  constructor(x, y, angle, isBerserk = false) {
    const speed = isBerserk ? BULLET_SPEED * BERSERK_BULLET_SPEED_FACTOR : BULLET_SPEED;
    this.x = x;
    this.y = y;
    this.velocityX = Math.cos(angle) * speed;
    this.velocityY = Math.sin(angle) * speed;
    this.timeToLive = 1.1;
    this.radius = isBerserk ? BERSERK_BULLET_RADIUS : 2;
    this.color = isBerserk ? BERSERK_BULLET_COLOR : '#fff';
    this.dead = false;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.timeToLive -= deltaTime;
    if (this.timeToLive <= 0) this.dead = true;
  }

  draw() {
    context.fillStyle = this.color;
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();
  }
}
