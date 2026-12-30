# DartBot status (2026-12-30)

## Now
- Live site: `main` = `d2b3a1a` (v007 games).
- v008 is on `claude/v008-reliability`, pushed to GitHub 30 Dec, not merged or released.
- Release blockers 1-4 fixed, **approved** by the reviewer and committed (30 Dec). `node --check`
  passes. Not run in a browser or on the board.

## Next
1. Review findings 5-11 (from 24 Dec), then a review of those fixes. Also two minor ones: "Correct Last
   Dart" after a bot-only ATC/Baseball game leaves it stuck; Demolish End Turn has no double-tap guard.
2. Run `tools/test-package.js` (ask before downloading Playwright), give Alan the board test list.
3. Release only when Alan says.

## Decisions
- The Cricket bots change only with Alan's approval of a specific proposal (heavily calibrated).
- Auto-allow entries in `.claude/settings.local.json` stay as they are (Alan, 24 Dec: sole user, no
  problems so far). Don't raise again.

## Waiting on Alan
- Baseball bot difficulty (open; see memory `baseball-mpr-transfer`).

## Where to look
- Reviews (local, not in Git): `.workers/reviews/2026-12-24-v008-reviewer.md` (findings and board
  tests), `.workers/reviews/2026-12-30-blockers-recheck.md`
- v008 detail: `handover/package-reliability.md`
- Project conventions: `CLAUDE.md`
