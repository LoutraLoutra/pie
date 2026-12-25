// What the bots have been through: every story scene, every event card and every part of the game's code, new or old.
// The list of scenes isn't typed anywhere. It is read from the game itself, so a new feature is on it the day it is built,
// and shows as never reached until a bot has met it in play.
//   scene  any table of scenes in js/ (const XS={id:(F,m)=>...}); counted when it opens for the player's own family, never for a computer family
//   card   every event card in CARDS; counted when the player sees it
//   code   every named function, by file (Chromium's own count)
// Used by journey.js (COVER=1) and reach.js. Results are kept in tools/reach.json; see tools/README.md, "Every feature, reached".
const fs=require('fs'),path=require('path');
// Tables that look like scenes: constants whose values are all functions of (F,m).
function tables(html){const dir=path.join(path.dirname(html),'js'),out={};
  for(const f of fs.readdirSync(dir).filter(f=>/^\d\d-.*\.js$/.test(f)).sort())for(const m of fs.readFileSync(path.join(dir,f),'utf8').matchAll(/^const ([A-Z]{2,}[A-Z0-9]*)=\{/gm))out[m[1]]=f;
  return out}
// Runs in the page before the game loads: once it has, wraps each scene so that opening it is noted.
function watch(names){window.addEventListener('load',()=>{const list=[];
  for(const n of names){let T;try{T=(0,eval)(n)}catch(e){continue}
    const k=Object.keys(T);if(k.length<2||!k.every(x=>typeof T[x]==='function'&&/^(async )?(\w+\s*)?\(?F\b/.test(T[x].toString())))continue;
    for(const id of k){list.push(n+'.'+id);const f=T[id];T[id]=function(F,...a){if(F&&F.human&&!window.__audit)window.__seen(n+'.'+id,F.m.name,F.m.age,Math.floor(S.ch/CPA)+1);return f.call(this,F,...a)}}}
  window.__sceneList=list})}
const all=()=>({scenes:window.__sceneList||[],cards:CARDS.filter(c=>!c.off).map(c=>c.id)});
// Chromium's count of which functions ran, added up over reloads and games. {file: {name@start: 1 or 0}}
function code(entries,into={}){for(const e of entries){const f=(e.url.match(/\/js\/(\d\d-.*\.js)$/)||[])[1];if(!f)continue;const T=into[f]??={};
  for(const fn of e.functions){if(!fn.functionName)continue;const r=fn.ranges[0],k=fn.functionName+'@'+r.startOffset;T[k]=Math.max(T[k]||0,r.count>0?1:0)}}return into}
const join=(a,b)=>{for(const f in b)for(const k in b[f])(a[f]??={})[k]=Math.max(a[f][k]||0,b[f][k]);return a};
// Tables that hold one caller's half of a scene, not a scene: they are met through the scene itself.
const PARTS=['KKA','KKR','KKB'];
module.exports={tables,watch,all,code,join,PARTS};
