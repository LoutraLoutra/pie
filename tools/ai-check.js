// The thinking machines (v71.80): losing a job to them works like any other redundancy.
// Checks: a human gets the "What next?" choice and each answer does what its text says; redundancy pay
// lands in the Safety jar; one job is lost at most once a turn; the upside card only goes to
// people with experience in exposed work; and the ticker's warning can show on every setting.
// Usage: node tools/ai-check.js   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
let errs=0;const bad=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const w=dom.window,P=w.__pie;
try{
  P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
  const out=w.eval(`(()=>{const bad=[],F=S.fam.find(f=>f.human),m=F.m,ai=BUMPS.filter(Boolean).find(b=>b.id==='ai'),near=(a,b)=>Math.abs(a-b)<2;
  const reset=age=>{m.age=age;m.hunt=null;m.jobTBC=0;m.study=0;m.track='office';m.lvl=1;m.since=age-10;m.noJob=0;m.noPay=0;m.wageX=1;m.cash=20000;m._jl=null;F.work='steady';F.cs.ev=[];F.cs.redund=0};
  const lose=()=>{const c=m.cash,rp=redPay(m).rp;const r=ai.f(m,F);if(!(rp>0)||!near(m.cash-c,rp))bad.push('redundancy pay not paid: due '+rp+', got '+(m.cash-c));return r};
  // bots: the default
  for(const age of[35,55]){reset(age);lose();if(!near(m.wageX*100,85)||m.noJob!==(age>=50?1:0)||m.noPay!==(age>=50?0:1))bad.push('bot default wrong at '+age+': '+[m.wageX,m.noJob,m.noPay])}
  // human: every answer, against its own text
  window.__audit=0;try{
  for(const age of[35,55])for(const[v,x]of[['quick',.8],['hold',.85],['retrain',1]]){reset(age);lose();if(!m._jl){bad.push('no choice offered');continue}
    if(m.wageX!==1||m.noJob||m.noPay)bad.push('pay cut before the choice');
    const Q=askQ(F,{id:'job'}),o=Q.o.find(z=>z[0]===v),xp0=m.xp;
    askOn(F,'job',v);/* v72.31: the pay it leads to, which can't go below the legal minimum; retraining's extra skills come on top */{const w1=wage({...m,xp:xp0});if(!o[2].includes(C(w1)))bad.push(v+': text does not show '+C(w1)+' | '+o[2])}if(!near(m.wageX*100,x*100))bad.push(v+': pay is ×'+m.wageX+', not ×'+x);
    const gap=v==='quick'?[0,0]:v==='retrain'||age>=50?[1,0]:[0,1];if(m.noJob!==gap[0]||m.noPay!==gap[1])bad.push(v+' at '+age+': wrong time without pay '+[m.noJob,m.noPay])}
  // an ordinary lay-off keeps its own figures
  reset(35);BUMPS.filter(Boolean).find(b=>b.id==='jobloss').f(m,F);askOn(F,'job','hold');if(!near(m.wageX*100,90))bad.push('ordinary lay-off changed: ×'+m.wageX);
  }finally{window.__audit=1}
  // one job, one loss a turn
  {const J=BUMPS.filter(Boolean).find(b=>b.id==='jobloss'),o={...BYR},fa=ai.f,fj=J.f,oa=ai.ok;let n=0;ai.ok=()=>true;ai.f=function(){n++;return fa.apply(this,arguments)};J.f=function(){n++;return fj.apply(this,arguments)};for(const k in BYR)BYR[k]=()=>0;BYR.ai=BYR.jobloss=()=>1;reset(35);try{bumps(F,false)}finally{Object.assign(BYR,o);ai.f=fa;J.f=fj;ai.ok=oa}if(n!==1)bad.push('jobs lost in one turn: '+n)}
  // the upside card
  {const c=CARDS.find(x=>x.id==='engine')||{ok:()=>false,c:[{f(){}}]};reset(40);if(!c.ok(m))bad.push('upside card missing for an experienced office worker');m.lvl=0;if(c.ok(m))bad.push('upside card offered on the first rung');reset(40);m.track='care';if(c.ok(m))bad.push('upside card offered outside exposed work');reset(40);c.c[0].f(m,F);if(!near(m.wageX*100,112))bad.push('moving firm pays ×'+m.wageX)}
  // the ticker
  const p0=S.su.pull,g0=S.gens;for(const g of[1,3])for(const p of['gentle','real','harsh']){S.gens=g;S.su.pull=p;for(let a=0;a<g;a++)if(!tkLeaks(a).some(l=>/thinking machines/.test(l.h)))bad.push('no ticker warning on '+p+', generation '+(a+1)+' of '+g)}S.su.pull=p0;S.gens=g0;
  return JSON.stringify(bad)})()`);
  bad.push(...JSON.parse(out));
}catch(e){errs++;console.log('EXC',String(e.stack).split('\n').slice(0,4).join(' | '))}
console.log('games',1,'/',1,'errors',errs);bad.forEach(b=>console.log('1 x bad: '+b));
if(bad.length||errs)process.exitCode=1;process.exit();
