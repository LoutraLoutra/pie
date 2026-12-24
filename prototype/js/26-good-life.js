/* PIE game script: the good life (v72.03). The two slices that are worked out from the meeple's life each time, Security and Freedom,
   and whether a Health change came from the body or the mind.
   Loutra, 21 Dec: six scored slices, Security (was Wealth), Health, Relationships (was People), Purpose, Freedom and Fun.
   The passive income engine is a means, not an end, so it left the score and became a gauge in the middle of the pie.
   Research and reasons: https://claude.ai/artifact/HBPVbhQ5zw1RcAWPcgU14A
   Nothing here changes any money: it only reads it. Functions and plain data only, like files 00-19. */

/* ---------- Security: if things go wrong, are the essentials safe? ---------- */
/* a year of essentials: rent or mortgage, upkeep, food and energy (60% of day-to-day costs, as in the budget's own split), the same share of the children's costs, and care */
function essY(m){const b=m.bud||{},B=baseB(m),fe=B*(.6+BUDM[(b.food||0)+1]*.35+BUDM[(b.bills||0)+1]*.25),mort=m.d.mort>1?mortPay(m.d.mort,Math.max(1,(m.mortEnd||m.age+25)-m.age),RATE.mort):0,kid=.6*m.tmp.filter(t=>t.k==='kid'&&!(t.d>0)).reduce((a,t)=>a+t.a,0);
 return Math.max(1500,(m.study>0&&m.uni&&m.uni.home?0:rentOf(m))+mort+(m.home>0?m.home*.006:0)+fe+kid+(m.age>=68?(m.age-68)*150:0)+(m.hd||0)*150)}
/* money in easy reach: safety jar, Hearth Basket, other savings and investments, less card debt. Pensions only from 58; the first-home basket at three quarters before 60. Never the home */
const penOpen=m=>m.age>=58||!!m.forced;
function reachM(m){const P=m.pt&&m.pt.on?m.pt:null;return Math.max(0,liquid(m)+(m.lisa||0)*(m.age>=60?1:.75)+(penOpen(m)?m.shel||0:0)+(P&&(P.retd||m.age+P.off>=58)?P.pen||0:0)-m.d.card)}
/* what that money earns in a year if left alone (the same rates as the engine). It stretches the months, because savings keep growing while they are being used up */
function growY(m){const P=m.pt&&m.pt.on?m.pt:null;return m.cash*.01+m.bond*.03+(m.idx+m.inh+m.fam+m.star+(m.lisa||0)+(penOpen(m)?m.shel||0:0)+(P&&(P.retd||m.age+P.off>=58)?P.pen||0:0))*.035+m.stock*.02}
/* income that keeps coming whoever stops work, without using anything up: rent from property, pensions being paid, and sickness benefit for those too ill to work */
function idleY(m){const P=m.pt&&m.pt.on?m.pt:null;return Math.max(0,m.flat*FLY+(m.room||0)+(m.age>=68?spA(m):0)+dbNow(m)+(m.ann||0)+(m.forced&&m.age<spaOf(m)&&m.esaOK?52*(ESAA+ESAS):0)+(P&&(P.retd||m.age+P.off>=68)?ptShare(m,m.age):0))}
/* each pay packet in the home, after tax */
function payMe(m){const F=FofM(m);if(m.age>=68||m.forced||m.study>0||m.noJob>0||m.sickNJ>0||!F||F.work==='stop'||hOn(m))return 0;const w=wage(m)*wkInc(F,m)*(m.chMult||1);return Math.max(0,w-incomeTax(w)-natI(w))}
function payPt(m){const P=m.pt;return P&&P.on&&!P.retd&&m.age+P.off<68&&!(P.noJob>0)?Math.max(0,ptShare(m,m.age)):0}
/* months of essentials to points: 3 months reaches the 30 line, a year the 60 line, five years 90, ten years 100 */
const SECPT=[[0,0],[3,30],[12,60],[60,90],[120,100]];
function moPts(x){for(let i=1;i<SECPT.length;i++){const[a,p]=SECPT[i-1],[b,q]=SECPT[i];if(x<=b)return p+(q-p)*(x-a)/(b-a)}return 100}
/* one "what if": income u still arrives, savings r earning y a year fill the gap. The part u covers is safe; the rest is safe for so many months */
function secCase(e,u,r,y){const cov=Math.min(1,u/e),g=e-u,i=r>0?y/r:0;let mo;if(g<=0||r*i>=g)mo=Infinity;else mo=i>1e-4?-12*Math.log(1-r*i/g)/i:12*r/g;return{u,cov,mo,v:clamp(100*cov+(1-cov)*moPts(mo),0,100)}}
/* v72.03 (Loutra): a partner's pay counts. With two pay packets, half of Security asks "what if one stopped?" (each in turn, with the other still coming in) and half asks "what if both did?", because a partner's pay is a real cushion but, unlike savings, could stop too. So a divorce costs Security, and a couple with nothing saved is still only half safe. cov and mo at the top are for the meeple's own pay stopping, which is what Freedom asks */
function secOfL(m){const e=essY(m),u=idleY(m),r=reachM(m),gross=r+m.d.card,y=gross>0?growY(m)*r/gross:0,a=payMe(m),b=payPt(m),me={n:m.name,...secCase(e,u+b,r,y)},K=(n,x)=>({n,...secCase(e,u+x,r,y)});let cs,v;
 if(a>0&&b>0){cs=[me,K(m.pt.name,a),K('both',0)];v=(cs[0].v+cs[1].v)/4+cs[2].v/2}else{cs=[b>0?K(m.pt.name,0):me];v=cs[0].v}return{e,r,y,a,b,cs,cov:me.cov,mo:me.mo,v}}
