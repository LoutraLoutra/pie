// University money check (v71.43). A gen-1 meeple with no family money goes to university at 18.
// Like England's Plan 5 student finance, the fees go on the student loan and a living-costs loan is
// paid in each year of study, so a student's rent and food are not put on a credit card.
// Loutra's run (21 Dec 2026): the living-costs loan was only added as debt, never paid out, so the
// meeple ran up about ◕27,000 on a 20% card and went bankrupt by graduation.
// For each family start (easy, normal, hard), with life's shocks switched off, it fails when:
//  - card debt grows during the years of study by more than the gap the game showed for the hours of work picked;
//  - a study year pays no living-costs loan, or the loan is not added to the student loan balance;
//  - the student loan at graduation is far from the fees plus three years of living costs;
//  - the meeple goes bankrupt before 25.
//  - a letter that says yes at graduation goes missing, or the graduate who takes it is still shown as looking for work.
// Prints "games N / N errors E" and "<n> x <problem>" lines, so tools/ci-check.sh can run it.
// Usage: node tools/uni-check.js [runs per start]   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SEED=+(process.env.SEED||1),N=+process.argv[2]||2;
let games=0,total=0,errs=0,went=0;const stat={cls:[0,0,0,0],yes:0,plc:0,int:0,spiral:0};const agg={};const bad=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
for(const diff of['easy','normal','hard'])for(let g=0;g<N;g++){total++;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(SEED*1000+total);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie;
 try{let S=P.S;S.su.gens=1;S.su.depth='full';S.su.diff=diff;P.S=P.newGame(S.su);
  // v71.59 family backing ladder: no 18-year-old starts life with card debt, in any start (Loutra: under-18s can't have a credit card)
  for(const G of P.S.fam)if((G.m.d.card||0)>0)bad(`${diff}: a meeple starts life with card debt`,`${G.m.name} ${Math.round(G.m.d.card)}`);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
  S=P.S;const F=S.fam.find(f=>f.human),m=F.m;
  // No shocks: the check is about how study is paid for, not about bad luck
  w.eval('for(const k in BYR)BYR[k]=()=>0');
  const card0=m.d.card||0,yrs=[];let cardEnd=null,slEnd=null,cost=null,asked=0;
  // The freshers' screen shows what a year leaves at the hours picked. Few hours leave a gap, in red, and a meeple with an empty jar borrows it: that is the player's choice, so only borrowing beyond it fails
  w.eval('window.uniLeft=m=>{const U=m.uni||{},h=U.home?1:0;return uniWork(m)+famML(m,h)+(FAMLV[famLvl(m)]||FAMLV.normal).help-(uniLive(m)-(h?UNI_HOME:0))}');const shown=m=>Math.max(0,-w.uniLeft(m));
  let slTot=0;const oy=w.year;w.year=function(F2){const st=m.study>0,gap=st?shown(m):0,c0=m.d.card||0,s0=m.d.student||0,plc=st&&w.eval('uniPlc')(m),sl0=F.cs.slIn||0;const r=oy.apply(this,arguments);
   if(F2===F&&st){const sIn=(F.cs.slIn||0)-sl0;slTot+=Math.max(0,sIn);yrs.push({gap,age:m.age,card:m.d.card||0,c0,s0,s1:m.d.student||0,sIn,plc,ci:(m.yI&&m.yI.card)||0,fh:((F.cs.rows||[]).at(-1)||{src:{}}).src.fh||0});if(!(m.study>0)){cardEnd=m.d.card||0;slEnd=m.d.student||0}}return r};
  for(let i=0;i<400&&m.age<25&&P.S.phase!=='end';i++){const ph=P.S.phase,q=s=>w.document.querySelector(s);
   if(ph==='card'){const b=q('[data-c]');b&&b.click()}
   else if(ph==='plan'){if(!asked&&!m.grad){asked=1;F.dec=F.dec||{};F.dec.study='mid';cost=w.eval('h_uniCost')(m)}const lv=q('#live');lv&&lv.click()}
   else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(false);else{const b=q('#nx')||q('#ok');if(b)b.click();else break}}
  // A first card can start a vocational course instead, and a hated subject can end in dropping out after a year: neither has study years to check
  if(!yrs.length){if(m.subj!=='voc'&&cost&&!m.grad&&Math.abs((m.d.student||0)-cost/3)>cost*.06)bad(`${diff}: a dropout's loan is not one year of fees and living costs`,`${Math.round(m.d.student)} vs ${Math.round(cost/3)}`);games++;continue}
  went++;
  // v71.47 uni season: a placement year pays a wage instead of the loan; switching course adds a year of fees
  const U=m.uni||{},fees=w.eval('uniFee')(m)+(yrs.length-(U.plcY!=null?1:0)>3?w.eval('UNI_FEE'):0)+(U.plcY!=null?w.eval('UNI_PLCF'):0),exp=fees+slTot;
  for(const y of yrs){
   /* new borrowing on the card, beyond the interest on what a hard start already owed and the yearly gap the game showed when the hours were picked (v72.39) */if(y.card>y.c0+y.ci+y.gap+1)bad(`${diff}: card debt grew while studying`,`age ${y.age} card ${Math.round(y.c0)} -> ${Math.round(y.card)} (hours ${U.hrs}, home ${U.home}, gap shown ${Math.round(y.gap)})`);
   if(!y.plc&&!(y.fh>0))bad(`${diff}: a study year had no family help`,`age ${y.age}`);if(!y.plc&&y.sIn<1)bad(`${diff}: a study year paid no living-costs loan`,`age ${y.age}`);
   if(!y.plc&&y.s1<y.s0+1)bad(`${diff}: the living-costs loan was not added to the student loan`,`age ${y.age} ${Math.round(y.s0)} -> ${Math.round(y.s1)}`);}
  if(slEnd!=null&&Math.abs(slEnd-exp)>exp*.08)bad(`${diff}: student loan at graduation far from fees plus living costs`,`${Math.round(slEnd)} vs ${Math.round(exp)}`);
  // the season itself: a beat in each year, a degree class, then a job, offers to choose from, or the job hunt
  if(!U.b1||!U.b2||!(U.b3||U.fin))bad(`${diff}: a uni season beat was skipped`,JSON.stringify({b1:U.b1,b2:U.b2,b3:U.b3,fin:U.fin}));
  if(U.cls==null)bad(`${diff}: graduated with no degree class`,m.name);else(stat.cls[U.cls]++);
  if(m.jobTBC&&!(m.hunt&&m.hunt.on&&!m.hunt.got)&&!m.gradOff)bad(`${diff}: graduated with no job, no offers and no job hunt`,JSON.stringify(m.hunt||{}).slice(0,150));
  stat.yes+=(U.yes||[]).length?1:0;stat.plc+=U.plcY!=null?1:0;stat.int+=U.ret?1:0;
  /* v71.58: a start already owing over ◕8,000 on a card (the 30% band) spirals with or without university: that is the starting-debt
     question Loutra is deciding (family support instead of card debt), so it is counted here, not failed */
  if(m.bkAge&&m.bkAge<25&&(yrs[0]?.c0||0)>8000){stat.spiral++}else
  if(m.bkAge&&m.bkAge<25)bad(`${diff}: bankrupt before 25 after university`,`at ${m.bkAge}, card ${Math.round(cardEnd||0)}`);
  games++;
 }catch(e){errs++;console.log('EXC',diff,e.stack.split('\n').slice(0,3).join(' | '))}
 w.close()}
