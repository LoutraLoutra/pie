# Show, not tell: the reader's brief

Loutra (21 Dec 2026): find the places where the game tells the player something, sometimes again and again, and find a more elegant way to show it.

## When it runs

With the story check, before each playtest build and at milestones. The bots do the finding: every `node tools/journey.js` run writes `OUT/show-not-tell.md`, ranked by words read (words in a line x the turns it came back in).

## What the reader does

1. Read the list from at least two player types. Skip what has to be said: what a choice does or costs, a rule the player must agree to, a figure they asked for.
2. Pick the **three** lines, or groups of lines, where showing would help most. For each, write one line on:
   - what the player is told now, and how often;
   - what they could **see** instead: something moving, growing, emptying or missing in the home scene, the pie or the coins; someone else's action or words; a comparison side by side;
   - where the words go: gone, a tooltip, or said once and then left out.
3. Loutra picks which to build. Look and feel choices get 2 to 4 options.
4. Log the round in `docs/loops/show-not-tell.md`. On the next build, fill in what happened.

## Guards

- **The lesson must still land.** Fewer words is not the goal. If the line taught money, check with the next player's one-tap answer (`docs/loops/missed-lessons.md`). If they missed it, bring the words back.
- **A picture needs words for some players.** Keep a text label for screen readers, and never rely on colour alone.
- **Don't hide a warning.** Anything that costs the player money or a home stays in plain words when it matters.
- **Moving words into a tooltip is tidying, not showing.** Count it only when something on screen now carries the meaning.
