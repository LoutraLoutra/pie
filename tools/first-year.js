// Work and tenancy shocks need some life lived first: no meeple should be "Laid off",
// "Off sick", have hours cut, or see a landlord sell up or raise the rent in the turn
// they turn 18 (gen 1 or an heir).
// The shocks for a turn are drawn as it starts, so the first turn of a life has
// no job or tenancy behind it yet. Found by the journey bots (20 Dec 2026).
// Sets every shock's yearly chance to 1 at age 18 and checks none of these lands.
// Usage: node tools/first-year.js   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const WORK=['jobloss','hours','sick','longsick','ai','burnout','healthout','movout','rent'];
let bad=[],runs=0,errs=0;
for(let g=0;g<4;g++){
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
  const w=dom.window,P=w.__pie;
  try{
    P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
    // Every family's meeple is 18 at the start of turn 1. Make every chance come up, then draw the turn's shocks again.
    w.eval(`for(const b of BUMPS)if(b&&${JSON.stringify(WORK)}.includes(b.id)){const f=b.f;b.f=function(m,F){(window.__early??=[]).push(b.id+' at '+m.age);return f.apply(this,arguments)}}`);
    for(const F of P.S.fam){const m=F.m;if(m.age!==18)continue;runs++;
      w.eval(`{const o={...BYR};for(const k in BYR)BYR[k]=()=>1;try{bumps(S.fam[${P.S.fam.indexOf(F)}],true)}finally{Object.assign(BYR,o)}}`)}
    bad.push(...(w.__early||[]))
  }catch(e){errs++;console.log('EXC',String(e.stack).split('\n').slice(0,3).join(' | '))}
}
console.log('games',4,'/',4,'errors',errs,'| meeples checked at 18:',runs);
if(!runs){console.log('1 x no meeple was 18 at turn 1 (check is not testing anything)');process.exitCode=1}
const agg={};bad.forEach(b=>agg[b]=(agg[b]||0)+1);
for(const k in agg)console.log(agg[k],'x job or tenancy shock in the first turn of a life |',k);
if(bad.length||errs)process.exitCode=1;
