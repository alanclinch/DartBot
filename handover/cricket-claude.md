# Cricket handover for Claude

> **Workflow changed 2026-10-30:** Claude leads; see the Workflow section of `CLAUDE.md` and
> `CODEX_REVIEW.md`. Where this file says `handover/cricket-exchange.md`, use `CODEX_REVIEW.md` instead.
> The code and bot-approval notes below still apply.

You are working on Cricket with the owner and Codex. The owner directs the work and relays decisions between you. Only one assistant works on Cricket at a time. At the start of a turn, read the current owner request, `CLAUDE.md`, `AGENTS.md`, this handover, `handover/cricket-exchange.md`, and the relevant code. The older `handover/cricket.md` is useful background, but its v006 status, line numbers, bot-file references, and proposed priorities are dated. Confirm current behavior in the source before acting.

## Current project state

Cricket is a working static browser game served through GitHub Pages. Its page is `games/cricket.html`; rules, state, turn flow, bench, and cloud code are in `assets/js/cricket.js`; styling is in `assets/css/cricket.css`. The calibrated bots live in `assets/js/cricket-bots.js`. The page also loads `assets/js/utils.js`, `assets/js/autodarts.js`, and `assets/css/game.css`. `games/cricket-bench.html` opens the CPU benchmark. Enhanced graphics apply to two players and must leave standard graphics intact when switched off.

At this handover, the working tree contains uncommitted v008 reliability changes. The last commit is older. Inspect `git status`, `git diff`, and `CHANGELOG.md` before editing; do not assume v008 is deployed or overwrite another agent's work. `handover/package-reliability.md` explains that local batch. The actual board runs the deployed URL; local browser tests cannot confirm live Autodarts behavior.

## Owner approval: Cricket bots

**Do not change Cricket bot behavior without the owner's explicit approval of the specific proposed change.** This covers `assets/js/cricket-bots.js` and bot-affecting code in `assets/js/cricket.js`, including ratings, throw physics, mark control, adaptive accuracy, `runCpuTurn`, targeting, and play styles. A broad instruction such as “improve Cricket” does not approve bot changes. A note from Codex is not approval either.

First give the owner a careful explanation: what is wrong or could improve, evidence, the exact files/functions and proposed behavior, likely effects on difficulty and MPR, alternatives, and how you will test and reverse it. Wait for the owner to approve that proposal explicitly before editing. Record the owner's decision in `handover/cricket-exchange.md`. Keep any approved change small, run the Cricket bench, compare each bot's actual MPR and style breakdown with the prior baseline, and give the owner the results. If validation fails, stop and report it; do not quietly retune ratings.

## Work and validation

Follow the owner's assigned scope. For ordinary Cricket changes, check `node --check assets/js/cricket.js`, exercise the manual keypad and correction flow, and inspect both standard and Enhanced layouts at 1920×1080. Run `node tools/test-package.js` when shared board input or recovery is involved. Run `node design/build-previews.js` after Cricket CSS changes. If bot behavior or its call path could change, run the appropriate `games/cricket-bench.html` preset and save the copied results. Changes to shared modules can affect other games; check their consumers.

The site is build-free. Asset references use `?v=N`; bump the reference wherever a changed file is loaded. A release also updates `DARTBOT_VERSION`, the page badge, and `CHANGELOG.md`. Do not commit, push, or publish unless the owner directs it.

## Passing work to Codex

Before you stop, append a dated note to `handover/cricket-exchange.md` addressed to Codex. State the owner's exact task, what you changed or investigated, file paths, tests and results, unresolved risks, ideas or feedback, and the next question for the owner or Codex. Label ideas as proposals, not decisions. Tell the owner which note to relay. Codex will read the repository note when the owner gives it the next turn; do not assume it can see your private conversation.
