# The golden path

The typical first game: what a new adult player sees, start to end. The `newbie` journey bot walks it, and it must always reach the end cleanly.
Loutra confirmed it on 20 Dec 2026 (v71.14), with corrections for the end of a life and generations 2 and 3. The sequence below was checked against a bot run of v71.14 (`TRAIL=1`).

1. **Title.** Press Begin. The short story plays (4 cards: the island, the Bakers' Compact, how Hearthmere works, your meeple).
2. **Setup.** Take the highlighted choices: an ordinary home, three candles (a family, three generations), real-world rules.
   A new player then lives a childhood (v72.32): town, home and cradle, the toy box at four, the birthday pie at seven (this picks what counts as a good life), the first day at big school, the winter the boiler died, the report at eleven, two dreams at sixteen, and the suitcase.
3. **First turn.** The first morning: the meeple says hello, then "So, what now?". (A returning player opens the suitcase straight away and picks the slice on "Meet your meeple".) The opening card, then one question from Mira (safety jar; also debts or a Walled Garden if there are any). The plan shows only living costs, home, "Leaving school: start work, or go to university?" and the job hunt, with "Show me everything" at the end. Then "Live the next five years". Job letters arrive while the years play ("A yes at last": pick from the offers), and the first payslip brings Mira's questions on pension, investing and insuring pay. At 23 the money ladder, pension, spending and family sections open; at 28 the rest, with Mira's question on disasters. A returning player sees the full plan and all of Mira's questions at 18.
4. **A life.** About 14 turns of card, plan, five years, recap. Each recap is saved, answers the last open question and asks one new one, so it is a place to stop. Along the way: job letters, love, children, bills, crashes and choices on cards. The player mostly takes what the game suggests.
5. **The end of a life.** "See how the life went", a farewell from the meeple, then the life reel. The funeral moment comes next, its heading naming the late meeple ("Ages 18 to N"). Then the funeral screen: the letter (which names a dream or two never reached, if any can be handed on) and the last words. The heir is offered those dreams later, in their own life, once that relative has died. No choices about the heir are made here any more.
6. **Meeting the heir (generations 2 and 3).** The family table and "Years earlier…", then the heir picks a slice and the player presses "Begin". The heir applies for their three likeliest jobs on the way in.
7. **The heir's first turn.** In this order: the Crier ("rules have changed"), the job letters (a "no" or two before a yes, or "No, no and no" and looking for work), any bills that can't wait, Mira's first bank account (if Mira is on), then the first card. Then the plan, with the university choice, as in step 3. No tutorial the second time.
8. **The end.** The family's scores and story after the third life.

Along the way a real phone drops the tab twice (the bot reloads at turns 3 and 17): the game must come back to the same turn.

## Keeping it true

After every major rebuild (a milestone build, or any change to the start, the handover or the order of a turn):
run `TRAIL=1 PERSONA=newbie RELOAD=0 node tools/journey.js 1`, compare the trail with the steps above, and update this file in the same pull request.
If a step changed and nobody meant it to, that's a bug: fix it, and log it in `ESCAPES.md` if a human saw it first.
