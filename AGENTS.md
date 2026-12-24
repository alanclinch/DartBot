# Project guidance for Codex

**Roles:** the Claude lead coordinates and talks to Alan. Codex works only from a brief, or when Alan asks directly. Project status is in [STATUS.md](STATUS.md). `CODEX_REVIEW.md` is retired.

- **Reviewing** (the default): do not change code, CSS, or docs. If the brief or Alan names a file for your feedback, write only that file; otherwise answer in the chat. Read the diff and its context, verify claims yourself, and cite `file:line`. End with one verdict: `Approved`, `Changes requested`, or `Blocked (needs Alan's decision)`.
- **Building** (only from a build brief): stay on the current branch, change only what the brief names, leave Git to the lead, and do not review your own build. Report what you changed and the exact check commands and results.
- **Never commit, push, merge or deploy.** `main` is the live site and the repo is public.
- **Cricket bots are off-limits** without Alan's explicit approval of a specific written proposal. A build brief cannot grant it on its own; check the brief cites Alan's approval.
- **Stop on tool problems.** If a tool or environment problem blocks you, say what failed. Ordinary check failures are findings.

# Repository Guidelines

## Project Structure & Module Organization

DartBot is a build-free static web app deployed from `main` with GitHub Pages. `index.html` is the game menu; each live game has a page in `games/`, matching logic in `assets/js/`, and styles in `assets/css/`. Shared browser utilities live in `assets/js/utils.js` and `assets/js/autodarts.js`; shared UI rules are in `assets/css/game.css`. Keep game-specific bot logic in `<game>-bots.js`.

Use `tools/` for calibration and simulation scripts, `design/` for generated Cricket Enhanced previews, `handover/` for detailed game notes, and `CHANGELOG.md` for release history. Treat `deprecated/` and `games/x01.html` as inactive. Local-only `Documentation/` and `assets/audio/` may be absent.

## Build, Test, and Development Commands

There is no package manager, bundler, or CI pipeline.

- `node --check assets/js/<file>.js` — syntax-check every changed JavaScript file.
- `node design/build-previews.js` — regenerate Cricket previews after changing Cricket or shared CSS.
- `node tools/simulate-demolish-games.js roundrobin 80` — exercise Demolish bot balance.
- Open `index.html` or a file under `games/` directly in a browser — run locally; disconnected Autodarts falls back to the manual keypad.
- Open `games/cricket-bench.html` — run Cricket's Quick, Standard, Thorough, or Spectrum CPU benchmark.

Check UI work at a 1920×1080 viewport. The production board uses Autodarts at `localhost:3180` and requires hardware testing for live-throw integration.

## Coding Style & Naming Conventions

Follow surrounding vanilla HTML, CSS, and JavaScript: two-space indentation, semicolons, `camelCase` functions/variables, `UPPER_SNAKE_CASE` constants, and kebab-case filenames. Keep shared behavior in shared modules and game rules in the corresponding game file. Escape user strings before inserting them with `innerHTML`. Gate voice and sound effects behind `testMode` and their enabled flags.

Whenever an asset changes, increment its `?v=N` reference in every loading HTML file. Do not change `assets/js/cricket-bots.js` calibration or ratings without explicit approval; any authorized change requires Cricket benchmark validation.

## Testing Guidelines

No automated unit framework or coverage threshold exists. Syntax-check changes, manually exercise setup/game/winner flows, and verify visuals at 1080p. Test WebSocket work on the board PC. Name future standalone test pages `games/<game>-bench.html`. Include benchmark results when bot behavior changes.

## Commit & Pull Request Guidelines

Recent commits use concise, imperative, game-scoped subjects, for example `Baseball: make the fielding assignment unmistakable`. Keep each commit focused. Review requests summarize behavior, list manual and benchmark checks, identify cache-buster changes, and reference 1920×1080 screenshots for visual work. Update `CHANGELOG.md` for user-visible releases.
