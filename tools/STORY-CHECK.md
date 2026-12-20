# Story check: the reader's brief

Rule 16 (Loutra, 20 Dec 2026): the game must always tell a clear, compelling story that a human player understands and becomes invested in.

The journey bots write each game as a story transcript (`OUT/<game>-story.md`): every new line the player could read, in order, under a heading per screen (generation, meeple, age, screen), with a `[state]` line at each plan (job, home, money to hand). Lines shown before are not repeated, so the transcript reads like the game's story with the repeated interface removed.

## When it runs

Before each playtest build and at milestones, on all six player types (`STORY=1` is on by default; `node tools/journey.js 6`). Not on every pull request.

## What the reader does

Read the transcript from start to end as the player would, and keep track of what the player has been told. Flag:

1. **Contradictions:** a line that clashes with an earlier one or with the `[state]` line (a job lost before one was had, money "short" right after a big inheritance, a dead person speaking, ages that don't add up).
2. **Unexplained jumps:** money, a job, a home, a partner or a child that appears or vanishes with no moment that says why.
3. **Out of order:** an answer before its question, a result before the choice, a letter before the application.
4. **Hard for a 10-year-old:** jargon, real-world terms on screen instead of Hearthmere ones, numbers before the feeling, a pop-up that says too much.
5. **Tone slips:** lessons that preach, a villain named (Old Stoker is felt, never named), sad moments told as statistics.
6. **Dull stretches:** several turns in a row where nothing happens that a player would care about.

For each flag give: the transcript heading, a short quote, what's wrong, why a player would care, and how sure you are (sure, likely, unsure). End with the three flags that matter most, then a one-line verdict: would a new player follow this story and care about it?

Don't flag balance or money maths: the money audit covers those. Don't suggest fixes beyond one line each: Loutra chooses.

## The double loop

When the same kind of flag turns up in two rounds, turn it into a scripted check in `journey.js` (as `CARD_RULES` did for cards that don't fit the meeple's life) and log it in `ESCAPES.md`. Scripted checks are free and repeatable; the reader then spends its attention on new kinds of problem.

## Keep or drop

Compare each round's flags with what Loutra and Max notice in their next play. Keep the story check only while it catches things they would otherwise have hit.
