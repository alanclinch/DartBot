# DartBot status (2027-01-02)

## Now
- Live site: `main` = `d2b3a1a` (v007 games).
- v008 is on `claude/v008-reliability`, not merged or released. Blockers 1-4 committed and pushed.
- Review items 5, 7-11 and the two minor ones are fixed, **approved** by the reviewer, committed and
  pushed (2 Jan). `node --check` passes on all six changed scripts.
  "Remove darts" banner looked at in a 1920x1080 preview (Baseball, Cricket, Demolish, Sink, ATC).
  Nothing tried on the board.
- Item 6 (bounce-outs miscounted) not fixed: needs a real board throw log.

## Next
1. Run `tools/test-package.js` (ask before downloading Playwright).
2. Board tests: the list in the 24 Dec review, plus partial takeout (pull 2 of 3, throw: nothing
   scores), banner readability, and Demolish batched darts.
3. Release only when Alan says.
4. Later: older issues in the 2 Jan review (first: Cricket Arcade dart during wave splash scores twice).

## Decisions
- The Cricket bots change only with Alan's approval of a specific proposal (heavily calibrated).
- Auto-allow entries in `.claude/settings.local.json` stay as they are (Alan, 24 Dec). Don't raise again.
- Banner releases the board hold only when the board is empty or every dart is provably new.

## Waiting on Alan
- Baseball bot difficulty (open; see memory `baseball-mpr-transfer`).

## Where to look
- Reviews (local, not in Git), in `.workers/reviews/`: `2026-12-24-v008-reviewer.md`,
  `2027-01-02-items5-11-review.md`
- v008 detail: `handover/package-reliability.md`
- Project conventions: `CLAUDE.md`
