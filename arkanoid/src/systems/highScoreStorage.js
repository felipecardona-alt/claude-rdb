const HIGH_SCORE_STORAGE_KEY = 'ladrillazo:highScore';
const DEFAULT_HIGH_SCORE = 0;
const DECIMAL_RADIX = 10;

class HighScoreStorage {
  constructor() {
    this.memoryHighScore = DEFAULT_HIGH_SCORE;
  }

  load() {
    try {
      const storedValue = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
      const parsedValue = parseInt(storedValue, DECIMAL_RADIX);
      return Number.isNaN(parsedValue) || parsedValue < 0 ? DEFAULT_HIGH_SCORE : parsedValue;
    } catch (error) {
      return this.memoryHighScore;
    }
  }

  save(score) {
    this.memoryHighScore = score;
    try {
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(score));
    } catch (error) {
      // Sin localStorage el récord vive solo en memoria durante la sesión.
    }
  }
}
