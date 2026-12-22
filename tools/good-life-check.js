// Good life check (v72.03): the six slices. Usage: node tools/good-life-check.js
//  1. Worked examples of Security and Freedom with known answers.
//  2. One bot game: every slice stays between 0 and 100, the bars on screen show the same figures the score uses,
//     each turn adds one entry to every slice's history, the score is the plain average in Balanced,
//     and working out the slices never changes the meeple (it only reads the money).
//  3. A game saved before v72.03 (Wealth, engine, "Freedom and fun", Tycoon) loads with all six slices.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const bad=[];let errs=0;const no=(t,x)=>bad.push(t+' | '+x);
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(+(process.env.SEED||7));w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s),near=(a,b,t=.6)=>Math.abs(a-b)<=t;
P.S.su.gens=1;P.S.su.depth='full';P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
/* 1: worked examples */
w.__F=()=>P.S.fam.find(f=>f.human);
E(`window.__ex=o=>{const F=__F(),k=F.m,m=JSON.parse(JSON.stringify(k));for(const[p]of POTS)m[p]=0;Object.assign(m.d,{card:0,car:0,student:0,mort:0});Object.assign(m,{age:40,pt:null,kids:[],tmp:[],life:0,bud:{},hd:0,study:0,noJob:0,hunt:null,forced:false,bkAge:null,miss:null,ann:0,dbp:0,room:0});m.lv.h=50;Object.assign(m,o.m||{});Object.assign(m.d,o.d||{});const x=essY(m);if(o.mo!=null)m.stock=0,m.cash=x*o.mo/12*(1-.005*o.mo/12);F.m=m;const W=F.work;F.work=o.work||'steady';const s=secOfL(m),f=freeOfL(F);F.m=k;F.work=W;return{s,f}}`);
const ex=E('__ex');
for(const[mo,v]of[[0,0],[3,30],[12,60],[60,90]]){const r=ex({mo});if(!near(r.s.mo,mo,.15)||!near(r.s.v,v+(100-v)*r.s.cov,.6))no('security example',`${mo} months gave ${r.s.mo.toFixed(1)} months, ${r.s.v.toFixed(1)} points`)}
{const a=ex({mo:6}),b=ex({mo:6,m:{home:300000,rent:0}});if(b.s.r!==a.s.r&&b.s.r>a.s.e*.55)no('the home counts as money in reach',b.s.r)}
{const a=ex({m:{shel:200000}}),b=ex({m:{shel:200000,age:60}});if(a.s.r!==0)no('pension counted before it can be drawn',a.s.r);if(b.s.r!==200000)no('pension not counted at 60',b.s.r)}
{const a=ex({m:{cash:5000},d:{card:9000}});if(a.s.r!==0||a.f.P[5][1]>=0)no('card debt',JSON.stringify([a.s.r,a.f.P[5]]))}
{const a=ex({m:{idx:3e6}});if(!near(a.s.v,100))no('engine covers everything but Security is '+a.s.v,'')}
{const a=ex({mo:2}),b=ex({mo:9});if(b.f.P[3][1]-a.f.P[3][1]!==8)no('walking away from work',JSON.stringify([a.f.P[3],b.f.P[3]]))}
/* v72.03 (Loutra: Freedom was too generous): nothing is given for free. No debts earns nothing by itself, and a home of their own beats a mortgage, which beats renting */
{const r=ex({}),mo=ex({m:{home:200000,mortEnd:65},d:{mort:90000}}),own=ex({m:{home:200000}});if(r.f.P.length!==6||r.f.P[5][1]!==0)no('no traps should earn nothing',JSON.stringify(r.f.P[5]));if(!(own.f.P[0][1]===20&&own.f.P[0][1]>mo.f.P[0][1]&&mo.f.P[0][1]>r.f.P[0][1]))no('home of their own',JSON.stringify([r.f.P[0],mo.f.P[0],own.f.P[0]]));if(r.f.v>50)no('an ordinary renter with nothing saved scores over 50',r.f.v)}
{const T=E('rawT')(w.__F().m,'c',40)+E('rawT')(w.__F().m,'s',40),TU=E('TUT').map(x=>x[2]).join(' ');for(const[n,t]of[['tooltips',T],['tutorial',TU]])if(!/floor under/.test(t)||!/doors open to/.test(t))no('Security is the floor, Freedom is the doors: missing from the '+n,'')}
{const a=ex({}),b=ex({m:{lv:{...w.__F().m.lv,h:20}}});if(a.f.v-b.f.v!==10)no('poor health and Freedom',[a.f.v,b.f.v])}
/* v72.03 (Loutra): a partner's pay counts, and savings grow while they are used */
{const P={on:1,name:'Pat',off:0,w:60000,noJob:0,bond:60,lv:{},pen:0,fs:1},one=ex({mo:1}),two=ex({mo:1,m:{pt:{...P}}}),rich=ex({mo:1,m:{pt:{...P,w:900000}}}),none=ex({mo:1,m:{pt:{...P,noJob:3}}});
 if(!(two.s.v>one.s.v+20)||two.s.cs.length!==3||two.s.v>75)no('a working partner adds Security, but not full marks with little saved',[one.s.v,two.s.v]);if(!(rich.s.v>=two.s.v))no('a richer partner adds no less',[two.s.v,rich.s.v]);if(!near(none.s.v,one.s.v,2))no('a partner with no pay',[one.s.v,none.s.v]);if(two.f.P[3][1]-one.f.P[3][1]!==8)no('a partner\'s pay lets them walk away',JSON.stringify([one.f.P[3],two.f.P[3]]))}
{const a=ex({m:{cash:100000}}),b=ex({m:{idx:100000}});if(!(b.s.mo>a.s.mo*1.02))no('growth stretches the months',[a.s.mo,b.s.mo])}
/* v72.03 (Loutra, 22 Dec): gig work gives Time and takes the same from Future; children's prospects only ever add; every slice has its picture */
{const a=ex({m:{track:'retail',lvl:1,xp:60000}}),b=ex({m:{track:'gig',lvl:1,xp:60000}});if(b.f.P[2][1]-a.f.P[2][1]!==3||!(a.f.P[4][1]-b.f.P[4][1]>=2.9))no('gig work cuts both ways',JSON.stringify([a.f.P[2],b.f.P[2],a.f.P[4],b.f.P[4]]))}
{const K=[{name:'Kit',born:30,fs:1}],n=ex({}),k=ex({m:{kids:K}}),h=ex({m:{kids:K,gk:30000}}),f=x=>x.f.P[4][1];if(!(f(k)>=f(n)&&f(h)>=f(k)+3.9&&f(h)<=20))no("children's prospects",[f(n),f(k),f(h)])}
{const T=E('GLOSS').filter(t=>['Security','Health','Relationships','Purpose','Freedom','Fun'].includes(t[1])),W={Security:'floor',Health:'walls',Relationships:'table',Purpose:'light',Freedom:'doors',Fun:'music'},m0=w.__F().m;for(const[k,n]of E('SL')){if(!T.some(t=>t[1]===n&&t[2].includes(W[n])))no('no picture in the tooltip',n);if(!E('rawT')(m0,k,40).includes(W[n]))no('no picture in the number tooltip',n)}}
/* body or mind */
for(const[l,t]of[['Debt stress','mind'],['Loneliness','mind'],['Exercise time ×2','body'],['Getting older','body'],['A stroke','body'],['Losing Rosa','mind'],['Burnt out','mind'],['Money worries at night','mind']])if(E('bodyMind')(l)!==t)no('body or mind',l);
/* 2: one life */
const R=mb(99);let turns=0,done=0;
for(let i=0;i<3000;i++){const S=P.S,ph=S.phase,F=S.fam[S.cur],q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];if(ph==='end'||ph==='handover'){done=1;break}
 if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
 else if(ph==='plan'){turns++;const m=F.m;for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;
  const j0=JSON.stringify(m),v=E('slicePts')(m),pt=E('pts')(m);E('freeOfL')(F);if(JSON.stringify(m)!==j0)no('reading the slices changed the meeple','age '+m.age);
  for(const k of['s','h','r','p','c','f'])if(!(v[k]>=0&&v[k]<=100))no('slice out of range',k+' '+v[k]+' age '+m.age);
  const H=m.hist;if(new Set(['s','h','r','p','c','f'].map(k=>H[k].length)).size>1)no('slice histories differ in length','age '+m.age);
  const raw=qa('#sl .raw').map(e=>parseInt(e.textContent)),SL=E('SL').map(x=>x[0]);if(raw.length!==6)no('six bars on screen',raw.length);else SL.forEach((k,i)=>{if(raw[i]!==Math.round(v[k]))no('screen and score disagree',`${k} ${raw[i]} / ${v[k]} age ${m.age}`)});
  const av=SL.reduce((a,k)=>a+pt[k],0)/6;if(!near(av,E('score')(m,'Balanced'),.01))no('Balanced is not a plain average',av);
  q('#live').click()}
 else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
 else{const b=q('#nx')||q('#ok');if(!b){no('stuck phase',ph);break}b.click()}}
if(turns<3||!done)no('the life did not finish',turns+' turns');
/* 3: a save from before v72.03 */
{const st={su:{mode:'Tycoon'},fam:[{mode:'Tycoon',gens:[{pts:{w:20,pi:10,h:30,r:40,p:50,f:33}}],m:{hist:{w:[10,20],pi:[5,6],h:[50,51],r:[50,51],p:[45,46],f:[44,45]},pt:{fav:'pi'},kids:[{lean:{w:2,pi:1,r:1}}]}}]};E('goodLifeSave')(st);const F=st.fam[0];
 if(F.mode!=='Treasure Keeper'||st.su.mode!=='Treasure Keeper'||F.m.hist.s.join()!=='10,20'||F.m.hist.c.join()!=='44,45'||F.m.pt.fav!=='s'||F.m.kids[0].lean.s!==3||F.gens[0].pts.s!==20||F.gens[0].pts.c!==33)no('old save',JSON.stringify(st))}
console.log('games',bad.length||errs?0:1,'/ 1 errors',errs);bad.slice(0,20).forEach(b=>console.log('1 x bad good life:',b));process.exit(bad.length||errs?1:0);
