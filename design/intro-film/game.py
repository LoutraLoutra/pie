# Puts the finished film into the game: one lazy script with its own scope, the pictures, the sound, and the start screen's own pieces
import re,json,os,shutil,sys
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
f=open('site/film.js').read(); l=open('site/layers.js').read()   # site/film.js is the film itself: edit it there
for a,b in [("'data:image/webp;base64,' + ART[k]","'data:image/webp;base64,' + window.PIEFILMART[k]")]:
    assert a in f; f=f.replace(a,b,1)
open(out+'/film.js','w').write("""/* PIE's opening film (about a minute), drawn live. Built by design/intro-film (see its README), so change it there.
   Loaded only when the film is about to play, by js/28-film.js. Everything lives inside this one function: nothing leaks into the game. */
window.PIEFILM = (() => {
"""+l+f+"""
/* the pictures are large once unpacked, so hand the memory back when the film is over */
const unload = () => { for (const k in IMG) { IMG[k].close?.(); delete IMG[k]; } window.PIEFILMART = null; BALLS.length = 0; BUF.width = BUF.height = 1; };
/* where the last picture sits on a W by H screen: pixels per unit, and the point in the middle. The start screen is 1600 units wide */
const fit = (W, H) => { const p = clamp((1.5 - W / H) / .9), vis = 1600 * lerp(1, .9, p); return { z: Math.max(W / vis, p ? 0 : H / (vis * 9 / 16)), x: 800, y: 450 }; };
return { fit, LEN: FILM, SEAM, PASS, filmAt, load: loadArt, unload, draw, OPT, depth: DEPTH, cast: CAST, passer };
})();
""")
a=open('site/art.js').read(); open(out+'/art.js','w').write(a.replace('const ART=','window.PIEFILMART=',1))
shutil.copy('st.mp3',out+'/../sounds/intro-film.mp3')
