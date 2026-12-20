# Money audit misses

When a money bug reaches a human (Loutra, Max or another playtester), ask why the audit missed it and add the missing rule to the audit.

**Guard:** a new rule must fail on the build that had the bug and pass on the fix (show both runs in the PR). Rules check money that must add up or match current UK rules, never today's output numbers. Never loosen or delete an audit rule to get a build through without Loutra's say-so.

## Entry format

```
### YYYY-MM-DD: short name of the bug (vNN.NN)
- Seen by: who, in what run
- What went wrong: one line
- Why the audit missed it: one line
- New audit rule: file and what it checks (or "none yet: why")
- Proof: fails on vNN.NN, passes on vNN.NN
```

## Entries

(none yet)
