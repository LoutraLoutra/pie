# PIE: design intent

Read this before any build. It says what PIE is for, what must always be true, and what "done" means.
Detailed decisions live in the project's memory notes and design docs; this file wins where they disagree, and Loutra edits it.

## What PIE is

PIE (Purpose, Income, Enjoyment) is a life sim, played like a family board game, for ages 10 to 99.
Players guide meeples through whole lives, across three generations by default, in the fictional world of Hearthmere.
Its aim: give players an intuitive, felt sense of the personal-finance ideas people most often ignore at great cost (compounding, starting early, safety nets, insurance, debt, tax wrappers, inheritance), and show that money serves a good life rather than being the point of it.

PIE is also how Loutra and Max learn to work well with frontier AI on a complex project.

## Pillars

1. **Lives, not spreadsheets.** Meeples should feel real. Show the feeling first and the numbers one beat later. Births, deaths and dreams are moments, not statistics. Show, don't tell: let the player see it happen before anyone explains it, and explain a thing once, not every turn.
2. **Credible money.** Every figure adds up year by year. Money rules mirror current UK rules (tax, NI, ISAs, pensions, benefits, housing, inheritance) unless Loutra says otherwise. Grounded in real evidence, deviating as little as possible.
3. **Win-win, not a race.** Rules, not villains, shape outcomes. Old Stoker (the Moloch pressure) is felt but never named or flagged.
4. **Fiction on screen, reality underneath.** Hearthmere names and Pie Coins (◕) on screen; real UK terms only in tooltips.
5. **Simple to mastery.** Features grow from simple skills to mastery and unlock on mastery or on pain the player couldn't avoid.
6. **Big choices come back through a person.** A big choice comes back years later through a person, not a score. For every new dilemma, ask who it will come back through, and when.
7. **Less on screen.** Keep a feature only if its play or teaching value is worth the clutter. Each version names one thing taken off the screen or simplified.

## The pie

Six scored slices: Security, Health, Relationships, Purpose, Freedom and Fun. The score is their plain average over a life; a values choice counts one of them double.

- **Security**, the floor under you: if things go wrong, are the essentials safe? Money in easy reach (never the home) against a home, food and energy, counted in months if a pay packet stopped. A partner's pay counts.
- **Health**: body and mind together. A change says which one it came from.
- **Relationships**: people and pets the meeple knows.
- **Purpose**: the meaning the meeple feels.
- **Freedom**, the doors open to you: could they choose a different life? A home nobody can make them leave, money to spare after the basics, time, work they would choose and could leave, and an open future. Debt and other traps only take away. It should be hard to earn. The children's prospects can add to it; having children never takes from it directly.
- **Fun**: enjoying the days.

Money is a means, not an end. Wealth and the passive income engine are never scored; the engine stays on screen as a gauge because it feeds Security and Freedom.
Each slice has one picture of home, used in its tooltips: Security the floor, Health the walls, Relationships the table, Purpose the light in the window, Freedom the doors, Fun the music in the kitchen.
A hidden seventh slice counts what was given to strangers. It is never scored, labelled or explained on screen.
Every slice compounds and passes on to the next generation. Fixed 30 and 60 lines on each slice are a memorable yardstick.

## Never

- Never tune balance by bending money mechanics ("hands on the scales"). Fix balance by other means.
- Never make a run-defining choice for the player (what to apply for, what to study, whether to claim support). Offer the choice with honest odds; a default is only for when the player hands over control.
- Never let a money state be impossible (rich on relief, a mortgage without a home, money lost at death).
- Never make lessons preachy. Diary and letter lines stay subtle.
- Never copy another game. Easter eggs are homages only.
- Never act on parked ideas until Loutra says so.
- Meeples keep the meeple shape, are diverse, and sad faces look sad, not angry. A meeple's name and face agree (a man's name, a man's face); names that fit anyone keep the face they were dealt.

## What "done" means for a change

A change is done when all of these hold:

1. **The checks pass.** The money audit and bot smoke test pass on the pull request (`.github/workflows/checks.yml`).
2. **It's visible.** The player can actually see the new moment or number on screen, not just have it trigger. Check with a screenshot.
3. **The notes are written.** The version is bumped and the "what changed" note thanks Max and names one thing removed or simplified.
4. **It matches the intent.** It fits the pillars above. When unsure about taste, tone or teaching value, ask Loutra and offer 2 to 4 options.

## How we learn from misses

When a problem reaches a human, we fix it and ask why our process let it through, then change the process (a new audit rule, screen rule, bot check or working rule).
When Loutra reverses a decision, the reason is logged and, if it is a lasting principle, written into this file.
Logs live in `docs/loops/`. A loop succeeds when humans stop meeting the problem, never when its log gets shorter.

## What stays human

Loutra and Max decide on fun, feeling, tone, look and sound, teaching value, and which ideas graduate.
They also play each milestone build.
Agents own whatever a test can check.
Full playtests (sims, strategy search, guardrails) run only at major milestones, after checking with Loutra, and end with a report.
