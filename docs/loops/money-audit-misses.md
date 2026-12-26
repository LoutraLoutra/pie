# Money audit misses

When a money bug reaches a human (Loutra, Max or another playtester), ask why the audit missed it and add the missing rule to the audit.

**Guard:** a new rule must fail on the build that had the bug and pass on the fix (show both runs in the PR). Rules check money that must add up or match current UK rules, never today's output numbers. Never loosen or delete an audit rule to get a build through without Loutra's say-so.

## Entry format

```
### YYYY-MM-DD: short name of the bug (vNN.NN)
- Seen by: who, in what run
- What went wrong: one line
- Why the audit missed it: one line
- New audit rule: file and what it checks (or "none yet: why")
- Proof: fails on vNN.NN, passes on vNN.NN
```

## Entries

### 2026-12-20: safety nets followed the right rates but the wrong rules (v71.13)
- Seen by: Loutra asked how confident we are in the safety nets; the audit that followed (thread "Check PIE's safety nets against UK rules") found the gaps.
- What went wrong: Pension Credit started and NI stopped at 66 while the game's pension age is 68; Jobseeker's pay went to people with no NI record; the Carer's Allowance limit and the benefit cap threshold were a year out of date; the cap had no exemptions; the health element had no work allowance.
- Why the audit missed it: the audit checks that money adds up year by year, not that each benefit follows its rule. A household paid the wrong amount still adds up.
- New audit rule: `tools/rules.js`, a table of test households checked against the GOV.UK 2026/27 rules (21 cases), run on every pull request.
- Proof: 11 cases fail on v71.13 (4 more error because the functions did not exist); all 21 pass on v71.25.

### 2026-12-21: university paid for on a credit card (v71.41)
- Seen by: Loutra, a new gen-1 run on v71.40: the meeple went to university with no family money and was bankrupt by graduation.
- What went wrong: the whole student loan (fees plus three years of living costs) was added as debt on day one, but the living-costs part was never paid out, so three years of rent and food on a ◕6,000 part-time wage went on a 20% card (about ◕27,000 by 23).
- Why the audit missed it: the audit checks that money adds up, and it did: debt with no cash still adds up. Nothing checked that each loan arrives as money where the real one does, or how a student pays the rent.
- New audit rule: `tools/uni-check.js` (every pull request) plays three years of study from each family start with shocks off and fails if card debt grows while studying, a study year pays no living-costs loan, the loan at graduation is far from fees plus living costs, or the meeple goes bankrupt before 25.
- Proof: fails on v71.41 (14 failures across easy, normal and hard starts: "card debt grew while studying", "a study year paid no living-costs loan"); passes on v71.43 (9 games, 6 with three study years).

### 2026-12-21: figures a year out of date, and tooltips that disagreed with the sums (v71.78)
- Seen by: Claude, while moving every UK figure into the rule book (Loutra asked where our rules come from).
- What went wrong: the pay that earns a Hearth Pension year was last year's 6,500 (now 129 a week, 6,708); a couple's Pension Credit was rounded to 18,900 (18,889); tooltips said National Insurance stops at 66 and the State Pension is "for everyone"; the footer still gave an old 15% tax on growth and 5% student loan interest.
- Why the audit missed it: the same rule was typed in several files, with no source or date beside it, and nothing compared the words with the sums.
- New audit rule: `tools/rulebook-check.js`: every UK figure has a source and date, and known figures may not be typed outside the rule book. `tools/rules.js` also checks the pay that earns a qualifying year.
- Proof: on v71.78 the checks fail (no rule book, and 6,600 of pay earned a year); on v71.79 they pass.
- Also found: every yes-or-no check in `tools/rules.js` passed whatever the game did, because its tolerance was a flat 2. Now 0.5 for small numbers; all of them still pass.

