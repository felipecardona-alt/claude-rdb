# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Asteroids clone in plain HTML5 Canvas + vanilla JavaScript (ES6+). No dependencies, no bundler, no package.json, no tests, no linter. The README and UI text are in Spanish.

## Running

Open `index.html` directly in a browser, or serve it locally with `npx serve .` (http://localhost:3000). There is no build step.

## Architecture

Game logic is split into small, single-responsibility scripts under `src/`, loaded by `index.html` as classic `<script>` tags (no ES modules, so `file://` keeps working) onto an 800x600 `<canvas id="canvas">`. **Load order in `index.html` matters** — each script may use globals from the earlier ones.

```
src/core/      canvas.js (canvas, context, size) · input.js · utils.js (math/random helpers)
src/entities/  bullet.js · missile.js (Berserk explosive missile) · shockwave.js · transformationBubble.js (Berserk enter/exit animation) · powerUp.js · asteroid.js · ship.js · particle.js  (one class per file, with its constants)
src/game/      berserk.js (Berserk mode constants, only drops with 1 life left) · missileBlast.js (missile area damage) · novaBomb.js (Nova Bomb stored power-up, key B) · highScore.js (best score in localStorage) · state.js (globals, initGame, nextLevel, power-up/explosion/death logic) · update.js · render.js
src/ui/        hud.js (HUD and overlays) · menu.js (start screen and game-over stats)
src/main.js    game loop and startup
```

### Where new code goes

General clean-code rules live in the root `CLAUDE.md`. Folder mapping for this project: new entity → `src/entities/<name>.js`; new HUD/screen → `src/ui/`; new game-flow logic → `src/game/`; generic helper → `src/core/`. Register new files in `index.html` and update the tree above.

Key points:

- **Global state, no modules**: `ship`, `bullets`, `asteroids`, `particles`, `score`, `lives`, `level` and `state` are top-level `let`s, reset together in `initGame()`. `state` is a small state machine: `'menu' | 'playing' | 'dead' | 'gameover'` (`menu` = start screen, Space starts; `dead` = respawn timer via `respawnTimer`; `gameover` restarts on Space).
- **Game loop**: `requestAnimationFrame(loop)` → `update(deltaTime)` (in seconds) then `draw()`. Entities (`Ship`, `Asteroid`, `Bullet`, `Particle`) are classes each with their own `update(deltaTime)`/`draw()`.
- **Toroidal space**: positions wrap around the edges via the `wrapAround(value, maximum)` helper.
- **Asteroid sizes** are 1–3 and indexed into the parallel arrays `ASTEROID_RADII`, `ASTEROID_SPEEDS`, `ASTEROID_POINTS` (index 0 unused). Destroying one splits it into smaller asteroids.
- **Input**: `heldKeys` holds held state; `justPressedKeys` + `consumeJustPressed(code)` gives edge-triggered, consume-once input (used for shooting/restart). Note `consumeJustPressed()` clears the flag when read.
- Levels: `nextLevel()` spawns `3 + level` large asteroids; `initGame()` starts with 4.

Commit and naming conventions: see the root `CLAUDE.md`. Keep the names in this file in sync with the code in `src/`.
