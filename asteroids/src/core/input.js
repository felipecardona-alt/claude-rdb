'use strict';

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

// Teclas de movimiento: flechas o WASD
const ROTATE_LEFT_KEYS  = ['ArrowLeft', 'KeyA'];
const ROTATE_RIGHT_KEYS = ['ArrowRight', 'KeyD'];
const THRUST_KEYS       = ['ArrowUp', 'KeyW'];

function isAnyKeyHeld(codes) {
  return codes.some(code => heldKeys[code]);
}

// Devuelve true una sola vez por pulsación (consume la bandera al leerla)
function consumeJustPressed(code) {
  const wasJustPressed = justPressedKeys[code];
  justPressedKeys[code] = false;
  return wasJustPressed;
}
