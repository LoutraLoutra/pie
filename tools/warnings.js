// Ignored warnings: a bot warning may ship once. Seen in a second release, it needs a verdict.
// Usage: node tools/warnings.js <report.json> [more reports]            shows where each warning stands
//        node tools/warnings.js --release v71.85 <report.json> [...]     run by the release lead before publishing:
//             records the release in tools/warnings.json and exits 1 if a warning has been ignored
// Verdicts in tools/warnings.json: fix (gone by version "by"), accept (with "why" and "most", the highest count per game
// it may reach), drop (the check was wrong and has been changed). Added after v71.81 (docs/loops/ignored-warnings.md).
const fs=require('fs'),path=require('path');
const FILE=process.env.LEDGER||path.join(__dirname,'warnings.json');
// "text overlaps in card" and "text overlaps in plan" are one kind of warning.
const KINDS=['text overlaps','too much text in pop-ups','same pop-up again and again','text too small','faint text','screen jumped','hard word with no tooltip',"card doesn't fit","person doesn't fit",'pet written','the dead lend','diary names family','friend shares','child appears','page wider'];
const kind=k=>KINDS.find(x=>k.startsWith(x))||(k.startsWith('button ')?'button '+k.slice(7).split(':')[0]:null);
const num=v=>v.replace(/^v/,'').split('.').map(Number),after=(a,b)=>{const x=num(a),y=num(b);return x[0]-y[0]||x[1]-y[1]};
// What the reports hold: per kind, the most in any one game, and examples.
function tally(reports){const T={};for(const r of reports.flat())for(const[k,v]of Object.entries(r.issues||{})){const n=kind(k);if(!n)continue;const t=T[n]??={most:0,games:new Set(),ex:v.ex};t.games.add(r.tag);t[r.tag]=(t[r.tag]||0)+v.n;t.most=Math.max(t.most,t[r.tag])}return T}
// One line per warning. bad = it blocks a release.
function judge(T,L,ver){return Object.entries(T).map(([k,t])=>{const e=L[k]||{seen:[]},seen=[...new Set([...e.seen,...(ver?[ver]:[])])],many=seen.length>1;let bad=false,say;
  if(e.verdict==='accept')t.most>e.most?(bad=true,say=`accepted up to ${e.most} a game, now ${t.most}: look again`):say=`accepted: ${e.why}`;
  else if(e.verdict==='fix')ver&&after(ver,e.by)>=0?(bad=true,say=`was to be fixed by ${e.by}, still here`):say=`to be fixed by ${e.by}`;
  else if(e.verdict==='drop')bad=!!ver&&after(ver,e.by)>=0,say=`dropped in ${e.by} as a false alarm, but it is back`;
  else if(many)bad=!!ver,say='needs a verdict: fix, accept or drop';
  else say='new: may ship once';
  return{k,n:t.most,games:t.games.size,seen,bad,say,ex:String(t.ex).slice(0,120)}}).sort((a,b)=>b.bad-a.bad||b.n-a.n)}
const table=(R)=>R.length?`| Warning | Most in a game | Games | Releases seen | Where it stands |\n|---|---|---|---|---|\n`+R.map(r=>`| ${r.k} | ${r.n} | ${r.games} | ${r.seen.join(', ')||'none yet'} | ${r.bad?'**':''}${r.say}${r.bad?'**':''} |`).join('\n')+'\n':'No warnings.\n';
const ledger=()=>JSON.parse(fs.readFileSync(FILE,'utf8'));
module.exports={kind,tally,judge,table,ledger};
if(require.main===module){const a=process.argv.slice(2),i=a.indexOf('--release'),ver=i>=0?a.splice(i,2)[1]:null;
  if(!a.length||i>=0&&!/^v\d+\.\d+$/.test(ver||'')){console.error('usage: node tools/warnings.js [--release vNN.NN] report.json ...');process.exit(2)}
  const L=ledger(),R=judge(tally(a.map(f=>JSON.parse(fs.readFileSync(f,'utf8')))),L,ver);console.log(table(R));
  if(ver){R.forEach(r=>{(L[r.k]??={seen:[],verdict:null}).seen=r.seen});fs.writeFileSync(FILE,JSON.stringify(L,null,2)+'\n')}
  const bad=R.filter(r=>r.bad);console.log(bad.length?`${bad.length} ignored warning${bad.length>1?'s':''}: settle ${bad.map(r=>r.k).join(', ')} before publishing.`:'No ignored warnings.');process.exit(bad.length?1:0)}
