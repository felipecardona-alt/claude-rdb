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

### Code organization rule (clean code)

- **Never grow a file with unrelated responsibilities.** New features go in their own file, in the folder matching their role (new entity → `src/entities/<name>.js`; new HUD/screen → `src/ui/`; new game-flow logic → `src/game/`; generic helper → `src/core/`). Do not put new code in `main.js`.
- One class per file, named in camelCase after the class (`powerUp.js` → `PowerUp`); constants live in the file of the thing they configure.
- Register every new file with a `<script>` tag in `index.html`, in dependency order (before `src/main.js`), and update the tree above.

Key points:

- **Global state, no modules**: `ship`, `bullets`, `asteroids`, `particles`, `score`, `lives`, `level` and `state` are top-level `let`s, reset together in `initGame()`. `state` is a small state machine: `'menu' | 'playing' | 'dead' | 'gameover'` (`menu` = start screen, Space starts; `dead` = respawn timer via `respawnTimer`; `gameover` restarts on Space).
- **Game loop**: `requestAnimationFrame(loop)` → `update(deltaTime)` (in seconds) then `draw()`. Entities (`Ship`, `Asteroid`, `Bullet`, `Particle`) are classes each with their own `update(deltaTime)`/`draw()`.
- **Toroidal space**: positions wrap around the edges via the `wrapAround(value, maximum)` helper.
- **Asteroid sizes** are 1–3 and indexed into the parallel arrays `ASTEROID_RADII`, `ASTEROID_SPEEDS`, `ASTEROID_POINTS` (index 0 unused). Destroying one splits it into smaller asteroids.
- **Input**: `heldKeys` holds held state; `justPressedKeys` + `consumeJustPressed(code)` gives edge-triggered, consume-once input (used for shooting/restart). Note `consumeJustPressed()` clears the flag when read.
- Levels: `nextLevel()` spawns `3 + level` large asteroids; `initGame()` starts with 4.

## Conventions

- **Commits** (git flow): start with a gitmoji, then the type (`feat`, `fix`, `refactor`, `chore`, `docs`, ...), then a short title (aim for ≤ 50 characters, imperative, lowercase). Example: `✨ feat: add fixed-shape large asteroid`. Prefer separate commits per type instead of mixing `feat` and `refactor`.
- **Naming** (clean code): no abbreviated identifiers (use `deltaTime`, `context`, `velocityX`, not `dt`, `ctx`, `vx`); use named constants instead of magic numbers and keep methods small and focused. Keep the names in this file in sync with the code in `src/`.
