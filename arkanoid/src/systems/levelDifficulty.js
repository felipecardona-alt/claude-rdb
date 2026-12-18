const BASE_BALL_SPEED = 320;
const BALL_SPEED_STEP_PER_LEVEL = 35;
const MAX_BALL_SPEED = 460;
const MAX_LIVES = 4;

class LevelDifficulty {
  static ballSpeedForLevel(levelNumber) {
    const speed = BASE_BALL_SPEED + BALL_SPEED_STEP_PER_LEVEL * (levelNumber - 1);
    return Math.min(speed, MAX_BALL_SPEED);
  }
}
