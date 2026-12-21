// Student loan repayment check (v71.46). A gen-1 meeple goes to university at 18, graduates, and then
// handles the Kilnbury Plan (England's Plan 5) one of four ways: just the 9%, a fixed extra each year,
// half of each pay rise, or every spare coin. With life's shocks switched off, it fails when:
//  - the per-year money audit (window.__auditLog) reports anything on the player's own meeple;
//  - "just the 9%" takes anything extra;
//  - a chosen extra repayment is not taken from spare pay, or takes more than was chosen;
//  - "every spare coin" still leaves a loan at 40;
//  - the student loan still reduces the estate at death (Plan 5 is cancelled on death);
//  - the interest is not 1% above prices before 392 AC (2030) and 0% from then (RPI aligned with CPIH);
//  - lenders don't count the 9% against what they will lend (v71.59);
//  - the ◕25,000 line does not rise ~1% a year to 392 AC (promise kept) or lose ~2% a year (frozen), then hold.
// Prints "games N / N errors E" and "<n> x <problem>" lines, so tools/ci-check.sh can run it.
// Usage: node tools/sl-check.js [runs per way]   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SEED=+(process.env.SEED||1),N=+process.argv[2]||2;
let games=0,total=0,errs=0,grads=0;const agg={};const bad=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
const WAYS=[['min',0],['fix',3000],['rise',0],['fix',1e9]];
for(const[mode,amt]of WAYS)for(let g=0;g<N;g++){total++;const way=mode==='fix'&&amt>=1e9?'all':mode==='fix'?'fix '+amt:mode;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(SEED*1000+total);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie;
 try{let S=P.S;S.su.gens=1;S.su.depth='full';S.su.diff='normal';P.S=P.newGame(S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
  S=P.S;const F=S.fam.find(f=>f.human),m=F.m;
  w.eval('for(const k in BYR)BYR[k]=()=>0');
  let asked=0,set=0;const yrs=[];
  const oy=w.year;w.year=function(F2){const live=F2===F&&set&&m.d.student>1&&!(m.study>0),s0=m.d.student||0,x0=F.cs.slX||0,l0=(F.cs.sl||0);const r=oy.apply(this,arguments);
   if(live){const x=(F.cs.slX||0)-x0,nine=(F.cs.sl||0)-l0;yrs.push({age:m.age,s0,s1:m.d.student,x,nine})}return r};
  for(let i=0;i<600&&m.age<45&&P.S.phase!=='end';i++){const ph=P.S.phase,q=s=>w.document.querySelector(s);
   if(ph==='card'){const b=q('[data-c]');b&&b.click()}
   else if(ph==='plan'){if(!asked&&!m.grad){asked=1;F.dec=F.dec||{};F.dec.study='mid'}
    if(!set&&m.grad&&!(m.study>0)&&m.d.student>1&&w.eval('wage')(m)>0){set=1;F.slMode=mode;F.slAmt=amt;F.slW0=w.eval('wage')(m);if(F.lad&&!F.lad.includes('sl'))F.lad.push('sl')}
    const lv=q('#live');lv&&lv.click()}
   else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(false);else{const b=q('#nx')||q('#ok');if(b)b.click();else break}}
  if(!set){games++;continue}
  grads++;
  for(const y of yrs){
   if(mode==='min'&&y.x>1)bad(`${way}: an extra repayment was taken when none was chosen`,`age ${y.age} ${Math.round(y.x)}`);
   if(mode==='fix'&&amt<1e9&&y.x>amt+1)bad(`${way}: more extra was taken than chosen`,`age ${y.age} ${Math.round(y.x)}`)}
  if(mode==='fix'&&!yrs.some(y=>y.x>1))bad(`${way}: no extra repayment was ever made`,`${yrs.length} years`);
  if(mode==='fix'&&amt>=1e9&&m.d.student>1&&m.age>=40)bad(`all: every spare coin, and the loan is still there at 40`,`${Math.round(m.d.student)}`);
  const L=(w.__auditLog||[]).filter(e=>e.who==='H'||e.who===F.id);if(L.length)bad(`${way}: money audit on the player's meeple`,JSON.stringify(L[0]).slice(0,200));
  // v71.59: lenders count the 9% — with a loan and pay over the line, the most a bank will lend is lower than without it
  if(m.d.student>1&&w.eval('wage')(m)>30000&&!(m.noJob>0)){const lc=w.eval('lendAff'),s0=m.d.student,a1=lc(m,F);m.d.student=0;const a0=lc(m,F);m.d.student=s0;if(!(a1.x45<a0.x45-1&&a1.aff<a0.aff))bad(`${way}: the student loan does not count against what lenders will lend`,JSON.stringify({with:Math.round(a1.x45),without:Math.round(a0.x45)}))}
  // death: the loan is cancelled, not paid from the estate (runs the game's own end-of-life handover)
  if(m.d.student>1){const owed=m.d.student,nw0=w.eval('nw')(m);w.eval('handover()');const row=(P.S.hand&&P.S.hand.rows||[]).find(r=>r.F===F);
   if(!row)bad(`${way}: no handover row to check the estate`,'');else if(row.est<Math.max(0,nw0+owed)-2)bad(`${way}: the student loan came out of the estate`,`estate ${Math.round(row.est)}, should be ${Math.round(nw0+owed)}`)}
  games++;
 }catch(e){errs++;console.log('EXC',way,e.stack.split('\n').slice(0,3).join(' | '))}
 w.close()}
// v71.50: interest is RPI (1% above prices) until 392 AC (2030), then RPI = CPIH, so it matches prices
{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});const w=dom.window,r=w.eval('[slR({by:370},21),slR({by:370},22),slR({by:400},18),RATE.student]');
 // v71.50 coin flip on the repayment threshold: 25,000 in 388 AC; promise kept = rises ~1% a year to 392 AC; frozen = loses ~2% a year to prices for 3 years
 const t=w.eval('[slT({by:370},18,0),slT({by:370},21,0),slT({by:370},21,1),slT({by:370},40,1),slT({by:370},40,0)]');
 if(t[0]!==25000||!(t[1]>25600&&t[1]<25900)||!(t[2]>23400&&t[2]<23700)||t[3]!==t[2]||t[4]!==t[1])bad('repayment threshold does not follow the promise or the freeze',JSON.stringify(t));
 if(r[0]!==r[3])bad('interest before 392 AC is not RPI (1% above prices)',r[0]);if(r[1]!==0||r[2]!==0)bad('interest from 392 AC does not just match prices',JSON.stringify(r));w.close()}
console.log('graduates who chose a way to repay:',grads);
console.log('games',games,'/',total,'errors',errs);
if(!grads){console.log('1 x no meeple graduated (check is not testing anything)');process.exitCode=1}
for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex);
if(Object.keys(agg).length||errs)process.exitCode=1;
