# Natural lines: the reader's brief

Loutra (23 Dec 2026), on a best friend's joke that ended “I can't do him”: "feels unnatural. It needs a better punchline." No check looked for that, so now one does.

A script can't hear whether a line sounds natural. `tools/lines.js` collects the lines and remembers which are still unread; a reader (Claude) says them aloud and judges.

## When it runs

- **Before a mock-up or scene is shown to Loutra:** `node tools/lines.js mock-up.html`.
- **Before a pull request that adds story lines:** `SINCE=origin/main node tools/lines.js`.
- **Before a release:** `node tools/lines.js --release` stops while any new line is unread. After the reading, `node tools/lines.js --read vNN.NN` on the merged main, and commit `tools/lines-read.json`.

Whoever wrote a line hears what they meant, not what it says. At a release, the reader should be someone who wrote none of it: the release thread, or a fresh reader given only this brief and the list.

## What the reader does

Read each line aloud, in the order of the scene. `[said]` marks speech, and `{…}` is a name or a sum. The list leaves out who is speaking and what the player just chose, so open the source before flagging. Ask of each line:

1. **Would this person say it, out loud, to this person?** A seven-year-old, a gran and an old friend don't talk alike. Nobody speaks in clauses ("or in ten years if none come").
2. **Does it answer what was just said?** Cover the narration and read only the speech. It should still be a conversation.
3. **Is somebody being told what they already know,** so that the player can hear it?
4. **Is it the writer talking?** A neat saying, a metaphor or the theme of the scene, put in someone's mouth. So is a statistic, a rule or a leaflet.
5. **Does the joke land by itself?** The laugh comes from something this person did or would do, and its last words are the funny ones. If the next line has to explain it, or it only makes sense to whoever built the scene, it needs a new ending.
6. **Is it a habit?** The same shape of line, ending or joke in scene after scene. One is charm, five is a machine.

For each flag give: the place, the line, which question it fails, how sure you are (sure, likely, unsure), and **two rewrites that differ in idea, not just in wording**. Say each rewrite aloud too. Put the three that matter most first.

Then: a line you are sure about and that is only clumsy, fix. A punchline, or a line that carries a big moment, goes to Loutra with the rewrites.

## Don't flag

- **Odd on purpose.** PIE's people are dry, a bit daft and say less than they mean: “We've got you a place. You in?”, “He's stopped waiting.” Strange is fine, stiff is not. Never sand a line down until anyone could have said it.
- Buttons, labels, tooltips and money lines. They have to be clear, not chatty.
- Facts that clash or come out of order: that is `STORY-CHECK.md`.

## Lines a person has called

Read these first: they set the ear. Add every line Loutra or Max calls unnatural, and every flag they turn down.

| Date | Line | Verdict | Why, and what replaced it |
|---|---|---|---|
| 23 Dec | A friend's impression of someone who keeps changing, ending “I can't do him” (habit mock-up) | unnatural (Loutra) | Question 5: the joke stops instead of landing. Now the friend does every version in turn, out of breath: “And that's just since Easter.” Loutra chose it from four |

**Guard:** the check works if Loutra and Max stop meeting lines like these, not if it finds a lot. If they turn down most of a round's flags, the ear is wrong: fix this brief, or drop the check.

## Rounds

