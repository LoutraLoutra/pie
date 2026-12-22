# Ignored warnings

The bots give warnings that don't stop a release. A warning may ship once. When it shows up in a second release, someone has to settle it: **fix** it by a named version, **accept** it with a reason and a limit, or **drop** the check because it was wrong. Until then the release lead can't publish.

The verdicts live in `tools/warnings.json`. Every bot report shows where each warning stands. Before publishing, the release lead runs `node tools/warnings.js --release vNN.NN <report.json>`, which records the release and stops if a warning has been ignored.

**Guard:** Claude may choose "fix". "Accept" and a change to a limit need Loutra's yes, because they lower the bar. "Drop" needs proof that the check was wrong, not only that it was annoying. When a dropped or fixed warning comes back, it blocks the release again.

## Entry format

```
### Round N, YYYY-MM-DD (vNN.NN)
- Settled: each warning, its verdict and why
- Why it had been let through
- Changed in how we work
```

## Entries

### Round 1, 2026-12-21 (v71.85)
- Faint text: **fix**. First seen in v71.23, still there in v71.77. The greens, reds, mood labels, partner names and missed dreams are darker now, and "passive income engine" on the title screen no longer sits in pink on pink, where nobody could read it. Greyed-out buttons no longer count.
- Overlapping text: **drop**. It was an open tooltip lying over the buttons, by design; the bots looked for it under the wrong name. Any other overlap still counts.
- Too much text in pop-ups, and the same pop-up again and again: **fixed** in v71.93 (Loutra, 21 Dec: "fix both").
  - News folds into one "And as before" recap line after two full cards a game (three for the Crier).
  - Choices fold only into the player's own earlier answer: help claimed twice, the same answer to losing work three times running, and a job hunt that carries on as chosen until a yes or the next plan. Help turned down waits on the plan with a button.
  - A claim card for one kind of help now names it in the title, because each kind is a different lesson.
  - Every Mira chat, claim card and hunt card fits in 120 words. `tools/popups-check.js` checks both in CI; most of its rules fail on v71.88.
  - The guard: a card must not be renamed just to dodge the count. If "And as before" lines grow past a couple of sentences, or players say a choice was made for them, bring it back here.
  - "A dream come true" never counts as a repeat (Loutra, 22 Dec): each is a different dream, and dreams are moments. It is the only card on the bots' `KEEP` list in `tools/journey.js`, and only Loutra adds to that list.
- Why they had been let through: the report listed warnings afresh every time, so nobody could see that one was old. The false alarms made the real ones easy to skip.
- Changed: warnings have a memory, and an old one stops a release.
