# The opening film

36 seconds, drawn live on a canvas: the island, number 42, the kitchen, the pie, Billy, PIE in steam, and out of the window. The game plays it with `prototype/js/28-film.js`; its last picture is the start screen (`prototype/js/23-window.js`).

- `site/film.js` is the film: camera, movement and timing. `draw(g, W, H, t)` paints any moment by itself.
- The drawings are SVG made by `world.js` (island), `house.js` (street and number 42), `kitchen.js`, `billy.js`, `scenes.js` (the family) and `crowd.js` (348 passers-by, no two alike). `lib.js` holds the shared shapes.
- `sound.py` mixes the sound. The music is a stand-in until the family ensemble is recorded.

To rebuild, from this folder (needs Playwright, Python with numpy, and ffmpeg for the sound):

1. `node bake.js site/art` paints the drawings into WebP layers. Add names to paint only some.
2. `python3 sound.py`, only if the sound changed.
3. `node pack.js`, then `(cd site && python3 -m http.server 8123)` and open it to watch the film on its own. `node sheet.js 960 540 out.jpg 3 1 8 15` makes a sheet of moments.
4. `python3 game.py ../../prototype/film` and `node start.js ../../prototype/film/start` put it into the game.
5. `node tools/film-check.js` from the top of the repo.

Before showing a scene to anyone, look through it as a first-time viewer and write down what seems odd. The checks find what we already know to look for; they missed the bodiless heads and the twins in the crowd.
