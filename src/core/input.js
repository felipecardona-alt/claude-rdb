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

// Devuelve true una sola vez por pulsación (consume la bandera al leerla)
function consumeJustPressed(code) {
  const wasJustPressed = justPressedKeys[code];
  justPressedKeys[code] = false;
  return wasJustPressed;
}