/* does the money last a lifetime (to 95), or most of the way */
const lastsM=(s,m)=>s.cov>=.9||s.mo>=12*Math.max(5,95-m.age),longM=s=>s.cov>=.6||s.mo>=120;
const sNow=m=>secOfL(m).v;
/* v72.19 (Loutra, evidence: calibration reports 2 and 3): the calm that savings bring levels off. It grows until six months of household costs are put by, then stops: more money still counts in Security, but adds nothing to Health, Fun or Freedom's "put by" points. Cash counts in full, investments half, card debt against it. Pensions and rent already coming in cover their share of the costs first. A partner's pay is left out: it can stop too. From 0 (none) to 1 (full) */
const CALMMO=6;
function calmOf(m){const gap=costs(m)-idleY(m);if(gap<=0)return 1;return clamp((m.cash+.5*Math.max(0,reachM(m)+m.d.card-m.cash)-m.d.card)/(gap*CALMMO/12),0,1)}
const moW=x=>x===Infinity||x>=600?'for good':x>=24?'for about '+Math.round(x/12)+' years':x<1?'for less than a month':'for about '+Math.round(x)+' month'+(Math.round(x)===1?'':'s');

/* the same "what if" in words */
const secSay=(s,c)=>{const q=Math.round(c.cov*100);return(s.a>0||s.b>0?(c.n==='both'?'If both pay packets stopped, ':`If ${c.n}'s pay stopped, `):'With no pay coming in, ')+(q>=100?'other income would still cover the essentials':`the essentials would be safe ${moW(c.mo)}`+(q>=1?`, with other income covering ${q}% of them`:''))};

/* ---------- Freedom: the doors open to this meeple. Could they choose a different life? Five doors, 20 points each; traps only take away ---------- */
/* v72.03 (Loutra, 21 Dec: "freedom is too generous"): having no debts used to earn 25 points by itself. Now a home of their own and money to spare after the basics count, and nothing is given for free.
   UK evidence: 45% feel they have little influence over what happens to them (King's Policy Institute, 2025) */
