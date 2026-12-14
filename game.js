'use strict';

const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const heldKeys = {};
const justPressedKeys = {};
const PREVENT_DEFAULT_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

window.addEventListener('keydown', event => {
  justPressedKeys[event.code] = !heldKeys[event.code];
  heldKeys[event.code] = true;
  if (PREVENT_DEFAULT_KEYS.includes(event.code))
    event.preventDefault();
});
window.addEventListener('keyup', event => { heldKeys[event.code] = false; });

// Devuelve true una sola vez por pulsación (consume la bandera al leerla)
function consumeJustPressed(code) {
  const wasJustPressed = justPressedKeys[code];
  justPressedKeys[code] = false;
  return wasJustPressed;
}

// ── Utilidades ────────────────────────────────────────────────────────────────
const wrapAround = (value, maximum) => ((value % maximum) + maximum) % maximum;
const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);
const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum);
const randomIntBetween = (minimum, maximum) => Math.floor(randomBetween(minimum, maximum + 1));

// ── Bala ──────────────────────────────────────────────────────────────────────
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

// ── Power-up ──────────────────────────────────────────────────────────────────
const TRIPLE_SHOT_DURATION = 10;           // s
const TRIPLE_SHOT_SPREAD_ANGLE = 0.25;     // rad entre la bala central y las laterales
const POWER_UP_DROP_PROBABILITY = 0.15;    // por asteroide destruido
const POWER_UP_LIFETIME = 8;               // s antes de desaparecer si no se recoge
const POWER_UP_RADIUS = 10;
const POWER_UP_BLINK_THRESHOLD = 2;        // s finales en que parpadea
const POWER_UP_BLINK_RATE = 8;
const POWER_UP_DRIFT_SPEED = 20;
const POWER_UP_TYPES = { TRIPLE_SHOT: 'tripleShot', SHIELD: 'shield', SLOW_MOTION: 'slowMotion' };
const POWER_UP_COLORS = { tripleShot: '#0ff', shield: '#4f8', slowMotion: '#fa0' };

const SLOW_MOTION_DURATION = 6;                // s
const SLOW_MOTION_ASTEROID_SPEED_FACTOR = 0.5; // velocidad de los asteroides

const SHIELD_DURATION = 5;                 // s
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
    else this.drawTripleShotIcon();
    context.restore();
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

// ── Asteroide ─────────────────────────────────────────────────────────────────
const ASTEROID_RADII = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const ASTEROID_SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const ASTEROID_POINTS = [0, 100, 50, 20];  // puntos por tamaño

const LARGE_ASTEROID_SIZE = 3;
const FIXED_SHAPE_PROBABILITY = 0.3;

// Forma fija de asteroide grande (coordenadas normalizadas al radio), trazada de la imagen de referencia
const LARGE_ASTEROID_SHAPE = [
  [-0.11, -0.99], [0.44, -0.82], [0.33, -0.22], [0.89, -0.06], [0.73, 0.56],
  [0.24, 0.54], [0.01, 0.93], [-0.68, 0.60], [-1.0, 0.02], [-0.85, -0.59],
];

class Asteroid {
  constructor(x, y, size = LARGE_ASTEROID_SIZE) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.radius = ASTEROID_RADII[size];
    this.dead = false;

    const direction = randomBetween(0, Math.PI * 2);
    const speed = ASTEROID_SPEEDS[size] + randomBetween(-15, 15);
    this.velocityX = Math.cos(direction) * speed;
    this.velocityY = Math.sin(direction) * speed;
    this.rotationSpeed = randomBetween(-1.2, 1.2);
    this.rotation = randomBetween(0, Math.PI * 2);

