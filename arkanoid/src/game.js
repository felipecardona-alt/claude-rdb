const CANVAS_WIDTH = 640;
const CANVAS_HEIGHT = 480;
const MILLISECONDS_PER_SECOND = 1000;
const MIN_SIMULATED_FRAMES_PER_SECOND = 30;
const MAX_DELTA_TIME = 1 / MIN_SIMULATED_FRAMES_PER_SECOND;
const BACKGROUND_COLOR = '#14142b';
const LOADING_TEXT = 'Cargando…';
const LOADING_FONT = '20px monospace';
const LOADING_COLOR = '#ffffff';
const INITIAL_LIVES = 3;
const FIRST_LEVEL = 1;

const GAME_STATES = {
  START: 'start',
  SERVING: 'serving',
  PLAYING: 'playing',
  GAME_OVER: 'gameOver',
  LEVEL_COMPLETE: 'levelComplete',
  VICTORY: 'victory',
  PAUSED: 'paused',
};

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.state = GAME_STATES.START;
    this.stateBeforePause = null;
    this.inputController = new InputController(canvas);
    this.paddle = new Paddle(CANVAS_WIDTH, CANVAS_HEIGHT);
    this.ball = new Ball();
    this.ball.attachToPaddle(this.paddle);
    this.currentLevel = FIRST_LEVEL;
    this.bricks = LevelBuilder.build(this.currentLevel);
    this.explosions = [];
    this.soundPlayer = new SoundPlayer();
    this.hud = new Hud(CANVAS_WIDTH, MAX_LIVES, LEVEL_DEFINITIONS.length);
    this.screenRenderer = new ScreenRenderer(CANVAS_WIDTH, CANVAS_HEIGHT);
    this.score = 0;
    this.lives = INITIAL_LIVES;
    this.highScoreStorage = new HighScoreStorage();
    this.highScore = this.highScoreStorage.load();
    this.lastTimestamp = 0;
    this.loop = this.loop.bind(this);
    this.bindFocusEvents();
  }

  bindFocusEvents() {
    window.addEventListener('blur', () => this.pause());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      }
    });
  }

  start() {
    requestAnimationFrame((timestamp) => {
      this.lastTimestamp = timestamp;
      requestAnimationFrame(this.loop);
    });
  }

  loop(timestamp) {
    const elapsedSeconds = (timestamp - this.lastTimestamp) / MILLISECONDS_PER_SECOND;
    this.lastTimestamp = timestamp;
    this.update(Math.min(elapsedSeconds, MAX_DELTA_TIME));
    this.render();
    requestAnimationFrame(this.loop);
  }

  update(deltaTime) {
    this.handlePauseRequest();
    if (this.state === GAME_STATES.PAUSED) {
      return;
    }
    this.updateExplosions(deltaTime);
    if (this.isPaddleActive()) {
      this.paddle.update(deltaTime, this.inputController);
    }
    if (this.state === GAME_STATES.START) {
      this.updateStart();
    } else if (this.state === GAME_STATES.SERVING) {
      this.updateServing();
    } else if (this.state === GAME_STATES.PLAYING) {
      this.updatePlaying(deltaTime);
    } else if (this.state === GAME_STATES.LEVEL_COMPLETE) {
      this.updateLevelComplete();
    } else {
      this.updateFinished();
    }
  }

  handlePauseRequest() {
    if (!this.inputController.consumePauseRequest()) {
      return;
    }
    if (this.state === GAME_STATES.PAUSED) {
      this.resume();
    } else {
      this.pause();
    }
  }

  canPause() {
    return this.state === GAME_STATES.SERVING || this.state === GAME_STATES.PLAYING;
  }

  pause() {
    if (!this.canPause()) {
      return;
    }
    this.stateBeforePause = this.state;
    this.state = GAME_STATES.PAUSED;
    this.inputController.consumeLaunchRequest();
  }

  resume() {
    this.state = this.stateBeforePause;
    this.stateBeforePause = null;
    this.inputController.consumeLaunchRequest();
  }

  updateExplosions(deltaTime) {
    this.explosions.forEach((explosion) => explosion.update(deltaTime));
    this.explosions = this.explosions.filter((explosion) => !explosion.isFinished);
  }

  isPaddleActive() {
    return (
      this.state !== GAME_STATES.GAME_OVER &&
      this.state !== GAME_STATES.VICTORY &&
      this.state !== GAME_STATES.LEVEL_COMPLETE
    );
  }

  updateStart() {
    this.ball.attachToPaddle(this.paddle);
    if (this.inputController.consumeLaunchRequest()) {
      this.startNewGame();
    }
  }

  updateFinished() {
    if (this.inputController.consumeLaunchRequest()) {
      this.startNewGame();
    }
  }

  updateLevelComplete() {
    if (this.inputController.consumeLaunchRequest()) {
      this.currentLevel += 1;
      this.bricks = LevelBuilder.build(this.currentLevel);
      this.explosions = [];
      this.ball.attachToPaddle(this.paddle);
      this.state = GAME_STATES.SERVING;
    }
  }

  completeLevel() {
    if (this.currentLevel >= LEVEL_DEFINITIONS.length) {
      this.finishGame(GAME_STATES.VICTORY);
      return;
    }
    this.lives = Math.min(this.lives + 1, MAX_LIVES);
    this.ball.attachToPaddle(this.paddle);
    this.state = GAME_STATES.LEVEL_COMPLETE;
  }

  startNewGame() {
    this.score = 0;
    this.lives = INITIAL_LIVES;
    this.currentLevel = FIRST_LEVEL;
    this.bricks = LevelBuilder.build(this.currentLevel);
    this.explosions = [];
    this.ball.attachToPaddle(this.paddle);
    this.state = GAME_STATES.SERVING;
  }

  updateServing() {
    this.ball.attachToPaddle(this.paddle);
    if (this.inputController.consumeLaunchRequest()) {
      this.ball.launch(LevelDifficulty.ballSpeedForLevel(this.currentLevel));
      this.state = GAME_STATES.PLAYING;
    }
  }

  updatePlaying(deltaTime) {
    this.ball.update(deltaTime);
    if (this.ball.bounceOffWalls(CANVAS_WIDTH)) {
      this.soundPlayer.playBounce();
    }
    if (this.ball.bounceOffPaddle(this.paddle)) {
      this.soundPlayer.playBounce();
    }
    this.handleBrickCollision();
    if (this.ball.hasFallenBelow(CANVAS_HEIGHT)) {
      this.loseLife();
    }
  }

  handleBrickCollision() {
    const collidedBrick = CollisionDetector.findDeepestCollision(this.ball, this.getAliveBricks());
    if (collidedBrick === null) {
      return;
    }
    this.ball.bounceOffBrick(collidedBrick);
    const wasDestroyed = collidedBrick.hit();
    if (wasDestroyed) {
      this.score += collidedBrick.points;
      this.explosions.push(new Explosion(collidedBrick));
      this.soundPlayer.playBreak();
    } else {
      this.soundPlayer.playBounce();
    }
    if (this.getAliveBricks().length === 0) {
      this.completeLevel();
    }
  }

  finishGame(finalState) {
    this.state = finalState;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.highScoreStorage.save(this.highScore);
    }
  }

  getAliveBricks() {
    return this.bricks.filter((brick) => brick.isAlive);
  }

  loseLife() {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.finishGame(GAME_STATES.GAME_OVER);
    } else {
      this.state = GAME_STATES.SERVING;
    }
  }

  render() {
    this.drawBackground();
    if (!ssLoaded) {
      this.drawLoadingMessage();
      return;
    }
    this.bricks.forEach((brick) => brick.draw(this.context));
    this.explosions.forEach((explosion) => explosion.draw(this.context));
    this.paddle.draw(this.context);
    this.ball.draw(this.context);
    this.hud.draw(this.context, this.score, this.highScore, this.lives, this.currentLevel);
    this.screenRenderer.draw(this.context, this.state, this.score, this.highScore, this.currentLevel);
  }

  drawBackground() {
    this.context.fillStyle = BACKGROUND_COLOR;
    this.context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawLoadingMessage() {
    this.context.fillStyle = LOADING_COLOR;
    this.context.font = LOADING_FONT;
    this.context.textAlign = 'center';
    this.context.textBaseline = 'middle';
    this.context.fillText(LOADING_TEXT, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  }
}
