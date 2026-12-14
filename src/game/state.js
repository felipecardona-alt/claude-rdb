'use strict';

let ship, bullets, asteroids, particles;
let powerUp;               // PowerUp | null
let powerUpAvailable;      // true si aún puede aparecer en el nivel actual
let score, lives, level;
let state;      // 'menu' | 'playing' | 'dead' | 'gameover'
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
  resetNovaBomb();
  score = 0;
  lives = 3;
  level = 1;
  state = 'playing';
  spawnAsteroids(4);
}

// Prepara una partida de fondo y muestra la pantalla de inicio.
function showMenu() {
  initGame();
  state = 'menu';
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
  const remainingHyperThrustTime = ship.hyperThrustTime;
  const remainingBerserkTime = ship.berserkTime;
  ship.reset();
  ship.berserkTime = remainingBerserkTime;
  ship.hyperThrustTime = remainingHyperThrustTime;
  ship.tripleShotTime = remainingTripleShotTime;
  ship.shieldTime = remainingShieldTime;
  ship.slowMotionTime = remainingSlowMotionTime;
  spawnAsteroids(3 + level);
}

function trySpawnPowerUp(x, y) {
  if (!powerUpAvailable || Math.random() >= POWER_UP_DROP_PROBABILITY) return;
  powerUp = new PowerUp(x, y, pickPowerUpType());
  powerUpAvailable = false;
}

// Nova Bomb y Berserk son escasos; Berserk solo sale cuando queda una vida
function pickPowerUpType() {
  if (canBerserkAppear() && Math.random() < BERSERK_DROP_SHARE) return POWER_UP_TYPES.BERSERK;
  if (Math.random() < NOVA_BOMB_DROP_SHARE) return POWER_UP_TYPES.NOVA_BOMB;
  const rareTypes = [POWER_UP_TYPES.NOVA_BOMB, POWER_UP_TYPES.BERSERK];
  const regularTypes = Object.values(POWER_UP_TYPES).filter(type => !rareTypes.includes(type));
  return regularTypes[randomIntBetween(0, regularTypes.length - 1)];
}

function applyPowerUp(type) {
  if (type === POWER_UP_TYPES.SHIELD) ship.activateShield();
  else if (type === POWER_UP_TYPES.SLOW_MOTION) ship.activateSlowMotion();
  else if (type === POWER_UP_TYPES.HYPER_THRUST) ship.activateHyperThrust();
  else if (type === POWER_UP_TYPES.NOVA_BOMB) storeNovaBomb();
  else if (type === POWER_UP_TYPES.BERSERK) ship.activateBerserk();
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

// Destruye un asteroide: puntos, explosión, posible power-up. Devuelve sus fragmentos.
function destroyAsteroid(asteroid) {
  asteroid.dead = true;
  score += ASTEROID_POINTS[asteroid.size];
  explode(asteroid.x, asteroid.y, asteroid.size * 5);
  trySpawnPowerUp(asteroid.x, asteroid.y);
  return asteroid.split();
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    registerFinalScore(score);
    state = 'gameover';
  } else {
    state        = 'dead';
    respawnTimer = 2;
  }
}