    this.vertices = this.createVertices();
  }

  createVertices() {
    const usesFixedShape = this.size === LARGE_ASTEROID_SIZE && Math.random() < FIXED_SHAPE_PROBABILITY;
    return usesFixedShape ? this.createFixedShapeVertices() : this.createRandomShapeVertices();
  }

  // Variante grande con forma fija (muesca en el lado superior derecho)
  createFixedShapeVertices() {
    return LARGE_ASTEROID_SHAPE.map(([normalizedX, normalizedY]) => [
      normalizedX * this.radius,
      normalizedY * this.radius,
    ]);
  }

  // Polígono irregular
  createRandomShapeVertices() {
    const vertexCount = randomIntBetween(8, 13);
    const vertices = [];
    for (let index = 0; index < vertexCount; index++) {
      const vertexAngle = (index / vertexCount) * Math.PI * 2;
      const vertexRadius = this.radius * randomBetween(0.6, 1.0);
      vertices.push([Math.cos(vertexAngle) * vertexRadius, Math.sin(vertexAngle) * vertexRadius]);
    }
    return vertices;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.rotation += this.rotationSpeed * deltaTime;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.strokeStyle = '#fff';
    context.lineWidth   = 1.5;
    context.lineJoin    = 'round';
    context.beginPath();
    context.moveTo(this.vertices[0][0], this.vertices[0][1]);
    for (let index = 1; index < this.vertices.length; index++)
      context.lineTo(this.vertices[index][0], this.vertices[index][1]);
    context.closePath();
    context.stroke();
    context.restore();
  }
}

