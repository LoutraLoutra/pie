# Quick money audit (run after any money change)

Setup once: `cd tools && npm install` (Node 18+).

Run from the repo root:

```
G=1 node tools/audit.js 3; G=3 node tools/audit3.js 3; node tools/auditE.js 1 | grep -iE "games|err"; node tools/rules.js | grep -E "^1 x|games"
```

- `tools/rules.js` checks the safety nets against the rules they mirror: test households (single renter, parent, carer, someone too ill to work, someone just under and at pension age) and the amounts GOV.UK's 2026/27 rates say they should get. Update its expected figures when the rates are uprated each April.
- `tools/pay-check.js` checks pay: the first figure in every job advert is what the money engine then pays, and nobody employed (partners too) earns less than the UK minimum wage for their age, even after a pay cut or a bad commission year. Its hourly rates are typed from GOV.UK, so update them each April. Added in v72.31; a few seconds.
- `tools/grad-pay-check.js` checks graduate pay: in 15 graduate jobs, plus doctors at three stages, an average worker earns close to real UK pay (ONS, NHS), a graduate earns at most 11% more than a non-graduate in the same job, and nobody is paid for a degree before finishing it. `SHOW=1` prints the comparison. Its UK figures are typed from ONS, so update them each autumn when the new pay survey comes out. Added in v72.67; a few seconds.
- `tools/rulebook-check.js` checks the rule book (`prototype/js/00-rulebook.js`): every UK figure has an official source, a tax year and a check date, and the best-known figures are not typed anywhere else. It warns, without failing, once a new tax year has started and the book has not been refreshed.
- `tools/inherit-check.js` checks an heir who dies before the person leaving them money: it stays out of the heir's estate and pays no tax there, goes to the heir's own children if the heir was the giver's child, and lapses otherwise. `tools/estate-guard.js` watches every handover in the three audits for the same thing. Added in v72.08.
- `tools/playtest-tools.js` checks the tools a human tester relies on: "Export this run" exports the game in progress (from the game or the title screen) and falls back to the last finished game only when there is none; Mira's "I'll manage on my own" lasts one game, and while she is off a header button says so and brings her back. Added in v71.35 after both slipped through to Loutra.
- `tools/ai-check.js` checks what happens when thinking machines take a job: the player gets a choice, each answer pays what its text says, redundancy pay lands, no job is lost twice in a turn, and the ticker's warning shows on every setting. Added in v71.80, when the event turned out to skip the choice and the redundancy pay.
- `tools/endless-check.js` checks endless mode's house prices: a new generation never rewrites the prices already lived through, prices stay under a ceiling, the family letter quotes the engine's own price, and the Crier names the right generation. It also checks that food only starts rising after generation 3, never falls back or passes its ceiling, and that the food line on screen is what the meeple is charged. Added after bots found homes at 90 years' pay by generation 8.
- `tools/decline-check.js` plays whole endless games and checks that, under unchanged rules, the pie shrinks for everyone: poorest first, richest last, until society breaks. It prints a table by generation; put it in every build report, and read it whenever a mechanic changes. If it fails, tune `COM` in `09-partners-world.js`, never a money rule. `PULL=gentle G=18` and `PULL=harsh` check the other settings (by hand, before a milestone). Asked for by Loutra on 22 Dec 2026; the reasoning is in `docs/endless-commons.md`.
- `tools/warnings.js` remembers the bots' warnings from release to release (`tools/warnings.json`) and stops a release when an old one has no decision. Added in v71.85; see `docs/loops/ignored-warnings.md`.
- `tools/popups-check.js` checks that repeated news folds into one recap line, that later claims and long job hunts follow the player's earlier answer, and that every Mira chat, claim card and hunt card fits in 120 words (`SHOW=1` prints the ones that don't). The hunt cards are tested at their longest: every job title is the longest in the game and every option is open. Since v72.29 it also plays the real turn loop to check that Mira's "Nothing new is due" never shows in a year with help owed. Added in v71.93.
- `tools/cc-check.js` (a few seconds) checks childcare: worked examples of the care week's bill against Coram's 2026 prices and the UK rules (free hours, the Nursery Top-up, Hearth Relief's 85% and its cap, the ◕100,000 line for either parent, clubs to 11), that a family never gets Relief childcare and the Top-up in the same year, that the plan's care week shows what the engine charges, that covering days cuts the right parent's pay, and that a grandparent's help ending hands the days to the nursery. Added in v72.38. Since v72.43 it also plans and plays the same year for eight households and compares the help each one counts on with the help it is paid.
- `tools/bk-check.js` checks bankruptcy: the moment comes before the recap and holds no slice numbers, only what was in the home is carried out, the home stays bare until the going-without years end, and later bankruptcies are told differently. Added in v71.82.
- `tools/scene-check.js` checks the small moving scenes (walk in the park, pony ride, a dog running across): no bare portrait, every face drawn on a body, and the dog's lead joining the meeple's hand to the collar. Added in v71.44 after the walk showed a floating head.
- `tools/legs-check.js` steps every moving pet through its stride in Chromium: legs joined to the body, four moving legs on a dog, and paws that go back at the speed of the ground. Added in v72.58 after Billy's legs came loose on his walk. The stride itself is `gaitAt()` in `17-extras.js`.
- `tools/story-facts.js` checks story lines against the game's own records: insurance cards against the money that really left, dreams about a cause against which cause got the coins, the will against the gifts, who the last words are for, that a pet that died and the pie drawn at big school each come back once, and that nobody with a partner, a child or a parent at home is said to eat alone. Since v72.52 also that a partner of five years or more comes back exactly once after a break-up. Added in v72.16; about 5 seconds.
- `tools/care-check.js` checks later-life care: the choice of where to live follows the fall in the same turn, each option costs what it says, the means test holds year by year (the house never counts for care at home), the right ending shows with and without a power of attorney, and no line claims a wish nobody made. It also checks that about 1 in 3 lives that reach 75 need care. Added in v72.18; a few seconds.
- `tools/once-check.js` (about 20 seconds, in a real browser) checks the invitations that come once: every scene, answer and generation fits a phone in 120 words with nothing broken; a crack stays inside the Relationships slice and the gap in the pie is untouched; "I haven't got it" never leaves a regret; every regret can come back and most can be mended; the money that moves is what the button said; and neither always saying yes nor always saying no beats looking at who is asking. Added in v72.39. Since v72.47 it also checks that an invitation never lands on top of two other big scenes in five years, or in the year a child of ten needs a school, and lets the friend's impression go first when there is a habit to show.
- `tools/normal-check.js` (about 10 seconds, in a real browser) checks what's normal around here: every way through the evenings at work and the party bags, in three generations, fits a phone in 120 words with nothing broken; the money that moves is what the card said; the children start from where the last life ended, and a town left alone creeps; always racing, always joining in and always going home all do worse than asking first; joining in is right in one life and wrong in another; computer families act in character and older saves still load. Added in v72.40.
- `tools/good-school-check.js` (about half a minute, in a real browser) checks the house by the good school: every way through in three generations, owning and renting, fits a phone in 120 words; a move costs exactly what the card said and staying costs nothing; paying and missing out stays rare but real; moving is right for a child who needs help reading and wrong for most others; asking around eases the line but never ends it; every child gets asked about a big school exactly once. `SHOTS=dir` saves a picture of each card. Added in v72.45.
- `tools/habit-check.js` (about a minute, in a real browser) checks the friend's impression of your habit: a habit is only seen after five years of it, never in debt or a tight year; "What happened to you?" is asked only when the habit doesn't fit what they wanted and that slice really is low; every card fits a phone in 120 words; the plan's slider moves by what the button said and nothing else touches money; "I'm fine, honestly" comes back, can be mended, and is called by its name; brushing it off or always loosening up does worse than listening. `SHOTS=folder` saves a picture of every card.
- `tools/jar-check.js` (about 20 seconds, in a real browser) checks the chipped jar: only a bill the Safety jar paid in full, or a lean spell it carried, leaves a tick; the jar reaches the heir after the death, empty, with every tick; no scene moves money or slices.
- `tools/old-saves.js` checks that saved games from the live build open in the new one with the same life in them (money, age, family, slices) and play on to the end. Collect saves on the old build with `SAVES=folder node tools/journey.js`, then `OLD=<old index.html> node tools/old-saves.js folder/*.json`. By hand, before each release. Added in v72.50; before that every release lead wrote their own.
- `tools/enough-check.js` (about half a minute, in a real browser) checks the number on the lid: every job, wish and answer in three generations fits a phone in 120 words; it only comes once the jar is really past the number, with no card debt, in work and on full weeks; the card shows whether the work is still alive for them; a shorter week, the course and the new pay are what the button said, and carrying on moves no money; no fixed answer does as well as noticing; the visit at seventy never remembers something that didn't happen; the next life remembers the lid. `SHOTS=folder` saves the cards. Added in v72.48.
- `tools/names-coats-check.js` (about 20 seconds, in a real browser) checks the baby's name and the coats-on supper: every name, both suppers and both answers at nine through three lives; the game's first name is gone everywhere once another is chosen; nobody living shares the new name; what a child was told comes back with their own baby; the two suppers never lead to the same scene; no scene moves money or slices or is taller than a phone. `SHOTS=folder` keeps a picture of each.
- `node tools/hall-check.js` (about 40 seconds, in a real browser) plays every answer about the key to the hall (`js/42-hall.js`) through three lives on a phone: each scene comes when it should and once, a hard year is said on the card, a fair no moves no slice, no scene moves money, ringing round usually works but not always, and the hall, the food bank and the debt table in later lives match what was left. `SHOTS=folder` keeps pictures.
- `node tools/pay-shown-check.js` (about 15 seconds, in a real browser) tries every answer of every event card and fails when one takes a tenth or more off this year's pay without saying so on the answer. `SAY=1` lists them.
- `node tools/panel-money-check.js` (a few seconds) compares the money panel's own sentences with the pots they speak of, and swaps the years to come to make sure no figure on the panel gives them away.
- `node tools/overpay-check.js` (about 10 seconds, in a real browser) checks the mortgage overpayment slider: what it promises (interest, charge, end age) against what `year()` then takes over 300 mortgages, the free 10% on a fixed rate, that no jar brings a surprise charge, and that it fits a phone. `SHOT=folder` keeps pictures.
- `node tools/at-stake-check.js` (about 10 seconds, in a real browser) checks the line at the bottom of an event and the pie and money behind it (`js/44-at-stake.js`): over 400 different years the figures are the plan's own and only a low slice is mentioned; it never advises, never changes the life or answers the question, and the sheet fits a phone and closes. `SAY=1` prints the lines.
- `tools/at-stake-probe.js` isn't run by itself. The checks of the story scenes load it, and it measures what every answer they play really moves. It fails them when an answer costs money or moves pay and the line doesn't mention money, when the line's figures are wrong, or when the line can mention a slice that no answer moves. `STAKES=1` in front of one of those checks prints the table.
- `node tools/pot-check.js` plays the neighbours' savings pot (`js/43-the-pot.js`) through two lives on a phone, with every answer: each route costs what its cards say (worked out from the ticks in the red book), no pot pays out more than went in, no slice moves, Theo isn't always helped and doesn't always pay it back, and what he owes reaches the next life once. `SHOTS=folder` keeps pictures, `WIDE=1` uses a desktop screen. About ten seconds.
- `node tools/handed-on-check.js` plays the tattoo, the harbour wall and the half-built boat (`js/41-handed-on.js`) through three lives on a phone, with every answer: the right one starts for the right life, an answer comes back later and changes what the next life finds, money moves only by what the card says, no slice moves, and nobody who has died is on the phone. `ONLY=tat|wall|boat` runs one story, `SHOTS=folder` keeps pictures. Under a minute.
- `tools/school-cost-check.js` checks "Move near a top school": buying and renting both cost the extra the card shows, the mortgage and the home rise together, a second move for secondary school costs again, and the tooltip's range holds the figure. Added in v72.36; a few seconds.
- `tools/traces-check.js` (about 2 seconds) checks past families and the free debt table: at most one trace a game, never the same family twice running, Hilda says only what happened to that family, every version within 120 words, pencil marks that don't overlap, and the 60 days worth exactly 60/365 of a year's card interest, once, with the plan screen saying the same.
- `tools/evidence-check.js` checks the three fixes from calibration report 3: calm from savings is full at six months of household costs (investments count half) and the next ◕200,000 adds nothing to any slice but Security while working; on "Let it grow" lifestyle can rise to 3% a year of money that can be spent, while Hold and Trim ignore wealth, and the plan's preview matches the engine; and the free-time point children take gives at least as much Purpose as learning, at every age. Added in v72.19; a few seconds.
- `tools/name-face.js` checks that a meeple's name matches their face: every given name is tagged a man's, a woman's or one that fits anyone (`FEMN`/`NEUT` in 02-rules.js, `MALE` is the rest), dealt meeples, partners, children and grandchildren get a face of the same sex, and hair follows the face's sex. Added in v71.38 after Gabe and Hugo were drawn with women's faces.

- Clean = "games N / N errors 0" and no "bad" lines (like "rich on relief" or "mortgage without home").
- "fortune #m" lines in audit3 are informational (known runaway estates), not failures.
- The scripts read `prototype/index.html` by default and inline the game's `js/` files (`tools/page.js`). Set `HTML=/path/to/index.html` to audit another copy.
- `home-scene.js` must sit next to index.html (jsdom loads it; errors are harmless if it's missing).

## Automatic checks

Every pull request runs the money audit and a bot smoke test on GitHub (`.github/workflows/checks.yml`).
`tools/ci-check.sh` wraps each audit command and fails on unfinished games, script errors or any "bad" line. `fortune #m` lines don't count as failures.

## Same-seed replay (for refactors)

`G=3 node tools/same-play.js 2` plays bot games with a fixed seed and prints a fingerprint of the whole game state per game. Run it on the old and the new build (`HTML=/path/to/old/index.html`): identical lines mean the change did not alter play.

`node tools/first-steps-check.js 3` plays the same meeple, luck and answers as a new player and as a returning one, up to 33, in a real browser: every question put off at 18 must still be asked, once, nothing may stay hidden at 28, the opening must stay clearly shorter, and the new player must not end up poorer. It also fails if Mira offers to look back on an old choice.

`node tools/setoff-check.js 2` checks the setting-off phase: it walks the five moments by tapping (at most 9 taps and 45 words a moment on a first game, 2 taps for a repeat player), sets off an heir, checks the three curated letters are valid cards, and every recipe card reads back to the same choices, the same card plays the same life whatever the browser's own dice do, the meeple's love and dread show when you meet them and the love comes back in play, and it prints scores by love and region (a quick sample, not a balance verdict).

## Good life check

`node tools/good-life-check.js` checks the six slices: worked examples of Security (3 months of essentials gives 30, a year 60, five years 90) and Freedom, that the bars on screen match the score, that Balanced is a plain average, that working the slices out never changes the meeple, and that a save from before v72.03 loads. It runs on every pull request. Added in v72.03 with the new slices (working rule 3).

## Journey bots (a player's whole game, in a real browser)

`node tools/journey.js 6` plays six three-generation games from the title screen to the end, in Chromium, tapping only what is on screen, alternating desktop and iPhone 13. Unlike the audits it runs without `__audit`, so it walks everything a playtester sees: the intro, Mira, moments, asks, the funeral, the heir meeting, autosave and reload. About a minute per game.

It checks for: script errors, stuck screens, buttons covered or off screen, broken text (NaN, undefined), text drawn on top of other text, the per-year money audit on the human's own path (`window.__chk`), a reload that loses the game, and the handover (funeral heading, heir's age and job, no baby from nowhere, first-turn order).

`FAMILY=2` gives every player two children of their own in each life (the story player always has them); the report lists them under "Families".

Players (`PERSONA=`, comma-separated; default all six in turn): `newbie` (new adult, follows suggestions), `kid` (a 10-year-old: quick taps, fun first), `saver` (money-savvy, plays for the score), `story` (people and moments over money), `spender` (impulsive), `explorer` (presses anything). Other settings: `TRAIL=1` (print every screen and dialog in order), `DEVICE=desktop|iphone`, `GENS=1|3`, `SEED=`, `RELOAD=0` (or turn numbers), `OUT=` (default `/tmp/journeys`: `report.md` plus a screenshot per issue).

Each run also writes two lists beside `report.md` (from `tools/screen-scan.js`): `show-not-tell.md`, the lines where the game explains, repeats, names a feeling or puts numbers on a big moment (read it with `tools/SHOW-NOT-TELL.md`); and `peaks.md`, every big emotional moment with its lead-up, what crowds it and whether it is called back later (read it with `tools/STORY-CHECK.md`). It warns about words with no tooltip (the glossary plus `tools/tip-words.json`) and fails on a tooltip that opens empty, broken or off the screen.

Setup: `cd tools && npm install && npx playwright install chromium`.

The `newbie` bot walks the golden path (`tools/GOLDEN-PATH.md`); re-check that file after every major rebuild.

When a human playtester finds a glitch the bots missed, log it in `tools/ESCAPES.md` and add the check that would have caught it.

## Natural lines

`node tools/lines.js` (a second) lists every sentence a player can read that nobody has read aloud yet, scene by scene, with speech marked. `SINCE=origin/main` lists what a branch adds, a file name reads a mock-up, `SPOKEN=1` keeps speech only, and `--release` fails while new lines are unread. It judges nothing itself: the reader's brief is `tools/NATURAL-LINES.md`. It covers branches the bots never reach, because it reads the source, not a game. Added after a mock-up's punchline felt unnatural to Loutra.

## First-year check

`node tools/first-year.js` sets every shock's chance to 1 for each meeple at 18 and fails if a job or tenancy shock (laid off, off sick, hours cut, landlord selling, rent rise) lands before a first year is lived. It also runs on every pull request.

## Diary check (the meeple's words agree with the screen)

`G=3 node tools/diary-check.js 2` plays bot games and reads every recap diary beside the screen. It fails when the diary's "covers about N%" differs from the Passive income engine panel, when a retired meeple writes about work, when one sentence turns up in more than 4 diaries of a game (`MAXREP=`), when the ghost meeple states its sum at the graveside, when a retired meeple's thought bubble talks about work or paydays, or when the farewell letter writes to a pet that has died or talks about what's left in a way the estate doesn't back up. It runs on every pull request. On v71.14 it found 72 problems in 2 games.

## Honest pull check

`node tools/handdown-check.js` (seconds) checks handed-down dreams: the farewell letter names the dreams a meeple never reached, the heir is offered them once and only after the death, saying no or not getting there costs nothing, and a dream that comes true says whose it was first. `journey.js` reports each letter under "Honest pull".

`node tools/pull-check.js 2` plays bot games and reads every recap. It fails when a recap has no open question while a turn is still to come, when the next recap doesn't answer it (or the answer disagrees with the game), when the ✦ card celebrates something that wasn't decided in an earlier turn, and on the story contradictions listed at the top of the file. `V=1` prints every question, answer and celebration, `SEED=` picks the games. `journey.js` checks the same in a real browser, and closes and reopens the game on a recap; its `report.md` lists them under "Honest pull".

## University money check

`node tools/uni-check.js 2` plays a gen-1 meeple's university years (with the v71.47 uni season's choices made at random) from each family start (easy, normal, hard), with shocks off, and fails if card debt grows while studying, a study year pays no living-costs loan, the student loan at graduation is far from the fees plus three years of living costs, or the meeple goes bankrupt before 25. Since v71.47 it also fails when a season beat is skipped, a graduate has no degree class, or a graduate has no job, no offers and no job hunt, and it prints the spread of degree classes and offers. It runs on every pull request. Added in v71.43 after Loutra's student went bankrupt on a credit card.