- **Round 1, 23 Dec 2026 (v72.42).** Read: everything said aloud in the game, all of the first mornings, past families, invitations and what's normal (files 31, 32, 34, 35), and the habit mock-up. Not read: the rest of the narration, about 4,500 lines. Five flags, all reworded in v72.44 on the coordinator's call; Loutra can veto any, and that goes in the table above.
- **Round 2, 23 Dec 2026 (v72.47).** Read by the release thread, which wrote none of it: all 327 lines new since v72.42, mostly the house by the good school and the friend's impression (files 36 and 37). One flag, fixed: “There really was a bucket” spoke as if somebody had mentioned a bucket, and nobody had yet. It is now “There was a bucket in the corner”, and Keith gets his name on the next card. Worth watching for question 6: people in two scenes “had a think”.
- **Round 3, 24 Dec 2026 (v72.50).** Read by the release thread, which wrote none of it apart from the jar lines it added itself: all the lines new since v72.47, mostly the chipped jar and "Enough?" (files 38 and 39). No flags. Worth watching for question 6: “in case there was more” now ends three moments, on purpose, and the bins go out three times.
- **Round 4, 24 Dec 2026 (v72.55).** Read by the release thread, which wrote none of it apart from the release note: all 606 lines new since v72.50, about half of them money lines with the new names, the rest the baby's name and the coats (file 40), the tattoo, wall and boat (file 41) and the former partner (file 09). No flags. Worth watching for question 6: people “looked at” something “for a long time” five times across files 40 and 41. “Gave me the big ones” repeats on purpose: it is how that family says it.
- **Round 5, 24 Dec 2026 (v72.59).** Read by the release thread, which wrote none of it apart from the release note: all 325 lines new since v72.55, mostly the hall (file 42) and the pot (file 43), and the lost pet and school pie (files 17 and 31). No flags among them. One older line, seen in 4 of 12 funerals, is fixed: “went never short of people who cared” is now “was never short of people who cared”. Watch for question 6: “There are a lot of chairs” comes back on purpose.
- **Round 6, 24 Dec 2026 (v72.63).** Read by the release thread, which wrote none of it apart from the release note: all 33 lines new since v72.59, mostly the ways the meeple says how their year is going (file 44), the tea on a late parent's birthday (file 42) and what breaks after the big trip (file 34). No flags. Worth watching for question 6: tiredness is told as “asleep by nine” and “tired by the middle of the week” in every scene that asks, so a tired life may meet both often.
- **Round 7, 25 Dec 2026 (v72.74).** Read by the release thread, which wrote none of it apart from the release note and three lines on the money panel and the last screen: all the lines new since v72.69, mostly the money panel (file 46), the flat for sale (file 47), the last screen (file 49) and the evening after (file 50), and then the 38 lines of the week on the fridge (file 48, v72.75). No flags. (Rounds were not logged for v72.67 to v72.69; their lines were read and marked.)
- **Round 8, 25 Dec 2026 (v72.79).** Read by the release thread, which wrote none of it: the 288 lines new since v72.75, mostly the first Monday (file 52) and the turn screen (file 51). One flag, fixed: a partner “Wants a fairer share of the say” is now “Wants more of a say”. Worth watching for question 6: the money that comes “on the twenty-eighth” is in seven lines, on purpose.
- **Round 9, 25 Dec 2026 (v72.85).** Read by the release thread, which wrote none of it apart from the release note: all 639 lines new since v72.79, mostly the three knocks (file 53), what do you leave them (file 55), the places around the home (file 54) and the events said plainly. No flags.
- **Round 10, 25 Dec 2026 (v72.89).** Read by the release thread, which wrote none of it apart from the release note: all 457 lines new since v72.85, mostly the friend's start-up (file 56), the foundation (file 57) and the family letter (file 59). No flags. Worth watching for question 6: Tuesdays, the woman with the baby and "the tin" come back on purpose.
- **Round 11, 25 Dec 2026 (v72.92).** Read by the release thread, which wrote none of it apart from the release note: the lines new since v72.89, all of them tooltips (Giver's Lift, remortgage, fixed rate, lump sum). No flags.
- **Round 12, 25 Dec 2026 (v72.93).** Read by the release thread, which wrote none of it apart from the release note: 320 lines new since v72.92, from the school roof, the empty chair and the Midwinter toast. No flags. Worth watching: the neighbours' savings pot, the foundation and the school roof each have a tin, so a line that says only “the tin” needs its picture or the line before it to say which.
- **Round 13, 26 Dec 2026 (v72.94).** Read by the release thread, which wrote none of it apart from the release note: 262 lines new since v72.93, from Sol's hat and the rhyme on the stairs. No flags.
- **Round 14, 26 Dec 2026 (v72.95).** Read by the release thread, which wrote none of it apart from the release note: 348 lines new since v72.94, from the kitchen that wears (file 65), the friend hiding debt (file 66), the country dream (file 67) and the usual (file 68). No flags. Worth watching for question 6: “I did ask”, “half past four” and “All good” come back on purpose, and somebody on a bus or at a bus stop turns up in four of tonight's stories.
