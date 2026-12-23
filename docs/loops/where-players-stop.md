# Where players stop

When someone leaves a game unfinished, the last few screens often say why. The game saves its last dozen screens once a turn (`prototype/js/25-trail.js`), and `node tools/stops.js` lists the games nobody has touched for three days. No typed words are saved, and "Turn off" under the game stops it.

After every five stopped games, or before a playtest build, read the list and ask of each: did they stop because of something on the screen (stuck, confused, bored, a blow with no way back), or because life called? If two games stop in the same place, change that place, and ask which check should have warned us.

**Reading a raw record:** `crash` in the steps is the stock-market question ("Markets crash!", hold or sell), not a software crash. The trail holds screens, never errors, so it can't show a fault by itself. A last step with no `n` or `k` means nobody tapped anything on that screen.

**Guard:** a stop is a question, not a verdict. Ask the player before deciding why, when they can be asked. Never use this to keep people playing longer: cliffhangers, streaks and nagging are out (`INTENT.md`). A good place to stop is a success, so a natural break at the end of a life doesn't count against the game.

## Entry format

```
### YYYY-MM-DD (builds vNN.NN to vNN.NN)
- Games: started, finished, stopped
- Same place twice: which screen, and what came just before
- Why, from the player if they could be asked, otherwise a guess marked as a guess
- Changed: the screen, and the check that would have warned us
```

## Entries

None yet. The game starts keeping trails in v71.86.
