// The money panel's own figures are true (three wrong ones found on 25 December 2026). Fails when:
//  - "Drawn from savings" counts a pot twice, or counts a pension that is still locked, or calls a gap of more than 4% of the real savings "as planned";
//  - "Last year your money earned..." gives anything but last year's earnings and the living costs;
//  - what the investments usually grow by leaves out a pension the panel lists as savings to draw on;
//  - any figure on the panel or in its tooltips changes when only the years to come change (that would give away the luck ahead).
// Usage (repo root): node tools/panel-money-check.js   (HTML=... for another build). Prints the ci-check.sh summary format.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
let n=0,errs=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`1 x ${k} | ${x??''}`)};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}}}}),w=dom.window;
const E=c=>w.eval(c);
E(`{const P=__pie;P.S.su.gens=1;P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();document.querySelector('#go').click();S.ch=10;S.phase='plan'}`);
E(`var tF=S.fam.find(f=>f.human),tBase=JSON.stringify(tF.m);
var tLife=(o,work)=>{const m=tF.m=JSON.parse(tBase);Object.assign(m,{hunt:null,noJob:0,study:0,forced:false,age:68,pt:null,kids:[],tmp:[],pend:[],home:300000});for(const[k]of POTS)if(k!=='home')m[k]=0;for(const k in m.d)m.d[k]=0;Object.assign(m,o);tF.work=work||'stop';tF.acts={};tF.dec={};tF.dd=0;tF.pcs=null;tF.ioH={};return m};
var tText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
var tTips=h=>{const d=document.createElement('div');d.innerHTML=h;return[...d.querySelectorAll('[data-tip],[title]')].map(e=>(e.dataset.tip||'')+(e.title||'')).join('|')}`);
const run=(label,f)=>{n++;try{f()}catch(e){bad('stopped',label+': '+e.message)}};
/* 1: what is drawn, and from how much */
const open={cash:44514,idx:237989,bond:118994,shel:1688623},locked={cash:40000,idx:900000,shel:500000};
for(const[tag,o,age,forced,sum]of[['pension open, 68',open,68,false,2090120],['pension open, 60',open,60,false,2090120],['pension locked, 50',locked,50,false,940000],['too ill to work, 50',locked,50,true,1440000]])run(tag,()=>{
  E(`tLife(${JSON.stringify({...o,age,forced})})`);const gap=E('(b=>b.Out-b.In)(budget(tF))');if(!(gap>0))return bad('the test has no gap to draw',tag);
  const t=E('tText(ioHTML(tF))'),m=/Drawn from savings, as planned: about ([\d.]+)% a year of (◕[\d.,]+[km]?)\./.exec(t);if(!m)return bad('a small gap in retirement is not "as planned"',tag);
  if(m[2]!==E(`C(${sum})`))bad('drawn from the wrong amount',`${tag}: says ${m[2]}, owns ${E(`C(${sum})`)}`);if(Math.abs(+m[1]-gap/sum*100)>.051)bad('the yearly share is wrong',`${tag}: says ${m[1]}%, is ${(gap/sum*100).toFixed(2)}%`)});
/* the 4% line, just under and just over, with nearly everything in the pension (the case that was counted twice) */
for(const[r,want]of[[.039,true],[.041,false],[.06,false]])run('4% line '+r,()=>{E('tLife({cash:1000,shel:500000})');for(let i=0;i<20;i++){const g=E('(b=>b.Out-b.In)(budget(tF))');E(`tF.m.shel=${g/r-1000}`)}
  const real=E('(b=>b.Out-b.In)(budget(tF))/(tF.m.cash+tF.m.shel)');if(Math.abs(real-r)>.0005)return bad('the test missed its share',real);const plan=/Drawn from savings, as planned/.test(E('tText(ioHTML(tF))'));if(plan!==want)bad(want?'a gap under 4% is called short':'a gap over 4% is called planned',(r*100).toFixed(1)+'%')});
/* 2: what the money earned last year */
for(const q of[.3,.6,1,2.6])run('earned '+q,()=>{E(`tLife({cash:20000,idx:3000000});tF.m.yG={idx:costs(tF.m)*${q}}`);const t=E('tText(cmpHTML(tF))'),m=/Last year your money earned (.*)$/.exec(t);if(!m)return bad('no line about last year',q);
  if(!m[1].startsWith(E('C(tF.m.yG.idx)'))||!m[1].includes('living costs are '+E('C(costs(tF.m))')))bad('the line about last year is wrong',`${q} of living costs: "${m[1]}"`)});
/* 3: usual growth covers every pot listed beside it */
for(const age of[50,60])run('usual growth '+age,()=>{E(`tLife({idx:200000,shel:400000,age:${age}})`);const want=(200000+(age>=58?400000:0))*.045,t=E(`tText(liqStrip(tF,'l'))`);if(!t.includes('+'+E(`C(${want})`)))bad('usual growth leaves a pot out, or counts a locked one',`age ${age}: want ${want}`)});
/* 4: nothing on the panel moves when only the future does */
run('the luck ahead',()=>{E(`tLife({cash:20000,idx:200000,bond:90000,shel:300000,age:45},'steady');tF.m.yG={idx:9000,bond:900,shel:9000};potHist(tF.m);var tW=S.W;var tAll=()=>{const h=ioHTML(tF);return tText(h)+tTips(h)+Object.keys(TIPH).filter(k=>/^pc_/.test(k)).map(k=>TIPH[k]()).join('|')}`);
  const a=E('tAll()');for(const v of[.45,-.35]){const b=E(`S.W=tW.map((x,c)=>c<S.ch?x:{...x,yrs:x.yrs.map(y=>({...y,idx:${v},bond:${v}/3,cash:${v}/9}))});tAll()`);E('S.W=tW');if(a!==b){let i=0;while(a[i]===b[i])i++;bad('the panel gives away the years to come',`"${a.slice(Math.max(0,i-60),i+30)}" / "${b.slice(Math.max(0,i-10),i+30)}"`)}}
  const r=E(`rStat('idx').avg`);if(!(r>.03&&r<.05))bad('shares no longer average 3% to 5% a year after prices',r)});
console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0);
