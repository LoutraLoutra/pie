# Show, not tell

After each playtest build, the bots list where the game explains (`OUT/show-not-tell.md`), a reader picks three to show instead (`tools/SHOW-NOT-TELL.md`), and Loutra chooses what gets built. When the same **kind** of telling comes back in a second round, fix how screens get written: add a screen rule in [screen-patterns.md](screen-patterns.md).

**Guard:** words read is a pointer, never the score. A change counts only if the player still gets the point with fewer words, judged by the next human playtest. Words that carry a cost, a choice or a warning stay.

## Entry format

```
### Round N, YYYY-MM-DD (vNN.NN)
- Words read: per game, by player type
- Picks: what is told, and what would show it
- Chosen: which, by Loutra, and the version that built it
- Next build: did the words fall, and did the lesson still land?
- Kind seen before? If yes, the screen rule added
```

## Entries

### Round 1, 2026-12-21 (v71.81, five three-generation games)
- Words read: about 30,000 to 37,000 a game (new adult 32,000, story player 37,000, saver 30,000). Nearly all are captions repeated every turn. Lines that name a feeling or say a lesson are rare, at most 6 a game.
- Picks:
  1. **Colour and height captions on the money panels** ("Heights are to scale…", "Debt: the darker the red…", "Compounding colour…", "Darker green grows faster…"), on screen every turn for three lives. Show it: on the first few paydays the green coins visibly breed and the red ones eat the stack; after that the captions live in a tooltip.
  2. **How free time works** ("Each ticked activity changes its slices every turn…", "Health keeps you going longer…"), about 40 times a game. Show it: tick an activity and its slice of the pie swells there and then.
  3. **Bankruptcy** ("Purpose −10 · Fun −8 · Health −6 · People −4"), the same pop-up up to 10 times in one life. Show it: the home scene empties (sofa, telly and car gone) and stays bare for years; the numbers wait for the recap; a second time is told differently.
- Already on its way: the Earn / Spend / Invest plan screen (PR 110) moves the jar notes into tooltips. In one game on each build, words read per turn were about a third lower.
- Chosen: 3, bankruptcy empties the home, by Loutra on 21 Dec, built in v71.82. While building it: the moment had been showing after the recap, so the numbers came first, and the emptied home lasted one turn instead of ten years. `tools/bk-check.js` now guards both. Picks 1 and 2 stay open.
- Next build: to fill in
- Kind seen before? Partly: screen rule 1 already sends explanations to tooltips. What it lacks is "say it once". Proposed if captions top the list again in round 2.
