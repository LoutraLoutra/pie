# Loop scorecard: the loop that checks the loops

Once a fortnight, in the AI review's Loops section, each loop is judged on what it did, and then kept, changed or dropped. Loutra approves every change to a loop.

Three questions for each loop:

1. **Caught:** what did it catch before a person did?
2. **Missed:** what did a person still find that it should have caught?
3. **Cost:** how much work, waiting or noise did it cause?

Then one question for all of them: **what do people keep finding that no loop covers?** That gap is the best candidate for a new loop. Add at most one per review, and look for one to retire or merge.

**Guard:** an empty "missed" column counts only if people played that fortnight. "Caught" needs an example with a version, never a count alone. There is no loop above this one: if the scorecard becomes paperwork, drop it.

## Entry format

```
### YYYY-MM-DD (builds vNN.NN to vNN.NN, N human playtests)
| Loop | Caught | Missed | Cost | Keep, change or drop |
- Gap no loop covers:
- Loutra's decision:
```

## Entries

First review: 2 January 2027.