/* gig work cuts both ways (Loutra asked): 82% of UK gig workers say they decide when they start and finish, but 40% think they could lose the living within a year and 51% worry about sudden changes in hours (Bristol, Gig Rights and Gig Wrongs, 2023). So Time goes up and Future comes down by the same amount */
const GIGT=3;
/* the children's prospects: money set aside or given towards their start (a home deposit's worth each is full marks) and a close bond. Only ever adds, so having children never costs points here */
const KIDF=[4,2];
function kidFut(m){const n=m.kids.length;if(!n)return null;const a=clamp(kidHelp(m)/(30000*DRG()*n),0,1),b=kidTie(m)>=60?1:0;return{v:KIDF[0]*a+KIDF[1]*b,t:a>=.99?'the children have a real start in life put by':a>=.1?'something is put by for the children':b?'the children know they can count on them':''}}
const FTIME={hustle:4,steady:10,easy:14,part:17,stop:20},WALK=6;
/* could they walk away from the job: a yes-or-no question of the same money that Security counts in months */
const canWalk=m=>{const s=secOfL(m);return s.mo>=WALK};
/* the first two doors. Home: can anyone make them leave, and does it eat the pay? Money to spare: how much of what comes in is left after the essentials (three fifths left is full marks) */
/* v72.03 (Loutra, 22 Dec): renting scores a little more than it would have before 1 May 2026, when the Renters' Rights Act ended evictions without a reason in England. A landlord who sells must still give notice. Leasehold reform is a Bill, not law yet, so it isn't here */
function freeHome(F,s,ret){const m=F.m,inc=s.a+s.b+idleY(m)+(ret?s.y:0),mort=m.home>0&&m.d.mort>1?mortPay(m.d.mort,Math.max(1,(m.mortEnd||m.age+25)-m.age),RATE.mort):0,q=inc>0?(m.home>0?mort:rentOf(m))/inc:1,left=inc>0?1-s.e/inc:0;
 const H=m.study>0&&m.uni&&m.uni.home&&!m.home?[8,'Still in the family home, not one of their own']:m.home>0?(mort<1?[20,'Theirs outright, and nobody can make them leave']:q<.25?[14,'Theirs, with a mortgage they can manage']:q<.35?[10,'Theirs, but the mortgage takes a big share of the pay']:[6,'Theirs, but only while they can keep up a heavy mortgage']):q<.25?[8,'Rented: nobody can make them leave without a reason, but the landlord could still sell']:q<.35?[6,'Rented: they can\'t be made to leave without a reason, but the rent takes a big share of the pay']:[2,'Rented, and the rent takes more than a third of what comes in'];
 return[['Home',...H],['Money to spare',clamp(20*left/.6,0,20),left<=0?'The basics take everything that comes in':`${Math.round(left*100)}% of what comes in is left after the basics`]]}
function freeParts(F){const m=F.m,P=m.pt&&m.pt.on?m.pt:null,s=secOfL(m),ret=m.age>=68||F.work==='stop',out=!ret&&!m.forced&&(hOn(m)||m.noJob>0||m.sickNJ>0),stud=!ret&&m.study>0,o=[],gigW=!ret&&!out&&!stud&&!m.forced&&m.track==='gig'&&m.lvl<3&&F.work!=='hustle';let tr;
 {let v=m.forced?11:ret?20:stud?14:out?10:FTIME[F.work]??10,t=m.forced?'Too ill to work, so the hours were not a choice':ret?'All the hours are their own':stud?'Student hours':out?'Plenty of hours, but not by choice':F.work==='hustle'?'Work takes nearly every hour':F.work==='steady'?'Evenings and weekends':'Shorter hours, by choice';
  if(gigW){v+=GIGT;t+='; picks their own hours, though the work can come and go'}if(cgCare(m)){v-=5;t+='; caring takes many of them'}o.push(['Time',clamp(v,0,20),t])}
 {let v,t;if(m.forced){v=lastsM(s,m)?12:6;t='Work ended because of illness'}else if(ret){v=lastsM(s,m)?20:canWalk(m)?14:8;t=lastsM(s,m)?'No need to work':canWalk(m)?'Not working, on savings that will run down':'Not working, but money is short'}
  else{const j=out||stud?null:jlOf(m,m.track),w=canWalk(m);v=(j==null?(stud?7:3):j<0?0:j>0?12:7)+(w?8:0);t=(j==null?(stud?'Studying':'Looking for work'):j<0?'A job they dread':j>0?'A job they love':'A job they can live with')+(w?', and could afford to walk away':', and could not afford to walk away')}o.push(['Work',v,t])}
 {let v=0,t=[];const c=m.d.card;if(c>costs(m)*.25){v-=15;t.push('card debt keeps growing')}else if(c>500){v-=7;t.push('some card debt')}if(m.bkAge&&m.age-m.bkAge<6||m.miss&&m.age-m.miss<6){v-=6;t.push('lenders say no')}
  if(P&&(P.bond??60)<40){const mine=(m.age<68?(ret||out?0:wage(m)):spA(m)+dbNow(m))*.75,th=ptShare(m,m.age);if((mine+th)/1.5>1&&mine/((mine+th)/1.5)<.6){v-=10;t.push(`staying with ${P.name} because leaving costs too much`)}}
  tr=['Traps',v,t.length?t.join(', ').replace(/^./,x=>x.toUpperCase()):'Nothing holding them back']}
 {let v,t;const cm=calmOf(m);if(ret||m.forced){v=lastsM(s,m)?20:longM(s)?14:8;t=lastsM(s,m)?'The years ahead are paid for':longM(s)?'Most of the years ahead are paid for':'Not sure how the years ahead will be paid for'}
  else{const T=TRACKS[m.track]||{},ai=T.ai||0;const sk=7*(1-Math.exp(-m.xp/60000))+(m.grad||m.uni||m.lvl>=2?5:0)-4*ai;v=sk+4*cm;t=(ai&&!stud?'Thinking machines are learning this trade':sk>=6?'Skills that people want':'Skills still growing')+(cm>=1?', and at least six months of costs covered':cm>=.5?', and a few months of costs covered':', but little put by for the years ahead')}if(gigW){v-=GIGT;t+='; the work could dry up'}const kf=kidFut(m);if(kf){v=Math.max(0,v)+kf.v;if(kf.t)t+=`; ${kf.t}`}o.push(['Future',clamp(v,0,20),t])}
 o.unshift(...freeHome(F,s,ret));o.push(tr);return o}
