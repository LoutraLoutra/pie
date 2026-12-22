// Evidence check (v72.19): the three fixes Loutra approved on 22 Dec 2026 from calibration report 3. Usage: node tools/evidence-check.js
//  1. Calm from savings grows to six months of household costs (investments count half), then stops: the next ◕200,000 adds
//     nothing to Health, Relationships, Purpose, Fun or Freedom while working, and still adds to Security.
//  2. On "Let it grow", lifestyle can rise to 3% a year of money that can be spent, working or not. Hold and Trim never rise with wealth,
//     card debt still brakes it, and the plan screen's preview is what the money engine then does.
//  4. (v72.24) A partner's lift follows the bond: more bond never gives less, it levels off at bond 85, a bond below 40 costs Health and leaves the
//     meeple worse off than being single, and people rally round once a turn at most (a partner only from bond 65). Job-loss help is money and stays.
//  5. (v72.25) How far a second pay lifts Health, Relationships, Purpose and Fun depends on the bond; it never changes the money or Security.
//  3. The free-time point children take gives at least as much Purpose as the same point spent learning, in every turn that takes it.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const bad=[];let errs=0;const no=(t,x)=>bad.push(t+' | '+x),near=(a,b,t)=>Math.abs(a-b)<=t;
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(7);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}}).window,P=w.__pie;
P.S.su.gens=1;P.S.su.depth='full';P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
/* run fn on a plain 40-year-old with only the money given, then put the real meeple back */
w.eval(`window.__on=(o,fn)=>{const F=S.fam.find(f=>f.human),k=F.m,keep={cs:F.cs,work:F.work,life:F.life,pips:F.pips,acts:F.acts};const m=JSON.parse(JSON.stringify(k));for(const[p]of POTS)m[p]=0;Object.assign(m.d,{card:0,car:0,student:0,mort:0});
Object.assign(m,{age:40,pt:null,kids:[],tmp:[],life:0,bud:{},hd:0,study:0,noJob:0,hunt:null,forced:false,bkAge:null,miss:null,ann:0,dbp:0,room:0,pend:[],dr:[],pet:null},o.m||{});Object.assign(m.d,o.d||{});if(o.costs)m.cost+=o.costs-costs(m);m.basis={};for(const[p]of POTS)m.basis[p]=m[p];Object.assign(m.lv,{h:50,r:50,p:50,f:50});
F.m=m;F.work=o.work||'steady';F.life=o.life||'hold';F.acts={};F.pips={h:1,r:1,f:1,l:0,...(o.pips||{})};F.cs=newCS(m);try{return fn(F,m)}finally{F.m=k;Object.assign(F,keep)}};
window.__calm=o=>__on(o,(F,m)=>{const s=secOfL(m).v,c=freeOfL(F).v,calm=calmOf(m);slices(F);return{s,c,calm,...m.lv}});
window.__life=o=>__on(o,(F,m)=>lifeAhead(F,o.life));
window.__yr=o=>__on(o,(F,m)=>{const a=lifeStep(F,o.life,m.life||0,lifeT(F,o.life,0,false));year(F,{idx:0,bond:0,debt:0,stock:0,star:0,hype:0,infl:0,flat:0,home:0},{});return[a,m.life]});
window.__kid=o=>__on(o,(F,m)=>{const took=o.took,d=slices(F),v=l=>d.fx.p.filter(x=>x[1].startsWith(l)).reduce((a,x)=>a+x[2],0);return{kid:v('Time with the children'),learn:v('Learning time')}});`);
/* 1: calm */
const cm=(cash,idx,x={})=>w.__calm({costs:40000,m:{cash,idx,...(x.m||{})},d:x.d});
for(const[c,i,v]of[[0,0,0],[10000,0,.5],[20000,0,1],[0,20000,.5],[0,40000,1],[300000,0,1]]){const r=cm(c,i);if(!near(r.calm,v,.001))no('calm',`${c} cash and ${i} invested gave ${r.calm}, not ${v}`)}
if(!near(cm(20000,0,{d:{card:10000}}).calm,.5,.001))no('card debt should take from calm',cm(20000,0,{d:{card:10000}}).calm);
{const a=cm(20000,40000),b=cm(20000,240000),n=cm(0,0);for(const k of['h','r','p','f','c'])if(!near(a[k],b[k],.001))no('the next 200,000 still lifts another slice',`${k} ${a[k]} to ${b[k]}`);if(!(b.s>a.s))no('more money should still raise Security',[a.s,b.s]);if(!(a.f>n.f&&a.h>n.h))no('six months of costs should bring some calm',JSON.stringify([n,a]))}
{let p=null;for(let c=0;c<=60000;c+=2500){const r=cm(c,0);if(p&&(r.f<p.f-.001||r.h<p.h-.001||r.c<p.c-.001))no('calm fell as savings rose',c);p=r}}
/* 2: lifestyle */
const rich={work:'stop',costs:40000,m:{age:60,cash:50000,idx:4950000}};
{const g=w.__life({...rich,life:'grow'}),h=w.__life({...rich,life:'hold'}),t=w.__life({...rich,life:'trim'});if(!near(g,150000,6000))no('5m on grow should drift to about 150,000 a year',g);if(h!==0||t!==0)no('hold and trim must not rise with wealth',[h,t])}
{const s=w.__life({work:'stop',costs:20000,life:'grow',m:{age:40,cash:20000,idx:80000,shel:900000}});if(s>3001)no('a pension that is still locked counted as wealth',s)}
{const c=w.__life({...rich,life:'grow',m:{...rich.m,life:50000},d:{card:5000}});if(!(c<50000))no('card debt no longer brakes lifestyle',c)}
for(const life of['grow','hold','trim']){const[a,b]=w.__yr({...rich,life,m:{...rich.m,life:20000}});if(!near(a,b,1))no('the preview and the money engine disagree on '+life,[a,b])}
/* 3: children */
const Y=w.eval('YPC');
for(const star of[0,1])for(let a0=0;a0<18;a0++){const dr=star?w.eval(`Object.keys(DR).filter(k=>DR[k].b==='p').slice(0,1).map(id=>({id}))`):[];if(star&&!dr.length){no('no dream lifts Purpose, so the bonus was not tested','');break}
 const L=w.__kid({m:{dr},pips:{l:1}}).learn,K=w.__kid({m:{dr,kids:[{name:'Kit',born:40-Y-a0,fs:1}]}}).kid;if(!(L>1))no('learning gave nothing','');if(K<L-.001){no('raising a child gave less Purpose than learning',`aged ${a0} at the start of the turn: ${K.toFixed(2)} against ${L.toFixed(2)}`);break}}
