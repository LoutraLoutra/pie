# The influencer council

A bench of eight lenses that widen and stress-test PIE's design ideas and review builds. Each lens draws on the published work of real thinkers, artists and game makers. It never speaks as them.
The full design, the research behind it and the costs are in the council doc (Claude Doc "PIE's influencer council"). Loutra agreed the design on 23 Dec 2026.

The council never decides. Loutra and Max make every call, and taste (fun, feeling, look, sound) stays human, as `INTENT.md` says.

## What lives here

- `lenses/`: one card per lens, plus the player seat and the showrunner. Each card is the lens's whole brief apart from the question.
- `records/`: one file per session, `YYYY-MM-DD-<topic>.md`, using `records/TEMPLATE.md`.

## Two kinds of session

1. **Reviewing and recommending.** Lenses look at real screens from a build (journey-bot screenshots, the golden path in `tools/GOLDEN-PATH.md`). For each moment: a 0 to 3 score, the one fix that matters most, and one way to make it richer.
2. **Inventing.** Lenses answer one sharp design question with three proposals each and one objection to the question.

## How a session runs

1. Loutra frames the question and its limits.
2. Loutra and Max each write one seed idea (or one thing that bugs them) first.
3. Pick 3 or 4 lenses that fit, plus the player seat.
4. Brief each lens with: the question, the seeds, `INTENT.md`, the relevant doc section or screenshots, and its card. Nothing else, so no lens anchors on another.
5. Each lens works alone, in parallel, on Sonnet 5.5.
6. Inventing only, optional: each lens sees the others' ideas without names, takes one further and attacks one.
7. The showrunner (Opus 5.5) reads everything last: ranks, links and questions, never blends; keeps the strongest dissent and one wild pick.
8. Loutra and Max pick, reject or park. Write the record. Picks go to a build thread as a brief.

## Rules

- Speak as "a designer steeped in X", never as X. No first-person impressions, above all of living people.
- Every proposal names the idea it grows from; one that names none is marked as the model's own.
- If several lenses return the same idea, the session failed; it is not agreement.
- AI can't hear sound or watch movement. Sound writes briefs and cue sheets; people judge.
- Reviewing lenses give checklists, fixes and ideas, never a verdict that something is beautiful.
- Give lenses one or two contact sheets (screens tiled into one image), not dozens of separate screenshots: in session 1, 28 images made a review cost ~760k tokens. Only picture-judging lenses (Look, Clear story) need images.
- A full three-generation transcript costs each lens about 100k tokens (session 4). Let one or two lenses read the whole game and give the others one life.
- To test what play alone gets across, have each lens write its blind answer to a file before it opens the design notes.
- At most twice a month, never the week before Max plays. Note the weekly usage % before and after, and write the real cost in the record.
- A session can be kept private to Loutra. Private sessions get no record here.
