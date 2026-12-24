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

### 2026-12-24: caring for a parent costs pay
- Who missed it, in what run: Loutra, v72.63, Constance at 48. Expected about 20% less income and got 60% less
- What hid it: buried in a tooltip. "Move them in and care for them" sets 35 hours a week, which caps pay at the Carer's Allowance limit. The card said only "Wealth ▼", and the 20% belongs to a different answer
- Design fix: an answer that cuts this year's pay by a tenth or more shows the pay before and after, and Mira's note on the caring years gives the most you can earn (v72.64)
- Bot check: `tools/pay-shown-check.js` reads the words on every answer of every event card, not its tooltips, and compares them with the plan's own budget
