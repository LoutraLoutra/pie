# Quick money audit (run after any money change)

Setup once: `cd tools && npm install` (Node 18+).

Run from the repo root:

```
G=1 node tools/audit.js 3; G=3 node tools/audit3.js 3; node tools/auditE.js 1 | grep -iE "games|err"
```

- Clean = "games N / N errors 0" and no "bad" lines (like "rich on relief" or "mortgage without home").
- "fortune #m" lines in audit3 are informational (known runaway estates), not failures.
- The scripts read `prototype/index.html` by default and inline the game's `js/` files (`tools/page.js`). Set `HTML=/path/to/index.html` to audit another copy.
- `home-scene.js` must sit next to index.html (jsdom loads it; errors are harmless if it's missing).

## Automatic checks

Every pull request runs the money audit and a bot smoke test on GitHub (`.github/workflows/checks.yml`).
`tools/ci-check.sh` wraps each audit command and fails on unfinished games, script errors or any "bad" line. `fortune #m` lines don't count as failures.

## Same-seed replay (for refactors)

`G=3 node tools/same-play.js 2` plays bot games with a fixed seed and prints a fingerprint of the whole game state per game. Run it on the old and the new build (`HTML=/path/to/old/index.html`): identical lines mean the change did not alter play.

## Diary check (the meeple's words agree with the screen)

`G=3 node tools/diary-check.js 2` plays bot games and reads every recap diary beside the screen. It fails when the diary's "covers about N%" differs from the Passive income engine panel, when a retired meeple writes about work, when one sentence turns up in more than 4 diaries of a game (`MAXREP=`), when the ghost meeple states its sum at the graveside, when a retired meeple's thought bubble talks about work or paydays, or when the farewell letter writes to a pet that has died or talks about what's left in a way the estate doesn't back up. It runs on every pull request. On v71.14 it found 72 problems in 2 games.
