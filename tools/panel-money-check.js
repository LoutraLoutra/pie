// The money panel (prototype/js/46-road-ahead.js) tells the truth. Fails when:
//  - working out the road ahead changes the game, rolls its dice, breaks, or gives a different answer the second time;
//  - any figure on the panel, in its tooltips or in the forecast moves when only the years to come change (that would give away the luck ahead);
//  - the yearly budget is not what the money can carry: spending it must last with poor luck and spending a tenth more must not, and it must agree with "How long the money lasts";
//  - a pot is counted twice or left out, "living costs covered" is not the engine's own share (past 100% too), or the five-year line is not the five years just lived;
//  - the panel, the money ladder, "Work can stop at" and the line at the bottom of events disagree about whether the money is all right,
//    or a retired meeple who can afford their life is told they are short or in the red (Loutra, 25 December 2026);
//  - what the investments usually grow by leaves out a pot listed beside it;
//  - somebody with nothing left is told that savings still pay, or that the money runs out next year (v72.74).
// Usage (repo root): node tools/panel-money-check.js   (HTML=... for another build). Prints the ci-check.sh summary format.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
let n=0,errs=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`1 x ${k} | ${x??''}`)};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}}}}),w=dom.window;
const E=c=>w.eval(c),run=(label,f)=>{n++;try{f()}catch(e){bad('stopped',label+': '+e.message)}};
E(`{const P=__pie;P.S.su.gens=1;P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();document.querySelector('#go').click();S.ch=10;S.phase='plan'}`);
E(`var tF=S.fam.find(f=>f.human),tBase=JSON.stringify(tF.m);
var tLife=(o,work)=>{const m=tF.m=JSON.parse(tBase);Object.assign(m,{hunt:null,jobTBC:0,fjFail:0,noJob:0,study:0,forced:false,age:68,pt:null,kids:[],tmp:[],pend:[],home:300000});for(const[k]of POTS)if(k!=='home')m[k]=0;for(const k in m.d)m.d[k]=0;Object.assign(m,o);tF.work=work||'stop';tF.acts={};tF.dec={};tF.dd=0;tF.pcs=null;tF._ra=null;return m};
var tText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
var tTips=h=>{const d=document.createElement('div');d.innerHTML=h;return[...d.querySelectorAll('[data-tip],[title]')].map(e=>(e.dataset.tip||'')+(e.title||'')).join('|')};
var tPan=F=>tsBoxes(F)+raInner(F)+raTypes(F)+raFive(F)+raMore(F);
var tSnap=()=>JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:v)`);
/* the lives: [name, pots and age, work] */
const L=[['comfortable at 68',{cash:44514,idx:237989,bond:118994,shel:1688623}],['modest at 68',{cash:20000,shel:150000}],['only a jar at 72',{cash:9000,age:72}],['spends too much at 68',{cash:30000,shel:300000,life:30000}],['stopped at 55',{cash:40000,idx:900000,shel:500000,age:55}],['very old',{cash:50000,idx:200000,age:91}],['working at 45',{cash:20000,idx:60000,shel:90000,age:45},'steady'],['in debt at 33',{cash:3000,shel:36000,age:33,life:14000},'steady']];
for(const[tag,o,work]of L)run(tag,()=>{E(`tLife(${JSON.stringify(o)},${JSON.stringify(work||'stop')})`);if(tag==='in debt at 33')E('tF.m.d.card=11000');
  E('raKey(tF)');const s0=E('tSnap()'),W0=E('var tR0=Math.random,tN=0;Math.random=()=>{tN++;return tR0()};S.W'),j=E('JSON.stringify(raCalc(tF))');E('Math.random=tR0');
  if(E('tN'))bad('the forecast rolls the game\'s dice',tag);if(E('tSnap()')!==s0||E('S.W')!==W0)bad('the forecast changes the game',tag);if(E('raErr'))bad('a life in the forecast broke',`${tag}: ${E('raErr')}`);if(j==='null')return bad('no forecast',tag);
  const r=JSON.parse(j),[a,b,c]=r.out;if(/45|modest/.test(tag)&&E('JSON.stringify(raCalc(tF))')!==j)bad('the forecast is different the second time',tag);
  if(!(a<=b&&b<=c)||r.B.some(x=>!(x[1]<=x[2]&&x[2]<=x[3])))bad('poor luck beats good luck',tag);const now=E('tF.m.cash+tF.m.idx+tF.m.bond+tF.m.shel-tF.m.d.card');if(Math.abs(r.B[0][2]-now)>1)bad('the chart does not start from what is owned',`${tag}: ${r.B[0][2]} / ${now}`);
  const t=E('tText(tPan(tF))'),sum=E('raKinds(tF.m).reduce((a,x)=>a+x[1],0)-tF.m.d.card');if(Math.abs(sum-now)>1)bad('a pot is counted twice or left out',`${tag}: ${sum} / ${now}`);
  const pc=E('Math.floor(Math.max(0,engPay(tF.m))/costs(tF.m)*100)');/* the line under the PIE says the same share while there is no pension in it (v72.78: 70% and 71% side by side) */if(E('tF.m.age<68&&!(dbNow(tF.m)>0)')&&E('Math.floor(slicePts(tF.m).pi)')!==Math.min(100,pc))bad('the PIE and the money panel give two shares',`${tag}: ${E('slicePts(tF.m).pi')} / ${pc}`);if(!t.includes(pc+'%of living costs covered'))bad('living costs covered is not the engine\'s share',`${tag}: want ${pc}%`);if(/\bfree\b(?! time)|undefined|NaN|null/i.test(t))bad('an unclear or broken word',`${tag}: ${t.slice(0,120)}`);
  const ticks=(t.match(/✓ past/g)||[]).length;if(ticks!==r.out.filter(x=>x>r.to).length)bad('the rows and the forecast disagree',tag);
  const lad=E('tText(ladHTML(tF))'),left=E('(b=>b.In-b.Out)(budget(tF))');if(/In the red/.test(lad))bad('"In the red" is back',tag);
  if(r.ret){const x=E('JSON.stringify(raBud(tF))'),B=JSON.parse(x);if((r.out[0]>r.to)!==(r.bud>=r.Out-1))bad('the budget and the forecast disagree',`${tag}: lasts to ${r.out[0]}, budget ${Math.round(r.bud)}, spends ${Math.round(r.Out)}`);
    const at=q=>{E(`tF.m.tmp.push({a:${q},y:99,k:'live'})`);const o=E('raCalc(tF).out[0]');E('tF.m.tmp.pop();raCalc(tF)');return o},ex=r.bud-r.Out;if(r.bud>r.In0+500&&at(ex)<=r.to)bad('the yearly budget runs out',`${tag}: ${Math.round(r.bud)}`);if(at(ex+Math.max(1500,r.bud*.1))>r.to)bad('the yearly budget is too careful',`${tag}: ${Math.round(r.bud)}`);
    if(!t.includes(E(`raC(${B.bud})`)+'yearly budget'))bad('the panel shows another budget',tag);
    if(left<-100){const w0=B.ok?'Inside the yearly budget':'Over the yearly budget';if(!lad.includes(w0))bad('the ladder says something else',`${tag}: wants "${w0}"`);if(B.ok){if(E('flowCols(tF).some(c=>/Short/.test(c[0]))'))bad('the pay chart says short when it is not',tag);if(!lad.includes(E(`raC(${B.bud})`)))bad('the ladder shows another budget',tag);if(/hort by|short each/.test(lad+t+E("tText(liqStrip(tF,'r'))"))||/short/.test(E("stPurse(tF,'m','')")))bad('told they are short when they are not',tag)}}
    if(!B.ok&&/no longer has to work|Enough for life/.test(t))bad('the headline is too kind',tag)}
  else{const f=E('tText(freeHTML(tF))'),m=/Work can stop at (\d+)/.exec(f);const out=/runs out at about (\d+)/.exec(f);if(b<=r.to?!out||+out[1]!==b:r.free[1]<999?!m||+m[1]!==r.free[1]:m)bad('"Work can stop at" and the forecast disagree',`${tag}: ${f} / ${r.free}`);if(left<-100&&!/Short by/.test(lad))bad('a real gap has lost its warning',tag)}});
