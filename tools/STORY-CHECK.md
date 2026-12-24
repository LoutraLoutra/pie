# Story check: the reader's brief

Rule 16 (Loutra, 20 Dec 2026): the game must always tell a clear, compelling story that a human player understands and becomes invested in.

The journey bots write each game as a story transcript (`OUT/<game>-story.md`): every new line the player could read, in order, under a heading per screen (generation, meeple, age, screen), with a `[state]` line at each plan (job, home, money to hand). Lines shown before are not repeated, so the transcript reads like the game's story with the repeated interface removed.

## When it runs

Before each playtest build and at milestones, on all six player types (`STORY=1` is on by default; `node tools/journey.js 6`). Not on every pull request.

## What the reader does

Read the transcript from start to end as the player would, and keep track of what the player has been told. Flag:

**Time runs in overlapping lives (Loutra, 20 Dec 2026).** An heir's life starts at 18, years before the funeral the player has just seen, so the late meeple is alive for part of the heir's life: gifts, loans, a home passed on and the inheritance on their death are real at that point. The heir meeting says the story steps back, and the family strip shows the late meeple, ageing, until their death moment. Don't flag a living relative who lends or gives in the heir's years. Flag it only when something happens after that relative's death **in the heir's own timeline**, or when the screen doesn't make the overlap clear.

1. **Contradictions:** a line that clashes with an earlier one or with the `[state]` line (a job lost before one was had, money "short" right after a big inheritance, a dead person speaking, ages that don't add up).
2. **Unexplained jumps:** money, a job, a home, a partner or a child that appears or vanishes with no moment that says why.
3. **Out of order:** an answer before its question, a result before the choice, a letter before the application.
4. **Hard for a 10-year-old:** jargon, real-world terms on screen instead of Hearthmere ones, numbers before the feeling, a pop-up that says too much.
5. **Tone slips:** lessons that preach, a villain named (Old Stoker is felt, never named), sad moments told as statistics.
6. **Dull stretches:** several turns in a row where nothing happens that a player would care about.

For each flag give: the transcript heading, a short quote, what's wrong, why a player would care, and how sure you are (sure, likely, unsure). End with the three flags that matter most, then a one-line verdict: would a new player follow this story and care about it?

Don't flag balance or money maths: the money audit covers those. Lines that sound unnatural have their own reading (`NATURAL-LINES.md`). Don't suggest fixes beyond one line each: Loutra chooses.

## Peaks and callbacks (a required section of every build report)

Loutra (21 Dec 2026) wants to know whether the strong moments really hit home, and whether the game calls back to what the player lived through. A build report isn't finished without this section. Start from `OUT/peaks.md`, which lists every birth, death, parting, dream, illness, bankruptcy and lost home, with how often the person was on screen before and after, and what crowds the moment. Then read those moments in the transcript and report:

1. **The three that landed best,** each with a quote, and why (a lead-up, a detail only this life has, a pause after it).
2. **The three that fell flat,** each with a quote and the cause: no lead-up, numbers in the moment, the same words as last time, straight into another pop-up, never mentioned again.
3. **Callbacks:** the best one, and the biggest missed chance (something the player chose, named or lost that the game never brings up again).
4. **Repeats:** any big moment seen more than twice in one life. A peak that keeps coming back stops being one.
5. **Against last time:** which of the last report's flat moments are better, the same or worse.

`peaks.md` only counts; it can't tell whether a moment moves anyone. Never report its numbers as proof of feeling. The real test is Loutra and Max: compare this section with their next notes, and if they felt something the reader missed (or the other way round), change this brief.

## Honest pull (a required section of every build report)

Loutra (21 Dec 2026) wants the "one more turn" pull to come from the story, never from tricks. The scripts check that it is there (`report.md`, "Honest pull"); the reader judges whether it is any good. Report:

1. **Stopping:** does the recap feel like a real place to stop? Quote anything that hurries the player on.
2. **The open questions:** the best one and the weakest, with quotes. Would a player still be glad of it if we told them how it works? Any that repeats too often, or whose answer feels like a form?
3. **Celebrations:** does each ✦ line name something this player really chose? Quote any that would ring false. Did a big result of a player's choice go by without one?
4. **Contradictions:** every place where two screens disagree about the same life. Each new kind becomes a check in `tools/pull-check.js`.

## What's at stake (a required section of every build report)

Loutra (24 Dec 2026): in the new events it is "sometimes difficult for the player to work out, in the moment, likely trade-off". Each event now has one line under its answers about the meeple's year (`44-at-stake.js`). The script checks that its figures are right and that it names what the answers can move; only a reader can say whether the choice makes sense. Take up to ten questions from the transcript, a different scene each time, and use **only the words on that card**, the line at the bottom included. Don't look at the plan, earlier screens or the code. For each one report:

1. **What each answer probably costs, and what it might give,** in one short sentence per answer. Write "can't tell" when the card doesn't let you.
2. **Which answer you would give this meeple, and why.** Then name a year in which you'd answer differently.
3. **Flag it** if you wrote "can't tell"; if one answer looks right in every year you can think of; if the line gives the answer away or hints at what comes later; or if the line spoils the moment (a figure under a death, a joke under bad news).

A choice can be hard, and how it turns out should stay unknown. What it asks of the meeple this year should not. Compare with what Loutra and Max say about the same events: if they hesitated because they couldn't see the cost and the reader didn't flag it, change this section.

## The double loop

When the same kind of flag turns up in two rounds, turn it into a scripted check in `journey.js` (as `CARD_RULES` did for cards that don't fit the meeple's life) and log it in `ESCAPES.md`. Scripted checks are free and repeatable; the reader then spends its attention on new kinds of problem.

## Keep or drop

Compare each round's flags with what Loutra and Max notice in their next play. Keep the story check only while it catches things they would otherwise have hit.
