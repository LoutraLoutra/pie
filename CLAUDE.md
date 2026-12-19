# Working on PIE

Read `INTENT.md` first: it holds PIE's pillars, its never-do list and what "done" means. It wins over older notes.

## Source of truth
- `prototype/` in this repo's default branch is the source of truth for the game. The shared folder copy (`/mnt/project-files/pie-prototype/`) is a mirror for threads that have not switched yet.
- Bump the version string in `index.html` (`vNN.NN`) on every published change and add a "what changed" entry (thank Max; name one thing removed or simplified).

## Workflow for a build
1. Work on a branch (`claude/<topic>`), never directly on the default branch.
2. Make the change in `prototype/`.
3. If money logic changed, run the quick audit locally (`tools/README.md`). The same audit and a bot smoke test also run automatically on every pull request (`.github/workflows/checks.yml`). Both must pass before merging or publishing.
4. Commit with a message that starts with the version, e.g. `v70.46: ...`, open a PR and merge it (or have Loutra merge it).
5. Publish the merged `prototype/` to the live artifact (below).
6. Mirror `prototype/index.html` and `prototype/home-scene.js` to `/mnt/project-files/pie-prototype/` while other threads still read from there.

## Publishing to the live artifact
- Artifact: https://claude.ai/artifact/KJVXUPLBxv4Wto9HSSmkDz (multi-file: `index.html`, `home-scene.js`, `sounds/keepsake-funeral.mp3`, `sounds/keepsake-life.mp3`).
- Call `get_artifact` for the live `version`, then `publish_files` with that slug and `base_version`, mode patch, files:
  - `index.html` from `<repo>/prototype/index.html`
  - `home-scene.js` from `<repo>/prototype/home-scene.js`
  - only add the `sounds/` files if they changed.
- Check the published sha256 (`list_files`) matches `sha256sum prototype/index.html`.
- Never publish from a branch that has not been merged, so the live game and the default branch stay the same.

## Rules that matter most
- Money logic must add up year by year and stay grounded in current UK rules (fiction on screen, real figures under the hood). Never tune balance by bending money mechanics.
- Full playtests (sims, strategy search) only at major milestones, after checking with Loutra.
