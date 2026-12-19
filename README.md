# PIE

PIE (Purpose, Income, Enjoyment) is a family board-game-style life sim that teaches personal finance through play, for ages 10 to 99.
Players guide meeples through whole lives, across up to three generations, in the fictional world of Hearthmere.
Money runs on Pie Coins with UK-like rules under the hood.

The playable prototype is a single HTML page (plus a home-scene script and two music files), published as a claude.ai artifact.

## Layout

| Path | What it is |
|---|---|
| `prototype/` | **The game.** `index.html` (everything), `home-scene.js` (living home scene), `sounds/` (keepsake music). These files are exactly what the live artifact serves. |
| `tools/` | Quick money audit (jsdom bots) and `ci-check.sh`, which turns its output into pass or fail. See `tools/README.md`. |
| `playtests/bots/` | Bot and lesson-visibility test plans, results and reports. |
| `playtests/human-runs/` | Exported recordings of human playthroughs. |
| `design/` | Supporting design material: living-home mock-ups, diary line bank, lore, trailer, art direction page, music generator scripts, Billy sprites, AI ways-of-working leads. |
| `docs/` | Records (e.g. archived scoring rules). |
| `INTENT.md` | Design intent: pillars, never-do list, what "done" means. Read first. |
| `CLAUDE.md` | Working rules for AI build sessions. |
| `.github/workflows/checks.yml` | Automatic checks on every pull request: money audit and bot smoke test. |

Not in the repo (kept in the project's shared folder): screenshots, generated music mp3s, Billy reference photos, uploads, and the old `index-v70.xx.html` archive.
Git history now replaces that archive.

## Play locally

Open `prototype/index.html` in a browser, or serve the folder (`npx serve prototype`).

## Live artifact

https://claude.ai/artifact/KJVXUPLBxv4Wto9HSSmkDz

It is published from `prototype/` with the artifacts `publish_files` tool (see `CLAUDE.md`).

## Version notes

Each version opens with a thank-you to Max and a short "what changed" summary in the game's Dev team report, including one thing taken off the screen or simplified.
