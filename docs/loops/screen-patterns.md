# Screen patterns from playtest notes

When the same kind of complaint comes back from playtest notes (for example "too much text" or "info in the wrong order"), fix how screens get designed, not just the one screen. Turn the pattern into a screen rule, then check the other screens it covers.

**Guard:** a pattern needs at least two notes from separate runs before it becomes a rule. Judge the rule by the next human playtest, not by fewer notes, since players also write less when they're tired or the notebook is hard to reach. A rule never overrides the pillars in `INTENT.md` (feeling first, less on screen).

## Screen rules

1. **Dense screens follow what worked.** Sliders with gameplay markers, figures and charts that tell one clear story, lessons inside emotional moments. Few sections (earn, spend, invest). Explanations go in tooltips. (From the Odile playtest, 19 Dec.)
2. **The meeple's voice reads the same facts as the screen.** A diary, thought or letter line that quotes a figure uses the same function as the panel beside it (for the engine, `engPay`), and a line about work, a partner or a place checks the status shown under the meeple's name. Pools of lines are shared by the whole family and filtered by age and stage of life, so heirs don't repeat their parents. `tools/diary-check.js` checks this on every pull request. (From Loutra's 19 Dec rule "narrative lines must match actual game events" and story-check trial 1, 20 Dec.)

3. **A recap closes one thing and opens one.** It is always saved, so stopping there costs nothing, and it says "Saved" on a player's first two recaps only. It answers last turn's question, and ends on one question that is truly open in this life. Never two, never a tease the game already knows the answer to, and never anything that costs the player for stopping. Celebration (the ✦ card and its chime) belongs to a decision from an earlier turn that paid off, not to luck or to finishing a turn. `tools/pull-check.js` and `tools/journey.js` check this on every pull request. (From Loutra's 21 Dec go-ahead on the ethical engagement research.)

4. **A money choice says its limit and its effect.** If a rule caps it, the last button is that cap and says so ("Most allowed: ◕20k"). If it moves money between now and later, one line under it says what it costs this year and what it could become, worked out by the plan's own budget. (From Loutra's notes of 19, 20 and 24 Dec.) `tools/plan-words-check.js` checks the ISA and the salary swap.
5. **Choices that differ only in the amount share one card.** One title, one chip for each amount, one line of words. (Loutra and Max, 24 Dec.) `tools/plan-words-check.js` fails when two buttons on the plan read the same but for the number.
6. **A story card can be followed the first time.** One plain sentence says who wants what from the meeple. Each answer says the nights, hours or money it takes on, never how it turns out. If it touches somebody else, a line shows it. Doubt sits in a look or half a remark, never in a warning. The picture shows who a person is and what a place is, and the words don't repeat it. Paragraphs stay under 33 words. Keep the odd small details: they are the feel. (Loutra, 25 Dec.) `tools/at-stake-probe.js` fails on a long paragraph or an answer with no line under it, in every story check; the rest needs a read as a first-time player.

## Entry format

```
### YYYY-MM-DD: pattern name
- Notes: run/date of each note that showed it
- Screen rule: new or changed rule above
- Other screens checked: list, and what changed
```

## Entries

### 2026-12-25: lines that forget who the meeple is
- Notes: Loutra, 24 and 25 Dec: a day off years after retiring; "meant to ring" the spouse in the same house; a goal offered after it was met; a dog thanked like an heir. The same kind was reported in the story check of v71.15
- Screen rule: 2. Every diary line now goes through one door, `rdFit()`, which knows whether the meeple works and who lives with them. A new line that needs a job or a distance is added to its two word lists
- Why the checks missed it: they looked for facts on the card, not for lines that need a life the meeple no longer has
- Other screens checked: Mira's goals (never offered once their time is over), the farewell letter and the will (a pet is looked after, never written to). `tools/plan-words-check.js` reads every retired diary pool and every letter

### 2026-12-19: dense, under-used screens
- Notes: Odile playtest and Loutra's notes, 19 Dec
- Screen rule: 1
- Other screens checked: regrouping planned (earn/spend/invest; safety jar becomes an invest choice)

### 2026-12-20: the meeple's words contradict the screen
- Notes: Loutra, 19 Dec ("so I sold" with no panic sale; narrative lines must match game events); story-check trial 1 on v71.14, 20 Dec ("work is work" after retiring, diary 85% vs panel 37%, "Engine pays half" met with ◕0 invested, the same lines in all three lives)
- Screen rule: 2
- Other screens checked: the recap's pie-change row now says "Savings and pensions together" when it counts pensions; the ghost meeple at the funeral; the dream check. Not yet checked: thought bubbles and the farewell letter (they draw on other pools)

### 2026-12-21: the story contradicts itself, again
- Notes: story checks on v71.14, v71.23 and v71.36, then six bot games on v71.81 (bankruptcy "with no credit" beside new card debt, "No card debt" dream met by going bankrupt, "divorced" with no marriage, the move into care told after the death, "Turn 12" then "Turn 14 of 14", Mira looking back on ◕0 then and ◕0 now)
- Screen rule: 2, now also for moments, dreams and Mira
- Process change: earlier rounds fixed the lines and left the finding to a reader. `tools/pull-check.js` now fails on the ones a script can see, and the story-check brief asks for the rest every time.
- Other screens checked: the funeral, the will line on the handover, retirement choices with Mira, the partner news card

