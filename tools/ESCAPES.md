# Escape log: glitches that reached a human

Loutra's rule (20 Dec 2026): whenever a human playtester hits a glitch, ask
"why didn't a check catch this, and how will we make sure one does from now on?"

## The rule, in three loops

1. **Fix it.** Fix the glitch, as always.
2. **Catch it.** Add a check that would have caught it (usually in `tools/journey.js`), and prove it: the check must fail on the old build and pass on the fixed one. Add a row below.
3. **Catch its kind.** At each fortnightly AI review, read the rows together and look for patterns: a whole kind of check missing (layout, timing, phone only, a persona nobody plays), or a kind of glitch that keeps escaping. Fix the way checks get made, not just the next check, and note what changed under "Review notes".

A fourth loop keeps the other three honest: count escapes per milestone build.
If the count isn't falling, the review itself has to change (for example, test the checks by breaking the game on purpose and seeing whether any bot notices).

## Log

| Date | Build | What slipped (who saw it) | Why no check caught it | Check that catches it now | Status |
|---|---|---|---|---|---|
| 19 Dec | v70.73 | Reloading a page mid-game threw Loutra back to the title screen | Audit bots never reload a page | journey.js reloads at turns 3 and 17 and checks the same turn comes back | caught |
| 20 Dec | v71.07-v71.10 | Gen 1 details carried into gen 2: the heir seemed to be shown at Viggo's death age, 103 (Loutra) | The audit bots set `__audit`, which skips everything only a human sees: funeral, heir meeting, moments, Mira | journey.js handover checks: funeral heading, heir's age, heir's job, babies with no partner, first-turn order | caught |
| 20 Dec | v71.0x | **Kind: life cards that contradict the meeple's life.** "◕400 short before payday" right after a ◕187k inheritance (Loutra), then "Laid off" or "Off sick" at 18 before a first job (bots, flagged to Loutra). A repeat escape | No check compared a card with the meeple's state; each card's conditions lived only in the code | journey.js `CARD_RULES`: every card shown is tested against the meeple's state (job, time lived, home, money to hand, partner), each rule naming what the card needs. Add a rule for every new illogical card. PR 73 fixes the laid-off case | caught (warning) |
| 20 Dec | v71.1x | "Fabian, 15, chef, moves in" as the partner of an 18-year-old (story check / coordinator). Same kind as the row above, one step out: the people around the meeple | `CARD_RULES` only looked at the meeple, not at partners or children | journey.js `peopleState`: on every new pop-up and every turn, partners (and the partner on offer) must be 18+, career rungs must fit the age (top rungs not before 25, no work under 16, no retirement before 55), children younger than their parent and own children born when the parent was 16+. Fix goes to the family-story thread | caught (warning) |
| 20 Dec | v71.23 | **Kind: the people in the story are the wrong kind, or don't exist.** Pets rang, had lunch, had birthdays and said "you look tired" in every life; a friend and a daughter shared the name Agnes; the diary had grandchildren with no children; a great-aunt left money to an 83-year-old (story check) | `CARD_RULES` and `peopleState` check cards and ages, not the names the diary drops into its lines | journey.js `familyScan`: diary lines that treat a pet as a person, a friend who shares a family name, grandchildren in the diary with none in the life, and a loan from an earlier meeple after their death in the heir's own years (overlap is by design: alive then is fine). New check: any child who joins the family with no screen naming them since the last turn. `CARD_RULES`: great-aunt's gift needs an age under 48. Fixed in v71.31 | caught (warning) |
| 20 Dec | v71.25 | "Export last run" handed Loutra a day-old finished game (v70.99) instead of the Gabe game being played, so the export looked like the wrong build (Loutra) | Nothing checked what the export button exports; bots never press it | `tools/playtest-tools.js` (CI, money-audit job): export from a game on screen, from the title screen with an autosave, and with no game; fixed in v71.35 | caught |
| 20 Dec | v71.25 | No Mira for a whole game (Loutra). "I'll manage on my own", clicked once in some earlier game, had switched her off on the device for good, with nothing on screen to say so | The journey bot never takes the "manage on my own" link, and no check carried a setting from one game into the next | `tools/playtest-tools.js`: "manage on my own" is off for this game only, Mira is back in the next game, and while she is off a header button shows and brings her back in one tap; fixed in v71.35 | caught |
| 20 Dec | v71.25 | Ticking "How Gabe spends their life" threw the plan down to the next section on every tick (Loutra). Cause: the plan kept its place by the tapped control's attributes, and an activity was found by its tooltip text, which other elements share and which changes as the plan changes | The journey bot pressed buttons and chips but never ticked an activity, and nothing measured where the screen was after a tap | journey.js `jumpCheck`: plan taps (and now activity ticks) must leave what was tapped within 60px; it found 8-13 jumps a game on v71.25 and none for activities on v71.33. It still warns on some steppers and gifts, for the next screen pass | caught (warning) |
| 20 Dec | v71.25 | The money story under the table was small and grey, with no green and red, because Mira's step counter used the same class name, `.advn` (Loutra) | No check reads colours or sizes of money figures | none yet: the bot's faint-text check measures contrast, not meaning. Candidate: a bot rule that every ◕ figure in the money panels is green, red or a named neutral | open |
| 20 Dec | v71.07 | iPhone "Send all" from the playtest notebook never reached the database (Loutra) | No bot opens the notebook | none yet: needs a journey step that writes a note and sends it | open |
| 20 Dec | v71.25 | Gabe and Hugo had women's faces: a name didn't match its face (Loutra) | Nothing compared a name with its face; only ~90 men's names were tagged, so every other name was drawn as a woman | tools/name-face.js (in CI): every name tagged once, 1,200 dealt people checked, hair by sex; fails on v71.36 (387 of 1,200 wrong) | caught |
| 21 Dec | v71.78 | **Kind: words with no tooltip** (Loutra asked whether tooltip gaps were hunted automatically; they weren't). The first run found about 35 unexplained words a game: interest, net worth, stamp duty, credit file, sanction and more. The Kilnbury Plan tooltip described an old rule, and one box ran off the screen | No check read tooltips at all. The game marks a word once per area, and pop-ups and the page footer shared one area, so words explained in the footer or behind a pop-up went unexplained where the player was looking | journey.js, through `screen-scan.js`: every glossary word and every word in `tip-words.json` must have a tooltip on the same screen (warning); every tooltip must open with text, unbroken and inside the screen (fails). On v71.78: 37 and 35 words and one box off the screen. On v71.80: 0 or 1 words, none off the screen | caught |
| 21 Dec | v71.43 | The walk in the park slid the meeple's round portrait along behind the dog, so the dog seemed to drag a severed head (Loutra, Billy walk) | Checks read text, money and layout, never what a scene is drawn from; the journey bot taps "Not now" or never meets the walk, and no check looks at pictures | `tools/scene-check.js` (CI, money-audit job): in every walk, ride and run-across, no bare portrait, every face belongs to a figure with a body, and the lead joins hand and collar; fails on v71.43 (8 failures). Fixed in v71.44 | caught |

## When someone reports a tooltip (missing, wrong, or hard to open)

Fixing the one tooltip is only the first loop. In the same pull request:

1. **Add the word and its neighbours** to `tools/tip-words.json` (someone who stumbles on "sanction" will stumble on "work coach"), and explain them in `GLOSS` (`prototype/js/tips.js`).
2. **Name why it was missed.** Known causes so far: the word was on nobody's list; it was in the glossary, but another part of the page had used up its one tooltip; the box opened off the screen; the text had gone out of date after a rule change.
3. **If the cause is new, teach the check that cause** (`page()` in `tools/screen-scan.js`), and prove it: it must find the reported tooltip on the old build and be quiet on the fixed one.

Guard: never take a word off the list to quiet the bot unless a 10-year-old would know it. Marking everything isn't the goal either: one tooltip per word per panel or pop-up.
Figures in tooltips come from the rule book (`ukn('x')`), so they can't go out of date alone. The words around them still can: when a money rule changes, search `GLOSS` for it in the same pull request.

## Review notes

(Fortnightly: patterns seen, and what changed in how checks get made.)