/* 4: a partner's lift follows the bond */
w.eval(`window.__pt=b=>__on({costs:40000,m:{cash:20000,pt:b==null?null:{name:'Ash',on:true,off:0,met:20,fs:1,bond:b,track:Object.keys(TRACKS)[0],lvl:0,w:25000,pen:0,dr:['study','study'],sp:Object.keys(PSP)[0],fav:'h',lv:{h:60,p:50,f:50}}}},(F,m)=>{const d=slices(F),v=(k,l)=>d.fx[k].filter(x=>x[1].startsWith(l)).reduce((a,x)=>a+x[2],0);return{b:m.pt?m.pt.bond:null,lift:v('r','Life with'),strain:v('h','Strain at home'),tot:['h','r','p','f'].reduce((a,k)=>a+m.lv[k],0)}});
window.__rally=(bond,ids,age=40)=>__on({costs:40000,m:{age,cash:50000,home:200000,track:'office',noPay:0,network:0,pt:bond==null?null:{name:'Ash',on:true,off:0,met:20,fs:1,bond,lvl:0,w:25000,dr:['study','study']},hist:{h:[70],r:[80,80],p:[70],f:[70]}}},(F,m)=>{const out=ids.map(id=>{const n=F.cs.ev.length;bump(F,false,false,BUMPS.find(b=>b&&b.id===id),true);return F.cs.ev.slice(n).join(' ')});return{n:F.cs.cfx.filter(x=>x[1]==='People rallied round'&&x[0]==='r').length,out,noJob:m.noJob,noPay:m.noPay}});`);
{const solo=w.__pt(null);let p=null;for(let b=10;b<=98;b+=4){const r=w.__pt(b);if(p&&r.lift<p.lift-.001)no('a closer bond gave less',`${p.b} to ${r.b}`);if(r.b>=86&&p&&p.b>=86&&!near(r.lift,p.lift,.001))no('the partner lift never levels off',r.b);if((r.b<40)!==(r.strain<0))no('strain at home should show only below bond 40',JSON.stringify(r));if(r.b<30&&!(r.tot<solo.tot))no('a poor bond should be worse than being single',JSON.stringify([r,solo]));p=r}
 if(!(p.tot>solo.tot))no('a strong bond should be better than being single',JSON.stringify([p,solo]))}
