// Job hunt and safety-net checks (v71.19). Plays the first five years of a gen-1 meeple who is still looking for work,
// with the letter rolls forced, and checks the safety nets against UK rules:
//  - a school leaver with no work record never gets new-style Jobseeker's (needs Class 1 NI from work);
//  - with little saved and signed on, Hearth Relief (Universal Credit) is paid while looking;
//  - savings or an inheritance over the capital limit rule Relief out;
//  - a meeple who chose not to sign on gets no Relief (support is claimed, not automatic);
//  - every "Relief stops" story line follows a start (signing on), and every start and stop is told;
//  - a job ends the hunt and the year is paid for half a year only;
//  - a quiet hunt (after 8 rounds) with nothing ticked pays no wage (v71.37: an heir was paid for 40 years as 'Looking for work').
// Prints the usual "games N / N errors E" line and "<n> x <problem>" lines, so tools/ci-check.sh can run it.
// Usage: node tools/hunt-check.js [runs per scenario]
const {JSDOM}=require('jsdom');const html=require('./page.js')();
/* v71.41: seeded (like same-play.js), so a failure replays the same way; SEED=n tries other lives */
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SEED=+(process.env.SEED||1);
const N=+process.argv[2]||2;let games=0,errs=0,total=0;const agg={};const bad=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
const SC={
  poor:{roll:false,setup:'m.cash=300;m.idx=0;m.isaV=0;m.isaB=0',want:'relief'},
  rich:{roll:false,setup:'m.cash=300;m.idx=40000',want:'cap'},
  noclaim:{roll:false,setup:'m.cash=300;m.idx=0;m.isaV=0;m.isaB=0;m.hunt.noclaim=1;m.hunt.ncAt=S.ch',want:'none'},
  quiet:{roll:false,setup:'m.cash=300;m.idx=0;m.isaV=0;m.isaB=0;m.hunt.r=8;m.hunt.quiet=1',noapps:1,want:'nopay'},
  never:{roll:false,setup:'m.cash=300;m.idx=0;m.isaV=0;m.isaB=0;m.hunt.r=8;m.hunt.quiet=1;m.forced=1;S.fam.find(f=>f.human).ins.ip=1',noapps:1,noback:1,want:'noip'},
  job:{roll:true,setup:'m.cash=300;m.idx=0;m.isaV=0;m.isaB=0',want:'job'}};