// ── Nave ──────────────────────────────────────────────────────────────────────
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
    this.shieldGraceTime = 0;
    this.dead           = false;
  }

  hasTripleShot() { return this.tripleShotTime > 0; }

  activateTripleShot() { this.tripleShotTime = TRIPLE_SHOT_DURATION; }

  hasSlowMotion() { return this.slowMotionTime > 0; }

  activateSlowMotion() { this.slowMotionTime = SLOW_MOTION_DURATION; }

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
    if (this.shieldGraceTime > 0) this.shieldGraceTime -= deltaTime;

    if (heldKeys['ArrowLeft'])  this.angle -= SHIP_ROTATION_SPEED * deltaTime;
    if (heldKeys['ArrowRight']) this.angle += SHIP_ROTATION_SPEED * deltaTime;

    this.thrusting = !!heldKeys['ArrowUp'];
    if (this.thrusting) {
      this.velocityX += Math.cos(this.angle) * SHIP_THRUST_ACCELERATION * deltaTime;
      this.velocityY += Math.sin(this.angle) * SHIP_THRUST_ACCELERATION * deltaTime;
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

// ── Partículas (explosión) ────────────────────────────────────────────────────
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

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles;
let powerUp;               // PowerUp | null
let powerUpAvailable;      // true si aún puede aparecer en el nivel actual
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let respawnTimer;

function spawnAsteroids(count) {
  const SAFE_DISTANCE_FROM_CENTER = 130;
  for (let index = 0; index < count; index++) {
    let x, y;
    do {
      x = randomBetween(0, CANVAS_WIDTH);
      y = randomBetween(0, CANVAS_HEIGHT);
    } while (Math.hypot(x - CANVAS_WIDTH / 2, y - CANVAS_HEIGHT / 2) < SAFE_DISTANCE_FROM_CENTER);
    asteroids.push(new Asteroid(x, y, LARGE_ASTEROID_SIZE));
  }
}

function initGame() {
  ship      = new Ship();
  bullets   = [];
  asteroids = [];
  particles = [];
  powerUp = null;
  powerUpAvailable = true;
  score = 0;
  lives = 3;
  level = 1;
  state = 'playing';
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets   = [];
  particles = [];
  powerUp = null;
  powerUpAvailable = true;
  const remainingTripleShotTime = ship.tripleShotTime;
  const remainingShieldTime = ship.shieldTime;
  const remainingSlowMotionTime = ship.slowMotionTime;
  ship.reset();
  ship.tripleShotTime = remainingTripleShotTime;
  ship.shieldTime = remainingShieldTime;
  ship.slowMotionTime = remainingSlowMotionTime;
  spawnAsteroids(3 + level);
}

function trySpawnPowerUp(x, y) {
  if (!powerUpAvailable || Math.random() >= POWER_UP_DROP_PROBABILITY) return;
  const types = Object.values(POWER_UP_TYPES);
  powerUp = new PowerUp(x, y, types[randomIntBetween(0, types.length - 1)]);
  powerUpAvailable = false;
}

function applyPowerUp(type) {
  if (type === POWER_UP_TYPES.SHIELD) ship.activateShield();
  else if (type === POWER_UP_TYPES.SLOW_MOTION) ship.activateSlowMotion();
  else ship.activateTripleShot();
}

function updatePowerUp(deltaTime) {
  if (!powerUp) return;
  powerUp.update(deltaTime);
  if (powerUp.dead) {
    powerUp = null;
  } else if (distanceBetween(ship, powerUp) < ship.radius + powerUp.radius) {
    applyPowerUp(powerUp.type);
    powerUp = null;
  }
}

function explode(x, y, particleCount = 8) {
  for (let index = 0; index < particleCount; index++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state        = 'dead';
    respawnTimer = 2;
  }
}

// ── Actualización ─────────────────────────────────────────────────────────────
function update(deltaTime) {
  if (state === 'gameover') {
    if (consumeJustPressed('Space')) initGame();
    particles.forEach(particle => particle.update(deltaTime));
    particles = particles.filter(particle => !particle.dead);
    return;
  }

  if (state === 'dead') {
    respawnTimer -= deltaTime;
    particles.forEach(particle => particle.update(deltaTime));
    particles = particles.filter(particle => !particle.dead);
    asteroids.forEach(asteroid => asteroid.update(deltaTime));
    if (respawnTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (consumeJustPressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  ship.update(deltaTime);
  bullets.forEach(bullet => bullet.update(deltaTime));
  const asteroidDeltaTime = ship.hasSlowMotion() ? deltaTime * SLOW_MOTION_ASTEROID_SPEED_FACTOR : deltaTime;
  asteroids.forEach(asteroid => asteroid.update(asteroidDeltaTime));
  particles.forEach(particle => particle.update(deltaTime));
  updatePowerUp(deltaTime);

  bullets   = bullets.filter(bullet => !bullet.dead);
  particles = particles.filter(particle => !particle.dead);

  // Bala vs asteroide
  const spawnedFragments = [];
  for (const bullet of bullets) {
    for (const asteroid of asteroids) {
      if (!asteroid.dead && !bullet.dead && distanceBetween(bullet, asteroid) < asteroid.radius) {
        bullet.dead = true;
        asteroid.dead = true;
        score += ASTEROID_POINTS[asteroid.size];
        explode(asteroid.x, asteroid.y, asteroid.size * 5);
        trySpawnPowerUp(asteroid.x, asteroid.y);
        spawnedFragments.push(...asteroid.split());
      }
    }
  }
  asteroids = asteroids.filter(asteroid => !asteroid.dead).concat(spawnedFragments);
  bullets   = bullets.filter(bullet => !bullet.dead);

  // Nave vs asteroide
  if (ship.isVulnerable()) {
    for (const asteroid of asteroids) {
      if (distanceBetween(ship, asteroid) < ship.radius + asteroid.radius * 0.82) {
        if (ship.hasShield()) {
          ship.absorbHit();
          explode(ship.x, ship.y, 6);
        } else {
          killShip();
        }
        break;
      }
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Dibujo ────────────────────────────────────────────────────────────────────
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

const HUD_EFFECT_LINE_HEIGHT = 20;

function drawHud() {
  context.fillStyle = '#fff';
  context.font = '15px monospace';

  context.textAlign = 'left';
  context.fillText(`SCORE  ${score}`, 14, 26);

  const activeEffects = [
    ['TRIPLE', 'tripleShot', ship.tripleShotTime],
    ['ESCUDO', 'shield', ship.shieldTime],
    ['LENTO',  'slowMotion', ship.slowMotionTime],
  ].filter(([, , remainingTime]) => remainingTime > 0);
  activeEffects.forEach(([label, type, remainingTime], index) => {
    context.fillStyle = POWER_UP_COLORS[type];
    context.fillText(`${label}  ${Math.ceil(remainingTime)}s`, 14, 46 + index * HUD_EFFECT_LINE_HEIGHT);
  });
  context.fillStyle = '#fff';

  context.textAlign = 'center';
  context.fillText(`NIVEL ${level}`, CANVAS_WIDTH / 2, 26);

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

function draw() {
  context.fillStyle = '#000';
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  particles.forEach(particle => particle.draw());
  asteroids.forEach(asteroid => asteroid.draw());
  if (powerUp) powerUp.draw();
  bullets.forEach(bullet => bullet.draw());
  ship.draw();

  drawHud();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}

// ── Bucle principal ───────────────────────────────────────────────────────────
let lastTimestamp = null;

function loop(timestamp) {
  const deltaTime = lastTimestamp === null ? 0 : Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;
  update(deltaTime);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
