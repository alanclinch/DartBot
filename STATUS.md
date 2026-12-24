# DartBot status (2026-12-24)

## Now
- Live site: `main` = `53a0d43` (v007).
- v008 (board input, manual correction, separate stats) is committed on `claude/v008-reliability`,
  not pushed. Scripts pass `node --check`. Not reviewed, not tested, not released.
- Claude took over on 24 Dec with Alan's OK. Instruction files and memory now follow Alan's global rules.

## Next
1. Get v008 reviewed (needs the one worker-consent question first), run `tools/test-package.js`
   (ask before downloading Playwright), give Alan a board test list.
2. Release only when Alan says.

## Decisions
- The Cricket bots change only with Alan's approval of a specific proposal (heavily calibrated).

- Auto-allow entries in `.claude/settings.local.json` stay as they are (Alan, 24 Dec: sole user, no
  problems so far). Don't raise again.

## Waiting on Alan
- Worker consent for the v008 review.
- Baseball bot difficulty (open; see memory `baseball-mpr-transfer`).

## Where to look
- v008 detail and board checks: `handover/package-reliability.md`
- Project conventions: `CLAUDE.md`
