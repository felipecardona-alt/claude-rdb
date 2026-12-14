'use strict';

const MISSILE_BLAST_PARTICLES = 24;

// Asteroides alcanzados por la explosión de un misil (incluye el que lo detuvo)
function asteroidsInBlast(missile) {
  return asteroids.filter(asteroid =>
    !asteroid.dead && distanceBetween(missile, asteroid) < missile.blastRadius + asteroid.radius);
}

// Efectos visuales de la explosión del misil
function showMissileBlast(missile) {
  explode(missile.x, missile.y, MISSILE_BLAST_PARTICLES);
  particles.push(new Shockwave(missile.x, missile.y, missile.blastRadius, MISSILE_COLOR));
}
