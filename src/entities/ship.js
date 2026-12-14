'use strict';

const SHIP_ROTATION_SPEED = 3.5;   // rad/s
const SHIP_THRUST_ACCELERATION = 260;  // px/s²
const SHIP_DRAG_FACTOR = 0.987;
const SHIP_NOSE_OFFSET = 21;

class Ship {
  constructor() { this.reset(); }

  reset() {
    this.x      = CANVAS_WIDTH / 2;
    this.y      = CANVAS_HEIGHT / 2;
    this.angle  = -Math.PI / 2;
    this.velocityX = 0;
    this.velocityY = 0;
    this.radius = 12;
    this.thrusting      = false;
    this.invincibleTime = 3;
    this.shootCooldown  = 0;
    this.tripleShotTime = 0;
    this.shieldTime     = 0;
    this.slowMotionTime = 0;
    this.hyperThrustTime = 0;
    this.shieldGraceTime = 0;
    this.dead           = false;
  }

  hasTripleShot() { return this.tripleShotTime > 0; }

  activateTripleShot() { this.tripleShotTime = TRIPLE_SHOT_DURATION; }

  hasSlowMotion() { return this.slowMotionTime > 0; }

  activateSlowMotion() { this.slowMotionTime = SLOW_MOTION_DURATION; }

  hasHyperThrust() { return this.hyperThrustTime > 0; }

  activateHyperThrust() { this.hyperThrustTime = HYPER_THRUST_DURATION; }

  hasShield() { return this.shieldTime > 0; }

  activateShield() { this.shieldTime = SHIELD_DURATION; }

  // El escudo absorbe un impacto y da un breve margen para alejarse del asteroide
  absorbHit() {
    this.shieldTime = 0;
    this.shieldGraceTime = SHIELD_BREAK_GRACE_TIME;
  }

  isVulnerable() { return this.invincibleTime <= 0 && this.shieldGraceTime <= 0; }

  drawShield() {
    const isBlinkingOff = this.shieldTime < SHIELD_BLINK_THRESHOLD
      && Math.floor(this.shieldTime * SHIELD_BLINK_RATE) % 2 === 0;
    if (isBlinkingOff) return;
    context.strokeStyle = POWER_UP_COLORS.shield;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(0, 0, this.radius + SHIELD_MARGIN, 0, Math.PI * 2);
    context.stroke();
  }

  update(deltaTime) {
    if (this.dead) return;
    if (this.invincibleTime > 0) this.invincibleTime -= deltaTime;
    if (this.shootCooldown  > 0) this.shootCooldown  -= deltaTime;
    if (this.tripleShotTime > 0) this.tripleShotTime -= deltaTime;
    if (this.shieldTime     > 0) this.shieldTime     -= deltaTime;
    if (this.slowMotionTime > 0) this.slowMotionTime -= deltaTime;
    if (this.hyperThrustTime > 0) this.hyperThrustTime -= deltaTime;
    if (this.shieldGraceTime > 0) this.shieldGraceTime -= deltaTime;

    if (heldKeys['ArrowLeft'])  this.angle -= SHIP_ROTATION_SPEED * deltaTime;
    if (heldKeys['ArrowRight']) this.angle += SHIP_ROTATION_SPEED * deltaTime;

    this.thrusting = !!heldKeys['ArrowUp'];
    if (this.thrusting) {
      const acceleration = this.hasHyperThrust()
        ? SHIP_THRUST_ACCELERATION * HYPER_THRUST_ACCELERATION_FACTOR
        : SHIP_THRUST_ACCELERATION;
      this.velocityX += Math.cos(this.angle) * acceleration * deltaTime;
      this.velocityY += Math.sin(this.angle) * acceleration * deltaTime;
    }

    this.velocityX *= SHIP_DRAG_FACTOR;
    this.velocityY *= SHIP_DRAG_FACTOR;
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const muzzleX = this.x + Math.cos(this.angle) * SHIP_NOSE_OFFSET;
    const muzzleY = this.y + Math.sin(this.angle) * SHIP_NOSE_OFFSET;
    return this.createBullets(muzzleX, muzzleY);
  }

  createBullets(muzzleX, muzzleY) {
    if (!this.hasTripleShot()) return [new Bullet(muzzleX, muzzleY, this.angle)];
    return [-TRIPLE_SHOT_SPREAD_ANGLE, 0, TRIPLE_SHOT_SPREAD_ANGLE]
      .map(offset => new Bullet(muzzleX, muzzleY, this.angle + offset));
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincibleTime > 0 && Math.floor(this.invincibleTime * 8) % 2 === 0) return;

    context.save();
    context.translate(this.x, this.y);
    if (this.hasShield()) this.drawShield();
    context.rotate(this.angle);
    context.strokeStyle = '#fff';
    context.lineWidth   = 1.5;
    context.lineJoin    = 'round';

    // Silueta clásica: triángulo con muesca trasera
    context.beginPath();
    context.moveTo( 20,  0);   // nariz
    context.lineTo(-12, -9);   // ala izquierda
    context.lineTo( -7,  0);   // muesca trasera
    context.lineTo(-12,  9);   // ala derecha
    context.closePath();
    context.stroke();

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      context.beginPath();
      context.moveTo(-8, -4);
      context.lineTo(-8 - randomBetween(6, 14), 0);
      context.lineTo(-8,  4);
      context.strokeStyle = 'rgba(255, 130, 0, 0.85)';
      context.stroke();
    }

    context.restore();
  }
}