## Student loan repayment check

`node tools/sl-check.js 2` sends a gen-1 meeple to university, then repays the Kilnbury Plan (Plan 5) four ways from graduation to 45: just the 9%, ◕3,000 extra a year, half of each pay rise, and every spare coin, with shocks off. It fails on any money-audit line for the player's meeple, an extra repayment nobody chose, more extra than chosen, no extra ever paid, a loan still there at 40 after "every spare coin", or a student loan that comes out of the estate at death (Plan 5 is cancelled on death). It runs on every pull request. Added in v71.46 with the repayment rung and Mira's student loan chat.

`node tools/fnd-check.js 2` checks giving and foundations. Worked examples first: Giver's Lift (Gift Aid) relief of a fifth of the grossed-up gift only on income above ◕50,270 (a quarter above ◕125,140), the share of pay chosen, and a will gift of a tenth that cuts the Table Tithe on the rest to 36% (◕1m estate, ◕325,000 band: ◕100,000 to the cause, ◕207,000 Tithe). Then a gen-1 meeple, shocks off, answers Mira's giving chat (feed hungry children, a tenth of pay) and plays to 70. It fails if the chat never comes or doesn't set the cause, share and Giver's Lift; the plan has no giving slider; giving over the working years is far from a tenth of pay; the cause gets less than 125% of it; nobody the giving helped ever writes or comes back; the money audit reports the player's meeple; or the will gift at death isn't a tenth, isn't taxed at 36% or doesn't add up. It runs on every pull request. Added in v71.51.

