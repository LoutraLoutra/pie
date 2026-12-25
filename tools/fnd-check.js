// Giving and foundations check (v71.51). The foundation somebody starts and runs is checked by table-check.js. Fails when:
//  - Giver's Lift (Gift Aid) relief or the will gift's 36% rate don't match the GOV.UK rules on worked examples;
//  - Mira's giving chat doesn't come, or its answers don't set the cause, the share and Giver's Lift;
//  - the plan doesn't show the giving slider once giving is on;
//  - a gen-1 meeple giving a tenth of pay (shocks off) gives a different share, the cause doesn't get a quarter on top (or the year's income tax, if that is less),
//    the per-year money audit reports anything on the player's meeple, or nobody the giving helped ever appears;
//  - at death, a will that leaves a tenth doesn't send a tenth to the cause, tax the rest at 36%, and pass on the rest.
// Prints "games N / N errors E" and "<n> x <problem>" lines, so tools/ci-check.sh can run it.
// Usage: node tools/fnd-check.js [runs]   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SEED=+(process.env.SEED||1),N=+process.argv[2]||2;
let games=0,total=0,errs=0;const agg={};const bad=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
const near=(a,b,t=1)=>Math.abs(a-b)<=t;
for(let g=0;g<N;g++){total++;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(SEED*1000+total);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie,E=s=>w.eval(s);
 try{
  if(g===0){// worked examples (2026/27 bands; BND()=1 in the first generation)
   const r1=E('giftRel(1000,40000)'),r2=E('giftRel(1000,60000)'),r3=E('giftRel(1000,51000)'),r4=E('giftRel(1000,130000)');
   if(!near(r1,0))bad('Giver\'s Lift: a basic-rate giver claimed tax back',r1);
   if(!near(r2,250))bad('Giver\'s Lift: a 40% giver should get back a fifth of the grossed-up gift (250 on 1,000)',r2);
   if(!near(r3,146))bad('Giver\'s Lift: relief only on income above the higher-rate threshold (146 on 1,000 at 51,000)',r3);
   if(!near(r4,312.5))bad('Giver\'s Lift: a 45% giver should get back a quarter of the grossed-up gift (312.50 on 1,000)',r4);
   const L0=JSON.parse(E('JSON.stringify(legOf({legacy:1,will:1},1e6,325000))')),L1=JSON.parse(E('JSON.stringify(legOf({legacy:0,will:1},1e6,325000))')),L2=JSON.parse(E('JSON.stringify(legOf({legacy:1,will:0},1e6,325000))'));
   if(!near(L0.leg,1e5)||!near(L0.tax,207000)||L0.rate!==.36)bad('Will gift: a tenth of ◕1m should go to the cause and the rest be taxed at 36% (207,000)',JSON.stringify(L0));
   if(!near(L1.leg,0)||!near(L1.tax,270000))bad('Will gift: with no gift, 40% above the band (270,000)',JSON.stringify(L1));
   const a1=E('actMoney({acts:{give:1},m:{},giveR:.1},30000).give'),a2=E('actMoney({acts:{give:1},m:{}},30000).give');if(!near(a1,3000)||!near(a2,1500))bad('Giving: the share of pay is not what was chosen (3,000 at 10% and 1,500 at the 5% default, on 30,000)',a1+' / '+a2);
   if(!near(L2.leg,0))bad('Will gift: no will, so no gift',JSON.stringify(L2))}
  let S=P.S;S.su.gens=1;S.su.depth='full';S.su.diff='normal';P.S=P.newGame(S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
  S=P.S;const F=S.fam.find(f=>f.human),m=F.m;
  E('for(const k in BYR)BYR[k]=()=>0');
  let chat=0,slider=0,given=0,got=0,owed=0,over=0,pay=0,share=[];
  const oy=w.year;w.year=function(F2){const live=F2===F&&F.acts&&F.acts.give&&F.giveR===.1,g0=F.cs.give||0,t0=F.cs.giveGot||0,gw0=live?E('giveW')(F,m):0;const r=oy.apply(this,arguments);if(live){const dg=(F.cs.give||0)-g0,dt=(F.cs.giveGot||0)-t0;given+=dg;got+=dt;{const tx=E('incomeTax')(F.cs.txb||0);owed+=dg+Math.min(dg*.25,tx);if(dt>dg*1.25+1)over++}const w0=E('wage')(m);if(m.age<60&&w0>0&&F.work!=='stop'&&!m.forced&&!(m.noJob>0))share.push([m.age,dg,w0,gw0])}return r};
  for(let i=0;i<800&&m.alive&&m.age<70&&P.S.phase!=='end';i++){const ph=P.S.phase,q=s=>w.document.querySelector(s);
   if(ph==='card'){const b=q('[data-c]');b&&b.click()}
   else if(ph==='plan'){
    {const k=E('advDue')(F),FL={acct:'adv1',job:'advJ',sl:'advSL',home:'advH',stop:'advRI',retire:'advR',sp:'advS',lisa:'advL',will:'advW',inv:'advM'};if(k&&k!=='give'){if(FL[k])m[FL[k]]=m.age;else if(k==='inh')m.inhNew=null;else if(k==='refix')m.refixA=m.mfix.to}}// other chats: as if answered
    if(!chat&&E('advDue')(F)==='give'){chat=1;
     const pr=E('advChat')(F,'give');const ov=w.document.querySelector('.mo.adv');
     const pickOpt=re=>{const b=[...ov.querySelectorAll('[data-i]')].find(x=>re.test(x.textContent));if(!b)throw new Error('no option '+re);b.click()};
     pickOpt(/feed hungry children/i);pickOpt(/a tenth/i);
     if(m.cause!=='kids')bad('Mira\'s giving chat: picking a cause didn\'t set it',m.cause);
     if(F.giveR!==.1||!F.acts.give||!F.gaid)bad('Mira\'s giving chat: "a tenth" didn\'t set giving, the share and Giver\'s Lift',JSON.stringify({r:F.giveR,on:F.acts.give,ga:F.gaid}));
     P.render()}
    if(chat&&!slider&&F.acts.give){P.render();if(q('#gvr'))slider=1;else bad('Plan: giving is on, but there is no giving slider','')}
    const lv=q('#live');lv&&lv.click()}
   else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(false);else{const b=q('#nx')||q('#ok');if(b)b.click();else break}}
  if(!chat){bad('Mira\'s giving chat never came (by 70)',`age ${m.age}`);games++;w.close();continue}
  {const sg=share.filter(x=>x[3]>1000),G=sg.reduce((a,x)=>a+x[1],0),W=sg.reduce((a,x)=>a+x[3],0);/* pay moves within a turn (age, commission, gig work), so the whole working life is compared */if(W>0&&(G<.085*W||G>.115*W))bad('Giving: far from a tenth of pay over the working years',`gave ${Math.round(G)} of pay ${Math.round(W)} after pension`)}
  if(!(given>1))bad('Giving: nothing was given after choosing a tenth',`age ${m.age}`);
  else if(got<owed-2||over)bad('Giver\'s Lift: not a quarter on top of what was given, up to the income tax paid that year',`${Math.round(got)} of ${Math.round(given)}, should be ${Math.round(owed)}`);
  if(!F.bnf)bad('Nobody the giving helped ever sent thanks',`helped ${Math.round(F.helpT||0)}`);
  else if(F.bnf.met==null&&P.S.ch-F.bnf.at>=4)bad('The person the giving helped never came back',JSON.stringify(F.bnf));
  const L=(w.__auditLog||[]).filter(e=>e.who==='H'||e.who===F.id);if(L.length)bad('money audit on the player\'s meeple',JSON.stringify(L[0]).slice(0,200));
  // death with a will that leaves a tenth (the game's own handover)
  m.will=1;m.legacy=1;E('handover()');const row=(P.S.hand&&P.S.hand.rows||[]).find(r=>r.F===F);
  if(!row)bad('Will gift: no handover row','');else{
   if(!near(row.leg,.1*row.est,1))bad('Will gift: not a tenth of the estate',`${Math.round(row.leg)} of ${Math.round(row.est)}`);
   const base=Math.max(0,row.est-row.band);if(base>1&&row.legR!==.36)bad('Will gift: estate above the band, but the rest was not taxed at 36%',row.legR);
   if(!near(row.net,row.est-row.leg-row.tax-row.fee+row.lifePay,1))bad('Will gift: what passes on doesn\'t add up',JSON.stringify({est:row.est,leg:row.leg,tax:row.tax,fee:row.fee,net:row.net}));
   if(!row.legTo)bad('Will gift: nobody received it','')}
  games++;
 }catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}
 w.close()}
console.log('games',games,'/',total,'errors',errs);
for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex);
if(Object.keys(agg).length||errs)process.exitCode=1;
