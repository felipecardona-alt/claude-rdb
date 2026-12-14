'use strict';

function update(deltaTime) {
  if (state === 'menu') {
    if (consumeJustPressed('Space')) initGame();
    asteroids.forEach(asteroid => asteroid.update(deltaTime));
    return;
  }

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
  updateNovaBomb(deltaTime);

  bullets  = bullets.filter(bullet => !bullet.dead);
  particles = particles.filter(particle => !particle.dead);

  // Bala vs asteroide
  const spawnedFragments = [];
  for (const bullet of bullets) {
    for (const asteroid of asteroids) {
      if (!asteroid.dead && !bullet.dead && distanceBetween(bullet, asteroid) < asteroid.radius + bullet.radius) {
        bullet.dead = true;
        const destroyedAsteroids = bullet.blastRadius ? asteroidsInBlast(bullet) : [asteroid];
        if (bullet.blastRadius) showMissileBlast(bullet);
        for (const destroyedAsteroid of destroyedAsteroids) {
          spawnedFragments.push(...destroyAsteroid(destroyedAsteroid));
        }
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