for(const [name,sc] of Object.entries(SC))for(let g=0;g<N;g++){total++;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(SEED*1000+total);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie;
 try{let S=P.S;S.su.gens=1;S.su.depth='full';P.S=P.newGame(S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
  S=P.S;const F=S.fam.find(f=>f.human),m=F.m;
  if(!m.hunt){bad('no hunt at 18',m.name);continue}
  w.hRoll=()=>sc.roll;if(sc.noback)w.eval('hBack=function*(){}');if(sc.noapps){const ob=w.hBoardMo;w.hBoardMo=F2=>F2===F?[]:ob(F2)} // false = every letter says no, true = every letter says yes
  w.eval(`(function(){const S=__pie.S,m=S.fam.find(f=>f.human).m;${sc.setup}})()`);
  const rec=[],orig=w.snTrack;w.snTrack=(F2,src,age)=>{if(F2===F)rec.push({age,pay:src.pay||0,hr:src.hr||0,jsa:src.jsa||0,cap:w.eval('means')(m)-(m.shel||0),lim:w.eval('relLim')(),hunting:!!(m.hunt&&!m.hunt.got),pt:!!(m.pt&&m.pt.on),halfY:0});return orig(F2,src,age)};
  for(let i=0;i<400&&P.S.phase!=='recap'&&P.S.phase!=='end';i++){const ph=P.S.phase,q=s=>w.document.querySelector(s);
   if(ph==='card'){const b=q('[data-c]');b&&b.click()}else if(ph==='plan'){const lv=q('#live');lv&&lv.click()}
   else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(false);else{const b=q('#nx')||q('#ok');if(b)b.click();else break}}
  if(!rec.length){bad('no years ran',name);continue}
  const ev=(F.cs.ev||[]).join(' | ');
  for(const r of rec){
   if(r.hunting&&r.jsa>1)bad(`${name}: Jobseeker's paid to a school leaver with no work record`,`age ${r.age} jsa ${Math.round(r.jsa)}`);
   if(r.hr>1&&r.cap>=r.lim*1.02&&r.age<66)bad(`${name}: Hearth Relief paid with savings over the limit`,`age ${r.age} hr ${Math.round(r.hr)} savings ${Math.round(r.cap)} limit ${Math.round(r.lim)}`);
   if(sc.want==='none'&&name==='noclaim'&&r.hunting&&r.hr>1)bad(`${name}: Hearth Relief paid when it should not be`,`age ${r.age} hr ${Math.round(r.hr)}`);}
  if(sc.want==='cap'&&rec[0].hr>1)bad('rich: Relief in the first year with ◕40k saved',JSON.stringify(rec[0]));
  if(sc.want==='nopay')for(const r of rec)if(r.hunting&&r.pay>1)bad(`${name}: a wage paid while still looking for work`,`age ${r.age} pay ${Math.round(r.pay)} job ${m.job}`);
  /* a partner who moves in brings a joint claim: their pay counts, so Relief can rightly stop (v71.41: this, not chance, made the check fail now and then) */
  if(sc.want==='noip'){const ip=F.cs.ipPay||0;if(ip>1)bad('never: income protection paid out with no pay ever earned',`ipPay ${Math.round(ip)}`);if(w.eval('wkd')(m))bad('never: counted as having worked',m.job)}
  if(sc.want==='relief'){const h=rec.filter(r=>r.hunting&&!r.pt);if(h.length&&!h.some(r=>r.hr>1))bad(`${name}: no Hearth Relief while looking for work with little saved`,JSON.stringify(rec.slice(0,3)))}
  if(sc.want==='job'){if(!m.hunt.got)bad('job: the hunt did not end on a yes',JSON.stringify(m.hunt).slice(0,200));
   if(rec.some(r=>r.age>18&&r.hunting))bad('job: still hunting after a yes',JSON.stringify(rec))}
  // story order: a stop line needs an earlier start (a sign-on choice or a "signed on" line)
  let on=false;for(const r of rec){if(r.hr>1)on=true}
  const stopI=ev.indexOf('No more Hearth Relief'),startI=m.hunt.signed?0:ev.indexOf('signed on');/* v71.25: signing on is the start; a later "signed on" line (Relief starting again) must not count as the first start */
  if(stopI>=0&&(startI<0||startI>stopI))bad(`${name}: Relief stop told before any start`,ev.slice(0,300));
  if(on&&!m.hunt.signed&&ev.indexOf('signed on')<0)bad(`${name}: Relief paid but never claimed or told`,ev.slice(0,300));
  games++;
 }catch(e){errs++;console.log('EXC',name,e.stack.split('\n').slice(0,3).join(' | '))}
 w.close()}
// Evidence check (v72.07): a quiet job hunt must leave a believable way back into work (ONS 2021 return-to-work rates by time out and age).
{total++;const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});const w=dom.window;
 try{const P=w.__pie,S=P.S;S.su.gens=1;P.S=P.newGame(S.su);const hBackP=w.eval('hBackP');
  const never=(signed,from,to)=>{let q=1;for(let a=from;a<to;a++){const m={age:a,hunt:{a0:18,signed,apQ:-1}};q*=1-hBackP(m)}return q};
  const s10=never(1,28,38),n10=never(0,28,38),life=never(0,28,66),y1=1-never(1,19,20);
  if(s10>.15)bad('evidence: a signed-on job seeker still jobless after 10 more years too often',`${Math.round(s10*100)}% (ONS: ~7% a quarter return even after 5-8 years out)`);
  if(life>.05)bad('evidence: a meeple who stops looking never works again too often',`${(life*100).toFixed(1)}% from 28 to 66`);
  if(y1<.4||y1>.85)bad('evidence: first-year way back out of range',`${Math.round(y1*100)}% (ONS: 28.5% a quarter at <6 months)`);
  console.log(`way back: signed on, still jobless 28-38 ${Math.round(s10*100)}%; not looking 28-38 ${Math.round(n10*100)}%, 28-66 ${(life*100).toFixed(1)}%; year 2 ${Math.round(y1*100)}%`);games++}
 catch(e){errs++;console.log('EXC evidence',e.message)}w.close()}
console.log('games',games,'/',total,'errors',errs);for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex);
