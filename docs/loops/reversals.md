# Reversed decisions

When Loutra reverses an earlier call, log why and update `INTENT.md` if the reason is a lasting principle, so the reason doesn't get lost and the old call doesn't come back.

**Guard:** log every reversal, including small ones and ones that make earlier work look wasted. Entries are never edited or deleted, only followed by a newer entry. Claude proposes the `INTENT.md` wording; Loutra approves it.

## Entry format

```
### YYYY-MM-DD: what changed
- Before: the earlier call (date)
- Now: the new call
- Why: Loutra's reason, in a line (or "not given")
- INTENT.md: line added or changed, or "no lasting principle"
```

## Entries

### 2026-12-20: heirs choose their own job applications
- Before: human heirs applied automatically to their three likeliest jobs, and the heir's first-job pick was removed (v70.73, 19 Dec).
- Now: every meeple at 18, gen 1 or heir, picks what to apply for from a job board, round by round, and chooses how to build a track record between rounds (v71.19).
- Why: Loutra: "this is one of the key moments where a player gets to decide what kind of run they want to have, and I don't see why we'd rob them of that." The automatic path also felt like a random job followed by a "retrain?" invitation, which broke credibility in the first turns of gen 2.
- INTENT.md: proposed line under "Never": "Never make a run-defining choice for the player (what to apply for, what to study, whether to claim support). Offer the choice with honest odds; a default is only for when the player hands over control." Added in the same PR for Loutra to approve.

### 2026-12-20: names match faces
- Before: faces and numbers never depend on the name or the name pool (regional names, 16 Dec; lore/regional-names.md).
- Now: a meeple's name matches how their face looks. Names are tagged a man's, a woman's or one that fits anyone; the face's sex follows the name, and hair follows the face's sex (v71.38).
- Why: Loutra, after the Gabe gen-2 run, answering "Should a meeple's name match how their face looks?": "yes". Gabe and Hugo had women's faces, because only ~90 men's names were tagged and every other name was drawn as a woman.
- INTENT.md: proposed line under the meeple rule: "A meeple's name and face agree (a man's name, a man's face); names that fit anyone keep the face they were dealt." Added in the same PR for Loutra to approve.

### 2026-12-21: six new slices
- Before: Wealth, Passive income engine, Health, People, Purpose, Freedom and fun.
- Now: Security, Health, Relationships, Purpose, Freedom and Fun, averaged (v72.03). Wealth and the engine are not scored; the engine is a gauge.
- Why: the good-life research showed money was a third of the score and counted twice. Loutra: the engine "is a means rather than an end, and we do not want to double-count wealth".
- INTENT.md: "The pie" rewritten in the same PR for Loutra to approve.

### 2026-12-21: the PIE title stays steam, and becomes the logo
- Before: the letters rose from the pie's steam and set like golden pastry, and the header used that gold wordmark beside a flat pie (17 Dec).
- Now: the pie's steam rises as one soft haze, P, I and E form inside it and stay steam. That exact picture, stacked with a clear gap, is the logo at the top left of the game (v71.92). The paragraph beside it is gone.
- Why: Loutra: "the steam should not turn into pastry and a pie - that does not make sense", the logo should feel as if it "were taken as is" from the film, and "less is more".
- INTENT.md: no lasting principle.

### 2026-12-21: the recap stops saying it is a place to stop
- Before: every recap said "Saved. A good place to stop." (idea 1 of the honest-engagement research, v71.87, the same evening).
- Now: "A good place to stop" is gone, and "Saved." shows on a player's first two recaps only. The game still saves on every one (v71.96).
- Why: Loutra: it is "implied by the fact that we tell the player that progress has been saved", and repeated it "risks becoming an annoyance that needlessly breaks kayfabe".
- INTENT.md: no new principle; it follows show, don't tell. Lesson: a message about the game itself, not the life, is said once or twice, then dropped.

### 2026-12-22: Mira stops asking about past choices
- Before: some of Mira's talks opened with "is there one earlier choice you'd like to look back on?", then showed what it had cost or earned.
- Now: she goes straight to what needs deciding now (v72.05). Results of earlier choices still show where they happen, in the recap.
- Why: Loutra: "It feels grating when you're playing, and breaks the flow."
- INTENT.md: no new principle. Lesson: show a result when it happens; don't stop the player to ask whether they want to see it.

### 2026-12-22: a first life opens step by step
- Before: a new player met the Crier's figures, the money table, the whole plan and up to eight of Mira's questions at 18.
- Now: a few screens and one question at 18; pension, investing and insuring pay at the first payslip; the rest of the plan at 23 and 28, or at once with "Show me everything" (v72.05).
- Why: Loutra chose "A, softened" after a demo, worried that the first version "might create more problems than it solves". It did: with questions spread over ten years, two of three test meeples were 22,000 to 31,000 coins poorer at 33.
- INTENT.md: no new principle; it follows "features grow from simple skills to mastery". Guard: `tools/first-steps-check.js`.

### 2026-12-22: the opening tells itself without words
- Before: a new game opened with captioned cards about Hearthmere.
- Now: a 36-second film without words until the pie's steam writes PIE, which then settles into the start screen (v72.06). The steam stays steam; an earlier plan had the letters set into pastry.
- Why: Loutra: "less is more".
- INTENT.md: no new principle; it follows show, don't tell. The four cards' words are kept on one page, behind How to play on the start screen.

### 2026-12-22: the way back out to the dot waits for the end of the game
- Before: the longer opening film flew in from a pale blue dot and back out again ("its reverse at the end"), with two endings to choose from.
- Now: the opening only zooms in, and settles into the start screen. The way out, roughly the same film backwards, is saved for the end of the game (v72.17).
- Why: Loutra: the zooming out "should be saved for the ending of the game". Claude read "its reverse at the end" as the end of the film.
- INTENT.md: no new principle.

### 2026-12-22: losing a job always asks "What next?"
- Before: after the same answer three times running, the game reused it and said so in the recap (v71.93, 21 Dec, part of "fix both" for repeated pop-ups).
- Now: every job loss asks (v72.24).
- Why: Loutra picked "Always show it" on a card whose stated reason was that each job loss is a real choice with different figures. No other reason given.
- INTENT.md: no new line needed; "never make a run-defining choice for the player" already covers it.

### 2026-12-23: a home near a top school costs 7% more, not 12%
- Before: 12%, up from 8% (18 Dec, part of the evidence-sized school effects, v70.44).
- Now: 7%, to buy or to rent (v72.36).
- Why: the 12% seems to have come from an estate agent. The government, PwC and a 2026 study put it at about 6 to 8% near a top school. Claude found this while checking facts for a council session; Loutra agreed.
- INTENT.md: no new principle; "credible money" already covers it. `tools/school-cost-check.js` now fails if the figure leaves the studies' range.
