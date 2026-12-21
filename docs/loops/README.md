# Double loops

A single loop fixes the problem in front of us. A double loop also asks why our way of working let it through, and changes that way of working.

PIE runs nine double loops here. Each has one short log. An entry takes two minutes: what happened, why the process missed it, and what changed in the process.

| Loop | When it fires | Log | What changes |
|---|---|---|---|
| Money audit | A money bug reaches a human | [money-audit-misses.md](money-audit-misses.md) | A new rule in the audit (`tools/`) |
| Playtest notes | The same kind of complaint comes back a second time | [screen-patterns.md](screen-patterns.md) | A screen design rule, applied to the other screens it covers |
| Lessons landing | A player misses a money lesson | [missed-lessons.md](missed-lessons.md) | A design fix plus a bot check that the lesson is visible |
| Show, not tell | The bots' `show-not-tell.md` list, read after every playtest build | [show-not-tell.md](show-not-tell.md) | The screen shows it instead; a kind that comes back becomes a screen rule |
| Ignored warnings | A bot warning shows up in a second release | [ignored-warnings.md](ignored-warnings.md) | It is fixed, accepted with a limit, or its check is dropped, before that release goes out |
| Bot predictions | A person is about to play a new build | [bot-predictions.md](bot-predictions.md) | A check or player type for what the bots couldn't see |
| Where players stop | Two games are left at the same place | [where-players-stop.md](where-players-stop.md) | That place, and the check that would have warned us |
| Loutra's decisions | Loutra reverses an earlier call | [reversals.md](reversals.md) | `INTENT.md` (Loutra edits or approves) |
| Claude's advice | Claude gets something wrong | [claude-slips.md](claude-slips.md) | A working rule in `CLAUDE.md` |

Once a fortnight the [scorecard](scorecard.md) asks what each loop caught, missed and cost, and what no loop covers.

Play-flow glitches that slip past the bots, and any missing or wrong tooltip, go in the bot-testing escape log, `tools/ESCAPES.md`, not here.

## Rules for every loop

- **Log first, fix second.** Write the entry in the same pull request as the fix.
- **One process change per entry,** small enough to apply today. If none fits, write "none yet" and leave it for the fortnightly review.
- **Guard against gaming the score.** Each log names its own guard. The shared one: a loop succeeds when humans stop meeting the problem, never when the log gets shorter. A quiet log can mean nobody looked.
- **Loops must earn their keep.** If a loop starts causing more problems than it solves (busywork, rules that block good changes, checks that fail for no real reason, a number being gamed), tell Loutra at once, naming the loop and the cost. The fortnightly Loops section also asks of each loop: did it prevent a real repeat, and what did it cost?
- **Keep it light.** No loop needs a meeting. The fortnightly AI review's Loops section reads these logs, picks one or two patterns for Loutra to choose from, and retires one rule that no longer earns its place. In between, Claude flags a loop only when the same problem comes back a second time.