/* poor health closes doors: the pull from Health, the one slice that acts on Freedom directly */
const FRPULL=10;
function freeOfL(F){const P=freeParts(F),pull=F.m.lv.h<WEBLO.h?-FRPULL:0;return{P,pull,v:clamp(P.reduce((a,x)=>a+x[1],0)+pull,0,100)}}
function cNow(m){const F=FofM(m);return F?freeOfL(F).v:50}
/* the partner's own Freedom, for their small pie: hours, work and whether they could leave */
function ptFree(m){const P=m.pt;if(!P||!P.on)return 50;const old=P.retd||m.age+P.off>=68;return clamp((old?85:P.noJob>0?45:55)+(P.ptm&&!old?10:0)-(m.d.card>costs(m)*.25?15:0)-((P.bond??60)<40&&(P.out??1)<.6?20:0)-(P.ill?10:0),0,100)}
/* a year of mortgage payments */
const mortY=m=>m.home>0&&m.d.mort>1?mortPay(m.d.mort,Math.max(1,(m.mortEnd||m.age+25)-m.age),RATE.mort):0;
/* v72.64 (Loutra: "it isn't clear to me why security dropped"): the event behind the figures, in words, before the figures. Only what the snapshot can prove; older saves have no such fields and say nothing */
function secCause(m,o,v){const L=[];if(o.own==null)return L;const mo=mortY(m);
 if(!o.own&&m.home>0)L.push(mo>0?`Bought a home. The deposit came out of savings, and the mortgage takes ${C(mo)} a year${o.rent>0?`, where rent took ${C(o.rent)}`:''}`:'Bought a home outright: money in reach became bricks, and there is no rent to pay');
 else if(o.own&&!(m.home>0))L.push('No longer owns a home, so there is rent to pay');
 else if(o.mort>0&&mo===0&&m.home>0)L.push('The mortgage is paid off, so the essentials cost less');
 if(m.kids.length>o.kn)L.push('A new child adds to the essentials');
 if(v<o.v-1&&v>=60)L.push('Still well protected, but the cushion covers fewer months than it did');return L}
