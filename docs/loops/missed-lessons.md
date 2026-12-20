# Missed money lessons

When a player misses a money lesson (it happened in their game but they didn't notice or take it in), ask what in the design hid it, fix that, and add a bot check that the lesson is visible.

**Guard:** the check tests what the player can see on screen at that moment (text shown, chart drawn, card opened), not just that the event fired. Fix by making the moment clearer or better timed, never by making the lesson louder or preachy (`INTENT.md`: lessons stay subtle). The real test is the next player's one-tap answer, not the bot.

## Entry format

```
### YYYY-MM-DD: lesson (e.g. compounding, safety net)
- Who missed it, in what run
- What hid it: timing / buried in text / numbers before feeling / never shown / other
- Design fix: one line (vNN.NN)
- Bot check: file and what it looks for
```

## Entries

(none yet)
