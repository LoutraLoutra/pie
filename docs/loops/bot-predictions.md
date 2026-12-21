# Bot predictions

Before Loutra or Max plays a new build, a reader goes through the bots' games and predicts what they will notice. After the playtest the prediction is compared with their notes. What the bots could not see tells us which check, or which kind of player, is missing. The brief is `tools/PREDICT.md`.

**Guard:** predictions are committed before the playtest and never edited afterwards. The player isn't shown them until the notes are in, so they don't go looking. The hit rate is not a target: ten vague predictions would raise it and teach nothing. The surprises are the point.

## Entry format

```
### vNN.NN, predicted YYYY-MM-DD, played YYYY-MM-DD by <player>
- Predictions: up to 8, each with a place, what the player will say or do, and how sure
- Hits:
- False alarms: predicted, but the player didn't mind
- Surprises: noticed by the player, not predicted, and why the bots couldn't see it
- Changed: the check, persona or brief that would see it next time
```

## Entries

None yet. The first one comes with the next playtest build.