## Dream prices check

`node tools/dream-costs.js` gives a meeple a partner with each "make room" dream (by the sea, study, café, band, the big job, fostering) and applies each answer. It fails when the icons on an answer (⏳ time, 💼 career, 📍 place, 🪙 coins) don't match what the game actually took, when "Not now" takes a price, when making room doesn't meet the dream or earn a favour, or when the taking-turns favour doesn't halve the next own-dream price. It runs on every pull request. Added in v71.52 with dreams that cost more than money (working rule 3: screen and engine read the same thing).

## Job hunt and safety nets check

`node tools/hunt-check.js 2` plays a gen-1 meeple's first five years four ways (little saved, ◕40k saved, chose not to sign on, a yes in the first round) with the letters forced, and checks the safety nets against UK rules: no new-style Jobseeker's without a work record, Hearth Relief (Universal Credit) while looking with little saved, none over the capital limit or when not claimed, and every "Relief stops" story line follows a start. It runs on every pull request.

`node tools/film-check.js` watches the opening film in a real browser (`SHOTS=dir` keeps pictures): it must play after one tap, skip at any moment, settle exactly onto the start screen, show nobody twice or without a body, use still pictures when motion is off, and never block the game.

`node tools/phone-start-check.js` (about 10 seconds) plays the first screens at iPhone size: what shows while the game loads, a game kept only in the account, every childhood picture with the longest words it can hold, no flash or stray tooltip between questions, and the film's clock and picture size. It can't measure how smooth a real iPhone feels, so try that by hand.

