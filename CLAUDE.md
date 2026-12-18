# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

## Repository

Collection of independent web micro-projects (HTML5 + vanilla JavaScript). Each project lives in its own folder (`asteroids/`, `claude-tetris/`, `arkanoid/`), with its own `README.md`, `index.html` and `src/`. No shared dependencies, no bundler, no build step. READMEs and UI text are in Spanish.

- Project-specific architecture goes in `<project>/CLAUDE.md`. Rules here apply to every project.
- A new project goes in its own root folder and is added to the table in the root `README.md`.
- Run a project by opening its `index.html` or serving it with `npx serve .`.

## Spec-driven development

Every non-trivial feature starts as a spec in `specs/` (root folder, shared by all projects) and is implemented from it. The spec is the contract: if it is vague, the code improvises.

- **Flow**: `/spec <one-sentence idea>` designs the spec (asks questions first, writes no code) → the human reviews it and sets `Status: Aprobado` → `/spec-impl <NN>` implements it step by step → on finishing, the status becomes `Implementado` and the acceptance checklist is ticked. The agent never marks a spec as `Aprobado`; only the human does.
- **File**: `specs/NN-slug.md`. `NN` is the next two-digit number, slug is kebab-case. Never renumber or reuse a number. Specs are written in Spanish, like the READMEs.
- **Header**: `Status` (`Draft` → `Aprobado` → `Implementado`; or `Obsoleto`), `Depends on` (`SPEC NN` or `Ninguna`; referenced specs must exist), `Date` (`YYYY-MM-DD`, read from the system, never guessed), `Objective` (one sentence; if it does not fit, split the spec).
- **Sections, in order**: `Por qué existe esta spec` · `Alcance` (includes / out of scope) · `Modelo de datos` (real names; skip explicitly if none) · `Plan de implementación` (numbered steps, each leaves the project runnable, with its own check; final step updates docs) · `Criterios de aceptación` (boolean `- [ ]` checklist, verifiable) · `Decisiones` (`Sí:` / `No:` with a reason) · `Riesgos` (table, only if any) · `Lo que **no** está en esta spec`.
- **One spec, one objective.** Out-of-scope ideas go to a future spec, never into the current one. Specs for the same project are independent unless `Depends on` says otherwise.
- **Implementing**: follow the plan in order, one step at a time, pause after each step for diff review. Do not add code that is not in the scope. If the plan is wrong, fix the spec first, then the code.
- **Config**: `specs/.spec-config.yml`. `AutoCreateBranch: true` creates the branch automatically; `AutoCommitSteps: false` means never commit unless asked. Do not overwrite the file.
- **Branch**: `feature/<short-name>` from `develop`, named after the feature, not the spec (`03-pausa.md` → `feature/pause`).
- **Commits**: follow the repository convention below (gitmoji, one type per commit). The `spec-NN-step-MM` message only applies if `AutoCommitSteps: true`.
- **Docs**: the spec's last plan step updates the project's `CLAUDE.md` and `README.md`, in `docs` commits separate from `feat`.
- **Source of truth**: the spec says what to build; the project's `CLAUDE.md` says what exists now. After implementing, the tree and key points in the project's `CLAUDE.md` must match the code.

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
