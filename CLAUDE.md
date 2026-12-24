# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# DartBot — project guide for Claude

Browser-based darts frontend for **Autodarts**. It runs on a TV/monitor next to a physical
Autodarts board, reads throws over a local WebSocket, and scores a set of darts games. It is a
**static site — plain HTML/CSS/vanilla JS, no build step, no framework, no package.json.**

## Workflow
Alan's global rules (`C:\Users\Alan\.claude\CLAUDE.md`) govern who leads, workers, consent,
allowance, review and shipping. Start with [STATUS.md](STATUS.md). DartBot adds:
- **The repo is public and `main` is the live site.** Work on `claude/<topic>`. Commit, push, merge
  and release only when Alan asks for that action. An approving review is not permission to release.
- **Commit with explicit paths** (`git commit -- <paths>`); other files may already be staged.
- **After a release,** tell Alan to Ctrl+F5 the board and what still needs checking there.
- **Cricket bots:** `assets/js/cricket-bots.js`, and any code that changes Cricket CPU throws,
  targeting, MPR, ratings, mark control or play styles, need a written proposal (evidence, exact scope,
  expected MPR effect, alternatives, bench plan, rollback) and Alan's OK of that specific proposal
  before building. Afterwards Alan runs the Cricket bench and pastes COPY RESULTS. A bench pass is not
  permission.

## Machine move (2026-10-30) — check before working
The repo folder was copied from the owner's previous computer to `C:\Projects\DartBot` on this one.
Things to know after the move:
- **Persistent memory was restored** (2026-10-30) into
  `C:\Users\Alan\.claude\projects\C--Projects-DartBot\memory\` — read `MEMORY.md` there.
- **v008 work** (package reliability) is on `claude/v008-reliability`; see `STATUS.md` for where it stands.
- **Line endings.** Files in the tree are LF, but this machine's Git has `core.autocrlf=true`
  (system gitconfig), so every `git diff` prints LF→CRLF warnings. Use
  `git diff --ignore-cr-at-eol` to see real changes. Ask the owner before changing Git config.
- **Audio:** win music is a remote link (`myinstants.com/.../dart-winner.mp3` in each game's JS), not a
  local file, so the empty `assets/audio/` folder is expected. `Documentation/` came across.
- **Playwright is not installed** here, so `tools/test-package.js` won't run yet. Node v24 is available.

## Working principles (how to work in this repo)
1. **Ask, don't assume.** If something is unclear, ask before writing a single line — never make
   silent assumptions about intent, architecture, or requirements. When running unattended, pick the
   most reasonable interpretation, proceed, and record the assumption rather than blocking.
2. **Match the solution to the problem.** Simplest solution for simple problems; a better/more robust
   solution for harder ones. Don't over-engineer or add flexibility that isn't needed yet.
3. **Don't touch unrelated code** — but *do* surface bad code or design smells you discover, so we can
   address them as a separate issue.
4. **Flag uncertainty explicitly** (see #1). Where it helps, run a small, localised, low-risk
   experiment and bring the hypothesis + results back to discuss. Confidence without certainty causes
   more damage than admitting a gap.
5. **Suggest better ways.** Always open to ideas — don't hesitate to propose a better approach,
   especially one with lasting impact over a tactical change.

## How it's deployed & used (important)
- **GitHub Pages** serves `main` at **https://alanclinch.github.io/DartBot/**. Push to `main` →
  live in ~1 min. There is no CI/build.
- The dartboard PC runs the **Autodarts Board Manager at `http://localhost:3180`** (WebSocket for
  live throws at `ws://localhost:3180/api/events`, plus a REST API for reset/calibrate). The site
  talks to that. Away from the board there's no connection — games fall back to the manual keypad.
- **Cache-busting matters.** GitHub Pages + the dartboard browser cache aggressively. Every asset
  reference carries `?v=N`; **bump it whenever you change that file**, or the dartboard won't see
  the change. After a push, hard-refresh (Ctrl+F5) on the board.
- Verify JS with `node --check <file>` before pushing. There is no test runner.

