// Rule book check: every UK money figure has an official source, a tax year and a check date,
// and the best-known figures are typed only in prototype/js/00-rulebook.js, never again in the
// sums or the words. Prints "N x bad rule book: ..." for each problem, so tools/ci-check.sh fails on it.
// Once a new tax year has started it warns that the April refresh is due, but does not fail:
// a fix that unblocks play must still be able to go out.
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(path.dirname(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),'js');
const bad=[];let B={};
try{B=vm.runInNewContext(fs.readFileSync(path.join(dir,'00-rulebook.js'),'utf8')+';({RULEBOOK,RULESRC,RULEGAPS,UK,RULELAW:typeof RULELAW==="undefined"?{}:RULELAW})')}catch(e){bad.push('cannot read the rule book: '+e.message)}
const R=B.RULEBOOK||{},SRC=B.RULESRC||{};
const OFFICIAL=/^https:\/\/www\.(gov\.uk|legislation\.gov\.uk|ons\.gov\.uk)\//;
for(const k in R){const e=R[k],u=SRC[e.s];
  if(!e.n)bad.push(`${k} has no name`);
  if(!Number.isFinite(e.v))bad.push(`${k} has no figure`);
  if(!u)bad.push(`${k} has no source`);
  else if(!e.est&&!OFFICIAL.test(u))bad.push(`${k} is not from an official source (mark it est:1 if no official figure exists)`);
  if(!/^\d{4}\/\d\d$/.test(e.y||''))bad.push(`${k} has no tax year`);
  if(!/^\d{4}-\d\d-\d\d$/.test(e.c||'')||new Date(e.c)>new Date(Date.now()+864e5))bad.push(`${k} has no valid check date`);
  if(e.next&&!(Number.isFinite(e.next.v)&&e.next.from&&e.next.st))bad.push(`${k} has a coming change without a figure, date or status`)}
// rules with no figure: words, an official source and a check date
const W=B.RULELAW||{};
for(const k in W){const e=W[k];if(!e.n)bad.push(`${k} has no words`);if(!OFFICIAL.test(SRC[e.s]||''))bad.push(`${k} has no official source`);if(!/^\d{4}-\d\d-\d\d$/.test(e.c||''))bad.push(`${k} has no valid check date`)}
for(const s in SRC)if(![...Object.values(R),...Object.values(W)].some(e=>e.s===s))bad.push(`source ${s} is not used by any rule`);
for(const[t,k]of B.RULEGAPS||[])if(k&&!R[k])bad.push(`known gap names a missing rule: ${k}`);
// figures distinctive enough to search for; round ones (20,000 or 3,000) also mean other things in the game
const KNOWN=['pa','basic','hi','add','lsa','nrb','rnrb','cHi','cLo','fee','mlA','mlH','uc','ucY','ucC','ucYC','ucK','ucH','ucR','waL','waH','capF','capS','pcS','pcC','ca','caE','capE','lel','ni3','cb1'];
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='00-rulebook.js')){
  let s=strip(fs.readFileSync(path.join(dir,f),'utf8'));
  if(f==='19-start.js')s=s.replace(/<li>.*<\/li>/g,'');// the "what changed" history keeps its old figures
  for(const k of KNOWN){if(!R[k])continue;const v=B.UK[k],c=v.toLocaleString('en-GB');
    if(new RegExp(`(?<![\\w.,#])(?:${v}|${c})(?![\\w]|[.,]\\d)`).test(s))bad.push(`${f} types ${c} (${R[k].n}) instead of reading UK.${k}`)}}
const est=Object.values(R).filter(e=>e.est).length;
console.log(`${Object.keys(R).length} rules, ${est} marked as estimates, ${Object.values(R).filter(e=>e.next).length} with a coming figure`);
const old=[...new Set(Object.values(R).map(e=>e.y))].filter(y=>/^\d{4}/.test(y)&&Date.now()>=Date.UTC(+y.slice(0,4)+1,3,6));
if(old.length)console.log(`::warning::Rule book: still on ${old.join(', ')}; the April refresh is due (docs/money-rules.md)`);
for(const b of bad)console.log('1 x bad rule book: '+b);
console.log('games 1 / 1 errors 0');
