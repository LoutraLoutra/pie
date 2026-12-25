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

### Round 2, 2026-12-22 (v72.07)
- Too much text in pop-ups: **fixed again**. The inheritance chat reached 146 words in a story bot's game: with no house to decide on, Mira's words of sorrow opened the money card. `tools/popups-check.js` only tried the case with a house, so it passed. It now also builds the worst case (no house, every kind of debt) and fails on v72.06 (145 words); the card is cut to fit on v72.07 (fewer words in the opening line, the question and three of the answers; the debts share one total).
- The course-end pause ("The course is done") reached 156 words with three offers and staying put, each with the full job facts. Each offer now drops what they all share (the place, "few get there", long names). No check builds this pause yet; the journey bots' word count is what found it.
- Same pop-up again and again: **fixed again**. "Phew: flood, but covered" came five times in one life. Insurance pay-outs were never folded. Now each kind gets the full card twice a game, then one recap line; a pay-out card that asks a question always shows. The ticker's settings sheet, which the explorer bot opens itself 15 times, no longer counts as a repeat: the player opens it, the game doesn't push it.
- Still too much text after those fixes: a re-run found the student loan chat at its longest (125), the move into a care home (123) and the first bank account card as the explorer met it (173, where `popups-check.js` measures the same card at 112). Verdict **fix by v72.10**: the pop-up check must count words the way the journey bots do and build the worst case of every chat and moment. Chasing one card per run doesn't converge; fixing the check does.
- Screen jumped after a tap on the plan: **fix by v72.10**. In every game of v71.77 and v72.06. The fix is with the plan screen thread.
- Why they had been let through: the pop-up check measured the one case someone thought of, not the worst one (working rule 5), and the repeat fold was built for news and letters only.
- Changed: the release lead runs the warnings step on the final main before writing the release note, not after.

### Round 3, 2026-12-22 (v72.11)
- Screen jumped after a tap on the plan: **fixed** in v72.11. Three causes. Folded groups and a new player's first steps were drawn by a wrapper in 99-boot.js after renderPlan had put the tapped control back, so the fold moved it again. Controls with no data-/id key (job offers, some life choices) were never found again. The journey bots' own tap markers (data-jb, data-jt) were part of the key, so the bots' taps were never found again either. Also, the bots measured the "Choose which pot gives way" link, which is meant to scroll to Move money, and the tap after it mid-scroll. Before: up to 24 a game. After: 0 in 8 journeys (explorer, story, saver, kid; laptop and iPhone).
- Why it had been let through: it showed in two releases with nobody owning it, and a quick tap test with plain clicks didn't hit it, because the jump needed a fold to change and a bot's marker on the control.
- Changed: the keep-your-place code runs last in renderPlan, after everything that changes the plan's layout; anything new that reshapes the plan after drawing goes in planDress().

