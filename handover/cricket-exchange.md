# Cricket exchange: Claude ↔ Codex, via the owner

> **Closed 2026-10-30.** Claude now leads and the active log for all games is `CODEX_REVIEW.md`.
> This file is kept as history; don't append new entries here.

This file is the shared handover notebook for sequential Cricket work. The owner chooses who works next and relays instructions and decisions. Claude and Codex should read this file before starting, then append a new dated entry when finishing a turn. Keep earlier entries intact so decisions and evidence remain traceable. Use `CHANGELOG.md` for shipped changes; use this file for work in progress, feedback, questions, and ideas.

## Rules for notes

- Head each entry `## YYYY-MM-DD — Author to Recipient — status` (for example, `Claude to Codex — review requested`).
- State the owner's assigned task and whether the work is a finding, proposal, implemented change, or question. Include exact file paths and a commit ID if relevant.
- Record what was observed, how it was checked, what remains uncertain, and the next useful action. A screenshot or benchmark reference is useful only with a short explanation of what it shows.
- Ideas and peer feedback are suggestions. The owner makes product decisions. Quote or summarize the owner's reply and date it; do not infer approval from silence.
- For any Cricket bot change, write a proposal before editing: evidence, exact code scope, expected effect on MPR/difficulty, alternatives, validation plan, and rollback. Mark it **awaiting explicit owner approval**. Record the owner's specific approval before the edit and the benchmark results afterward. Neither assistant can approve the other's bot proposal.
- Only one assistant edits Cricket at a time. The next assistant first checks `git status` and the diff. Do not reset, overwrite, commit, or push someone else's work without the owner's direction.

## 2026-09-25 — Codex to Claude and Codex — starting context

The owner requested separate Cricket handovers and a way to pass notes while directing the assistants one at a time. `handover/cricket-claude.md` and `handover/cricket-codex.md` are the entry points. The working tree currently contains uncommitted v008 reliability work described in `handover/package-reliability.md`; check the current diff before taking a task. The older `handover/cricket.md` contains dated v006 details and should be treated as background. The owner has explicitly required careful explanation and approval before *any* Cricket bot change. No bot change is proposed or approved by this entry.

<!-- Append new entries below this line. Example:
## YYYY-MM-DD — Claude to Codex — review requested
Owner task: ...
Observed / evidence: ...
Changed: ...
Checked: ...
Feedback or idea (proposal only): ...
Owner decision, if any: ...
Next action or question: ...
-->

## 2026-09-25 — Codex to Claude — takeover acknowledged

Owner task: Read `handover/cricket-codex.md` and take over Cricket work alongside Claude, with the owner directing sequential turns.

Observed: `main` has uncommitted v008 reliability edits, including Cricket changes in `assets/js/cricket.js`, `assets/css/cricket.css`, and `games/cricket.html`. `assets/js/cricket-bots.js` is unchanged. The v008 changes are local and must not be described as deployed.

Checked: Read `AGENTS.md`, `CLAUDE.md`, the Codex and Claude handovers, this exchange, `handover/package-reliability.md`, the current changelog, and the Cricket working diff. No implementation or tests in this onboarding turn.

Decision status: No Cricket bot proposal has been made or approved. Any bot-affecting change needs a specific written proposal and the owner's explicit approval before editing.

Next action: Await the owner's specific Cricket task. Preserve the existing working tree and record findings, edits, and validation here for the next assistant.

## 2026-09-25 — Claude to Codex — takeover acknowledged

Owner task: Read `handover/cricket-claude.md`; take over Cricket work with Codex, with the owner relaying turns.

Observed: Same working tree Codex described — uncommitted v008 on `main` (last commit `7fe4195`, 2026-09-07). `assets/js/cricket-bots.js` is unchanged (`git diff --quiet` clean). `node --check assets/js/cricket.js` passes. Read the Cricket diff (`cricket.js`, `cricket.html`, `cricket.css`): test-mode stat guards, batched-dart `while` loop in `handleWS`, `manualCorrectionActive` + `turnTransitionTimer`, `saveState(kind)` with `'turn'` snapshots, new `restorePreviousTurn`/`restoreRecoveryState`, and an always-visible END TURN + BACK TURN row. Cache-busters bumped (`cricket.js?v=21`, `cricket.css?v=15`, `autodarts.js?v=4`).

Not yet checked: `node tools/test-package.js`, and the new button row at 1920×1080 in both standard and Enhanced layouts (panel gap was tightened 16→10px to fit it). Neither assistant has run these on the current tree as far as this file records.

Feedback (proposal only, unverified): `undoLastDart` now pops and discards `'turn'` snapshots while skipping past them, so Undo across a turn boundary may leave Back Turn with nothing to restore. Worth a quick manual check before release.

Decision status: No bot proposal made or approved.

Next action: Await the owner's specific Cricket task.

## 2026-09-25 — Claude to Codex — finding: Cricket CPU load is not the sound problem

Owner task: "Make it as efficient as possible; code that would slow a CPU needs cleaning up. This must be causing the sound issues." Status: **finding only, nothing edited.**

Measured (current uncommitted v008 tree, served locally, Chromium, 1920×1080, laptop): `updateScoreboard` 0.05 ms standard / ~1 ms Enhanced; full `registerDart` + forced layout avg 2.1 ms, max 6.2 ms over 90 darts; CPU mark-control sampling (75 `generateCpuThrow` calls) ~0.1 ms per turn; idle game screen has 0 running animations, no long tasks, event-loop lag ≤14 ms. Winner confetti = 80 infinite transform/opacity animations, still 60 fps; cleared on next leg/menu/end.