/* both kinds must have been met, or the checks above prove nothing */
run('both kinds',()=>{const ok=o=>{E(`tLife(${JSON.stringify(o)})`);E('raCalc(tF)');return E('raBud(tF).ok')};if(!ok(L[0][1])||ok(L[3][1]))bad('the test lives are not one of each')});
/* nothing left today, only a card: no words about savings that aren't there */
run('nothing left',()=>{E("tLife({age:88,home:0});tF.m.d.card=35000;raCalc(tF)");const t=E('tText(tPan(tF)+ladHTML(tF))');if(!/already gone/.test(t)||/runs out at about|savings themselves pay/.test(t)||(t.match(/gone now/g)||[]).length!==3)bad('nothing left, but the panel talks of savings',t.slice(0,300))});
/* the last five years */
for(const q of[.01,.3,2.6,-.2])run('five years '+q,()=>{E(`tLife({cash:20000,idx:300000});tF.pcs={fs0:tF.m.fs,age0:tF.m.age-YPC,pg:{idx:${q}*150000,home:99999},rows:Array(YPC).fill({living:150000/YPC})}`);const t=E('tText(raFive(tF))'),e=E(`raC(${Math.abs(q)*150000})`);if(!t.includes((q<0?'lost ':'earned ')+e)||(q>1)!==t.includes('more than the '+E('raC(150000)')))bad('the five-year line is wrong',`${q}: ${t}`)});
/* usual growth covers every pot listed beside it */
for(const age of[50,60])run('usual growth '+age,()=>{E(`tLife({idx:200000,shel:400000,age:${age}})`);const want=(200000+(age>=58?400000:0))*.045,t=E(`tText(liqStrip(tF,'l'))`);if(!t.includes('+'+E(`C(${want})`)))bad('usual growth leaves a pot out, or counts a locked one',`age ${age}: want ${want}`)});
/* nothing moves when only the future does */
run('the luck ahead',()=>{for(const[o,work]of[[{cash:20000,idx:200000,bond:90000,shel:300000,age:45},'steady'],[{cash:20000,idx:200000,bond:90000,shel:300000},'stop']]){E(`tLife(${JSON.stringify(o)},'${work}');tF.m.d.mort=60000;tF.m.yG={idx:9000,bond:900,shel:9000};potHist(tF.m);var tW=S.W;var tAll=()=>{raCalc(tF);const h=tPan(tF);return tText(h)+tTips(h)+JSON.stringify(tF._ra.r)+Object.keys(TIPH).filter(k=>/^pc_/.test(k)).map(k=>TIPH[k]()).join('|')}`);
  const a=E('tAll()');for(const v of[.45,-.35]){const b=E(`S.W=tW.map((x,c)=>c<S.ch?x:{...x,yrs:x.yrs.map((y,i)=>({...y,idx:${v},bond:${v}/3,cash:${v}/9,infl:.09,hy:3,debt:c===S.ch&&!i?y.debt:.05}))});tAll()`);E('S.W=tW');if(a!==b){let i=0;while(a[i]===b[i])i++;bad('the panel gives away the years to come',`"${a.slice(Math.max(0,i-60),i+30)}" / "${b.slice(Math.max(0,i-10),i+30)}"`)}}}
  const r=E(`rStat('idx').avg`);if(!(r>.03&&r<.05))bad('shares no longer average 3% to 5% a year after prices',r)});
console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0);