### Round 4, 2026-12-22 (before the v72.1x release)
- Too much text in pop-ups: **fixed**, as promised for v72.10. `tools/popups-check.js` now counts words the way the journey bots do: the whole dialog, words drawn in pictures (Mira's Hearth Bank badge adds about 8) included. It builds each Mira chat at its longest (longest name, big student loan, every kind of debt), the job letters after a course, a degree or a long hunt with the longest job title on every offer, and every moment in two whole seeded games. On v72.07 it fails 15 ways (Mira chats 123 to 128 words, graduation letters 164); on the fix it passes.
  - Cut: Mira's stage lines ("draws a long line on the back", "Time to choose again"), the rate question, the giving amounts' labels and "Steady giving is what X needs most" (the cause is named in the question instead), "Here's what you have", and the foundation's line.
  - Job letters show the feeling and the pay at the start and the top; the pension, AI risk and security move into the offer's tooltip.
  - The guard: a chat must not lose the one figure that is its lesson to fit the count (the 9% and what is written off, the fix and float payments, the tax-free band). If a cut takes one, bring it back here.
- Why it had been let through: the check counted card text, while the bots and the player count everything in the dialog.

### Round 5, 2026-12-22 (v72.15)
- Same pop-up again and again: **kept**, by Loutra's choice. A story game showed "A yes" (a job offer at the end of a hunt) 5 times: three for one meeple between 19 and 21 (an internship, then two more hunts), then one in each heir's life. Every yes is a different job and a real choice to take it, so folding it would hide a decision. Loutra (22 Dec): "Yes, always show it". It joins "A dream come true" on the bots' `KEEP` list.
  - The guard: if players say the yeses come too often, look at why one meeple hunts three times in three years; don't fold the card.

### Round 6, 2026-12-22 (v72.20)
- Screen jumped after a tap on the plan: back once in six journeys of v72.18 (▲ on the ladder, 409px), and **fixed** in v72.20. Reopening a saved game draws the plan from inside another draw, and the outer one then noted "start screen" as the last screen shown. So the first tap after reopening a game was treated as a change of screen, and the plan didn't keep its place. Every saved game had it, at any age, on v72.15 too.
- Faint text: **fixed** in v72.20. A figure inside a pay bar (blue-grey, 4.46:1) fell just short of 4.5:1. The dark ink is darker now.
- Why they had been let through: the v72.11 fix was tested by tapping a plan that had been played into, never one just reopened, and the bots only hit it when their first tap after a reload happened to move something. The bar colours were checked by whichever bars a bot saw.
- Changed: `tools/window-check.js` now reopens a saved game and checks the plan knows it is on screen, and measures the figure on every bar colour. Both fail on v72.15.
- Same pop-up again and again: back in one of six journeys of v72.20. "What next?", the question after losing a job, came 5 times over three lives. The v71.93 fold only applies after the same answer three times running, and this bot varied its answers. Verdict **fix by v72.25**. Keeping the question every time, as with "A yes", would lower the bar, so that is Loutra's call.
- New: a button in Mira's will chat was covered for a moment on iPhone (one game, three tries). The screenshot shows it clear, so it looks like a tap during a redraw. It may ship once.
- The release was tested and published as v72.18 plus this PR. PR 153 (v72.19, scoring) merged to main during the release and is not in v72.20.

### Round 7, 2026-12-22 (v72.24)
- "What next?" after losing a job: **kept**, by Loutra's choice ("Always show it"). Every job loss now asks how to look for work, even the fifth in a family. It joins the bots' `KEEP` list, and the v71.93 rule that reused an answer given three times running is gone.
  - The guard: if players say the question comes too often, look at how often meeples lose jobs; don't fold the question.

### Round 8, 2026-12-23 (v72.28)
- Button covered by something else: seen again in one of six journeys of v72.27, and **fixed**. Round 6 took it for a tap during a redraw. It was real: in retirement, the Safety jar's longest button did not wrap, so the plan was 23 px wider than an iPhone, and a tap on Mira's "I'll manage on my own" landed beside it. It has been live since at least v72.20.
- Why it had been let through: the "page wider than the screen" check compared the page with `innerWidth`, which grows with the page on a phone, so it always read 0 there. The screenshot looked clear, so the warning was explained away instead of reproduced.
- Changed: `journey.js` and `window-check.js` compare with the screen's own width. `window-check.js` also measures the plan at 36 stages of life with every fold open; v72.20 fails 24 of them.
- Same pop-up again and again: an extra game, played from a v72.20 save into v72.27, showed "Mira: a benefits check" 5 times. The "nothing new is due" card now folds into one recap line after two in a game (`tools/popups-check.js`). The card that offers unclaimed help still asks. The six release games did not show this.
- `tools/phone-start-check.js` failed about 1 run in 8 for a reason that isn't a fault: if no second dream fits the first, that picture is skipped by design. The check now always draws dreams that fit.
- "Noes, then a yes" came 5 times in one of the six release games: **kept**, by Loutra's choice (23 Dec: "Always show it, and release"). It is the same job offer as "A yes", with the rejections listed first, so it joins the bots' `KEEP` list. The guard is the one for "A yes" (round 5).

### Round 9, 2026-12-23 (v72.37)
- Too much text in pop-ups: **fixed again**. An explorer bot met "Your payslips so far" at 128 words in one of six journeys of v72.35. In a new player's guided first life, the talk after a long wait for pay starts with the investing question, and the long opening line and the longest question landed on one card. It is cut to fit: "You can take it out any time" is said once, in the question, instead of twice.
- Why it had been let through: `tools/popups-check.js` built every Mira talk as a returning player gets it. A guided life asks other questions in the same talks (`firstIds` in `27-first-steps.js`). The check now builds those five too, and fails on v72.35.
- Found while looking through the opening as a first-time viewer: the Crier's "Quiet quitting" page had a stray quotation mark above and below it. Fixed.

### Round 10, 2026-12-23 (v72.42)
- Same pop-up again and again: "First day at big school" counted 6 times in one of 18 journeys of v72.41. **A false count, and the counter is fixed.** It is one childhood scene of five or six cards under one title, seen once, before the game starts. The bot already counts a Mira chat once however many questions it asks; it now does the same for the childhood scenes. The same game played again counts it once per scene. The pop-up check itself stays, for every card in the game.
- Why it had been let through: the scene came with the new childhood, and the count only passes 5 when the player asks both classmates about their pies.
- Changed: the bots never had children of their own, so whole releases were tested on families whose heirs were nieces and nephews. The story player now has two in each life, and `FAMILY=2` gives them to everyone. The report lists the children in each life.
- Too much text in pop-ups: "The first summer" at university reached 128 and 129 words in two of 24 journeys. **Fixed.** Both internships repeated the same facts (ten paid weeks, about ◕4,000, about 101 applications a place), so they are now said once, in the question. It had been let through because the pop-up check never built the university cards; it now builds this one with the longest name, every subject and a course that doesn't fit.
- A partner of 23 was "already Head baker" in one game: **fixed**. A partner just met can't be on the third rung before 25, but one already in the family could be promoted to it. Both now wait until 25.
- Still open after the last 12 journeys of v72.42, each in one game: "New openings" (the job adverts) at 122 words, two over, and "Flood" counted 9 times over three lives for the spender. Verdict for both: **fix by v72.50**. They were found on the build about to go live and neither stops anyone playing, so they wait for the next batch. For the flood, first find out whether it was nine floods or one card redrawn.

### Round 11, 2026-12-23 (v72.47)
- Too much text in pop-ups: "A first bank account" at 173 words, in one of 12 journeys, as the explorer opens it. It is the card from rounds 2 and 4 that `popups-check.js` measures at 112. The verdict stands: **fix by v72.50**, and that fix must build the card the way the explorer reaches it.
- Same pop-up again and again: "The same map" five times in one explorer game. The school map comes back each time the player opens "Other schools" and goes back, so it looks like one scene revisited, not five. Under the same verdict, **fix by v72.50**: count a scene once however often the player steps back, as with Mira's chats and the childhood scenes.
- "Dylan, again" (a card that doesn't fit an 18-year-old), "New openings" over the limit and "Flood" nine times did not come back in these 12 journeys. Nobody has fixed them, so they stay open.

### Round 12, 2026-12-24 (v72.50)
- Too much text in pop-ups: "A first bank account" at 173 words was an heir being asked where their Walled Garden should go. `popups-check.js` never gave anyone a Walled Garden, so it measured a different question. **Fixed**: the question is cut, and the check now builds it.
- "New openings" went over with four openings ticked (121 in a first round on v72.49). **Fixed**: shorter, and the check ticks four.
- Same pop-up again and again: "The same map" was one scene stepped through, and "Flood" was counted twice for one flood (the news, then how to pay). **The count is fixed** in `journey.js`: each now counts once. What is left is real repeats of real events. A river home on the coast floods about once in 30 years, so a long family game can still meet several.

### Round 13, 2026-12-24 (v72.59)
- No warnings in the twelve release games.
- Same pop-up again and again: "Burglary" five times in one of three trial games, played before the release games. **Not settled.** A saver who rented, with an empty Safety jar, was burgled in all three lives, and each bill put off with "Make do without" came back later under the same title. It looks like real events rather than one card counted twice, but the pop-ups were not counted one by one. If it is back in a release game, count them first.
- `tools/old-saves.js` called a good save stuck: it held a scene still to be told (meeting somebody new), which plays for a couple of seconds, and the check gave up at once. It did the same on v72.55. It now waits up to ten seconds, and still fails if nothing moves.

### Round 14, 2026-12-24 (v72.63)
- 18 release games, then the three iPhone ones again (newbie, kid, saver) after the change below.
- A card that doesn't fit: "Behind the boiler" for a meeple who rents. **A false alarm, and the rule is fixed.** The card is a dead pet's tennis ball turning up (v72.56), not a boiler bill, and renters have boilers too. The rule now skips that one title. The three games run again gave no warnings.
- Same pop-up again and again: "Flood" five times in one game and "Car trouble" five times in another. This time each one was looked up in the recording: ten separate events, at different ages, over three lives each. Every one stops to ask how to pay, so it can't fold into the recap without answering for the player. The verdict was "fix by v72.50", so this went back to Loutra, who chose on 24 Dec: **a real bill may come up to six times a game.** The bots now warn about a bill card (the one that asks how to pay) from the seventh; any other card still counts from five.
- Checked because the new line said "a month short" in about two years out of three: is that true, or is the line wrong? Over 560 played years in nine lives, the line and the year that followed agreed on short or not in all but 35, about 1 in 16. The bots really are short that often: they plan badly and most of them raise two children.
### Round 15, 2026-12-25 (v72.78)
- Six whole release games (newbie, story, saver, kid, spender, explorer). Two warnings, both seen in earlier releases.
- Too much text: "Three things are up to me", 122 words, two over. **Fixed:** its rows are shorter. The page's own check let any page with figures reach 230 words, so it could never have caught this; the limit is now 120, apart from the kitchen table.
- Text overlaps: the partner's quick look lies over the page by design. **A false alarm, dropped:** the bots no longer compare text inside that box with text behind it.

### Round 16, 2026-12-25 (v72.85)
- Too much text: "Bankrupt", 126 and 122 words. **A false alarm, and the count is fixed.** The page says about 60 words. The rest was shop and road signs in the picture of the home, new in v72.83, and the emptied home stacks several copies of that picture. The bots no longer count signs inside a picture of the home. Text anywhere else in a pop-up, other pictures included, still counts.
- Same pop-up again and again: "2 yeses!" six times in one explorer game. **Kept.** It is "A yes" with more than one job offer on it, a real choice each time, and Loutra chose on 22 Dec that a yes always shows. The bots' `KEEP` list only knew it by the other two titles.
- **Corrected the same day:** the three knocks came up in 1 of the 7 ordinary games after all; the first payday came up in none. From now on this doesn't rest on luck: `node tools/reach.js` starts a real life beside each scene (`tools/README.md`, "Every feature, reached").
- The three knocks came up in one of seven ordinary bot games and the first payday in none, because both need money to spare. Older saved games were made well off and met both, and nothing broke. From v72.89 `tools/reach.js` starts bots right beside each scene, so nobody has to do this by hand.
- One story game never finished. **The bot's fault, fixed.** It opened and closed "how my year stands" 1,480 times on one card, because the line that opens it read "I keep meaning to ring people". It now looks once a card.

### Round 17, 2026-12-25 (v72.89)
- Four whole release games (newbie, saver, story, explorer), no warnings, and every story of the new scenes from a start beside it (`tools/reach.js`).
- Faint text: "Wealth ▼" under an answer, 2.0 to 1. **Fixed:** it used the bright slice colour where the other slices use the darker ink (`slInk`). It has been there for a long time; no bot had met a card that showed it on a plain background.
