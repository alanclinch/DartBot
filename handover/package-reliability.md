# Package reliability — 2026-09-08

This batch implements the first four priorities from the package audit: reliable board
input, manual recovery, game-specific statistics, and test-mode isolation.

## Protected boundaries

Cricket bot files, calibration values, targeting and throw-generation functions are unchanged.
Pokémon remains independently owned. None of its files are changed.

## Recovery contract

On human turns, End Turn is available before three darts have been entered. Back Turn
restores a completed visit; Undo removes a dart. During correction, board input is muted
until the operator advances. If the physical board still contains darts, input resumes
after clearance, preventing an old visit from being scored for the next player.
Cricket recovery controls operate during human turns. ATC and Baseball also offer
Correct Last Dart on the winner screen, reversing the recorded finish before returning.

## Statistics and legacy data

- ATC now writes `dartbot_atc_players_classic_v2` and
  `dartbot_atc_players_scoreattack_v2`. Cloud rows use `dartbot_atc_stats`, keyed by
  player name, variant and human/CPU identity.
- Demolish uses `demolish_*` counters; Sink to Zero uses `sink_*`. Both retain the
  shared player roster. The old `x01_*` counters are untouched legacy combined totals.
- The old `dartbot_atc_players` key is preserved. Recent-player suggestions still
  include those names, but never present combined totals as current-mode performance.
- Do not copy legacy totals into both new games: this would invent attribution.
- Game-specific counters begin at zero. There is no destructive migration.
- Test Mode does not update normal player totals. Cricket's explicitly identified
  benchmark sessions continue to be stored separately from player totals.

## Verification

Run `node tools/test-package.js` with Playwright available through Node resolution
(or `NODE_PATH`). It launches headless Chrome with an isolated profile and blocks
HTTP and WebSocket access. Screenshots are written to the operating-system temp folder.
Also run `node --check` on changed scripts, `node tools/simulate-speech-failures.js`,
and `node design/build-previews.js` after Cricket CSS changes.

Before deployment, test a real takeout, missing segment, connection interruption,
manual correction with darts still on the board, and false-finish recovery. Check
cloud table creation/upsert/reversal against a test database when configured.

## Remaining audit work

Shared player management, unified settings, truthful connection UI, unified release
management, current menu/ownership documentation, and broader regression coverage
remain. The five proposed feature improvements also remain future work.
