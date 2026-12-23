// Childcare check (33-childcare.js, v72.38). Fails when:
//  - a worked example of the year's childcare bill differs from the UK rules (Coram 2026 prices, free hours, Tax-Free Childcare,
//    Universal Credit's 85% and its cap, the £100,000 line for either parent, school-age clubs to 11);
//  - a family gets Hearth Relief childcare and the Nursery Top-up in the same year, or Relief childcare while a parent isn't working;
//  - the plan's care week says one thing and the money engine charges another (working rule 3), or a year doesn't add up;
//  - covering days at home doesn't cut the right parent's pay, or a grandparent's help ends without the nursery taking the days;
//  - the plan's budget counts pay for days a parent spends at home;
//  - the plan leaves out help that is claimed and paid (Hearth Relief and the rest), or the recap's shortfall does;
//  - a childcare card or Mira chat breaks (undefined, NaN, over 120 words).
// Usage (repo root): node tools/cc-check.js   (HTML= for another build)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let errs=0,done=0,N=0;const bad=new Map(),flag=(k,ex)=>{const b=bad.get(k)||{n:0,ex};b.n++;bad.set(k,b)};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(11);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const T=(name,body)=>{N++;try{const out=JSON.parse(dom.window.eval(`(()=>{const out=[],no=(k,x)=>out.push([k,String(x)]);
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent},near=(a,b,t=2)=>Math.abs(a-b)<=t;
 const said=(k,h)=>{const t=txt(h),n=t.split(/\\s+/).filter(Boolean).length;if(/undefined|NaN|null|\\[object/.test(t))no('a broken line',k+': '+t);if(n>120)no('over 120 words',k+': '+n+' words: '+t);return t};
 // a working parent of 32 on ◕40,000, with or without a working partner, and children of the given ages
 const life=o=>{S=newGame({...S.su,gens:1});const F=S.fam.find(f=>f.human),m=F.m;S.cur=S.fam.indexOf(F);for(const[k]of POTS)m[k]=0;for(const k in m.d)m.d[k]=0;
  Object.assign(m,{age:32,track:'office',lvl:1,wage:o.wage||40000,wageX:1,raise:0,chMult:1,noJob:0,noPay:0,forced:false,study:0,hunt:null,jobTBC:0,pay1:22,cash:o.cash??20000,home:0,rent:9000,tmp:[],pend:[],anc:o.anc||[],crg:null,ccw:o.ccw||null,ccMig:1,soloTo:0,life:0,_ccR:undefined},o.m||{});
  m.kids=(o.ages||[1]).map((a,i)=>({name:['Ada','Ben','Cal'][i],fs:8+i,born:32-a,tie:60}));
  m.pt=o.pt===0?null:{on:true,name:'Rowan',fs:21,off:o.poff||0,bond:70,w:o.pw||30000,track:'office',lvl:1,since:28,met:25,pen:0,noJob:o.pjob===0?1:0,...(o.p||{})};
  F.work=o.work||'steady';F.pen=1;F.ssac=0;F.ins={};F.cs=newCS(m);F.seenC={};window.__auditLog=[];return[F,m]};
 const yr=F=>year(F,{cash:.0,idx:.0045,bond:0,infl:.02,debt:0,hy:1},null);
 const hr=k=>UKP[k]/50;
 ${body}
 return JSON.stringify(out)})()`));out.forEach(([k,x])=>flag(k,name+': '+x));done++}catch(e){errs++;console.log('EXC',name,e.stack.split('\n').slice(0,4).join(' | '))}};

T('worked examples',`
 {const[F,m]=life({ages:[1]});const b=ccBill(m);const want=Math.round((51*50-1140)*hr('ccU2'));if(!b.E)no('two working parents do not get the free hours',JSON.stringify(b));if(!near(b.P,want))no('a one-year-old, five days, with free hours',b.P+' / '+want);if(!near(b.tfc,2000))no('the Nursery Top-up is not 20% up to the limit',b.tfc)}
 {const[F,m]=life({ages:[1],pw:130000});const b=ccBill(m);const want=Math.round(51*50*hr('ccU2'));if(b.E||!b.over)no('a partner over the line still gets the free hours','');if(!near(b.P,want))no('a one-year-old with no free hours',b.P+' / '+want);if(b.tfc)no('the Top-up over the line',b.tfc)}
 {const[F,m]=life({ages:[1],wage:95000});const b=ccBill(m);if(b.E)no('the meeple over the line still gets the free hours','');F.ssac=1;const b2=ccBill(m);if(!b2.E)no('pay swapped into the pension does not bring the family back under the line',ccMeG(F,m))}
 {const[F,m]=life({ages:[3],pjob:0});const b=ccBill(m);if(b.P!==0||!b.fr.home)no('a parent at home still pays for childcare',b.P)}
 {const[F,m]=life({ages:[3],pw:30000,ccw:{d:3,who:'pt',g:0}});const b=ccBill(m);const want=Math.round((51*30-1140)*hr('ccP'));if(!near(b.P,want))no('a three-year-old, three days, free hours',b.P+' / '+want);if(!near(ptKF(m,m.age),.6))no('the partner covering two days does not work three',ptKF(m,m.age))}
 {const[F,m]=life({ages:[7]});const b=ccBill(m);const want=Math.round(UKP.ccA*38+6*UKP.ccH);if(!near(b.P,want))no('a seven-year-old: after-school and holiday clubs',b.P+' / '+want)}
 {const[F,m]=life({ages:[7],pt:0});const b=ccBill(m);const want=Math.round(UKP.ccA*38+9*UKP.ccH);if(!near(b.P,want))no('a single parent needs more holiday club',b.P+' / '+want)}
 {const[F,m]=life({ages:[12]});if(ccOn(m)||ccBill(m).P)no('care is still paid for a 12-year-old','')}
 {const[F,m]=life({ages:[0]});const b=ccBill(m);const want=Math.round((51*50-1140)*hr('ccU2')*.25);if(!near(b.P,want))no('the first year is mostly parental leave',b.P+' / '+want)}
 {const[F,m]=life({ages:[1],pt:0,ccw:{d:1,who:'me',g:0}});const b=ccBill(m);if(b.E)no('a parent under the 16-hour line still gets the free hours',ccMeG(F,m))}`);

// v72.42: the plan's budget left out the days a parent covers at home, so a three-day week looked as good as five
T('the plan counts the pay the engine pays',`for(const o of[{ages:[1],ccw:{d:3,who:'me',g:0}},{ages:[1],ccw:{d:1,who:'both',g:0}},{ages:[3],pt:0,ccw:{d:3,who:'me',g:0}},{ages:[1],ccw:{d:3,who:'me',g:0},work:'part'},{ages:[1],ccw:{d:5,who:'both',g:0}},{ages:[3],ccw:{d:3,who:'pt',g:0}}]){const[F,m]=life(o);const plan=budget(F).P.inc,i0=F.cs.inc||0,full=wage(m)*wkInc(F,m)*ccMeP(F,m);if(!near(plan,full,1))no('the plan shows other pay than the days worked',JSON.stringify(o.ccw)+': '+Math.round(plan)+' / '+Math.round(full));const p5=budget(Object.assign({},F,{m:{...m,ccw:{...m.ccw,d:5}}})).P.inc;if(o.ccw.d<5&&o.ccw.who==='me'&&!o.work&&!(plan<p5*.7))no('three days at work look as good as five on the plan',Math.round(plan)+' / '+Math.round(p5))}`);

// v72.43: the plan's five-year warning and the recap's "spent more than came in" left out Hearth Relief, so families on it looked tens of thousands short
T('the plan counts the help the engine pays',`let relief=0;for(const o of[{ages:[1,3],pt:0,wage:24000,cash:0},{ages:[7],pt:0,wage:24000,cash:0},{ages:[1],wage:22000,pw:20000,cash:0},{ages:[1],wage:60000,pw:50000},{ages:[12],pt:0,wage:22000,cash:0},{ages:[],pt:0,wage:22000,cash:0,m:{rent:9000}},{ages:[2],pt:0,wage:22000,cash:0,m:{forced:true,esaOK:true,fY:1,lcwra:1,pip:{st:'on',pre:1}},work:'stop'},{ages:[],pt:0,m:{age:72},work:'stop',cash:2000}])for(const cl of[1,0]){
  const[F,m]=life(o);m.claim=cl?{hr:1,dis:1,ca:1,jsa:1,esa:1}:{};m.relief=1;const k0=m._ccR,b=budget(F),P=b.P,H=P.H||{},n=JSON.stringify(o)+(cl?'':' not claimed');if(m._ccR!==k0)no('the plan changes how childcare is helped',n);
  // the engine's own year, for the same age: year() ages the meeple first, so the plan is asked again at that age
  const src={};const st=snTrack;snTrack=(f,s,a)=>{if(f===F)Object.assign(src,s)};try{yr(F)}finally{snTrack=st}
  for(const k of['hr','ctr','fsm','esa','dis','ca']){const e=src[k]||0,p=H[k]||0;if(k==='hr')relief+=e>1;if(Math.abs(e-p)>Math.max(600,e*.12))no('the plan and the engine disagree about help: '+k,n+': plan '+Math.round(p)+', paid '+Math.round(e))}
  if(P.H){const t=Object.values(P.H).reduce((a,v)=>a+v,0),sum=P.inc-P.pen-P.tx-P.ni+P.dA+P.oth+P.ben+P.pts+P.sn+P.slB+t;if(!near(sum,b.In,2))no('money in does not add up on the plan',n+': '+sum+' / '+b.In)}}
 if(relief<3)no('too few families on Relief to test',relief);
 {const[F,m]=life({ages:[1,3],pt:0,wage:24000,cash:0});m.claim={hr:1};m.d.card=3000;F.cs.card=3000;const b=budget(F);F.cs.bud0=b;F.cs.sn={hr:(b.P.H||{}).hr*5||0,ctr:6500,fsm:0};const gap=b.Out-b.In,t=txt(ranShortHTML(F)),x=t.match(/spent ◕([\\d,]+) a year more/);if(gap>100?!x||!near(+x[1].replace(/,/g,''),gap,60):x)no('the recap gives another shortfall than the plan',t.slice(0,200)+' / '+gap);
  const b1={...b,In:b.In-(b.P.hlp||0),P:{...b.P,hlp:0,H:{}}};F.cs.bud0=b1;const y=txt(ranShortHTML(F)).match(/spent ◕([\\d,]+) a year more/),v=y?+y[1].replace(/,/g,''):0;if(v>Math.max(100,gap)+60)no('help claimed after the plan was made is left out of the recap',v+' / '+gap)}`);

T('Hearth Relief or the Top-up, never both',`
 {const[F,m]=life({ages:[1,3],pt:0,wage:24000,cash:0});const b=ccBill(m);yr(F);const r=F.cs.rows?F.cs.rows[0]:null;if(m._ccR==='uc'){if(!(ccUC(m)>0))no('Relief chosen with no childcare part','')}else if(m._ccR!=='tfc')no('no route chosen',m._ccR);
  const cap=UK.uccM2;const uc=ccUC(m),want=.85*Math.min(ccBill(m).P,cap);if(!near(uc,want))no('Relief childcare is not 85% up to the cap',uc+' / '+want);if((window.__auditLog||[]).length)no('the year does not add up',JSON.stringify(window.__auditLog[0]))}
 {const[F,m]=life({ages:[1],pt:0,wage:24000,work:'stop'});if(ccUC(m)>0)no('Relief childcare with nobody working',ccUC(m))}
 {const[F,m]=life({ages:[1],wage:60000,pw:50000});yr(F);if(m._ccR==='uc')no('a well-paid family takes Relief childcare','')}`);

T('the screen and the engine agree',`for(const o of[{ages:[1]},{ages:[1,6]},{ages:[3],ccw:{d:3,who:'both',g:0}},{ages:[9],pt:0},{ages:[2],pw:120000},{ages:[1],pt:0,wage:22000,cash:0}]){const[F,m]=life(o);yr(F);
  const h=ccHTML(F),t=said('care week '+JSON.stringify(o),h),net=ccNet(m),mm=t.match(/You pay ◕([\\d,]+)/);if(!mm||!near(+mm[1].replace(/,/g,''),net))no('the care week shows another bill',t+' / '+net);
  const base=costs({...m,kids:[]});if(!near(costs(m)-base,net,3)&&!m.tmp.length)no('costs do not include the care week',costs(m)-base+' / '+net);
  for(let y=0;y<4;y++)yr(F);if((window.__auditLog||[]).length)no('the year does not add up',JSON.stringify(window.__auditLog[0]))}`);

T('covering days changes the right pay',`
 {const[F,m]=life({ages:[1],ccw:{d:3,who:'me',g:0}});const g0=wage(m);if(!near(ccMeP(F,m),.6,.001))no('the meeple covering two days does not work three',ccMeP(F,m));const x0=m.wageX;yr(F);if(!(m.wageX<x0))no('pay keeps growing on a three-day week','')}
 {const[F,m]=life({ages:[1],ccw:{d:3,who:'both',g:0}});if(!near(ccMeP(F,m),.8,.001)||!near(ptKF(m,m.age),.8,.001))no('turn about is not four days each',ccMeP(F,m)+' '+ptKF(m,m.age))}
 {const[F,m]=life({ages:[1],ccw:{d:3,who:'me',g:0},work:'part'});if(!near(ccMeP(F,m)*wkInc(F,m),.5,.001))no('part-time and a short care week cut pay twice',ccMeP(F,m)*wkInc(F,m))}
 {const[F,m]=life({ages:[1],ccw:{d:3,who:'me',g:2,gw:'Edith',gTo:33}});if(!near(ccMeP(F,m),1,.001))no('a grandparent\\'s two days do not keep full pay',ccMeP(F,m));yr(F);yr(F);if(m.ccw.g!==0||m.ccw.d!==5)no('when the grandparent stops, the nursery does not take the days',JSON.stringify(m.ccw));if(!(F.cs.ev||[]).some(e=>/couldn't manage/.test(e)))no('the end of the grandparent\\'s help is not in the story','')}`);

T('cards and Mira read well',`for(const o of[{ages:[0]},{ages:[2],pt:0},{ages:[1],wage:101000},{ages:[1],anc:[{name:'Edith',fs:5,age:85,at:50}]}]){const[F,m]=life(o);
  for(const c of[PTCARD,SOLOCARD,GRANCARD,CLIFFCARD]){if(!c.due(m))continue;const L=c.c.filter(x=>!x.ok||x.ok(m));if(L.length<2)no('a card with no choice',c.id);said(c.id,c.x(m)+' '+L.map(x=>x.l+' '+(x.s||'')).join(' '));const[F2,m2]=life(o);const r=c.c[0].f(m2,F2);said(c.id+' result',r)}}
 {const[F,m]=life({ages:[1],anc:[{name:'Edith',fs:5,age:85,at:50}]});if(!GRANCARD.due(m))no('a living grandparent never offers',JSON.stringify(granOf(m)))}
 {const[F,m]=life({ages:[1],pt:0});if(!SOLOCARD.due(m))no('a single parent is never asked','')}
 {const[F,m]=life({ages:[1],wage:101000});if(!CLIFFCARD.due(m))no('the ◕100,000 line is never shown',ccMeG(F,m))}
 {const[F,m]=life({ages:[1]});F.human=1;m.moq=[];const n=(m.moq||[]).length;ccMira(F,m,6000,2000);const mo=(m.moq||[]).slice(-1)[0];if(mo)said('mira',mo.title+' '+mo.line+' '+mo.sub)}`);

for(const[k,b]of bad)console.log(`${b.n} x bad childcare: ${k} | e.g. ${b.ex}`);
console.log('games',done,'/',N,'errors',errs);process.exitCode=done===N&&!errs&&!bad.size?0:1;
