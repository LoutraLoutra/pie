// Where players stop: reads the games people left unfinished and lists the last screens of each.
// Usage: node tools/stops.js <runs.json> [days]    runs.json = the live game's `runs` collection saved with db_list (as_file)
// A game counts as stopped when it isn't finished and nobody has touched it for `days` (default 3).
// NOW=<ISO date> fixes the clock for tests. The loop: docs/loops/where-players-stop.md
const fs=require('fs');
// db_list files hold {id,data} per line or in one list, sometimes with other lines around them
function docs(txt){const out=[],take=x=>{if(Array.isArray(x))x.forEach(take);else if(x&&typeof x==='object'){if(x.data&&x.data.type)out.push({id:x.id,...x.data});else if(x.type&&x.steps)out.push(x);else for(const k of['docs','documents','items'])if(Array.isArray(x[k]))take(x[k])}};
  try{take(JSON.parse(txt))}catch(e){txt.split('\n').forEach(l=>{try{take(JSON.parse(l))}catch(e){}})}return out}
function stops(all,days=3,now=Date.now()){return all.filter(d=>d.type==='stop'&&!d.done&&now-Date.parse(d.at)>days*864e5).map(d=>({...d,steps:JSON.parse(d.steps||'[]')})).sort((a,b)=>a.at<b.at?1:-1)}
// the game's own name for the stock-market question is "crash", which read like a software crash (23 Dec). Real faults are not in the trail
const NAMES={crash:'stock-market fall question (hold or sell)'},nm=s=>NAMES[s.p]||s.p;
const say=s=>`${nm(s)} at ${s.a}${s.t?` "${s.t}"`:''}${s.n>1?` (${s.n} ${s.t?'times':'taps'})`:''}${s.k?`, then ${s.k} tap${s.k>1?'s':''} on it or the screen behind`:''}`;
function report(all,days,now){const T=all.filter(d=>d.type==='stop'),L=stops(all,days,now),by={};L.forEach(d=>{const l=d.steps[d.steps.length-1]||{},k=`gen ${d.gen}, ${l.t||(l.p?nm(l):'?')}`;by[k]=(by[k]||0)+1});
  return`# Where players stop\n\n${T.length} games started, ${T.filter(d=>d.done).length} finished, ${L.length} stopped, ${T.length-L.length-T.filter(d=>d.done).length} still going.\n\n`+(L.length?`## Last screen\n\n${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`- ${n} x ${k}`).join('\n')}\n\n## Each game\n\n${L.map(d=>`### ${d.at.slice(0,10)}, ${d.v}, generation ${d.gen}, age ${d.age}, ${d.mins} minutes in${d.phone?', on a phone':''}\n${d.steps.slice(-6).map(s=>'- '+say(s)).join('\n')}`).join('\n\n')}\n`:'')}
module.exports={docs,stops,report};
if(require.main===module){const f=process.argv[2];if(!f){console.error('usage: node tools/stops.js runs.json [days]');process.exit(2)}console.log(report(docs(fs.readFileSync(f,'utf8')),+process.argv[3]||3,process.env.NOW?Date.parse(process.env.NOW):Date.now()))}
