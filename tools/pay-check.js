// Pay check (v72.31): advertised pay is paid pay, and nobody employed full time earns less than the legal minimum.
// Found by the council thread: the job board said an IT job "Starts ◕26,000", the first payslip said about ◕20,200,
// and a shop job at 18 paid less than the UK minimum wage. The money audit only checks that money adds up.
//  1. For every job, first two rungs, every region, ages 18 to 60 and an unlucky pay draw: the first number in the advert
//     (board, letters, tooltip) is what the money engine then pays for the year. Gig work and commission swing, so theirs is the average.
//  2. The worst case still earns the legal minimum for that age: lowest-paid employer, pay already cut by half, worst commission
//     year, long hours, a partner. Apprentices: the apprentice rate under 19 or in the first year, then the rate for their age.
//  3. The promotion, next-step and graduate adverts, what a pay cut or a raise says, and an apprentice's second year match the pay too.
// The legal rates below are typed from GOV.UK on purpose, not read from the rule book. Update them each April.
// Usage: node tools/pay-check.js   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const HOURS=37.5*52,R21=12.71,R18=10.85,RAPP=8;// https://www.gov.uk/national-minimum-wage-rates, from 1 April 2026
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let errs=0;const agg={};let n=0;
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(7);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}}).window,P=w.__pie;
w.__bad=(k,ex)=>{(agg[k]=agg[k]||{n:0,ex}).n++};w.__n=()=>n++;
w.__min=(age,app,yrs)=>HOURS*(age<18||app&&(age<19||yrs<1)?RAPP:age<21?R18:R21);
try{
P.S.su.gens=1;P.S.su.depth='full';P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
w.eval(`(()=>{const F=S.fam.find(f=>f.human),k=F.m,keep={cs:F.cs,work:F.work};let got=0;
window.niYear=(m,a,g)=>{got=g};window.snTrack=()=>{};
const mk=o=>{const m=JSON.parse(JSON.stringify(k));for(const[p]of POTS)m[p]=0;Object.assign(m.d,{card:0,car:0,student:0,mort:0});Object.assign(m,{pt:null,kids:[],tmp:[],study:0,noJob:0,noPay:0,hunt:null,forced:false,pend:[],dr:[],pet:null,grad:0,uni:null,jobTBC:0,raise:0,wageX:1,xp:0,soloTo:0,crg:null,basis:{}},o);return m};
const one=(m,work,rs)=>{if(rs)m.rs=rs;F.m=m;F.work=work||'steady';F.cs=newCS(m);m.chMult=1;m.halfY=0;got=0;year(F,{idx:0,bond:0,debt:0,stock:0,star:0,hype:0,infl:0,flat:0,home:0},{});return got};
// gig pay and commission swing with luck: the average of many years for the advert, the worst of them for the law
const sw=(m,work,fn)=>{const T=TRACKS[m.track];if(!T.gig&&!T.com)return one(m,work);const k=JSON.stringify(m),g=[];for(let i=1;i<=60;i++)g.push(one(JSON.parse(k),work,1+(i*35791394.9|0)));return fn(g)},run=(m,work)=>sw(m,work,g=>g.reduce((a,b)=>a+b,0)/g.length),worst=(m,work)=>sw(m,work,g=>Math.min(...g));
const num=t=>{const x=/◕([\\d,]+)(k?)/.exec(t||'');return x?+x[1].replace(/,/g,'')*(x[2]?1000:1):NaN};
const near=(a,b,T)=>Math.abs(a-b)<=(a>=99500?1000:1)+(T.com||T.gig?.03*b:0);
// the lowest-paying employer for each job, out of many faces
const low={};for(const tr in TRACKS){let b=9;for(let fs=1;fs<400;fs++){const p=pmOf({fs},tr);if(p<b){b=p;low[tr]=fs}}}
try{
for(const tr in TRACKS){const T=TRACKS[tr];for(const l of[0,1]){if(needDeg(tr,l))continue;const free=T.gig||(T.se||[]).includes(l),app=/^Apprentice/.test(T.t[l]);
 for(const age of[18,19,20,21,24,30,45,60])for(const reg of Object.keys(REG)){
  // 1: advert against payslip, for a newcomer
  const other=tr==='retail'?'care':'retail',m=mk({age,reg,fs:low[tr],xp:age>20?20000:0});setJob(m,other,0);
  const ad=[hPayS(m,tr,l),jobInfo(m,tr,l).replace(/^In [^:]+: /,''),jobBrief(jobInfo(m,tr,l))].map(num),law=__min(age,app,0);
  setJob(m,tr,l);const paid=run(m,'steady');__n();
  ad.forEach((a,i)=>{if(!near(a,paid,T))__bad('advertised pay is not what is paid ('+['board','tooltip','letter'][i]+')',T.t[l]+' at '+age+' in '+reg+': advert '+a+', paid '+Math.round(paid))});
  // 2: the worst case against the law
  if(!free){for(const[work,cut,hrs]of[['steady',1,1],['steady',.5,1],['hustle',.5,1.2],['part',.5,.5]]){const q=mk({age,reg,fs:low[tr],wageX:cut});setJob(q,tr,l);const g=worst(q,work);__n();if(g<law*hrs-1)__bad('employed below the legal minimum wage ('+work+(cut<1?', after a pay cut':'')+')',T.t[l]+' at '+age+' in '+reg+': paid '+Math.round(g)+', minimum '+Math.round(law*hrs))}
   const p=mk({age,reg});p.pt={on:1,name:'Pat',off:0,track:tr,lvl:l,w:T.p[l]*.6*REG[reg].p,since:age,noJob:0,noPay:0};const g=ptGross(p,age);if(g<law-1)__bad('a partner employed below the legal minimum wage',T.t[l]+' at '+age+': '+Math.round(g)+', minimum '+Math.round(law))}
 }
 // 3: an apprentice's second year, as the advert says
 if(app)for(const age of[18,20,30]){const m=mk({age,reg:'bright',fs:low[tr]});setJob(m,'retail',0);const t=hPayS(m,tr,l),y2=num((/\\(([^)]*) after a year/.exec(t)||[])[1]);setJob(m,tr,l);m.age++;const g=run(m,'steady');if(!near(y2,g,T))__bad('an apprentice\\'s second year is not as advertised',T.t[l]+' at '+age+': '+t+', paid '+Math.round(g));if(g<__min(age+1,true,1)-1)__bad('an apprentice past the first year is below the minimum for their age',T.t[l]+' at '+(age+1)+': '+Math.round(g))}
}}
// graduate adverts, read before graduation, against the first year after it
for(const tr of['law','tech','teach','gov','design','sales']){const l=tr==='teach'?1:0,m=mk({age:20,reg:'gild',grad:1,subj:'mid',gradAt:21,study:1,uni:{n:2,hrs:15}});setJob(m,'retail',0);const ad=num(hPayS(m,tr,l));m.age=21;m.study=0;setJob(m,tr,l);const g=run(m,'steady');if(!near(ad,g,TRACKS[tr]))__bad('graduate advert is not what is paid',TRACKS[tr].t[l]+': advert '+ad+', paid '+Math.round(g))}
// an internship on the board shows the six months' pay, not the pay of the job it may lead to
{const m=mk({age:18,reg:'bright',hunt:{on:1,r:0,rec:{},cv:[],ap:[],mo:0}});setJob(m,'retail',0);F.m=m;F.cs=newCS(m);window.__audit=0;try{hBoardMo(F)}finally{window.__audit=1}
 const i=hBoard(m).findIndex(o=>o.k==='int'),b=document.querySelector('[data-hbo="'+i+'"] small'),x=b&&b.textContent;if(!x)__bad('no internship advert found to check','');else if(num(x)!==hPay6(m,37.5))__bad('an internship advert is not what is paid',x+' | '+hPay6(m,37.5))}
// promotion and next step on the plan
F.plan0=1;for(const age of[20,30]){const m=mk({age,reg:'salt',xp:200000});setJob(m,'retail',0);F.m=m;F.work='steady';F.cs=newCS(m);S.phase='plan';S.cur=S.fam.indexOf(F);renderPlan();const t=document.querySelector('[data-dk="job"][data-dv="up"]'),tx=t?(t.textContent+' '+(t.dataset.tip||'')):document.body.innerHTML.match(/Pay ◕[^.]*\\./)?.[0]||'',x=/ay (◕[\\d,]+) → (◕[\\d,]+)/.exec(tx),w0=wage(m);setJob(m,m.track,1);const w1=run(m,'steady');
 if(!x)__bad('no promotion advert found to check','age '+age);else if(!near(num(x[1]),w0,{})||!near(num(x[2]),w1,{}))__bad('promotion advert is not what is paid',x[0]+' against '+Math.round(w0)+' → '+Math.round(w1))}
// losing a job and getting a raise: the words match the pay, also at the minimum
window.__audit=0;try{for(const[tr,age,reg]of[['retail',22,'salt'],['tech',35,'kiln']])for(const v of['quick','hold']){const m=mk({age,reg,fs:low[tr]});setJob(m,tr,0);F.m=m;F.work='steady';F.cs=newCS(m);const w0=wage(m);BUMPS.filter(Boolean).find(b=>b.id==='jobloss').f(m,F);const o=askQ(F,{id:'job'}).o.find(z=>z[0]===v)[2],pc=/(\\d+)% less/.exec(o);askOn(F,'job',v);const w1=wage(m);if(!near(num(o),w1,{}))__bad('the pay offered after a lost job is not what is paid',o+' | '+w1);if(Math.abs((pc?+pc[1]:0)-(1-w1/w0)*100)>.6)__bad('the pay cut on screen is not the pay cut',o+' | '+w0+' → '+w1)}
 for(const x of[1,.8]){const m=mk({age:22,reg:'salt',wageX:x,fs:low.retail});setJob(m,'retail',0);F.m=m;F.cs=newCS(m);const w0=wage(m);BUMPS.filter(Boolean).find(b=>b.id==='tech').f(m,F);if(Math.abs(wage(m)/w0-1.1)>.005)__bad('"Pay up 10%" did not raise pay by 10%',w0+' → '+wage(m))}
}finally{window.__audit=1}
}finally{F.m=k;Object.assign(F,keep)}})()`);
}catch(e){errs++;console.log('EXC',String(e.stack).split('\n').slice(0,4).join(' | '))}
if(n<3000){errs++;console.log('ERR only',n,'years checked')}
const bad=Object.keys(agg);console.log('years of pay checked:',n);console.log('games',bad.length||errs?0:1,'/ 1 errors',errs);
for(const k of bad)console.log(agg[k].n,'x bad pay:',k,'| e.g.',agg[k].ex);process.exit(bad.length||errs?1:0);
