# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this folder.

## Project

Ladrillazo: an original brick-breaker in plain HTML5 Canvas + vanilla JavaScript (ES6+). Five levels with growing difficulty, 3 lives (max 4), score and a high score in `localStorage`. No dependencies, no bundler, no package.json, no tests, no linter. The README and UI text are in Spanish.

## Running

Open `index.html` directly in a browser, or serve it locally with `npx serve .`. There is no build step.

## Architecture

Game logic is split into small, single-responsibility scripts under `src/`, loaded by `index.html` as classic `<script>` tags (no ES modules, so `file://` keeps working) onto a 640x480 `<canvas id="gameCanvas">`. The canvas has a fixed logical resolution and is scaled by CSS keeping a 4:3 ratio. **Load order in `index.html` matters** — each script may use globals from the earlier ones, and `assets/spritesheet.js` loads first.

```
index.html · style.css
assets/        spritesheet-breakout.png · spritesheet.js (sprites, explosion frames, loadSpritesheet; do not edit) · sounds/
src/main.js    startup only
src/game.js    Game: states (GAME_STATES), loop with deltaTime, score, lives, currentLevel
src/entities/  paddle.js · ball.js · brick.js · explosion.js  (one class per file, with its constants)
src/systems/   inputController.js (mouse + keyboard, last used device wins) · collisionDetector.js (circle vs rectangle)
               levelDefinitions.js (LEVEL_DEFINITIONS: name, shape matrix, resistantRatio per level) · levelLayout.js (LevelBuilder)
               levelDifficulty.js (LevelDifficulty: ball speed per level, MAX_LIVES) · soundPlayer.js · highScoreStorage.js (localStorage with memory fallback)
               explosionFrameBuilder.js (cached explosion frames, tints the gray one)
src/ui/        hud.js (score, high score, lives, level) · screenRenderer.js (start, level complete, game over, victory and pause screens)
```

### Where new code goes

General clean-code rules live in the root `CLAUDE.md`. Folder mapping for this project: new entity → `src/entities/<name>.js`; new rule or service → `src/systems/`; new HUD/screen → `src/ui/`. Register new files in `index.html` and update the tree above.

Key points:

- **State machine**: `GAME_STATES` = `start | serving | playing | levelComplete | gameOver | victory | paused`. `start` and the end states restart with Space or click. `serving` keeps the ball on the paddle until launch. `paused` is reachable only from `serving` and `playing` (P or Esc, or when the tab/window loses focus); `Game.stateBeforePause` stores where to return. Only P or Esc resume. While paused, `update` freezes everything, and pausing/resuming discards any pending launch request. `levelComplete` shows the transition screen and loads the next level with Space or click. Clearing the last level goes to `victory`.
- **Levels**: `LEVEL_DEFINITIONS` holds one entry per level (`#` = brick, `.` = gap, 12 columns). `LevelBuilder.build(levelNumber)` colors bricks by row and turns `round(ratio × total)` random bricks into resistant `gray` ones. Clearing a level (except the last) gives +1 life, capped by `MAX_LIVES`. Score and lives carry over; a new game restarts at level 1.
- **Game loop**: `requestAnimationFrame` → `update(deltaTime)` (seconds, capped by `MAX_DELTA_TIME`) then `render()`.
- **Input**: `InputController.consumeLaunchRequest()` is consume-once (Space or left click); `consumePauseRequest()` works the same for P or Esc and ignores key repeat. The paddle follows the mouse or the keyboard, whichever was used last.
- **Collisions**: only one brick per frame, the one with the largest overlap. The bounce axis is the one with the smaller overlap.
- **Ball speed** is set per level by `LevelDifficulty.ballSpeedForLevel` (320 + 35 px/s per level, capped by `MAX_BALL_SPEED`) and passed to `Ball.launch(speed)`. It stays constant within a level; only the direction changes.
- **High score**: key `ladrillazo:highScore`, saved when a game ends. If `localStorage` fails it lives in memory for the session.
- **Gray explosion**: the spritesheet has no gray explosion frames, so `ExplosionFrameBuilder` tints the red ones (`EXPLOSION_TINTS`).

Commit and naming conventions: see the root `CLAUDE.md`. Keep the names in this file in sync with the code in `src/`.
