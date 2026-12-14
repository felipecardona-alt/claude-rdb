'use strict';

const SHIP_ROTATION_SPEED = 3.5;   // rad/s
const SHIP_THRUST_ACCELERATION = 260;  // px/s²
const SHIP_DRAG_FACTOR = 0.987;
const SHIP_NOSE_OFFSET = 21;
const SHIP_SHOOT_COOLDOWN = 0.2;   // s entre disparos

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
    this.berserkTime    = 0;
    this.berserkShotCount = 0;
    this.transformation = null;   // TransformationBubble | null
    this.shieldGraceTime = 0;
    this.dead           = false;
  }

  hasBerserk() { return this.berserkTime > 0; }

  activateBerserk() {
    const wasBerserk = this.hasBerserk();
    this.berserkTime = BERSERK_DURATION;
    this.berserkShotCount = 0;
    if (!wasBerserk) this.transformation = new TransformationBubble(true);
  }

  // Casco que se ve ahora: durante la transformación cambia a mitad de la burbuja
  showsBerserkHull() {
    return this.transformation ? this.transformation.showsBerserkHull() : this.hasBerserk();
  }

  updateBerserk(deltaTime) {
    if (this.berserkTime > 0) {
      this.berserkTime -= deltaTime;
      if (this.berserkTime <= 0) this.transformation = new TransformationBubble(false);
    }
    if (this.transformation) {
      this.transformation.update(deltaTime);
      if (this.transformation.dead) this.transformation = null;
    }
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
    this.updateBerserk(deltaTime);

    const rotationSpeed = this.hasBerserk() ? SHIP_ROTATION_SPEED * BERSERK_ROTATION_FACTOR : SHIP_ROTATION_SPEED;
    if (isAnyKeyHeld(ROTATE_LEFT_KEYS))  this.angle -= rotationSpeed * deltaTime;
    if (isAnyKeyHeld(ROTATE_RIGHT_KEYS)) this.angle += rotationSpeed * deltaTime;

    this.thrusting = isAnyKeyHeld(THRUST_KEYS);
    if (this.thrusting) {
      const acceleration = this.thrustAcceleration();
      this.velocityX += Math.cos(this.angle) * acceleration * deltaTime;
      this.velocityY += Math.sin(this.angle) * acceleration * deltaTime;
    }

    this.velocityX *= SHIP_DRAG_FACTOR;
    this.velocityY *= SHIP_DRAG_FACTOR;
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
  }

  thrustAcceleration() {
    let acceleration = SHIP_THRUST_ACCELERATION;
    if (this.hasHyperThrust()) acceleration *= HYPER_THRUST_ACCELERATION_FACTOR;
    if (this.hasBerserk()) acceleration *= BERSERK_ACCELERATION_FACTOR;
    return acceleration;
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = this.hasBerserk() ? SHIP_SHOOT_COOLDOWN * BERSERK_SHOOT_COOLDOWN_FACTOR : SHIP_SHOOT_COOLDOWN;
    const muzzleX = this.x + Math.cos(this.angle) * SHIP_NOSE_OFFSET;
    const muzzleY = this.y + Math.sin(this.angle) * SHIP_NOSE_OFFSET;
    return this.createBullets(muzzleX, muzzleY);
  }

  createBullets(muzzleX, muzzleY) {
    const isBerserk = this.hasBerserk();
    if (isBerserk) this.berserkShotCount++;
    const isMissileShot = isBerserk && this.berserkShotCount % BERSERK_MISSILE_EVERY_NTH_SHOT === 0;
    const createProjectile = isMissileShot
      ? angle => new Missile(muzzleX, muzzleY, angle)
      : angle => new Bullet(muzzleX, muzzleY, angle, isBerserk);
    const offsets = this.hasTripleShot() ? [-TRIPLE_SHOT_SPREAD_ANGLE, 0, TRIPLE_SHOT_SPREAD_ANGLE] : [0];
    return offsets.map(offset => createProjectile(this.angle + offset));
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

    if (this.transformation) {
      context.shadowColor = `rgb(${TRANSFORMATION_COLOR})`;
      context.shadowBlur = TRANSFORMATION_GLOW_BLUR * this.transformation.glow;
    }
    if (this.showsBerserkHull()) this.drawBerserkHull();
    else this.drawClassicHull();

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) this.drawFlame();

    // La burbuja se dibuja sin rotación para que su reflejo siempre quede arriba
    if (this.transformation) {
      context.shadowBlur = 0;
      context.rotate(-this.angle);
      this.transformation.draw();
    }

    context.restore();
  }

  // Silueta clásica: triángulo con muesca trasera
  drawClassicHull() {
    context.beginPath();
    context.moveTo( 20,  0);   // nariz
    context.lineTo(-12, -9);   // ala izquierda
    context.lineTo( -7,  0);   // muesca trasera
    context.lineTo(-12,  9);   // ala derecha
    context.closePath();
    context.stroke();
  }

  // Silueta Berserk: casco blindado con alas dobles, más ancha y robusta
  drawBerserkHull() {
    context.beginPath();
    context.moveTo( 22,   0);   // nariz
    context.lineTo(  6,  -6);
    context.lineTo( -2, -15);   // punta ala izquierda
    context.lineTo(-14, -13);
    context.lineTo(-10,  -5);
    context.lineTo( -8,   0);   // muesca trasera
    context.lineTo(-10,   5);
    context.lineTo(-14,  13);
    context.lineTo( -2,  15);   // punta ala derecha
    context.lineTo(  6,   6);
    context.closePath();
    context.stroke();

    // Refuerzos interiores: cabina y puntales de las alas
    context.beginPath();
    context.moveTo(14, 0);
    context.lineTo(-4, 0);
    context.moveTo(2, -4);
    context.lineTo(-8, -8);
    context.moveTo(2, 4);
    context.lineTo(-8, 8);
    context.stroke();
  }

  // Berserk: llama azul, más larga y ancha
  drawFlame() {
    const isBerserk = this.showsBerserkHull();
    const length = isBerserk
      ? randomBetween(BERSERK_FLAME_MIN_LENGTH, BERSERK_FLAME_MAX_LENGTH)
      : randomBetween(6, 14);
    const halfWidth = isBerserk ? BERSERK_FLAME_HALF_WIDTH : 4;
    context.beginPath();
    context.moveTo(-8, -halfWidth);
    context.lineTo(-8 - length, 0);
    context.lineTo(-8, halfWidth);
    context.strokeStyle = isBerserk ? BERSERK_FLAME_COLOR : 'rgba(255, 130, 0, 0.85)';
    context.stroke();
  }
}
