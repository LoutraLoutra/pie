// "Free at" forecast check (v71.42). Plays N one-life bot games and, on every plan turn, runs freeAt():
// it must not change the game (state identical before and after), must not throw, must not roll the game's dice, and must not get later
// when the meeple invests more (a richer plan can't push freedom back). Prints the ci-check.sh summary format.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=+process.argv[2]||3;const agg={};let games=0,errs=0,calls=0;const add=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
for(let g=0;g<N;g++){
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){const r0=mb(300+g);w.__rc=0;w.Math.random=()=>{w.__rc++;return r0()};w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}}}});
 const w=dom.window,P=w.__pie;let S=P.S;S.su.gens=1;P.S=P.newGame(S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();const R=mb(900+g);
 try{for(let i=0;i<4000;i++){S=P.S;const ph=S.phase,q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];if(ph==='end'){games++;break}
  if(ph==='plan'){const F=S.fam[S.cur];for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;
   const s0=JSON.stringify(S),rc0=w.__rc,r=w.freeAt(F);if(w.__rc!==rc0)add('freeAt used the game\'s dice (Math.random)','age '+F.m.age);calls++;if(JSON.stringify(S)!==s0)add('freeAt changed the game','age '+F.m.age);if(r.err)add('freeAt threw',r.err);
   if(F.m.age<60&&r.age){const keep=JSON.stringify(F.plan);for(const k in F.plan)F.plan[k]=0;F.plan.idx=100;const r2=w.freeAt(F);F.plan=JSON.parse(keep);if(r2.age&&r2.age>r.age+1)add('investing everything made freedom later',`age ${F.m.age}: ${r.age} -> ${r2.age}`)}
   q('#live')&&q('#live').click()}
  else if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
  else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
  else{const b=q('#nx')||q('#ok');if(b)b.click();else{add('stuck phase',ph);break}}}}catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}}
console.log('games',games,'/',N,'errors',errs);console.log('freeAt calls',calls);for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex)