/* a snapshot kept at the start of a turn, so the recap can say what moved */
function glSnap(F){try{const s=secOfL(F.m),f=freeOfL(F);return{s:{r:s.r,e:s.e,own:F.m.home>0?1:0,rent:rentOf(F.m),mort:mortY(F.m),kn:F.m.kids.length,v:s.v,cs:s.cs.map(c=>({n:c.n,cov:c.cov,mo:c.mo===Infinity?1e6:c.mo}))},c:f.P.map(x=>x[1]),pull:f.pull}}catch(e){return null}}
/* the reasons behind a change in Security or Freedom, biggest first: [points or text, words] */
function glWhy(F,k){const m=F.m,o=(F.cs||{}).gl0,D=[];if(!o)return D;
 if(k==='s'){const s=secOfL(m),z=x=>x>=1e6?Infinity:x;secCause(m,o.s,s.v).forEach(t=>D.push(['',t]));const dr=s.r-o.s.r;if(Math.abs(dr)>=100)D.push([(dr>=0?'+':'−')+C(Math.abs(dr)),`Money in easy reach, now ${C(s.r)}`]);
  const de=s.e-o.s.e;if(Math.abs(de)>=300)D.push([(de>=0?'+':'−')+C(Math.abs(de)),`Essentials now cost ${C(s.e)} a year`]);
  s.cs.forEach(c=>{const q=(o.s.cs||[]).find(x=>x.n===c.n);D.push(['',secSay(s,c)+(q&&moW(z(q.mo))!==moW(c.mo)?` (was ${moW(z(q.mo))})`:'')])});(o.s.cs||[]).filter(x=>!s.cs.some(c=>c.n===x.n)).forEach(x=>D.push(['',x.n==='both'?'One pay packet now, not two':`${x.n}'s pay no longer comes in`]))}
 else{const f=freeOfL(F);f.P.map((x,i)=>[Math.round(x[1]-o.c[i]),`${x[0]}: ${x[2].replace(/^./,q=>q.toLowerCase())}`]).filter(x=>x[0]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).forEach(x=>D.push(x));if(f.pull!==o.pull)D.push([f.pull-o.pull,f.pull?'Poor health closes doors':'Health no longer closes doors'])}
 return D}

/* ---------- body or mind ---------- */
/* reasons for a Health change that come from the mind; everything else is the body */
const MINDRX=/stress|money worries|worries|lonel|loved and looked|reason to get up|empty days|joy keeps|grief|^losing|burnt out|hustling|bankrupt|foster care|breaks down|automated|the fees|home$|to clear the card|tribunal|break from looking|walkies|food bank|crosswords|sleep at night|trapped|own choices|goodbye/i;
const bodyMind=l=>MINDRX.test(l)?'mind':'body';
function healthBM(d){const o={body:0,mind:0};((d&&d.fx&&d.fx.h)||[]).forEach(x=>{if(/already at the top|can't go lower|last slice/i.test(x[1]))return;o[bodyMind(x[1])]+=x[2]});return o}
const bmTag=l=>`<em class="bm ${bodyMind(l)}">${bodyMind(l)}</em>`;
function bmLine(d){const o=healthBM(d),f=v=>(v>=0?'+':'−')+Math.abs(Math.round(v));return Math.abs(o.body)<1&&Math.abs(o.mind)<1?'':`Body ${f(o.body)} · Mind ${f(o.mind)}`}

/* ---------- saved games from before v72.03 ---------- */
/* Wealth's past becomes Security's, and "Freedom and fun" stands in for both Freedom and Fun; values choices, partners' favourites and children's leanings move to the nearest new slice */
const GLK={w:'s',pi:'s'};
function goodLifeSave(st){if(!st||st.gl)return st;const seen=new Set(),kid=k=>{if(k&&k.lean){for(const a in GLK)if(k.lean[a]){k.lean[GLK[a]]=(k.lean[GLK[a]]||0)+k.lean[a];delete k.lean[a]}}},fixP=p=>{if(!p)return;const f=p.fav;if(GLK[f])p.fav=GLK[f]},
 one=m=>{if(!m||typeof m!=='object'||seen.has(m))return;seen.add(m);const H=m.hist;if(H){H.s??=(H.w||[]).slice();H.c??=(H.f||[]).slice()}if(GLK[m.lean])m.lean=GLK[m.lean];fixP(m.pt);fixP(m.ptC);(m.kids||[]).forEach(kid)};
 const md=x=>x==='Tycoon'?'Treasure Keeper':x;
 (st.fam||[]).forEach(F=>{F.mode=md(F.mode);one(F.m);F._pv=null;if(F.cs)F.cs.sp0=null;(F.gens||[]).forEach(g=>{if(g.pts&&g.pts.s==null){g.pts.s=g.pts.w??0;g.pts.c=g.pts.f??0}})});
 ((st.hand||{}).rows||[]).forEach(r=>{one(r.m);one(r.h);r.hMode=md(r.hMode)});if(st.su)st.su.mode=md(st.su.mode);st.mode=md(st.mode);st.gl=1;return st}
