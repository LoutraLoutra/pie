# Claude's slips

When Claude gets something wrong (advice, a fact, a build step), log it and turn it into a working rule in `CLAUDE.md` that would have prevented it.

**Guard:** Claude logs slips it notices itself, not only ones Loutra catches. A slip becomes a rule only if the rule would have stopped it, and the rules list stays short: at most 10 working rules, so adding one past that means retiring one at the fortnightly review. Success is Loutra catching fewer slips, not this log staying short.

## Entry format

```
### YYYY-MM-DD: slip
- What happened: one line
- Why: one line
- Working rule: added to CLAUDE.md, or "none: one-off"
```

## Entries

### 2026-12-19: suggested a setting that already existed
- What happened: the AI review recommended adding a screen-size setting; it had existed since v70.36.
- Why: advised from memory without checking the code.
- Working rule: "Check the code before proposing a change."

### 2026-12-19: version numbers collided
- What happened: the overnight pilot and the build thread both used the same version numbers, twice.
- Why: two threads picked the next number independently.
- Working rule: "Reserve a version number up front when another thread is building."

### 2026-12-20: "Looking for work" on screen while the engine paid a wage
- What happened: v71.24's quiet job hunt returned before setting `m.noJob`, so a jobless heir was paid the leftover starter job's wage from 18 to 59 while the status line said "Looking for work" (journey bots' story check, v71.36).
- Why: the screen read one flag (`m.jobTBC`) and the engine another (`m.noJob`); the new code path updated only one, and the jsdom check skipped the human-only path.
- Working rule: "A status shown on screen and the money engine must read the same flag; add a check that fails when they disagree."

### 2026-12-21: told Loutra the foundation's housing help did nothing
- What happened: checking what foundations do, I said the help with keeping a home was dead code. It worked: it lowers the chance of losing the home. I corrected the message within the hour.
- Why: the game's lines are thousands of characters long, and my search printed only the first use of the variable on the line, so I missed the second.
- Working rule: "Before calling code dead or broken, read the whole statement around it, not a cut-off search line."

### 2026-12-21: "fixed" pay cuts that already ended
- What happened: I told Loutra that cards promising "less pay for five years" cut pay for life, and opened PR 102 to fix it. They didn't: `setupFam` resets `m.chMult` to 1 at the start of every turn (five years). I found this while merging, closed PR 102 unmerged and took the fix out of PR 107 before it shipped.
- Why: I searched for every place that changes `m.chMult` but not for the place that resets it, because that reset sits in the middle of a very long line in `10-turns.js`.
- Working rule: rule 4 already covers it (read the whole statement around it); I'm adding nothing new. For a value said to "never reset", search for plain assignments (`x=`) as well as changes (`x*=`), and check one real game before calling it a bug.

### 2026-12-22: a word-limit check that passed or failed by luck
- What happened: `tools/popups-check.js` (v71.93) measured the job-hunt pop-up with whatever job titles the game drew. It passed when I merged it, then failed at random on another thread's pull request, at 132 words.
- Why: I tested a random game and called the pop-up "within 120 words". The longest case was 154 words.
- Working rule: "A check on a limit (words, size, money) must build the worst case, not measure a random draw."

### 2026-12-22: pushed a broken merge
- What happened: while merging main into PR 135, my script resolved a second conflict as if it were the version line. That left `PIEV` in twice and dropped another thread's `runDoc` line. The game wouldn't load. CI failed the PR within a minute, so it never reached main.
- Why: the checks and the push were in one command that kept going after the checks failed.
- Working rule: "Join checks and the push with `&&`, so a failed check stops the push; after a merge, read the diff against main first."

### 2026-12-22: heads without bodies and twins in the crowd
- What happened: Loutra found people who were only heads, then many copies of the same six people, in the opening film. I had checked both versions and called them ready.
- Why: my checks looked for technical faults (things painted in the wrong order, errors, speed). None asked what a viewer would find odd.
- Working rule: "Before showing a scene or screen to a person, look through it as a first-time viewer and list what seems odd." Both glitches are now checks in `tools/film-check.js`.

### 2026-12-22: a job hunt that could last a whole life
- What happened: v71.24's "quiet" job hunt waited for the player to tick openings on the plan. Nothing else ever brought work, so 3 of 18 bot lives (v72.06 story check) were "Looking for work" from 18 to retirement, with funerals mentioning colleagues and income protection paying out on pay never earned.
- Why: I capped the pop-ups without asking what a real person's way out of that state is; the fix only measured pop-up counts, not where lives ended up.
- Working rule: "Every waiting state (looking for work, renting, single) needs a way out that happens at real-world rates, and a check of how many lives stay in it."

### 2026-12-22: told Loutra two features were live that never merged
- What happened: after the v71.77 release, Loutra was told the Earn / Spend / Invest plan screen (PR 110) and the grandchild seed pot (PR 106) were live. Neither PR had merged, and v72.07 doesn't have them either. The in-game notes didn't name them; the claim came from a summary built from the list of version numbers handed out to threads (v71.60 and v71.61), not from what had merged.
- Why: a reserved version number looked like a shipped feature, and no release step compared what a report names with the merged pull requests. The release lead also never listed open pull requests that were meant for the batch.
- Working rule: "A release report names only what a merged PR shipped: check each feature against the merged PRs, and list every open PR that was meant for the batch as not in it."


### 2026-12-22: a pull request whose checks never ran
- What happened: PR 106 (seed pot) sat open from 21 Dec, and last night's release notes listed it as live although it never merged. Main moved between my last merge and opening the PR, so GitHub found a conflict and ran no checks at all. I ended my turn waiting for check results that were never going to come.
- Why: I took "no news" as "still running" and never looked for a started check run.
- Working rule: "After opening or pushing a PR, confirm its checks have started; no check run within a few minutes means a conflict, so merge main."

### 2026-12-22: a green pull request left unmerged for a day
- What happened: PR 110 (the Earn / Spend / Invest plan screen, one of Loutra's top priorities) went green on the 21st and I never merged it. The batch 3 release note then said it had gone out, and it hadn't. By the time anyone noticed, main had moved on a long way (short start, six slices, rule book), so it had to be rebuilt on top.
- Why: once the checks passed, I reported and stopped, and nothing reminded anyone that the PR was still open. A standing OK to merge only helps if the merge step actually happens.
- Working rule: rules 9 and 10 (from the entries below) cover the release note and stalled checks. What I add to my own practice: under a standing OK, merging is part of finishing, so when a PR's checks pass I merge it in the same turn or say why not.

### 2026-12-22: a note about what the viewer knows, fixed as a note about how it looks
- What happened: Loutra said the clouds in the opening film should hide everything until we break through them. I made the cloud deck thicker, but the town still showed clearly from space seconds before the clouds closed over it, so Loutra had to raise it again.
- Why: I fixed the seconds Loutra named and didn't ask what a viewer has already seen by then.
- Working rule: rule 7 covers it (look through it as a first-time viewer). For film notes: before calling one done, play the shots before and after it and ask what the viewer already knows. `tools/film-check.js` now fails if the town can be seen from space.

### 2026-12-23: a tooltip that showed code
- What happened: the debt table's tooltip was a function, and cards expect text, so tapping it showed the code (PR 170). The journey bots caught it before it merged.
- Why: I checked the two scenes in screenshots, which never open a tooltip, and my own check read only the words on the card.
- Working rule: none: one-off. `tools/traces-check.js` now reads the tooltips too, and it fails on the old build.

### 2026-12-23: a check that stopped halfway looked like a pass
- What happened: the pop-up check stopped in the middle because a new invitation waited for a tap (PR 175). It ended with exit code 0 and no summary line, and I pushed without noticing. The checks on GitHub caught it.
- Why: I ran the check directly and glanced at its last line, instead of running it the way GitHub does.
- Working rule: none: one-off. `tools/popups-check.js` now fails when it stops before the end. Run checks through `tools/ci-check.sh`, which asks for the summary line.

### 2026-12-23: a gift check that failed one life in a hundred
- What happened: the gifts check (v72.24) stopped PR 183, which had not touched gifts. The money was right: an heir with a well-paid job pays the higher rate on part of the growth. The check's lower limit was too high.
- Why: the limit was typed as 4.3% a year because that fitted the lives I had seen, though the comment beside it said "up to 24% tax", which is 3.8%.
- Working rule: rule 5 covers it (a check on a limit builds the worst case). `tools/gift-check.js` now works the limit out from the rule book and has a case with every gain taxed at the higher rate.

### 2026-12-25: "Send all to Claude" told nobody
- What happened: the notebook's Send all (v71.07) wrote notes to the game's store and said "Claude has them", but nothing read the store unless asked, and Copy all handed over 27 notes Claude had read five days earlier (Loutra, 25 Dec).
- Why: "saved" was treated as "delivered"; nobody checked who is woken when the write lands, and no check covered the send flow.
- Working rule: none new (rule 3 covers a status that must match what really happened); `tools/notes-check.js` now fails when the button claims Claude was told without a comment going out, or a sent note goes again.

### 2026-12-25: a clean check that turned the pull request red
- What happened: `tools/leave-them-check.js` found no errors but printed "cards 450 / 450", and `tools/ci-check.sh` only reads lines that start with "games", so the step failed and the later ones never ran.
- Why: the new check was run by itself, never through the wrapper that the pull request uses.
- Working rule: none: one-off; `tools/README.md` now says to run a new check through the wrapper before pushing.

### 2026-12-26: a check that passed here and failed on the pull request
- What happened: `tools/family-groups-check.js` was clean alone, but on the slower machine a childhood scene opened by a timer came up after the plan and covered the buttons.
- Why: the check took dialogs away once, at the start, and was only run on a quiet machine.
- Working rule: none: one-off; the check now hides dialogs throughout. Before pushing a new browser check, run four copies of it at once: that showed the fault every time.
