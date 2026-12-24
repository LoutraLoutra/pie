# Working on PIE

Read `INTENT.md` first: it holds PIE's pillars, its never-do list and what "done" means. It wins over older notes.

## Source of truth
- `prototype/` in this repo's default branch is the source of truth for the game. The shared folder copy (`/mnt/project-files/pie-prototype/`) is a mirror for threads that have not switched yet.
- Bump the version string in `index.html` (`vNN.NN`) on every published change and add a "what changed" entry (thank Max; name one thing removed or simplified).

## Where the game code lives
- `prototype/index.html` holds the page, styles and markup. The game script is in `prototype/js/`, loaded in order by `<script src>` tags at the end of index.html:
  - `00-rulebook.js`: every UK money figure the game mirrors, with source, tax year and date checked. Loads first. Never type a UK rule figure anywhere else: use `UK.x` in sums, `ukn('x')` in words. Updating it: `docs/money-rules.md`.
  - `00-money.js`: the money engine (tax, pay, costs, pensions, ISAs, benefits, debts, the yearly `year()` loop, moving money, selling up).
  - `01-…` to `19-…`: the rest by topic (core helpers, rules, cards, dreams, plan, events, turns, recap, panels, scenes, save, plan UI, extras, jobs and Mira, start).
  - `20-notes.js`: the playtest notebook (📝 Notes / N key; notes in localStorage until "Send all" writes `runs/notes-<id>`).
  - `23-window.js`: the start screen, a window from the kitchen onto the island (saved games as lit houses, settings as places and things on the sill). `isleSVG()` draws the seven regions for other scenes.
  - `24-ticker.js`: the Crier news ticker along the bottom (whole-nation news only, never about the player's meeple, no money advice; settings in localStorage `pie-tk`). Anything new that floats in a corner must clear the ⚙ and the phone's notes button: run `tools/ticker-check.js`.
  - `25-trail.js`: the last dozen screens of the game in progress, saved once a turn as `runs/stop-<id>`, so we can see where people stop (read with `tools/stops.js`).
  - `26-good-life.js`: the two slices worked out from the meeple's life, Security and Freedom, whether a Health change is body or mind, and loading saves from before v72.03. It only reads money, never changes it.
  - `27-first-steps.js`: a new player's first life opens step by step (`S.first`): which parts of the plan wait, and when Mira asks what. A new plan section is hidden from new players until 28 unless its heading is added to `FIRSTP`. It also holds `FRESH`: for the next 3 games on each device a returning player gets everything a new player gets. Change `FRESH.id` when something big and new should be shown to everyone again.
  - `28-film.js`: plays the opening film (`film/film.js`, `film/art.js`, `sounds/intro-film.mp3`, fetched only when it plays; built in `design/intro-film`). Who sees it: `filmDue()` in `27-first-steps.js`. The start screen's pictures in `film/start/` are the film's last frame, so change them together.
  - `29-later-life.js`: later-life care: the "What would you want?" and "Where shall I live?" cards (`LCARDS`), the yearly care bill and means test (`careYear`), and round-the-clock care near the end with or without a power of attorney (`careEnd`). `m.cp` is where the meeple lives, `m.wish` what they asked for.
  - `30-seed-letters.js`: money a grandparent sets aside for a grandchild (`m.seed`, `m.seedL`) comes to their child as a letter while the grandparent is alive (`m.slet` in the next life). `seedEst()` works out the grandparent's estate again each time an answer changes it; check with `tools/seed-check.js`. Lives overlap, so money passed on arrives at the amount given, in the year it was given, never at its later value (`giftAt`, `heirJar` in `00-money.js`; `tools/gift-check.js`).
  - `31-first-mornings.js`: a new player's childhood scenes (birthday pie at seven, big school, the winter the boiler died) and the first morning that replaces "Meet your meeple" (`S.lived`). `fmScene()` plays several beats in one card. It also holds a new player's first turn, one question at a time (`fmPlan`: working, studying or both, then where to live), the first payslip (`fmSlip`) and Mira's three jars (`fmJarQ`). These set the same choices as the full plan. Part 3 is the years to 23: `fmYear` asks one dilemma (`fmDil`) and two free evenings (`FMEV`) a year, and `fmPips` turns the evenings into the usual free-time points (`tools/early-years-check.js`). Returning players and recipe cards keep the old page. The pie drawn at eleven comes back once at about sixty (`pieBack`); a pet that died does the same once a life (`petBack`, in 17). Both are checked in `tools/story-facts.js`. Check the rest with `tools/first-mornings-check.js`.
  - `32-past-traces.js`: families from earlier games on the device turning up in a new one, at most once a game (`F.trace`): the kitchen door and Hilda at number nine. Also the free debt table (Breathing Space): `m.brS` is used up by `year()`, and screens read it through `brCut()`. The album keeps each life's score, town and hard moments for it. Keep the two scenes out of the "what changed" notes: they are meant to be a surprise. Check: `tools/traces-check.js`.
  - `33-childcare.js`: childcare. The care week (`m.ccw`: paid days, who covers the rest, a grandparent's days) sets the year's bill (`ccBill`, in `costs()`), each parent's working days (`ccMeP`, `ptKF`) and the help: free hours, the Nursery Top-up (Tax-Free Childcare) or Hearth Relief's 85%, never both (`aid()` sets `m._ccR`). Prices and rules are in the rule book. Its moments: `PTCARD` (in 09), `SOLOCARD`, `GRANCARD`, `CLIFFCARD`. Check: `tools/cc-check.js`.
  - `34-once.js`: invitations that come once, and the regrets they can leave. `m.once` is the shared memory of who asked, what the meeple said and who went (`onAdd`, `onGet`, `onRegrets`, `onOpen`, `onPals`); any new dilemma should write to it and read from it, so a choice can come back through the same person. `onDue` says which scene is due, `ONS` holds the scenes, `onYear` runs one in the yearly loop (computer families answer in character). A regret is drawn as a crack inside the Relationships slice only (`onCrack`); the gap in the pie is never touched. `onThings` is what stays in the home. Every kind of big scene (`m.onN` and `m.nmN`) counts towards two in five years, so a new kind must be counted there too. Check with `tools/once-check.js`.
  - `35-normal.js`: what's normal around here: the hour people go home from work, and what goes in a party bag. `S.nm` is the town's hidden measure, moved on by `nmTown()` at each new generation; `F.nm` is what the family remembers (who started the board, the child with tummy aches), `m.nm` where this life has got to. Scenes are chains of cards in `NMS`, run by `nmYear` after `onYear`. Norms change chances, time and feelings, never a price or a tax. In some lives joining in is the wrong call (`nmHard`, `nmKeen`) and the card must hold a clue. No card names the pattern. Check: `tools/normal-check.js`.
  - `36-good-school.js`: choosing a secondary school, as a story over three years (`LNS`, run by `nmYear` through `lnDue`), for players only; computer families keep the `sch2` card, and so does a child of ten the story missed (`lnWaits`). The extra price is always `catchEx()` (7%). What moves is the line, `S.nm.line`, and the talk at the gate, `S.nm.say`; both pass on. Paying and missing out must stay rare (`lnDraw`). `F.nm.ln` is what the family remembers. Check: `tools/good-school-check.js`.
  - `37-habit.js`: your habit gets a face. `hfKind()` reads each year's plan and spending (saving, long hours, out every Saturday; a tight year counts as nothing), `hfHabit()` calls it a habit after five years of it, and at about thirty the best friend puts on the meeple's coat and does an impression (`HFS`: `chip`, `face`, `need`, `draw`, `last`; run by `hfYear` after `nmYear`, sharing their limits). The friend asks "What happened to you?" only when the habit doesn't fit what the meeple wanted at eighteen AND that slice is low (`hfClash`). Careful play is never punished with bad luck. Brushing the friend off is a crack in `m.once` ('face') that a child's drawing can mend. `F.hf.coat` hands the coat down. Check: `tools/habit-check.js`.
  - `38-jar.js`: Mum's chipped jar, handed down. `m.jar` holds the ticks inside the lid: one for each bill the Safety jar paid in full (`jrTick`, from `bump()`) or bad patch without pay it carried (`jrDraw`, from `year()`). `jrPass` (in `mkHeir`) hands it on empty, and it arrives after the parent's death (`JRS.come`, run by `jrYear` before the other yearly scenes, sharing their limits). It only reads money; no tick may ever change a slice or a score. A number written on the top of it (`39-enough.js`) stays with it as `m.jar.top`; later lives write theirs on their own jar. The jar is for players' families only. Check: `tools/jar-check.js`.
  - `39-enough.js`: "Enough?". In their twenties somebody makes the meeple write a number on the lid of the jar (`m.en`, `enNum`). When the jar passes it, at 38 to 48, somebody reads it out: carry on, a shorter week (the plan's Easy-going) or start again at the bottom of something they'd love (`retrainTo` in 06). Whether the job is still alive for them (`enLit`: job love, Purpose, hours) decides which answer suits, and the card must always show it. It comes back two or three years later and through a grown-up child at about seventy. `F.lid` is what the next life remembers of it. Run by `enYear` after `hfYear`, sharing their limits; invitations wait for it (`enReady`). Check: `tools/enough-check.js`.
  - `40-names-coats.js`: the baby's name and supper with your coats on. The game picks a baby's first name as before (`newKid`); `ncName`, called from `drainMo` before the birth card, lets the player name the first baby of each life after somebody in the family tree or after nobody, and `ncRe` puts the new name wherever the old one had got to. `k.nk` (`m.nk` once that child is the meeple) holds who the name came from and what the child was told about them at about nine; it comes back when their own baby arrives, and `ncGrand` names the grandchild in the last life. `F.nc.coat` is the answer at twelve, or in their twenties for a player who skipped the childhood: 1 the family eats in its coats, 0 it doesn't. Gran's death (`ncGone`), a phone call (`ring`, heard from the other end in the next life as `rung`) and the wake before the jar (`ncWake`) read it. It never moves money, a slice or a score, a new name is never the lesser choice, and no line may call the supper a tradition. Run by `ncYear` after `jrYear`, sharing the two-in-five-years limit. Check: `tools/names-coats-check.js`.
  - `41-handed-on.js`: the one small thing each family hands on besides the baby's name: a tattoo that was meant to be a tern, a place on the harbour wall, or a boat with one plank to go. Fetching your coat at twelve makes it the supper instead (`F.nc.coat`, 40), and `hlDue` picks from the rest by how the life goes. `F.hl` holds which one, who started it and every answer; the next two lives read it. Run by `hlYear` before the jar, sharing the big-scene limits (`HLNOW` may be the third in five years), and by `hlBaby` from `drainMo` before a birth. No slice or score moves, and only the boat moves money, exactly as its card says. Never let a family have two, and never call it a tradition on screen. Check: `tools/handed-on-check.js`.
  - `99-boot.js`: every statement that runs while the page loads (wiring, wrappers, data tables built from other values, the first render), in its original order. It must load last.
  - `tips.js`: tooltips, after the game. Hearthmere's money names spell their UK acronym (Island Seed Account = ISA). Write the full name in game text: the first use on each screen gets its letters by itself, later ones can be just "ISA". Plain tooltips (`data-tip`) need the letters typed in. The old names (Walled Garden, Table Tithe, Tithe Office, relief) are for speech, letters and the Crier only. Check: `tools/names-check.js`.
- All files share one global scope. Files 00-19 hold only function declarations and plain data (literals, arrow functions), so a function can live in any of them. Anything that runs at load goes in `99-boot.js`, after what it uses.
- Syntax check: `for f in prototype/js/*.js; do node --check $f; done`.
- After a refactor, prove nothing changed: `G=3 node tools/same-play.js 2` on the old and new build (set `HTML=`) must print the same fingerprints.

## Workflow for a build
1. Work on a branch (`claude/<topic>`), never directly on the default branch.
2. Make the change in `prototype/`.
3. If money logic changed, run the quick audit locally (`tools/README.md`). The same audit and a bot smoke test also run automatically on every pull request (`.github/workflows/checks.yml`). Both must pass before merging or publishing.
   If it adds story lines or a mock-up, read them aloud first with `node tools/lines.js` (`tools/NATURAL-LINES.md`).
4. Commit with a message that starts with the version, e.g. `v70.46: ...`, open a PR and merge it (or have Loutra merge it).
5. Publish the merged `prototype/` to the live artifact (below).
6. Mirror `prototype/index.html`, `prototype/home-scene.js` and `prototype/js/` to `/mnt/project-files/pie-prototype/` while other threads still read from there.

## Publishing to the live artifact
- Artifact: https://claude.ai/artifact/KJVXUPLBxv4Wto9HSSmkDz (multi-file: `index.html`, `home-scene.js`, `sounds/keepsake-funeral.mp3`, `sounds/keepsake-life.mp3`).
- Call `get_artifact` for the live `version`, then `publish_files` with that slug and `base_version`, mode patch, files:
  - `index.html` from `<repo>/prototype/index.html`
  - `home-scene.js` from `<repo>/prototype/home-scene.js`
  - every changed file in `prototype/film/` (served as `film/...`)
  - every changed file in `prototype/js/`, served as `js/<name>.js`
  - only add the `sounds/` files if they changed.
- Check the published sha256s (`list_files`) match `sha256sum prototype/index.html prototype/js/*.js`.
- Before publishing, run the journey bots on main and then `node tools/warnings.js --release vNN.NN <OUT>/report.json`. If it finds an ignored warning, settle it first (`docs/loops/ignored-warnings.md`), and commit the updated `tools/warnings.json`.
- Then `node tools/lines.js --release`: every new story line must have been read aloud once (`tools/NATURAL-LINES.md`). Settle the flags, run it with `--read vNN.NN`, and commit `tools/lines-read.json`.
- Never publish from a branch that has not been merged, so the live game and the default branch stay the same.
- Before the release report: list the PRs merged since the last release (`gh api "repos/LoutraLoutra/pie/pulls?state=closed&base=main&sort=updated&direction=desc&per_page=100"`, keep those with `merged_at` after the last release) and the open PRs (`state=open`). Every feature named in the "what changed" notes or the report must match a merged PR; every open PR that was meant for the batch is listed in the report as "not in this release". A reserved version number is not a shipped feature.

## Rules that matter most
- Money logic must add up year by year and stay grounded in current UK rules (fiction on screen, real figures under the hood). Never tune balance by bending money mechanics.
- Full playtests (sims, strategy search) only at major milestones, after checking with Loutra.

## Double loops
When something slips through, fix it and also fix the process that let it through. Log it in `docs/loops/` (see its README) in the same PR as the fix:
- a money bug a human found: `money-audit-misses.md`, plus a new audit rule that fails on the old build;
- a complaint that comes back from playtest notes: `screen-patterns.md`, plus a screen rule;
- a money lesson a player missed: `missed-lessons.md`, plus a bot check of what is on screen;
- Loutra reversing a call: `reversals.md`, and propose the `INTENT.md` change;
- a bot warning seen in a second release: `ignored-warnings.md` (fix, accept with Loutra's yes, or drop the check);
- before a person plays a build: `bot-predictions.md` (brief in `tools/PREDICT.md`);
- two games stopping in the same place: `where-players-stop.md`;
- your own mistake: `claude-slips.md`, and a working rule below.
Each log has a guard against gaming its own score. Success means humans stop meeting the problem, not a shorter log.
If a loop starts causing more problems than it solves (busywork, rules that block good changes, noisy checks, gamed numbers), tell Loutra straight away so it can be reviewed, and say which loop and why.

## Working rules (from Claude's slips, at most 10)
1. Check the code before proposing a change (grep for the feature first).
2. Reserve a version number up front when another thread is building.
3. A status shown on screen and the money engine must read the same flag; add a check that fails when they disagree.
4. Before calling code dead or broken, read the whole statement around it, not a cut-off search line.
5. A check on a limit (words, size, money) must build the worst case, not measure a random draw.
6. Join checks and the push with `&&`, so a failed check stops the push; after a merge, read the diff against main first.
7. Before showing a scene or screen to a person, look through it as a first-time viewer and list what seems odd; checks only find what we already know to look for.
8. Every waiting state (looking for work, renting, single) needs a way out that happens at real-world rates, and a check of how many lives stay in it.
9. A release report names only what a merged PR shipped: check each feature against the merged PRs, and list every open PR that was meant for the batch as not in it.
10. After opening or pushing a PR, confirm its checks have started; no check run within a few minutes means a conflict, so merge main.
