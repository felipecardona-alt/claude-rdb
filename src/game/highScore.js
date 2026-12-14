'use strict';

const HIGH_SCORE_STORAGE_KEY = 'asteroids.highScore';

let highScore = loadHighScore();
let isNewHighScore = false;

function loadHighScore() {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_STORAGE_KEY)) || 0;
  } catch (error) {
    return 0;
  }
}

// Guarda el puntaje final si supera el récord. Devuelve true si es un nuevo récord.
function registerFinalScore(finalScore) {
  isNewHighScore = finalScore > highScore;
  if (!isNewHighScore) return false;
  highScore = finalScore;
  try {
    localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(highScore));
  } catch (error) {
    // Sin almacenamiento disponible: el récord vive solo durante la sesión.
  }
  return true;
}
