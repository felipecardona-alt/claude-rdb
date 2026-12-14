'use strict';

const BERSERK_DURATION = 12;                 // s
const BERSERK_DROP_SHARE = 0.15;             // fracción de los power-ups que son Berserk (solo con 1 vida)
const BERSERK_MAX_LIVES = 1;                 // solo puede aparecer cuando quedan estas vidas o menos
const BERSERK_ACCELERATION_FACTOR = 1.7;     // multiplica la aceleración de la nave
const BERSERK_ROTATION_FACTOR = 1.3;         // multiplica la velocidad de giro
const BERSERK_SHOOT_COOLDOWN_FACTOR = 0.4;   // divide el tiempo entre disparos
const BERSERK_MISSILE_EVERY_NTH_SHOT = 4;    // de cada N disparos, uno es un misil explosivo
const BERSERK_BULLET_SPEED_FACTOR = 1.4;
const BERSERK_BULLET_RADIUS = 4;
const BERSERK_BULLET_COLOR = '#6cf';
const BERSERK_FLAME_COLOR = 'rgba(70, 150, 255, 0.95)';
const BERSERK_FLAME_MIN_LENGTH = 16;
const BERSERK_FLAME_MAX_LENGTH = 30;
const BERSERK_FLAME_HALF_WIDTH = 7;

// Berserk solo puede aparecer cuando al jugador le queda una vida
function canBerserkAppear() {
  return lives <= BERSERK_MAX_LIVES;
}