## Target environment & how it's tested (design for this!)
- **Where it's played:** exclusively on a **1080p TV**, viewed **from across the room** (glance-able
  at the oche), often with **window glare/reflections** on the screen. Controlled by an **i25 Rii
  mini** — a handheld wireless mini-keyboard + air-mouse; there is **no proper keyboard/mouse at the
  board**. Design for it: **legible at distance**, **glare-proof** (solid bright fills + dark text
  beat subtle glows/translucency), **large forgiving hit targets** (the air-mouse is imprecise), and
  **minimal fiddly text entry**.
- **How the owner tests — three tiers, target the right one:**
  1. **Bots / game logic → a laptop** (Cricket bench, `node --check`).
  2. **Looks / visuals → a laptop emulating a 1080p TV** (1920×1080 viewport) so screenshots are easy
     to grab and share. Design and check visual work at **1920×1080**.
  3. **Anything needing the live board → the actual TV-connected PC**, where logs/DevTools are painful
     (only the Rii mini, no keyboard/mouse). **Prefer on-screen diagnostics** (the version badge, the
     WS activity pulse) over `console.log`, and keep board-side controls air-mouse-friendly.

## Repo layout
- `index.html` — the game menu (links the 8 live games).
- `games/<name>.html` — one HTML page per game.
- `assets/js/<name>.js`, `assets/css/<name>.css` — per-game logic/styles.
- `assets/js/` shared modules: `utils.js`, `autodarts.js`. `assets/css/game.css` shared UI.
  **Bots are NOT shared** — each game loads its own `<game>-bots.js` fork (see The bot system).
- `CHANGELOG.md` — release notes (see Versioning).
- `design/` — Claude Design source for Cricket's **Enhanced (broadcast) mode**: self-contained
  1920×1080 preview files (`enhanced-board.html`, `enhanced-winner.html`) built by `build-previews.js`,
  which inlines the live `game.css` + `cricket.css`. See `design/README.md`. **Re-run
  `node design/build-previews.js` after any Cricket CSS change** or the previews drift.
- `tools/` — Demolish bot calibration harness (`calibrate-demolish-bot.html`/`.js`), a headless
  Demolish game simulator (`simulate-demolish-games.js`), the Playwright regression script
  `test-package.js` (see Testing), and `backup-restore.html`/`.js` — a standalone page that moves
  browser-stored `dartbot_*` data between browser profiles (never exports the Neon string).
- `Documentation/` — the original dev guide (docx/pdf) + a CPU architecture PDF. Reference material.
  **Gitignored / local-only** (as is `assets/audio/`, kept out for copyright) — don't expect either in
  the repo.
- `deprecated/`, `games/x01.html` — **orphaned/old, NOT linked from index.html. Ignore them.**
- `handover/` — per-game deep handover docs (Cricket, Demolish, Baseball, Sink to Zero,
  design-enhanced, package-reliability). **Start here for "what to work on next"** — they carry the
  current state + priorities that this file only summarises. `handover/cricket.md` is dated (v006).
- `STATUS.md` — where things are now and what is next.
- `handover/cricket-exchange.md` is an old Cricket-only review log and `CODEX_REVIEW.md` a retired one;
  `handover/cricket-claude.md` is still useful Cricket orientation. Any workflow rules in these old
  notes no longer apply.
- Persistent memory is **outside the repo** at `C:\Users\Alan\.claude\projects\C--Projects-DartBot\memory\`
  (see "Machine move" above). **Read it.**

## The games
Eight live games (linked from `index.html`). **Pattern:** each is `games/X.html` + `assets/js/X.js` +
`assets/css/X.css`, sharing `game.css` + the shared JS modules.

**In active development:**
- **Cricket** (`cricket.js`) — the flagship and **reference implementation**; the other games were
  copied from it, so its patterns are the gold standard. Variants: Standard, Cut-throat, No-score,
  Arcade. 2–4 players. Has an **Enhanced Graphics** 2-player broadcast-TV theme, a **test bench**
  (see Testing), and a per-leg **play-style effect** (see Bots). Biggest file (~2.4k lines): carries
  the cloud module + test suite.
  - **Enhanced-mode redesign** is done in **Claude Design** (round-tripped via DesignSync /
    `/design-sync`) off the `design/` previews, folding back into `cricket.css`'s
    `#game.enhanced-graphics` / `body.enhanced-winner` sections + `drawEnhancedMarkSVG`. **Don't lose
    these constraints:** everything stays scoped under those selectors (toggling Enhanced off must
    reproduce stock Cricket exactly), it's **2-player only**, and it targets the 1080p-TV-across-the-
    room-with-glare environment (solid bright fills + dark text, large type, air-mouse-friendly).
    DesignSync needs an interactive `/design-login` — not available in all environments, so that leg
    is handed to Claude Code desktop. Full handover: `handover/design-enhanced.md`.
