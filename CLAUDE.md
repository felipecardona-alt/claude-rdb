# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

## Repository

Collection of independent web micro-projects (HTML5 + vanilla JavaScript). Each project lives in its own folder (`asteroids/`, `claude-tetris/`, `arkanoid/`), with its own `README.md`, `index.html` and `src/`. No shared dependencies, no bundler, no build step. READMEs and UI text are in Spanish.

- Project-specific architecture goes in `<project>/CLAUDE.md`. Rules here apply to every project.
- A new project goes in its own root folder and is added to the table in the root `README.md`.
- Run a project by opening its `index.html` or serving it with `npx serve .`.

## Clean code

- **One responsibility per file.** Never grow a file with unrelated code. New feature → new file in the folder matching its role. Do not dump new code in `main.js`.
- **One class per file**, file named in camelCase after the class (`powerUp.js` → `PowerUp`). Constants live in the file of the thing they configure.
- **No abbreviated identifiers.** Use `deltaTime`, `context`, `velocityX`, not `dt`, `ctx`, `vx`.
- **No magic numbers.** Use named constants.
- **Small, focused methods.**
- Register every new script in `index.html` in dependency order (before `src/main.js`) and keep the architecture tree in the project's `CLAUDE.md` and `README.md` in sync with the code.

## Repository conventions

- **Branches** (git flow): `develop` is the integration branch, `main` is the release branch. Work on `feature/<short-name>` and merge by Pull Request.
- **Commits**: `<gitmoji> <type>: <short title>`. Type is one of `feat`, `fix`, `refactor`, `chore`, `docs`, `merge`. Title is imperative, lowercase, ≤ 50 characters. Example: `✨ feat: add pause menu with options`.
  - Gitmoji: ✨ feat · 🐛 fix · ♻️ refactor · 🧹 chore · 📝 docs · 🔀 merge.
  - One commit per type. Do not mix `feat` and `refactor`.
- **Docs**: when behavior changes, update the project's `README.md` in a separate `docs` commit.
- **Do not commit** Ceiba-managed files listed in `.gitignore` (`.claude/skills/`, `.claude/settings.json`, `.ceiba-metodo/`, `.github/agents/`, `.github/prompts/`, etc.).
