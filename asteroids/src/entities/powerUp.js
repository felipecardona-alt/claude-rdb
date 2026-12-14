'use strict';

const TRIPLE_SHOT_DURATION = 10;           // s
const TRIPLE_SHOT_SPREAD_ANGLE = 0.25;     // rad entre la bala central y las laterales
const POWER_UP_DROP_PROBABILITY = 0.15;    // por asteroide destruido
const POWER_UP_LIFETIME = 8;               // s antes de desaparecer si no se recoge
const POWER_UP_RADIUS = 10;
const POWER_UP_BLINK_THRESHOLD = 2;        // s finales en que parpadea
const POWER_UP_BLINK_RATE = 8;
const POWER_UP_DRIFT_SPEED = 20;
const POWER_UP_TYPES = { TRIPLE_SHOT: 'tripleShot', SHIELD: 'shield', SLOW_MOTION: 'slowMotion', NOVA_BOMB: 'novaBomb', HYPER_THRUST: 'hyperThrust', BERSERK: 'berserk' };
const POWER_UP_COLORS = { tripleShot: '#0ff', shield: '#4f8', slowMotion: '#fa0', novaBomb: '#f4f', hyperThrust: '#f55', berserk: '#48f' };

const SLOW_MOTION_DURATION = 6;                // s
const SLOW_MOTION_ASTEROID_SPEED_FACTOR = 0.5; // velocidad de los asteroides

const HYPER_THRUST_DURATION = 8;               // s
const HYPER_THRUST_ACCELERATION_FACTOR = 2.5;  // multiplica la aceleración (y con ella la velocidad máxima)

const SHIELD_DURATION = 5;                // s
const SHIELD_MARGIN = 9;                   // px entre la nave y el círculo de energía
const SHIELD_BREAK_GRACE_TIME = 0.5;       // s sin daño tras romperse el escudo
const SHIELD_BLINK_THRESHOLD = 1;          // s finales en que parpadea
const SHIELD_BLINK_RATE = 10;

class PowerUp {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    const direction = randomBetween(0, Math.PI * 2);
    this.velocityX = Math.cos(direction) * POWER_UP_DRIFT_SPEED;
    this.velocityY = Math.sin(direction) * POWER_UP_DRIFT_SPEED;
    this.remainingLifetime = POWER_UP_LIFETIME;
    this.radius = POWER_UP_RADIUS;
    this.dead = false;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.remainingLifetime -= deltaTime;
    if (this.remainingLifetime <= 0) this.dead = true;
  }

  isHiddenByBlink() {
    return this.remainingLifetime < POWER_UP_BLINK_THRESHOLD
      && Math.floor(this.remainingLifetime * POWER_UP_BLINK_RATE) % 2 === 0;
  }

  draw() {
    if (this.isHiddenByBlink()) return;
    context.save();
    context.translate(this.x, this.y);
    context.strokeStyle = POWER_UP_COLORS[this.type];
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(0, 0, this.radius, 0, Math.PI * 2);
    context.stroke();
    if (this.type === POWER_UP_TYPES.SHIELD) this.drawShieldIcon();
    else if (this.type === POWER_UP_TYPES.SLOW_MOTION) this.drawSlowMotionIcon();
    else if (this.type === POWER_UP_TYPES.NOVA_BOMB) this.drawNovaBombIcon();
    else if (this.type === POWER_UP_TYPES.HYPER_THRUST) this.drawHyperThrustIcon();
    else if (this.type === POWER_UP_TYPES.BERSERK) this.drawBerserkIcon();
    else this.drawTripleShotIcon();
    context.restore();
  }

  // Rayo
  drawBerserkIcon() {
    context.beginPath();
    context.moveTo(this.radius * 0.2, -this.radius * 0.65);
    context.lineTo(-this.radius * 0.35, this.radius * 0.1);
    context.lineTo(this.radius * 0.1, this.radius * 0.1);
    context.lineTo(-this.radius * 0.2, this.radius * 0.65);
    context.stroke();
  }

  // Doble chevron hacia arriba
  drawHyperThrustIcon() {
    context.beginPath();
    for (const offsetY of [-this.radius * 0.1, this.radius * 0.35]) {
      context.moveTo(-this.radius * 0.5, offsetY + this.radius * 0.1);
      context.lineTo(0, offsetY - this.radius * 0.4);
      context.lineTo(this.radius * 0.5, offsetY + this.radius * 0.1);
    }
    context.stroke();
  }

  // Estallido de rayos
  drawNovaBombIcon() {
    const RAY_COUNT = 8;
    context.beginPath();
    for (let index = 0; index < RAY_COUNT; index++) {
      const angle = (index / RAY_COUNT) * Math.PI * 2;
      context.moveTo(Math.cos(angle) * this.radius * 0.25, Math.sin(angle) * this.radius * 0.25);
      context.lineTo(Math.cos(angle) * this.radius * 0.75, Math.sin(angle) * this.radius * 0.75);
    }
    context.stroke();
  }

  // Círculo interior = escudo
  drawShieldIcon() {
    context.beginPath();
    context.arc(0, 0, this.radius * 0.5, 0, Math.PI * 2);
    context.stroke();
  }

  // Manecillas de reloj
  drawSlowMotionIcon() {
    context.beginPath();
    context.moveTo(0, -this.radius * 0.6);
    context.lineTo(0, 0);
    context.lineTo(this.radius * 0.45, 0);
    context.stroke();
  }

  // Tres trazos en abanico
  drawTripleShotIcon() {
    context.beginPath();
    for (const angle of [-TRIPLE_SHOT_SPREAD_ANGLE * 2, 0, TRIPLE_SHOT_SPREAD_ANGLE * 2]) {
      context.moveTo(0, this.radius * 0.5);
      context.lineTo(Math.sin(angle) * this.radius * 0.8, this.radius * 0.5 - Math.cos(angle) * this.radius);
    }
    context.stroke();
  }
}