- **Demolish** (`demolish.js`) — X01-style (score to zero / checkout, PPR) with a gem-tower visual.
- **Around the Clock** (`aroundtheclock.js`) — **Classic** (hit 1→20→Bull in order) + **Score Attack**
  (21 scoring rounds; ties → sudden-death bull).
- **Baseball** (`baseball.js`) — 10 innings (1–9 target that number, inning 10 the Bull); 3 darts each
  per inning, S/D/T on target = 1/2/3 runs, bull inning outer/inner = 1/2. Most runs wins; level after
  inning 10 → extra Bull innings (sudden death). **2-player only and themed-only** — the MLB-style
  broadcast HUD *is* the game, so unlike Cricket there is **no enhanced/stock toggle** and no
  "toggling off must reproduce stock" constraint. Centrepiece is the **line score** (innings across
  the top, runs per inning, bold R total). Stat is **runs + RPI — never MPR**. Flourishes for a 9-run
  inning (GRAND SLAM) and a 6-run bull inning (PERFECT INNING). ⚠️ Do **not** add a `display` rule to
  `#game` in `baseball.css` — an id-level `display` beats `.screen{display:none}` and hides the
  winner screen (Cricket's nastiest enhanced-mode bug).
- **Sink to Zero** (`sink-to-zero.js`, own `sink-to-zero-bots.js` fork) — human-first 2–4 player X01
  race (101–501, optional ×1–×5 multiplier) presented as an overhead naval targeting scene; each
  player fires on their own warship and throws never affect another player. Gameplay was later
  extended with the approved **Contract Wars** tactical rules — `handover/sink-to-zero-gameplay-vision.md`
  supersedes the pure-X01 rules in `handover/sink-to-zero-design.md`. Must not change Demolish.

**Not in active development** (leave unless asked): Snakes & Ladders, Pokémon, Bullseye.
Pokémon is deliberately **isolated** — its own `pokemon-*.js` / `pokemon-game.css` copies — so it can
evolve without touching the others. Don't wire Pokémon into shared changes.

## Shared modules
- **`utils.js`** — `PLAYER_COLORS`, `isMiss`, `segScore`, `dartSpeak(seg)` (segment → spoken English),
  `showScreen(id)`, TTS (`initSpeech`, `speak(text, priority)`, `cancelSpeech`), Web-Audio
  (`gAC`/`tone`/`noiz` + `sfx*`), `spawnConfetti`. **Note:** `escapeHTML` is NOT here — each game
  defines its own copy (see Known Issues).
- **`autodarts.js`** — the WS connection. `initAutodarts(handleWS)`, `updateWSUI(on)`,
  `autodartsReset()` / `autodartsCalibrate()` (POST to `/api/reset`, `/api/config/calibration/auto`).
  The `.ws-dot` pulses on each inbound message (liveness). Each game defines its own `handleWS(data)`.
- **Per-game bot files** — `cricket-bots.js`, `demolish-bots.js`, `aroundtheclock-bots.js`,
  `baseball-bots.js`, `sink-to-zero-bots.js`, `pokemon-bots.js`: each game's own copy of the CPU roster + throw physics.
  **Not shared** (was one `bots.js`; split per game so nothing outside Cricket can touch Cricket's
  calibration). Cricket's `cricket-bots.js` is **sacred — see below.**
- **`game.css`** — all shared setup/modal/winner/broadcast styling + `:root` colour vars. Per-game
  CSS is game-screen-only.

## The bot system (per-game `<game>-bots.js`) — SACRED, tread very carefully
> ⚠️ **The Cricket CPU bots are the crown jewel of this project.** They are the product of
> **100+ hours of calibration** and the owner considers them among the best Cricket bots anywhere —
> they are the single most carefully-tuned part of the codebase. **Default to findings, not edits:**
> surface anything that looks off and let the user decide; do **not** change Cricket's bot math or
> ratings without Alan's approval of a specific proposal (see Workflow). Keep the change minimal and
> **re-validate with the test bench every time** — a change that looks harmless can quietly shift the
> calibrated MPRs. **Read the `bot_bible` memory before touching anything bot-related.**

Summary:
- **Split per game (each game owns its bot file).** `cricket-bots.js` is Cricket's calibrated original;
  `demolish-bots.js`, `aroundtheclock-bots.js`, `baseball-bots.js`, `pokemon-bots.js` are verbatim
  forks. Each game loads **only its own** (identical global names never collide), so nothing outside
  Cricket can touch Cricket's bots. **Trade-off:** a real physics improvement/bugfix must be
  hand-ported to each fork. Non-Cricket forks may retune **their own** `BOT_TIERS` freely.
- **`CPU_PLAYERS`** — 9 named darts pros (ids `cpu0`–`cpu8`), field `mpr`. Cricket's ladder is a
  compressed low end: `0.5, 0.9, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4`.
- **Two difficulty dials:** `mpr` drives **Cricket** (an MPR→sigma physics formula + a "mark control"
  layer). Non-Cricket games (Demolish, ATC, Baseball) drive difficulty from **`BOT_TIERS[cpuId].sigma`**
  via `generateCpuThrow(..., { sigmaOverride })` — they do **not** use `mpr` for difficulty.
- **`generateCpuThrow`** is a real 2D-dartboard Gaussian scatter sim. In **`cricket-bots.js`** the
  formula, the `cricketAim` block, mark control, and the roster values are off-limits — **change only
  when the user explicitly directs it, and re-validate with the test bench.** Other games tune their
  own fork's `BOT_TIERS` (and the additive `opts` hooks `sigmaOverride`/`sigmaROverride`/`aimROverride`)
  — they physically **cannot** touch Cricket's file.
- Cricket also has a per-leg **play-style effect** (Closer / Score-to-50/100 / Stay-ahead / Hammer):
  additive, MPR-neutral by construction (only changes *which* number to aim at, not accuracy),
  default-on. Lives in `cricket.js` (`CRICKET_STYLES`, `getBestTarget`).
- Validated to **±0.06 of target MPR** (Thorough suite).

## Cloud & stats
- **localStorage** for offline stats. Shared human key `dartbot_players`; some games add their own.
- **Neon (Postgres) cloud is OPT-IN and OFF by default.** Gated behind
  `window.DARTBOT_CONFIG = { neonEnabled: true }`. The public build sets nothing → no cloud, no
  prompts. The personal deployment sets the flag (and a `neon_db_string` in localStorage, set once
  via Cricket's "Connect DB"). Cricket, Demolish, ATC and Sink to Zero all honour `neonEnabled()`.
- `DARTBOT_CONFIG.remotePokemonSprites` is a separate Pokémon-only flag.

## Conventions to follow (match the surrounding code)
- **`escapeHTML()` on any user string** going into `innerHTML`.
- **Voice/SFX:** `speak()`/`dartSpeak()` (never `speechSynthesis` directly); gate with
  `if (!testMode && voiceEnabled) speak(...)` and `if (!testMode && sfxEnabled) sfx...()`.
- **WS handler pattern** (from Cricket): a `seenThrows` counter, a 700ms miss-debounce timer,
  takeout detection to advance the turn, and **clear every timer on every exit path**.
- **Recent-player chips:** build with `data-name`/`data-flag` + a delegated `click` listener —
  **never an inline `onclick` with the name interpolated** (apostrophe names like O'Brien break it).
- **Fullscreen** on `startGame()`, exit on menu/end paths.
- **Cache-busting:** bump the `?v=N` on any file you edit (and on shared files, in every game HTML
  that loads them).

## Versioning
`DARTBOT_VERSION` (currently a placeholder 3-digit `vNNN`) lives in `cricket.js`, shows bottom-right
on screen, and is stamped into Cricket test-suite results so feedback can be pinned to exact code.
To bump: change the constant **and** the `#version-badge` text in `cricket.html`, add a `CHANGELOG.md`
entry, and bump the `?v=` cache-busters — all together. Currently Cricket-scoped. Full history is in
`CHANGELOG.md`.

## Testing (Cricket)
- **Bench:** `games/cricket-bench.html` → boots straight into the test config (it hands off to
  `cricket.html?bench=1`, reusing the full engine). CPU-vs-CPU presets: **Quick** (510), **Standard**
  (1170), **Thorough** (2025), **Spectrum** (~1008, forces every play-style × every bot to prove
  MPR-neutrality). Runs blank + fast (board rendering is skipped while `testSuite` is set).
- **COPY RESULTS** emits a markdown table (version + per-bot Actual/Δ + per-style breakdown). Ask the
  user to paste it back rather than screenshot. Δ verdicts: ✓ <0.1, ~ <0.25, ✗ beyond.
- Any bot-behaviour change must be re-validated here.
- **Demolish** has its own calibration tooling under `tools/` (`calibrate-demolish-bot.html` + the
  headless `simulate-demolish-games.js`, e.g. `node tools/simulate-demolish-games.js roundrobin 80`) —
  separate from Cricket's bench.
- **Cross-game regression:** `node tools/test-package.js` drives Cricket, ATC, Baseball, Demolish and
  Sink to Zero headlessly at 1920×1080 (dart replay, missing segments, stats separation, Back/End
  Turn correction, false finishes, control visibility). Needs Playwright reachable via `NODE_PATH`
  and an installed Chrome (`channel: 'chrome'`); it blocks all network/board access and uses a
  throwaway profile. Run it when shared board input or turn recovery changes.
- **No board? Test manually.** Open the game HTML in a browser (WS just won't connect — it falls
  back to Manual Mode). Enter darts via the on-screen **keypad**, or add a CPU opponent and watch it
  play. Cricket also has **keyboard test keys** (e.g. `q`=T20, `w`=S20, `0`=miss, space=next) for
  fast dry runs.

## Known issues / still open (as of 2026-07)
- **Copy-paste divergence (root cause of recurring bugs):** `escapeHTML`, `renderFlag`,
  `savePlayerStat`, `initNeonDB`, recent-players, session tracking, win-music are **duplicated**
  across `cricket.js`/`demolish.js`/`aroundtheclock.js`. A fix in one must be hand-ported. **The
  highest-leverage improvement is extracting these into `utils.js`.**
- **ATC:** the misleading `mpr` bot labels and the shared Neon `players.marks`/`darts` stat
  contamination are **fixed in v008** (difficulty labels; separate
  `dartbot_atc_stats` table; Demolish/Sink use `demolish_*`/`sink_*` fields). Still open until released.
  Old ATC/X01 records are left as-is. Baseball stays localStorage-only (`dartbot_baseball_players`, RPI).
- **Baseball sudden death can run long** with weak bots — both sides can miss the bull for many extra
  innings (a simulated cpu0-vs-cpu0 tie once reached inning 26). Real play with humans is far shorter;
  flagged rather than capped, since capping would need a rule decision.
- **Pokémon** still has an on-load `prompt()` Neon bug (not active dev — same fix ATC just got).

## Working style (the user's stated preferences)
- **Planning gate:** in design discussions, stay **discussion-only until the user explicitly says to
  implement** ("go", "do it"). Do not infer a go from them liking a plan.
- Pragmatic — wants actionable changes and honest findings, not theory. Non-expert in JS.
- **The bot is sacred:** report findings, don't edit bot logic/ratings unless explicitly directed,
  then re-validate.
- Alan mostly plays **Cricket** — weigh priorities accordingly.
- The dartboard runs the deployed URL, so unreleased work is invisible on the board.
- **Persistent memory** lives in `C:\Users\Alan\.claude\projects\C--Projects-DartBot\memory\`
  (outside the repo; `MEMORY.md` is the index). Key files: `bot_bible.md` (authoritative bot reference), `cricket_known_issues.md`,
  `game_inventory.md`, `versioning.md`, `planning-explicit-gate.md`. Read/maintain these.