### 2026-12-24: what is the most I can put in, and what does this tick do?
- Notes: Loutra, 19 Dec ("I don't think this makes sense", on the salary swap) and 20 Dec (top the ISA up to the full allowance); Loutra again on both, 24 Dec, v72.63
- Screen rule: 4
- Why it came back: the first fixes added the missing number (the pay it works from, a ◕20k button) but not what the number means to the player.
- Other screens checked: the mortgage tick has the same gap and has its own pull request. Not yet checked: the pension boxes and the student loan slider

### 2026-12-24: I changed my hours, and my budget didn't move
- Notes: Loutra, 24 Dec, v72.63 (caring for Mum at 35 hours, pay from ◕140k to ◕10,608)
- What was wrong: the money panel beside the plan was drawn once a turn. Any choice on the plan (caring hours, the salary swap, how they work) moved the plan's own chart and the coming year, but the panel kept the old figures. Cheaper or richer living was the only choice that redrew it.
- Fix: `meepleSync()` in `16-plan-ui.js` draws the panel again whenever `budget()` gives other figures.
- Why no check caught it: every check compared the plan's sums with the year's, never with what the panel beside it showed. `tools/plan-words-check.js` now taps the choices and reads the panel.
- Rule: the same figure in two places on a screen must change together.

### 2026-12-25: things the player was told, but could do nothing about
- Notes: Loutra, 20 Dec, v71.25 (Gabe). Eight of 27 notes were still true on v72.68.
- What was wrong: Anya's card showed two dreams and only the first could be helped. The home scene could draw an empty chair and a coat for a partner who died, but the game never told it to. The foundation's building stopped growing at ◕1m given. The plan already covered the gap from the Safety jar and then the investments, but the "Move money" slider never said so.
- Fix: `ptNextDr()`, `lateOf()`, `fSize()`, `pfKeep()`, and "The same gifts as last time" on the plan.
- Why no check caught it: checks tested what each screen says, not whether a promise on one screen has a way to be kept on another. The home scene's own tests passed the flag in by hand. `tools/old-notes-check.js` reads the home, the plan and the card from the same life.
- Process: a batch of notes was worked through once and nobody went back to count. Before a batch of notes is closed, check each note in the player's own save.

### 2026-12-25: I'm rich, and the game tells me I'm in the red
- Notes: Loutra, 25 Dec, v72.63 (Constance, retired with about two million: "In the red: ◕18,066 a year short", and "covers 100%: free!" when it was over twice that)
- What was wrong: every screen compared this year's income with this year's spending. That is the right test while working, and the wrong one for somebody living on savings.
- Fix: the money panel, the ladder, the figures and the line at the bottom of events all read one answer, the yearly budget (`46-road-ahead.js`). The share of living costs covered is no longer cut off at 100%, and "free" says what it means.
- Why no check caught it: the checks proved the sum was right, not that the word beside it was. `tools/panel-money-check.js` now has retired lives that can and can't afford their spending, and fails when either is told the opposite.
- Rule: a warning word (short, in the red, runs out) needs the life behind it, not only this year's sum.

### 2026-12-25: the last screen of a life said everything twice
- Notes: Loutra, 20 Dec, v71.25 (Gabe), notes 24 to 27: a wall of repeated gift text, echoes from other timelines, the money table and everyone's pies at the end of a life. Layout picked from a mock-up on 25 Dec.
- What was wrong: each release added its own block to the page. The heir's gifts were a sentence of eight equal gifts, the scores stood in two tables, and the money panels of a living meeple stayed on after the funeral. Worse, the pie under the late meeple's name was already the heir's.
- Fix: `js/49-last-screen.js`. One picture per question: who they were, where the money went, what comes next, what they wanted to say, how the five families did.
- Why no check caught it: the checks read each block alone. None asked whose pie it was, or whether two blocks said the same thing.
- New check: `tools/last-screen-check.js`.

### 2026-12-25: I liked the events, but some were hard to follow
- Notes: Loutra, 25 Dec, v72.63 (Constance), after "Need to make it clearer to player that they are being asked to help" on the hall, 24 Dec
- What was wrong: the question was hinted at and never asked, the answers were nice lines that didn't say what they took on, and people from an earlier, optional scene came back without being introduced. The line under the answers (44) was already there. It says how the year stands, not what is being asked.
- Fix: two events reworked in a before and after mock-up with Loutra, then the same reading of all the others. Words and pictures only: no sum, slice or chance changed.
- Why no check caught it: checks measured words on a card and what each answer moves, never whether a new player could say what was being asked.
- New check: long paragraphs and bare answers, in `tools/at-stake-probe.js`. On v72.76 it fails on the house by the good school.
- Other screens checked: the plain event cards, the evening after, the first Monday and the jar were read and left as they were.
