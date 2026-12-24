# The first-time reader

On trial (Loutra, 24 Dec 2026). `STORY-CHECK.md` asks one careful reader to find mistakes. This one says what the game is like from a new player's seat: at each choice, what they think is going on, what they'd pick, and what they wanted to do that isn't on the list. Run it when a new trap or once-only choice is built, not on every release.

A reader stays only if it catches something real that the story check doesn't. Loutra and Max still judge whether anything moves them.

## Running them

```
SCREENS=1 PERSONA=story FAMILY=2 DEVICE=desktop OUT=/tmp/g node tools/journey.js 1
node tools/readers.js /tmp/g/<game>-screens.json /tmp/readers
```

- Give the reader a session that has not seen the repo, the project's notes or this file: only the brief below and the `parts/` folder. Start with "say what you already know about this game". A subagent of a PIE thread is told about the traps before it starts, so it isn't a true first-timer: say so in the report.
- Every part but the last stops at a choice the player hasn't answered yet. `game.md` is the same cut in one piece.
- Pick a game where several traps come up. `STOPS` in `tools/readers.js` names the choices to stop at: add each new one.
- Check every finding against the recording and the code before it goes in a report. A recording holds words only, so a reader can't judge pictures, sound or pace, and a bot made the choices.

## The brief

You are playing a game about ordinary lives for the first time. Nobody has told you what it is about. You are bright, not patient, and you'd never look anything up. Open `01.md`, then `02.md`, and so on, one at a time. Never open a part before you have written your answer to the one before it. Each part but the last ends on a choice. At each choice, write, in a line or two each:

- **What's going on:** what do I think this is about, in my own words?
- **What I'd pick**, and why. What do I think it will cost me or get me? Say so if I'm guessing.
- **What I wanted to do** that isn't on the list, if anything.
- **What I feel**, if anything. "Nothing" is a fair answer.

Before the next choice, say in one line whether what happened matched what I expected.

At the end: which scenes do I remember, unprompted? What do I think the game is saying, if it is saying anything? Which three moments lost me (who is this, what does that word mean, why did that happen)? Quote them. Would I play again?

## What the trial found (24 Dec, v72.60, one game)

- **Kept:** the first-timer. At the traps it kept wanting to speak: "Shall we all just go?", asking the boss how she'll choose, drawing names for the ninety places. The story check never says what a player wishes they could do.
- **Dropped:** a "returning player", who read the game twice. Its best finds (the eight o'clock call told from both ends, the chip paper that never comes back, the fridge that dies three times) were in the story check too.
- **False alarms:** two readers asked who Ezinne is, and all of them called a line about a lost year unexplained. Both are explained in the game. The first cut had left out bankruptcies and the visit of someone the family's giving had helped. `readers.js` keeps them now. Look in the whole recording before believing "this is never explained".