`node tools/ticker-check.js` (about 12 seconds) measures how fast the news ticker really moves, who gets which speed, and, on four iPhone shapes, whether any floating button (⚙, notes, "Skip to the end…", a pet's card, the settings sheet) lies under another. The rule for covered buttons is in `tools/covered.js`; the journey bots use it too, on every screen they check. `SHOTS=folder` keeps the pictures.

## Seed money letters check

`node tools/seed-check.js` (about 10 seconds) plays the letters that offer a grandparent's seed money: taken, kept, declined, brought forward by a first child, several gifts, the grandparent dying before the year or within seven years, and old saves. The Table Tithe is worked out a second time from the GOV.UK rules. It fails when a letter comes in the wrong year or from someone who has died, when money is created or lost, or when the letter runs over 120 words. `SHOW=1` prints the letters.

## Gifts to an heir check

`node tools/gift-check.js` (a few seconds) gives money to an heir at different ages in a steady 5% market, lives the giver's years and then the heir's, and works out what should be there. It fails when a gift arrives already grown (before v72.25 the same years counted twice), when the monthly "Gifts for my heirs" jar or a promise to a child never arrives, when tax on late gifts is lost, when a grandchild's Walled Garden grows twice, or when an old save keeps the wrong figures.

## Money names check

`node tools/names-check.js` (a few seconds) checks the Hearthmere names that spell UK acronyms (ISA, NI, UC and the rest). It fails when a retired name is back in the game's text, an old nickname is used outside the places people speak, the first use on a screen comes without its letters, a later one repeats them, or a tooltip doesn't give the real UK name.

## The first-time reader (on trial)

`SCREENS=1 node tools/journey.js 1` also saves every screen of the game whole, with what was tapped, and `node tools/readers.js <game>-screens.json <folder>` cuts it to the scenes and big moments (about 11,000 words), stopping at each trap. A fresh AI reader then says what it thinks is going on and what it wished it could do. Brief and trial results: `tools/READERS.md`.