/* 5: the bond decides how far shared money cheers */
w.eval(`window.__joy=(b,shr=.5)=>__on({costs:40000,m:{cash:20000,idx:20000,pt:b==null?null:{name:'Ash',on:true,off:0,met:20,fs:1,bond:b,shr,track:Object.keys(TRACKS)[0],lvl:0,w:25000,pen:0,dr:['study','study'],sp:Object.keys(PSP)[0],fav:'h',lv:{h:60,p:50,f:50}}}},(F,m)=>{F.cs.fun=15000;const nw0=nw(m),sec=secOfL(m).v,x=joyX(m);const d=slices(F),v=(k,l)=>d.fx[k].filter(x=>x[1].startsWith(l)).reduce((a,x)=>a+x[2],0);return{x,sec,moved:nw(m)-nw0,fun:v('f','Fun money')+v('f','Spending more')+v('f','Distant at home'),line:v('f','Distant at home')}})`);
{const solo=w.__joy(null),cold=w.__joy(20),mid=w.__joy(55),warm=w.__joy(90),alone=w.__joy(20,0);
 if(solo.x!==1||warm.x!==1||alone.x!==1)no('a single, a close couple and one with no second pay should get the full lift',JSON.stringify([solo.x,warm.x,alone.x]));
 if(!(cold.x<mid.x&&mid.x<warm.x))no('a closer bond should get more from shared money',JSON.stringify([cold.x,mid.x,warm.x]));if(!near(cold.x,.5,.001))no('a cold bond should lose only the second pay\'s share of the lift',cold.x);
 if(!(cold.fun<mid.fun&&mid.fun<warm.fun))no('fun from money should follow the bond',JSON.stringify([cold.fun,mid.fun,warm.fun]));if(warm.line||solo.line||!cold.line)no('the distant-at-home line should show only when the couple is distant',JSON.stringify([warm.line,solo.line,cold.line]));
 if(!near(cold.sec,warm.sec,.001)||cold.moved||warm.moved)no('the bond changed the money or Security',JSON.stringify([cold,warm]))}
{const two=w.__rally(80,['fridge','boiler']),weak=w.__rally(50,['fridge']),jl=w.__rally(80,['fridge','jobloss'],57);
 if(two.n!==1)no('people should rally round once a turn',two.n);if(!/Ash rallied/.test(two.out[0])||/rallied/.test(two.out[1]))no('the story and the score disagree about who rallied',JSON.stringify(two.out));
 if(/Ash rallied/.test(weak.out[0]))no('a partner with a weak bond rallied round',weak.out[0]);if(!/half pay/.test(jl.out[1]))no('the job-loss help (money) went missing',JSON.stringify(jl))}
console.log('games',bad.length||errs?0:1,'/ 1 errors',errs);bad.slice(0,20).forEach(b=>console.log('1 x bad evidence:',b));process.exit(bad.length||errs?1:0);
