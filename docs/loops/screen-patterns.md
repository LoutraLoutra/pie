# Screen patterns from playtest notes

When the same kind of complaint comes back from playtest notes (for example "too much text" or "info in the wrong order"), fix how screens get designed, not just the one screen. Turn the pattern into a screen rule, then check the other screens it covers.

**Guard:** a pattern needs at least two notes from separate runs before it becomes a rule. Judge the rule by the next human playtest, not by fewer notes, since players also write less when they're tired or the notebook is hard to reach. A rule never overrides the pillars in `INTENT.md` (feeling first, less on screen).

## Screen rules

1. **Dense screens follow what worked.** Sliders with gameplay markers, figures and charts that tell one clear story, lessons inside emotional moments. Few sections (earn, spend, invest). Explanations go in tooltips. (From the Odile playtest, 19 Dec.)
2. **The meeple's voice reads the same facts as the screen.** A diary, thought or letter line that quotes a figure uses the same function as the panel beside it (for the engine, `engPay`), and a line about work, a partner or a place checks the status shown under the meeple's name. Pools of lines are shared by the whole family and filtered by age and stage of life, so heirs don't repeat their parents. `tools/diary-check.js` checks this on every pull request. (From Loutra's 19 Dec rule "narrative lines must match actual game events" and story-check trial 1, 20 Dec.)

## Entry format

```
### YYYY-MM-DD: pattern name
- Notes: run/date of each note that showed it
- Screen rule: new or changed rule above
- Other screens checked: list, and what changed
```

## Entries

### 2026-12-19: dense, under-used screens
- Notes: Odile playtest and Loutra's notes, 19 Dec
- Screen rule: 1
- Other screens checked: regrouping planned (earn/spend/invest; safety jar becomes an invest choice)

### 2026-12-20: the meeple's words contradict the screen
- Notes: Loutra, 19 Dec ("so I sold" with no panic sale; narrative lines must match game events); story-check trial 1 on v71.14, 20 Dec ("work is work" after retiring, diary 85% vs panel 37%, "Engine pays half" met with ◕0 invested, the same lines in all three lives)
- Screen rule: 2
- Other screens checked: the recap's pie-change row now says "Savings and pensions together" when it counts pensions; the ghost meeple at the funeral; the dream check. Not yet checked: thought bubbles and the farewell letter (they draw on other pools)
