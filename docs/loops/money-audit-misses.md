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
