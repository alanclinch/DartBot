# Cricket handover for Codex

> **Workflow changed 2026-10-30:** Claude leads; follow `AGENTS.md` and `CODEX_REVIEW.md`. Where this
> file says `handover/cricket-exchange.md`, use `CODEX_REVIEW.md` instead. The code notes below still apply.

You are working on Cricket with the owner and Claude. The owner assigns the task and carries decisions between you; work on Cricket is sequential. Begin each turn by reading the owner's latest direction, `AGENTS.md`, this handover, `handover/cricket-exchange.md`, `CHANGELOG.md`, and the relevant source. Read `CLAUDE.md` for project context. The older `handover/cricket.md` records useful history, but parts of it describe v006 and an obsolete shared bot layout. Let current code and tests settle factual conflicts; ask the owner about product choices.

## Where to work

`games/cricket.html` holds setup, board, controls, winner screen, and asset versions. `assets/js/cricket.js` owns rules, WebSocket ingestion, manual correction, CPU call paths, benchmark, and optional cloud records. `assets/css/cricket.css` includes standard and two-player Enhanced styling. `assets/js/cricket-bots.js` is Cricket's isolated calibrated bot file. Shared dependencies are `assets/js/utils.js`, `assets/js/autodarts.js`, and `assets/css/game.css`. `games/cricket-bench.html` starts the benchmark; `design/` has Enhanced preview sources.

The current working tree includes uncommitted v008 reliability edits from an earlier Codex turn; `HEAD` does not contain them. Read the diff before making changes and preserve all existing work. `handover/package-reliability.md` records that batch and its unverified live-board/cloud checks. Do not represent uncommitted work as deployed.

## Owner approval: Cricket bots

**Any Cricket bot change requires a careful written proposal and the owner's explicit approval before implementation.** Protected scope includes `assets/js/cricket-bots.js` and any function or shared change that alters Cricket CPU throws, accuracy, target selection, MPR, ratings, mark control, or play-style behavior. In `cricket.js`, inspect `getMarkControlRange`, `runCpuTurn`, `getBestTarget`, and related helpers with this rule in mind. Approval to work on the game or approval of a different bot proposal is insufficient.

For a proposed bot change, explain the observed problem, evidence, exact functions and behavior to change, expected MPR/difficulty effect, alternatives, test plan, and rollback path in plain language. Give that proposal to the owner and log it as **awaiting owner approval** in `handover/cricket-exchange.md`. Implement only after the owner explicitly authorizes that specific proposal. Then benchmark every affected bot and play style, compare against the prior results, and report any drift. Never treat a bench pass as a substitute for permission.

## Checks and release discipline

Check JavaScript syntax with `node --check assets/js/cricket.js`. For board/recovery changes, run `node tools/test-package.js` and manually play representative visits. Test visual work at 1920×1080 in standard and Enhanced modes; Enhanced must remain limited to two players and must not hide the winner screen. After CSS edits, run `node design/build-previews.js`. Use `games/cricket-bench.html` when bot behavior or its call path changes. Hardware-dependent Autodarts checks need the owner at the board.

Update each changed asset's `?v=` reference in its loading page. For a requested release, align `DARTBOT_VERSION`, the HTML badge, and `CHANGELOG.md`. Do not commit, push, or publish unless the owner asks.

## Passing work to Claude

Append a dated entry addressed to Claude in `handover/cricket-exchange.md` before handing the task back to the owner. Include the assigned task, findings, edits, test results, open risks, and concrete ideas or review feedback. Mark proposals and owner-approved decisions separately. Point the owner to the new entry so they can direct Claude's next turn. The shared file is the durable record; private chats may not be visible to the other assistant.