### 2026-12-22: an estate made of money that never arrived (v72.06)
- Seen by: the story check, saver game, last heir. The bug had been in the live game since v70.77.
- What went wrong: at every death, family money still on its way was added to the estate and taxed, although the person leaving it was still alive. An heir's children then inherited it early, taxed twice.
- Why the audit missed it: the audit's only rule about it said no money on its way may be left over at death. Adding it to the estate satisfied that rule.
- New audit rule: `tools/estate-guard.js`, used by audit.js, audit3.js and auditE.js: an estate equals what the meeple owned at death. `tools/inherit-check.js` tests four families against the UK rule (`RULELAW.lapse`).
- Proof: fails on v72.06, passes on v72.08.

### 2026-12-23: job adverts promised more than the job paid, and many jobs paid under the minimum wage (v72.30)
- Seen by: the council thread, while building a mock-up of the opening (not a player).
- What went wrong: adverts showed a job's pay at about age 30, while the engine paid 18-year-olds about a fifth less, and each employer up to 12% more or less. Most first jobs and every apprenticeship then fell below the legal minimum at some age or in some region. Partners too.
- Why the audit missed it: the audit checks that the money paid adds up. Nothing compared the words on the advert with the payslip, or pay with the law. The minimum wage was in the rule book, but only shifts and internships used it.
- New audit rule: `tools/pay-check.js` (every pull request) runs a year of pay for every first and second rung job, by age and region, against its own advert and the GOV.UK rates, and builds the worst case for the law.
- Proof: fails on v72.30 (3,157 of 3,584 adverts wrong; 1,671 of the ordinary full-time cases under the minimum), passes on v72.31.

### 2026-12-23: savings spent on skills missing from the year's picture (v71.08 to v72.41)
- Seen by: a journey bot (the chaos tester), one of 12 final games before the v72.42 release, not a player.
- What went wrong: when savings were set to pay for skills over five years, the money left and the skills arrived, but the year's money-in and money-out picture did not show it going out. Balances were right; the picture was short by that sum.
- Why the audit missed it: the rule that money in equals money out was there. The random play that feeds it almost never set the spending slider and the skills choice in the same turn.
- New audit rule: `tools/audit.js` builds the case (none, half and all of the spending on skills) in every run.
- Proof: fails on v72.41 (2 of 3 shares), passes on v72.42.

### 2026-12-23: the plan's shortfall left out Hearth Relief (up to v72.42)
- Seen by: Claude, reading the bots' stories for the v72.42 release (one plan said ◕49,070 short over five years; ◕3,156 of bills went unpaid), not a player.
- What went wrong: the plan's budget counted Child Benefit but not the other help a family had claimed: Hearth Relief, council rates, school meals, sickness and disability help, carer's pay, maintenance. The recap's "the plan spent more than came in" had the same gap.
- Why the audit missed it: the audit checks the years that were played, and those were right. Nothing compared the plan's forecast with the year that followed.
- New audit rule: `tools/cc-check.js` plans and plays the same year for eight households, claimed and not claimed, and compares each kind of help.
- Proof: fails on v72.42 (7 mismatches in Relief), passes on v72.43.
- Still rough: the forecast repeats this year five times, so a family whose savings will soon fall low enough for Relief sees a shortfall a little too large.

### 2026-12-25: the money panel counted the pension twice, and gave away the luck ahead (up to v72.66)
- Seen by: Loutra, whose notes on the panel ("too much text", "a quarter") led Claude to check its figures while drawing a mock-up.
- What went wrong: "Drawn from savings" gave the yearly share of savings plus the pension again (◕3.78m for ◕2.09m), so a draw of up to about 8% could be called "as planned", and a locked pension counted too. "Last year your money earned a quarter of your living costs" showed for anything over a quarter. The usual growth of savings left out an open pension. The average, best and worst years came from the whole game's markets, years to come included. Balances were right; only the words were wrong.
- Why the audit missed it: the audit checks the years that are played. Nothing compared the panel's sentences with the pots beside them, and nothing asked whether a figure on screen moves when only the future does.
- New audit rule: `tools/panel-money-check.js` (every pull request) compares each sentence with the pots it speaks of, tests the 4% line just under and just over, and swaps the years to come to see that nothing on the panel moves.
- Proof: fails on v72.66 (all four), passes with the fix.