// v72.41: every way a graduate with no job yet can meet the letters that say yes, one of them from the track the first hunt was heading for.
// That letter used to be dropped, and with no other the graduate was paid for years while shown as looking for work. The random games above
// met it in about one run in ten, so each case is built here: one letter or two, picked at the pause or on the plan, and an old save.
{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(7);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.onerror=e=>{errs++;console.log('ERR',e)}}}),w=dom.window,P=w.__pie;
 const wy={cash:0,idx:.0045,bond:0,infl:.02,debt:0,hy:1};
 for(const way of['pause','plan','old save'])for(const L of[[['lab',0]],[['lab',0],['it',0]],[['it',0],['lab',0]]])for(let pk=0;pk<(way==='old save'?1:L.length);pk++){total++;const nm=`${way}, letters ${L.map(o=>o[0]).join('+')}, pick ${L[pk][0]}`;
  try{P.S.su.gens=1;P.S=P.newGame(P.S.su);const S=P.S,F=S.fam.find(f=>f.human),m=F.m;S.cur=S.fam.indexOf(F);w.setJob(m,'lab',0);
   Object.assign(m,{age:21,study:0,grad:1,subj:'mid',jobTBC:1,noJob:0,uni:{n:3,hrs:15,done:1,cls:1},hunt:{on:0,uni:1,rec:{},cv:[],ap:[],got:{uni:1,age:20}},gradOff:way==='old save'?null:L.map(o=>o.slice())});F.cs=w.eval('newCS')(m);
   let shown=null;w.__jpPick=(k,O)=>{shown=O.length;return pk};
   if(way==='pause'){w.jobPause(F);if(shown!==L.length)bad('a graduate letter went missing',`${nm}: ${shown||0} of ${L.length} shown`)}
   else if(way==='plan'){F.dec=Object.assign(F.dec||{},{gj:pk});w.applyDec(F)}else w.jobSave(S);
   if(m.jobTBC)bad('a graduate with a yes is still shown as looking for work',nm);else if(way!=='old save'&&(m.track!==L[pk][0]||m.since!==21))bad('a graduate did not start the job they picked',`${nm}: ${m.job}, since ${m.since}`);
   w.__auditLog=[];w.eval('year')(F,wy,null);(w.__auditLog||[]).forEach(x=>x.bad.forEach(b=>{if(/looking for work/.test(b))bad(b,nm)}));games++;
  }catch(e){errs++;console.log('EXC',nm,e.stack.split('\n').slice(0,3).join(' | '))}w.__jpPick=null}
 w.close()}
console.log('studied:',went,'| degree classes (first, 2:1, 2:2, third):',stat.cls.join(', '),'| with a graduate yes:',stat.yes,'| internship or placement employer:',stat.int,'| placement year:',stat.plc,'| bankrupt from a starting card debt over ◕8,000 (not failed):',stat.spiral);
console.log('games',games,'/',total,'errors',errs);
if(!went){console.log('1 x no meeple studied (check is not testing anything)');process.exitCode=1}
for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex);
if(Object.keys(agg).length||errs)process.exitCode=1;
