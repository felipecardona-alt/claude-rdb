'use strict';

const MISSILE_SPEED = 400;
const MISSILE_RADIUS = 4;
const MISSILE_TIME_TO_LIVE = 1.4;      // s
const MISSILE_BLAST_RADIUS = 80;       // px de la explosión al impactar
const MISSILE_BODY_LENGTH = 12;
const MISSILE_COLOR = '#6cf';

// Misma interfaz que Bullet (update/draw/dead/radius); el blastRadius hace que explote al impactar
class Missile {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.velocityX = Math.cos(angle) * MISSILE_SPEED;
    this.velocityY = Math.sin(angle) * MISSILE_SPEED;
    this.timeToLive = MISSILE_TIME_TO_LIVE;
    this.radius = MISSILE_RADIUS;
    this.blastRadius = MISSILE_BLAST_RADIUS;
    this.dead = false;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.timeToLive -= deltaTime;
    if (this.timeToLive <= 0) this.dead = true;
  }

  draw() {
    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.angle);
    context.strokeStyle = '#fff';
    context.fillStyle = MISSILE_COLOR;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(MISSILE_BODY_LENGTH / 2 + 3, 0);   // punta
    context.lineTo(MISSILE_BODY_LENGTH / 2, -3);
    context.lineTo(-MISSILE_BODY_LENGTH / 2, -3);
    context.lineTo(-MISSILE_BODY_LENGTH / 2, 3);
    context.lineTo(MISSILE_BODY_LENGTH / 2, 3);
    context.closePath();
    context.fill();
    context.stroke();
    // Estela
    context.strokeStyle = 'rgba(70, 150, 255, 0.9)';
    context.beginPath();
    context.moveTo(-MISSILE_BODY_LENGTH / 2, 0);
    context.lineTo(-MISSILE_BODY_LENGTH / 2 - randomBetween(5, 12), 0);
    context.stroke();
    context.restore();
  }
}