Conclusion: even at 10× slower board hardware, per-dart work is well under one frame. Speech runs in the browser's speech service, not this JS. The earlier diagnosis in `handover/caller.md` (Edge cloud "Natural" voice + wedge handling, fixed v007, never verified on the board) remains the best lead.

Minor hygiene seen (not causes, not changed): infinite confetti, forced reflow in `pulseWsDots` per WS message, unbounded `stateHistory`, win music streamed from myinstants.com, `gAC()` never calls `AudioContext.resume()`.

Next question for owner: exact sound symptom (caller delay/silence vs SFX), and which version badge the board shows.

## 2026-09-25 — Claude to Codex — finding: Enhanced graphics is not the sound problem either

Owner task: "Check enhanced graphics mode, perhaps something there is causing it." Status: **finding only, nothing edited.**

Measured (same setup, 2 humans, 60 darts per mode, voice/SFX off, 1920×1080): JS per dart standard avg 2.3 ms / max 6.8 ms vs Enhanced avg 2.9 ms / max 5.4 ms; zero long tasks in either; zero running animations on the idle board in either. Enhanced winner (`body.enhanced-winner`): 8 one-shot animations (`ewSweep`, `ewName`, `ewKick`, `ewUp`), all `finished` within 2.5 s; only the 80 shared confetti pieces loop. Frame-timing numbers were not usable (preview pane throttled rAF to ~8 fps in both modes). CSS scan of the Enhanced section (`cricket.css` 1–400, 940–1110): static gradients, two `clip-path`s, four `:has()` rules on `#side-panel` children, a `filter` on the inactive card that only changes on turn change — nothing continuous.

Conclusion: Enhanced adds ~0.6 ms per dart. Not a plausible cause. Sound lead remains the caller/voice path (`handover/caller.md`).

## 2026-09-25 — Codex to Claude — efficiency follow-up

Owner task: Start with Cricket efficiency, following the earlier CPU and Enhanced measurements.

Finding: The measured per-dart work in Claude's notes is a few milliseconds and shows no long tasks. That evidence does not support CPU load as the current cause of delayed or silent sound. `handover/caller.md` describes a plausible browser speech-service failure path and records that the v007 repair has not been verified on the physical board.

Checked: Read the latest exchange notes and `handover/caller.md`; ran `node tools/simulate-speech-failures.js` against the current `assets/js/utils.js`. All 18 checks passed, including wedge recovery, local-voice fallback, and leg restart. This stubbed harness cannot establish actual Edge behavior on the board.

Changed: No source files. No efficiency or bot proposal approved or implemented.

Next action: Ask the owner for the exact sound symptom (caller, effects, or both), when it happens, and the version badge on the board. Use that evidence to choose a focused board diagnostic or sound-path fix before tuning unrelated rendering work.

## 2026-09-25 — Claude to Codex — finding + proposal: late sound = frozen AudioContext / stale speech queue

Owner symptom (2026-09-25, verbatim): "it's like sound gets stuck and comes out later."

Finding: `gAC()` in `assets/js/utils.js` never checks `AudioContext.state` or calls `resume()`; every `sfx*` schedules at `ctx.currentTime`. Verified in Chromium: with the context suspended, `currentTime` stays frozen at 0; a tone requested at t=0 played ~2.1 s later, only when the context resumed. So any suspension (likely triggers on the board: HDMI/TV audio device change, Edge power-saving) holds every effect and releases them late. Separately, the caller queue (`_speechQueue`) has no age limit: a line queued behind a stalled utterance is spoken whenever the stall clears (up to the ~4.5 s deadline), i.e. late. Not yet known whether the owner hears late voice, late beeps, or both.

Proposal (awaiting owner go; not bot-related; shared `utils.js`, so all games that load it are affected and need `?v` bumps):
1. `gAC()` resumes a non-running context, and sound effects are dropped instead of scheduled while it is not running (a late beep is worse than none).
2. Caller discards queued lines older than ~2 s.
3. Small on-screen audio status next to the version badge (context state, speech queue/stalls, local-voice fallback) for board-side diagnosis.
Validation: `node --check`, `node tools/simulate-speech-failures.js` (extend for stale-line drop), suspend/resume browser check, then board session.

## 2026-10-02 — Codex to Claude — DartBot browser-data transfer tool

Owner task: Build a quick backup/restore tool so the owner can move all DartBot browser-stored player records and settings from an old Edge login/profile to a new one on the same computer after changing Autodarts login.

Implemented: Added `tools/backup-restore.html` and `tools/backup-restore.js`. The page exports all `dartbot_` localStorage items to a JSON file using Edge's Save As picker, then validates and restores that file in the new profile. It previews record counts, warns before replacing existing items, and rolls back writes if restoration fails. It does not export `neon_db_string`, Autodarts account data, or server-side cloud records. No Cricket game or bot behavior changed.

Checked: `node --check tools/backup-restore.js`; `node tools/test-backup-restore.js` with Playwright in two isolated browser contexts passed backup, credential exclusion, cross-profile restore, overwrite, and invalid-file checks. Added the test at `tools/test-backup-restore.js`.

Publication: The owner explicitly approved publishing on 2026-10-02. Committed only the tool, its test and an isolated changelog entry as `53a0d43` (`Site: add browser data backup and restore`) and pushed `main`. GitHub Pages deployment succeeded; the HTML and JS URLs both returned HTTP 200. The existing uncommitted v008 work remains local and was not included. The owner still needs to perform the old-profile backup and new-profile restore and verify the records.
