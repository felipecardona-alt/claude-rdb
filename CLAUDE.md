# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Asteroids clone in plain HTML5 Canvas + vanilla JavaScript (ES6+). No dependencies, no bundler, no package.json, no tests, no linter. The README and UI text are in Spanish.

## Running

Open `index.html` directly in a browser, or serve it locally with `npx serve .` (http://localhost:3000). There is no build step.

## Architecture

All game logic lives in a single script, `game.js` (loaded by `index.html` onto an 800x600 `<canvas id="canvas">`). Key points:

- **Global state, no modules**: `ship`, `bullets`, `asteroids`, `particles`, `score`, `lives`, `level` and `state` are top-level `let`s, reset together in `initGame()`. `state` is a small state machine: `'playing' | 'dead' | 'gameover'` (`dead` = respawn timer via `respawnTimer`; `gameover` restarts on Space).
- **Game loop**: `requestAnimationFrame(loop)` → `update(deltaTime)` (in seconds) then `draw()`. Entities (`Ship`, `Asteroid`, `Bullet`, `Particle`) are classes each with their own `update(deltaTime)`/`draw()`.
- **Toroidal space**: positions wrap around the edges via the `wrapAround(value, maximum)` helper.
- **Asteroid sizes** are 1–3 and indexed into the parallel arrays `ASTEROID_RADII`, `ASTEROID_SPEEDS`, `ASTEROID_POINTS` (index 0 unused). Destroying one splits it into smaller asteroids.
- **Input**: `heldKeys` holds held state; `justPressedKeys` + `consumeJustPressed(code)` gives edge-triggered, consume-once input (used for shooting/restart). Note `consumeJustPressed()` clears the flag when read.
- Levels: `nextLevel()` spawns `3 + level` large asteroids; `initGame()` starts with 4.

## Conventions

- **Commits** (git flow): start with a gitmoji, then the type (`feat`, `fix`, `refactor`, `chore`, `docs`, ...), then a short title (aim for ≤ 50 characters, imperative, lowercase). Example: `✨ feat: add fixed-shape large asteroid`. Prefer separate commits per type instead of mixing `feat` and `refactor`.
- **Naming** (clean code): no abbreviated identifiers (use `deltaTime`, `context`, `velocityX`, not `dt`, `ctx`, `vx`); use named constants instead of magic numbers and keep methods small and focused. Keep the names in this file in sync with `game.js`.