### 2026-12-24: a degree paid for twice (v70.48 to v72.63)
- Seen by: Loutra, playing: "is the rise in pay too fast?" Constance earned ◕140,000 as a senior developer.
- What went wrong: the pay table holds what everybody in a job earns in the UK, graduates included, and the engine added up to 30% for the degree on top. The bonus dates from v70.25, when a degree opened no jobs, so it had to stand for the whole graduate advantage. Graduate job offers came in v70.48 and nobody took the bonus down. Doctors' table pay was too low, and the bonus hid it.
- Why the audit missed it: every pay check compared the game with itself (advert against payslip) or with the legal minimum. Nothing compared a job's final pay with real UK pay for that job.
- New audit rule: `tools/grad-pay-check.js` (every pull request) compares the final pay in 15 graduate jobs, and doctors at three stages, with ONS and NHS figures, and caps what a degree adds inside one job.
- Proof: fails on v72.63 (six kinds of failure), passes on v72.67.

### 2026-12-24: the plan ignored "Swap pay for pension" (up to v72.63)
- Seen by: Loutra asked what ticking the box does to the money now and in future. Claude found the bug while working out the answer.
- What went wrong: the year took the swapped pay out of take-home and put it in the pension, but the plan's budget, its pay chart and its student loan payment did not. In Loutra's own game the plan promised about 13,500 a year more than would arrive.
- Why the audit missed it: the audit checks the years that were played, and those were right. `tools/cc-check.js` compares the plan with the year for benefits and childcare only.
- New audit rule: `tools/plan-words-check.js` plans and plays the same year with and without the tick, for sixteen households, and compares take-home, the amount swapped, the student loan and the words under the tick. The plan's list of figures now reads the budget instead of doing its own sums.
- Proof: fails on v72.63, passes on v72.67.

### 2026-12-25: giving was three different sums
- Found while making the activities say their money the same way (Loutra's note, 24 Dec). The menu and Mira's chat took 5% of full pay, even with pay swapped for pension or cut by caring hours; the plan took it before the pension; the year took it from what was left. At ◕140k with the swap: ◕8,104, ◕8,530 and ◕5,104.
- Fix: `budget()` works it out as `year()` does, and `giveW()` reads `budget()`.
- Why no audit caught it: the audits check that a year adds up, not that the plan promised the same year.
- New rule: `tools/plan-words-check.js` compares menu, plan and year for giving, over pay, swap and caring. Fails on v72.67, passes after.

### 2026-12-25: a grandchild's JISA went to the child (found while building the last screen of a life)
- Seen by: Claude, in Loutra's own Gabe game (v71.25): Gabe paid ◕72,000 into Hattie's Junior Island Seed Account, and Florian got it at 18.
- What went wrong: in a second life the same pot holds the account a grandparent left for the meeple's child and what the meeple pays in for a grandchild. At the handover the whole pot went to the child, decades before it was paid in, and the grandchild got nothing.
- Why the audit missed it: every audit adds up the family's money as a whole, and the total was right. `tools/gift-check.js` tried an account that came from one giver only, never two at once.
- New audit rule: `tools/gift-check.js`, "an heir's own grandchild keeps what was paid in for them".
- Proof: fails on v72.68, passes with the fix (`gkOwn` in 00-money.js).

### 2026-12-26: a run of booms sent house prices to 74 years of a first wage (up to v73.00)
- Seen by: Max, playing Harsh. A first home cost about 13 years of a first wage for Yolanda and 74 for Kit; the long-run line alone gives about 37.
- What went wrong: each boom lifted the price for good. Shares are pulled back towards their long-run line every year (v70.24), homes never were. The ceiling (`HPTOP`) added for endless mode on 22 December applied only after the third generation.
- Why the audit missed it: `tools/endless-check.js` looked at the price only from generation 4, in endless games, and drew hands at random. A hand like Max's comes up about once in a thousand Harsh games.
- New audit rule: rule 7 in `tools/endless-check.js` deals the worst hands on purpose (nine booms in a row, nine slumps in a row, early and late, one life and three) and fails if prices leave their long-run line by more than half or pass the ceiling.
- Proof: fails on v72.99 (32 failures), passes on v73.01.
