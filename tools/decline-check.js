// Decline check (Loutra, 22 Dec 2026): in endless mode, under unchanged rules, does the pie shrink for everyone, poorest first, until society breaks?
// The game's mechanics keep changing, so this runs on every pull request and prints the table for the build report.
// Bots play whole endless games. Each generation's lives are split into thirds by what they left at death.
//  1. Every third ends well below its generation 3 score.
//  2. The poorest third loses a bigger share by generation 5 than the richest, who still look like winners then.
//  3. The breaking point comes, and not too soon or too late (Real-world: generations 6 to 12).
//  4. It is not hopeless at once: the poorest third keeps at least a third of its generation 3 score in generation 5.
// Bots are few and lives vary, so the limits are wide: this catches a decline that has vanished or run away, not a drift of a few points.
// If it fails, find what changed. Tune COM in 09-partners-world.js (a design choice), never a money rule.
// Play 18: with 6, luck alone moves the richest third's share by about 8 points either way (one standard deviation), so an unchanged build failed 3 times in 10. With 18 it is about 5.
// Usage: node tools/decline-check.js [games]   (PULL=real|gentle|harsh  G=12 most generations  HTML=… another build  OUT=file.json)
const os=require('os'),{spawn}=require('child_process');
if(process.env.DC_SEED){// one game in its own process (jsdom keeps memory)
const {JSDOM}=require('jsdom'),html=require('./page.js')(),G=+(process.env.G||12);let sd=+process.env.DC_SEED*7919%2147483647,errs=0;const rows=[],lv=[];
const w=new JSDOM(html,{runScripts:'dangerously',beforeParse(w){w.Math.random=()=>{sd=sd*16807%2147483647;return sd/2147483647};w.__audit=1;w.setTimeout=()=>0;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=()=>({});w.onerror=e=>{errs++;console.error('ERR',e)}}}).window,P=w.__pie,E=s=>w.eval(s);
Object.assign(P.S.su,{gens:3,endless:true,depth:'full',hard:false,diff:'normal',pull:process.env.PULL||'real',bots:['sam','hal','cass','sita'],same:true});P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
/* the pictures play no part in the sums, and drawing them is most of the time */
E(['renderStatus','renderMeeple','renderPie','renderTable','renderChart','renderLow','renderHome','tkRender','miraBtn','otlSync'].map(n=>`if(typeof ${n}==='function')${n}=()=>{};`).join(''));
let stop=0,end=0;try{for(let i=0;i<20000&&!stop;i++){const S=P.S,F=S.fam[S.cur],ph=S.phase,q=s=>w.document.querySelector(s);
 if(ph==='card'){const b=[...w.document.querySelectorAll('[data-c]')],c=E('CARDS').find(x=>x.id===F.card);let ix=0;if(c)for(const t of['smart','safe','family']){const j=b.findIndex(z=>(c.c[+z.dataset.c]||{}).tag===t);if(j>=0){ix=j;break}}b[ix].click()}
 else if(ph==='plan'){const id=F.id;F.id='sita';try{E('autoPlan')(F)}finally{F.id=id}F.isaMax=true;q('#live').click()}
 else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(true);else if(ph==='pass')P.afterPass();
 else if(ph==='handover'){const g=S.hand.gi+1;S.hand.rows.forEach(r=>rows.push({g,fam:r.F.id,sc:r.sc,est:r.est}));if(S.broke||g>=G){stop=1;end=S.broke||0;for(let a=3;a<=g;a++)lv.push(Math.round(E(`typeof comAt==='function'?comAt(${a}):100`)))}else q('#nx').click()}
 else{const b=q('#nx')||q('#ok');if(!b)throw Error('stuck '+ph);b.click()}}}catch(e){errs++;console.error(e.stack.split('\n').slice(0,3).join(' | '))}
process.stdout.write(JSON.stringify({rows,broke:end,lv,errs,ok:stop})+'\n',()=>process.exit(0));
}else(async()=>{const N=+process.argv[2]||18,S0=+(process.env.SEED||1),pull=process.env.PULL||'real',J=[],q=[...Array(N).keys()].map(i=>S0+i);
await Promise.all([...Array(Math.min(N,Math.max(1,os.cpus().length-(process.env.CI?0:1))))].map(async()=>{while(q.length){const s=q.shift();J.push(await new Promise(r=>{let o='';const c=spawn(process.execPath,[__filename],{env:{...process.env,DC_SEED:s},stdio:['ignore','pipe','inherit']});c.stdout.on('data',d=>o+=d);c.on('close',()=>{try{r(JSON.parse(o.trim().split('\n').pop()))}catch(e){r({rows:[],broke:0,lv:[],errs:1,ok:0})}})}))}}));
const bad=[],mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,T={};const gm=Math.max(3,...J.flatMap(j=>j.rows.map(r=>r.g)));
for(let g=1;g<=gm;g++){const x=J.flatMap(j=>j.rows.filter(r=>r.g===g)).sort((a,b)=>a.est-b.est||a.sc-b.sc),n=x.length;if(!n)continue;const t=i=>mean(x.slice(Math.round(n*i/3),Math.round(n*(i+1)/3)).map(r=>r.sc));T[g]={n,p:t(0),m:t(1),r:t(2),lv:g<4?100:mean(J.map(j=>j.lv[g-4]).filter(v=>v!=null))}}
console.log(`${pull}: generation | poorest third | middle | richest | commons at its start | lives`);for(const g in T)console.log(`  ${g} | ${T[g].p.toFixed(0)} | ${T[g].m.toFixed(0)} | ${T[g].r.toFixed(0)} | ${T[g].lv.toFixed(0)} | ${T[g].n}`);
console.log('society breaks after generation: '+J.map(j=>j.broke||'never').join(', '));
const full=Object.keys(T).map(Number).filter(g=>T[g].n>=T[3].n*.5),z=T[full[full.length-1]],b=T[3],f=T[5];
/* Harsh is meant to be over fast, so only the end of its decline is judged */const slow=pull!=='harsh';
if(f&&z){for(const[k,l]of[['p','poorest'],['m','middle'],['r','richest']])if(z[k]>.75*b[k])bad.push(`the ${l} third does not decline (${b[k].toFixed(0)} to ${z[k].toFixed(0)})`);
 if(f.p/b.p>f.r/b.r)bad.push('the richest third loses faster than the poorest');if(slow&&f.r/b.r<.55)bad.push(`the richest third falls too soon (${b.r.toFixed(0)} to ${f.r.toFixed(0)} by generation 5)`);if(slow&&f.p/b.p<.33)bad.push(`the poorest third is crushed too soon (${b.p.toFixed(0)} to ${f.p.toFixed(0)} by generation 5)`)}
const W={gentle:[8,20],real:[6,12],harsh:[4,9]}[pull];J.forEach(j=>{if(j.broke?j.broke<W[0]||j.broke>W[1]:+(process.env.G||12)>=W[1])bad.push(`the breaking point comes at ${j.broke||'no point'}, not in generations ${W[0]} to ${W[1]}`)});
if(process.env.OUT)require('fs').writeFileSync(process.env.OUT,JSON.stringify({pull,T,J},null,1));
const e=J.reduce((a,j)=>a+j.errs,0),d=J.filter(j=>j.ok).length;console.log(`games ${d} / ${N} errors ${e}`);const c={};bad.forEach(k=>c[k]=(c[k]||0)+1);for(const k in c)console.log(`${c[k]} x ${k}`);process.exit(e||d<N||bad.length?1:0)})();
