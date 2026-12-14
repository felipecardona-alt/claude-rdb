'use strict';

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
