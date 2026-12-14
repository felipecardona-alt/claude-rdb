'use strict';

const NOVA_BOMB_KEY = 'KeyB';
const NOVA_BOMB_DROP_SHARE = 0.2;          // fracción de los power-ups que son Bomba Nova (escasa)
const NOVA_BOMB_FLASH_DURATION = 0.4;      // s
const NOVA_BOMB_PARTICLES_PER_SIZE = 6;
const NOVA_BOMB_SHIP_PARTICLES = 20;

let novaBombStored;   // true si el jugador guarda una bomba sin usar
let novaFlashTime;    // s restantes del destello de pantalla

function resetNovaBomb() {
  novaBombStored = false;
  novaFlashTime = 0;
}

function storeNovaBomb() {
  novaBombStored = true;
}

// Destruye todos los asteroides en pantalla (sin partirse) y consume la bomba
function triggerNovaBomb() {
  if (!novaBombStored || asteroids.length === 0) return;
  novaBombStored = false;
  novaFlashTime = NOVA_BOMB_FLASH_DURATION;
  for (const asteroid of asteroids) {
    score += ASTEROID_POINTS[asteroid.size];
    explode(asteroid.x, asteroid.y, asteroid.size * NOVA_BOMB_PARTICLES_PER_SIZE);
  }
  explode(ship.x, ship.y, NOVA_BOMB_SHIP_PARTICLES);
  asteroids = [];
}

function updateNovaBomb(deltaTime) {
  if (novaFlashTime > 0) novaFlashTime -= deltaTime;
  if (consumeJustPressed(NOVA_BOMB_KEY)) triggerNovaBomb();
}

function drawNovaFlash() {
  if (novaFlashTime <= 0) return;
  context.fillStyle = `rgba(255, 255, 255, ${novaFlashTime / NOVA_BOMB_FLASH_DURATION * 0.8})`;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}
