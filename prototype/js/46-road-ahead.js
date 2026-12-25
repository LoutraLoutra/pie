/* PIE game script: the road ahead, the money panel beside the plan (Loutra and Max, 25 Dec 2026: options 1 and 2 of the mock-up combined, https://claude.ai/artifact/END5kG2uC8Rf1wFfsdLqjT).
   From top to bottom: one line that says how the money stands, how long it lasts with poor, ordinary and good luck, this year's figures (a yearly budget once retired),
   how much of living costs the money could pay (past 100% too), the range chart, where the money is, and what it earned in five years. Everything else is one tap away.
   The forecast plays the plan forward with the game's own year(), RAN times, on a copy, through markets invented here with fixed seeds. It never reads the years waiting in this
   game (raCalm), so nothing on screen gives away the luck to come. Poor and good luck are the 1st and 9th of every 10 lives. The plan is held as it is, the home is left out.
   The yearly budget is the most a retired meeple could spend each year and still have money at the end with poor luck, found with the same runs.
   Runs are worked out a few at a time between frames (raAsk), and the last answer stays on screen, dimmed, until the new one is ready. It lives in F._ra, which is never saved.
   Other screens that say how the money stands read the same answer: the last line of the money ladder (raLad), "Work can stop at" (freeHTML), and the line at the
   bottom of events (stPurse). Declares only; raBoot() is called from 99-boot.js. Check: tools/panel-money-check.js. */
const RAN=200,RAP=['cash','bond','idx','inh','fam','lisa','star','stock','hype','shel','cf','flat'];
const raWealth=m=>RAP.reduce((a,k)=>a+(m[k]||0),0)-(m.d.card||0)-(m.d.car||0)-flOwe(m);/* the loan on a flat let out counts (47-flat-offer.js); the home and the rest of its mortgage don't */
const raRet=F=>F.work==='stop'||F.m.age>=68||!!F.m.forced;
/* nothing to forecast before there is steady pay: a student's or first job hunter's next years are decided on the way, not by the plan */
const raWait=F=>{const m=F.m;return!raRet(F)&&(m.age<18||m.study>0||!!m.jobTBC||!!(m.fjFail&&!m.fjDone))};
const raEnd=m=>Math.max(95,Math.ceil((m.age+5)/5)*5);
const raC=v=>{const a=Math.abs(v),s=v<0?'−':'';return s+'◕'+(a>=999500?(a/1e6).toFixed(a>=9.95e6?0:1)+'m':a>=9950?Math.round(a/1e3)+'k':a>=950?(a/1e3).toFixed(1).replace('.0','')+'k':Math.round(a))};
/* budgets are rounded down, so that the figure on screen is one the money really can pay */
const raK=v=>{const s=v>=2e4?1000:100;return Math.floor(v/s+1e-6)*s};

/* ---- the forecast ---- */
/* a world as long as the real one where every year looks like today: today's loan rates, house prices and food prices, and nothing of what is to come */
function raCalm(m){const W=S.W||[],debt=((W[S.ch]||{}).yrs||[{}])[0].debt||0,y={idx:.045,bond:.015,infl:.025,cash:0,hy:1,debt},O=W.map(()=>({type:'calm',cy:0,yrs:[y,y,y,y,y]})),k=(S.su&&S.su.pull)||'real',n=W.length*YPC+1;
  Object.defineProperty(O,'_hp',{value:{n:W.length,k,a:Array(n).fill(hpAt(calY(m)))}});Object.defineProperty(O,'_fd',{value:{n:W.length,k,a:Array(n).fill(foodUp(m))}});return O}
let raWs=null;
const raWorlds=()=>raWs||(raWs=Array.from({length:RAN},(_,i)=>genWorld(90001+i*7919)));
/* a stepwise forecast: next() plays one life. ret: also look for the yearly budget. o: a plan to try out, {at: age, f: what changes in the copy at that age, seen: filled with the help from the Hearth in each year of the first life} (52-first-monday.js) */
function*raPlay(F,o){const S0=S,m0=F.m,idx=S0.fam.indexOf(F),to=raEnd(m0),ret=raRet(F),WS=raWorlds(),bad=Math.round(.1*(RAN-1)),strip=(k,v)=>k==='W'||k==='rlog'||k==='recap'||k==='ph'||k==='photo'||k[0]==='_'?undefined:v;
  const famJ=JSON.stringify(F,strip),shell=JSON.parse(JSON.stringify({...S0,fam:S0.fam.map(()=>0)},strip));shell.fam=S0.fam.map(f=>f===F?0:JSON.parse(JSON.stringify(f,strip)));shell.W=raCalm(m0);
  let errs=0;
  /* one life with `x` more spent each year: [what is owned each year, the age it runs out for good, the age work can stop] */
  const life=(i,x)=>{const a0=window.__audit,c0=window.__chk,R0=Math.random,rs={rs:7000+i*13},p=[],no=[];let free=999;
    try{window.__audit=0;window.__chk=0;Math.random=()=>rn(rs);S=shell;const G=JSON.parse(famJ),m=G.m;shell.fam[idx]=G;const off=Math.floor(rn(rs)*14),W=WS[i];m.rs=777+i*31;if(m.pt)m.pt.rs=778+i*17;G.human=false;m.freeAge=null;
      /* nobody knows when a parent will die, so the forecast doesn't either */
      (m.pend||[]).forEach(g=>{if(g.k==='inh')g.age=Math.max(m.age+1,g.age+Math.round((rn(rs)-.5)*12))});
      if(x)m.tmp.push({a:x,y:99,k:'live'});
      p.push(raWealth(m));for(let a=m.age,n=0;a<to;a++,n++){if(o&&o.at===a)o.f(G);year(G,W[Math.min(W.length-1,off+Math.floor(n/YPC))].yrs[n%YPC],null);p.push(raWealth(m));no.push(m.cutAt===a||raWealth(m)<=1);if(o&&o.seen&&!i){const s=((G.cs||{}).rows||[]).at(-1);if(s&&s.src)(o.seen.help??={})[a]=['esa','dis','hr','ben'].reduce((q,k)=>q+(s.src[k]||0),0)}if(free===999&&m.freeAge)free=m.freeAge}
    }catch(e){errs++;raErr=String(e&&e.message||e);return null}finally{S=S0;window.__audit=a0;window.__chk=c0;Math.random=R0}
    /* it has run out from the first year the household goes without (cutAt) or owes more than it has, if that is how at least two years in five go from then on. One bad year at 30 isn't the end of the money */
    let out=999,k=0;for(let t=no.length-1;t>=0;t--)if(no[t]&&++k>=.4*(no.length-t))out=m0.age+t+1;/* nothing left today: gone now, not next year */if(out===m0.age+1&&p[0]<=1)out=m0.age;return[p,out,free]};
  const R=[];for(let i=0;i<RAN;i++){const r=life(i,0);if(r)R.push(r);yield}
  if(errs>RAN/20)return null;
  const q=(L,z)=>L[Math.round(z*(L.length-1))],srt=j=>R.map(r=>r[j]).sort((a,b)=>a-b),O=srt(1),A=srt(2),B=[];
  for(let t=0;t<R[0][0].length;t++){const L=R.map(r=>r[0][t]).sort((a,b)=>a-b);B.push([m0.age+t,q(L,.1),q(L,.5),q(L,.9)])}
  const res={B,to,out:[q(O,.1),q(O,.5),q(O,.9)],free:ret?null:[q(A,.1),q(A,.5),q(A,.9)],ret,Out:0,In0:0,bud:null};
  if(ret){const b=raBase(F);res.Out=b.Out;res.In0=b.In0;
    yield res;/* the forecast can be shown while the budget is still being worked out */
    /* does the money last with poor luck when x more is spent? More spending never makes a life last longer, so a life that lasted at a higher x or ran out at a lower one isn't played again: that saves most of the work */
    const good=Array(RAN).fill(-Infinity),gone=Array(RAN).fill(Infinity);R.length===RAN&&R.forEach((r,i)=>{if(r[1]>to)good[i]=0;else gone[i]=0});
    const lasts=function*(x){let n=gone.filter(g=>g<=x).length;for(let i=0;i<RAN&&n<=bad;i++){if(good[i]>=x||gone[i]<=x)continue;const r=life(i,x);if(r&&r[1]<=to){gone[i]=x;n++}else good[i]=x;yield}return n<=bad};
    const floor=Math.min(0,b.In0-b.Out);let lo=floor,hi=null;
    if(res.out[0]>to){lo=0;let s=Math.max(4000,raWealth(m0)/Math.max(5,to-m0.age)*1.2);for(let i=0;i<8&&hi==null;i++){if(yield*lasts(lo+s))lo+=s;else hi=lo+s;s*=1.6}}else hi=0;
    while(hi!=null&&hi-lo>Math.max(250,(b.Out+hi)*.006)){const c=(lo+hi)/2;if(yield*lasts(c))lo=c;else hi=c}
    res.bud=b.Out+lo}
  return res}
let raErr='',raOpen=false;
/* what goes out this year, and what comes in without touching any pot */
function raBase(F){const b=budget(F),d=F.dd;let In0=b.In;if(b.P.dA>0){try{F.dd=0;In0=budget(F).In}finally{if(d===undefined)delete F.dd;else F.dd=d;budget(F)}}return{In:b.In,Out:b.Out,In0,P:b.P}}
function raKey(F){const m=F.m;return JSON.stringify([S.ch,m.name,m.fs,m.age,freeKey(F),budSig(F),RAP.map(k=>Math.round(m[k]||0)),m.d.card,m.d.mort,m.home,(m.pend||[]).length,m.kids.length,m.pt&&m.pt.on,F.sellOrd,F.sellNo,F.carePlan,m.wish,m.cp,m.isaV])}
const raPut=(F,v)=>Object.defineProperty(F,'_ra',{value:v,writable:true,configurable:true,enumerable:false});
/* the last answer about this life: {k, r, fs, age}. Old answers are shown (dimmed) only within the same turn */
const raGet=F=>{const a=F._ra;return a&&a.r&&a.fs===F.m.fs&&a.name===F.m.name?a:null},raNow=F=>{const a=raGet(F);return a&&a.age===F.m.age?a:null};
const raDone=(F,k,r)=>raPut(F,{k,r,fs:F.m.fs,name:F.m.name,age:F.m.age});
/* all at once, for the checks */
function raCalc(F){raErr='';const g=raPlay(F);let x;do x=g.next();while(!x.done);raDone(F,raKey(F),x.value);return x.value}
let raJob=null,raT=0;
/* asks for a new answer when anything that matters has changed; the work is done between frames, in slices of about 10 ms */
function raAsk(F){if(window.__audit||!F||!F.human||!F.m.alive||raWait(F))return;const k=raKey(F);if(F._ra&&F._ra.k===k&&!F._ra.part||raJob&&raJob.k===k)return;const J=raJob={k,F};clearTimeout(raT);
  const step=()=>{if(raJob!==J)return;if(ME()!==F||!['plan','recap'].includes(S.phase)){raJob=null;return}const t=performance.now();J.g??=raPlay(F);let x;do{x=J.g.next();if(!x.done&&x.value){raDone(F,k,{...x.value});F._ra.part=1;raPaint(F);raSpots(F)}}while(!x.done&&performance.now()-t<10);if(!x.done){raT=setTimeout(step,0);return}raJob=null;raDone(F,k,x.value);raPaint(F);raSpots(F)};
  raT=setTimeout(step,250)}

/* ---- what the answer means, for every screen that says how the money stands ---- */
/* null until known, or when not retired; ok: this year's spending is one the money can keep up with poor luck */
function raBud(F){if(!raRet(F))return null;const a=raNow(F);if(!a||!a.r.ret||a.r.bud==null)return null;const s=budget(F).Out,ok=s<=a.r.bud+1,B=raK(a.r.bud);return{ok,bud:ok?Math.max(B,Math.min(a.r.bud,s)):B,spent:s,gap:Math.max(0,s-a.r.bud),In0:a.r.In0,out:a.r.out,to:a.r.to}}
const raFine=F=>{const a=raGet(F);return!!(raRet(F)&&a&&a.r.ret&&a.r.bud!=null&&budget(F).Out<=a.r.bud+1)};
const raGone=o=>o<=ME().m.age?'The savings are already gone.':`The money runs out at about ${o}.`;
const raPoor=B=>B.out[1]>B.to?`With ordinary luck the money still lasts. With poor luck it runs out at ${B.out[0]}.`:`${raGone(B.out[1])}`;
/* the last line of the money ladder when more goes out than comes in */
function raLad(F,gap){const m=F.m,cut='<a href="#" class="chip" data-gobud>Cut back a commitment</a>',pot='<a href="#" class="chip" data-gomv>Choose which pot pays</a>',box=(c,h,t,L)=>`<div class="lbot ${c}" data-ralad="${Math.round(gap)}"><b>${h}</b> ${t}<div class="modes">${L}</div></div>`,B=raBud(F);
  if(B&&B.ok){const own=B.spent-B.In0;return box('ok',`Inside the yearly budget: ${raC(B.spent)} of ${raC(B.bud)}.`,`${own>1&&B.In0>1?`${raC(B.In0)} of it comes in each year. Savings${m.shel>1&&m.age>=58?', investments and the pension pot':' and investments'} pay the other ${raC(own)}`:'Savings and investments pay for it'}, and can keep doing so to ${B.to}, even with poor luck.`,pot)}
  if(B)return box('red',`Over the yearly budget by ${raC(B.gap)}.`,raPoor(B),cut+pot);
  if(raRet(F)&&!window.__audit)return box('ok',`${C(gap)} a year comes from savings.`,'Working out how long that can last…',pot);
  const{tk,cd}=gapWalk(m,gap*YPC),jar=Object.keys(tk).every(k=>k==='cash'||tk[k]<1);
  return box('red',`Short by ${C(gap)} a year.`,cd>1?`${(tk.cash||0)>1?'The Safety jar pays first. When savings are empty, the':'The'} rest goes on the card at 20% or more.`:jar?'The Safety jar pays it for now, and it is not being refilled.':gapText(m,gap).replace(/^o/,'O'),cut+pot)}
/* when an answer arrives, the plan's own words about it are redrawn where they stand */
function raSpots(F){const el=document.getElementById('plan');if(!el||S.phase!=='plan'||ME()!==F)return;const l=el.querySelector('[data-ralad]');if(l){l.outerHTML=raLad(F,+l.dataset.ralad);const n=el.querySelector('[data-ralad]');goBind(n,el)}
  const f=document.getElementById('freeb');if(f)f.innerHTML=freeHTML(F);if(raRet(F)&&document.getElementById('flow'))flowDraw(F,false)}

/* ---- the panel ---- */
const raTip=(t,x)=>`<span class="tip" tabindex="0" data-tip="${esc(x)}">${t}</span>`;
/* one line at the top. [good or bad, words] */
function raSay(F,r){const m=F.m,n=esc(m.name),[a,b]=r.out;
  const lock=x=>x<58&&m.shel>500&&!m.forced?', with the pension pot still locked':'';
  if(b<=m.age)return['no',`The savings are already gone${lock(b)}.`];if(b<=r.to)return['no',`The money runs out at about ${b}${lock(b)}.`];if(a<=r.to)return['no',`Fine with ordinary luck. With poor luck, it runs out at ${a}${lock(a)}.`];
  if(engPay(m)>=costs(m))return['ok',`${n} no longer has to work for money.`];if(r.ret)return['ok','Enough for life, even with poor luck.'];
  const f=r.free;return f[2]<999?['ok',f[0]===f[2]?`Work can stop at ${f[0]}, even with poor luck.`:`Work can stop between ${f[0]} and ${f[2]}.`]:f[1]<999?['ok',`With ordinary luck, work can stop at ${f[1]}.`]:['no','The money only lasts while work goes on.']}
function raLasts(F,r){const a=F.m.age;return`<div class="ral"><p><b>How long the money lasts</b>, on this plan</p>${['Poor luck','Ordinary luck','Good luck'].map((n,i)=>{const o=r?r.out[i]:0,ok=r&&o>r.to;return`<div><span>${n}</span><u><i class="${ok?'':'x'}" style="width:${!r?0:ok?100:Math.max(2,(o-a)/(r.to-a)*100)}%"></i></u><b class="${ok?'ok':'no'}">${!r?'<span class="mut">…</span>':ok?`✓ past ${r.to}`:o<=a?'gone now':'to '+o}</b></div>`}).join('')}</div>`}
function raTiles(F){const m=F.m,b=budget(F),t=(v,l,c)=>`<div><b class="${c||''}">${v}</b><small>${l}</small></div>`,l=b.In-b.Out;
  if(raRet(F)){const B=raBud(F),p=m.pt&&m.pt.on&&b.P.pts>1?` and ${m.pt.name}'s share`:'',sp=raTip('spent a year',outTip(m,b));if(B)return`<div class="rat">${t(raC(B.bud),raTip('yearly budget',`**Yearly budget**\nThe most ${m.name} could spend each year, after tax, and still have money at ${B.to}, even with poor luck.\n${raC(B.In0)} of it comes in each year: pensions, other income${p}. The rest comes out of savings, investments and the pension pot.\nIt is worked out again whenever the plan or the markets change.`))}${t(raC(B.spent),sp)}${t(raC(B.ok?B.bud-B.spent:B.gap),B.ok?'room to spare':'over budget',B.ok?'ok':'no')}</div>`;
    if(!window.__audit&&raAble(F))return`<div class="rat">${t('…','yearly budget')}${t(raC(b.Out),sp)}${t('…','room to spare')}</div>`}
  return`<div class="rat">${t(raC(b.In),raTip('coming in each year',inTip(m,b)))}${t(raC(b.Out),raTip('going out',outTip(m,b)))}${t(raC(l),l<0?'short each year':raTip('left over','**Left over**\nWhat is left each year after tax and costs. You decide where it goes in the plan.'+(b.In>0?`\nThat is ${Math.round(l/b.In*100)}% of what comes in. Saving 15% or more from a first job is one of the strongest habits there is.`:'')),l<0?'no':'ok')}</div>`}
const raAble=F=>F.m.alive&&!raWait(F)&&!(F._ra&&!F._ra.r&&F._ra.age===F.m.age);
function raCover(F){const m=F.m,E=Math.max(0,engPay(m)),L=Math.max(1,costs(m)),p=Math.floor(E/L*100)/* rounded down, like the line under the PIE beside it */,mx=Math.max(100,p),ok=p>=100;
  return`<div class="rac"><p><b class="${ok?'ok':''}">${p}%</b><span>of living costs covered by ${raTip(`what ${esc(m.name)}'s money can pay`,`**What the money can pay**\nAbout ${C(E)} a year, taken every year, without expecting it to run down: about 3.5% of investments, 1% of cash and any rent.\nLiving costs are ${C(L)} a year, before free time and giving.\n(= a safe withdrawal rate)`)}</span></p><div class="rab" aria-hidden="true"><i style="width:${p?Math.max(1.5,p/mx*100):0}%"></i>${ok?`<u style="left:${100/mx*100}%"></u>`:''}</div>${ok?`<div class="rak" aria-hidden="true"><span style="width:${100/mx*100}%">living costs</span>${p>=140?`<span>${raC(E-L)} beyond</span>`:''}</div>`:`<small>${raRet(F)?raWealth(m)<=1&&budget(F).In<budget(F).Out-1?'Pensions and other income pay what they can. The rest goes on the card.':'Pensions, other income and the savings themselves pay the rest.':'Work pays for the rest.'}</small>`}</div>`}
/* type, amount and likely growth. Growth is over 40 invented worlds (rStat), never this game's own years */
function raKinds(m){const v=k=>m[k]||0,isa=Math.min(v('idx'),m.isaV||0),pc=x=>Math.round(x*100),g=(k,w)=>{const s=rStat(k);return[pc(s.avg)?pc(s.avg)+'% a year':'none',w,`**After rising prices**\nIn 8 years out of 10 it lands between ${s.p10<0?'−':'+'}${Math.abs(pc(s.p10))}% and ${s.p90<0?'−':'+'}${Math.abs(pc(s.p90))}%.`]},I=g('idx','bumpy'),B=g('bond','calmer'),K=['none','','**Cash**\nKeeps up with rising prices at best. It is here for bad days, not for growing.'],U=['anyone\'s guess','','**A gamble**\nNobody can say what it is likely to do, including the people selling it.'];
  return[['Pension pot',v('shel'),'a',I],['Shares in your ISA',isa,'b',I],['Lifetime ISA',v('lisa'),'b',I],['Other shares',v('idx')-isa+v('inh')+v('fam')+v('star'),'e',I],['Single stocks and Hype',v('stock')+v('hype'),'f',U],['Bonds',v('bond')+v('cf'),'c',B],['Rental flat',v('flat'),'g',[pc(FLY+.015)+'% a year','rent and price','**Rental flat**\nRent after repairs and empty months, plus what house prices usually do.']],['Safety jar',v('cash'),'d',K]].filter(x=>x[1]>=1)}
function raTypes(F){const m=F.m,L=raKinds(m),D=['card','car'].filter(k=>m.d[k]>1);const fo=flOwe(m);if(!L.length&&!D.length&&fo<1)return'<p class="mut">No savings yet.</p>';
  return`<div class="ray">${L.length?`<div class="ram" aria-hidden="true">${L.map(x=>`<i style="flex:${Math.max(1,Math.round(x[1]))};background:var(--ra-${x[2]})"></i>`).join('')}</div>`:''}<div class="hd"><i></i><span>Where the money is</span><b></b><span>Likely growth</span></div>${L.map(([n,v,c,g])=>`<div><i style="background:var(--ra-${c})"></i><span>${n}</span><b>${raC(v)}</b><span>${raTip(g[0],g[2])}${g[1]?', '+g[1]:''}</span></div>`).join('')}${D.map(k=>`<div><i style="background:var(--no)"></i><span>Owed on the ${k}</span><b class="no">−${raC(m.d[k])}</b><span>costs ${Math.round(dRate(m,k)*100)}% a year</span></div>`).join('')}${fo>=1?`<div><i style="background:var(--no)"></i><span>Borrowed for the flat</span><b class="no">−${raC(fo)}</b><span>on the mortgage</span></div>`:''}</div>`}
/* what the pots earned over the last five years, next to what was lived on in the same years */
function raFive(F){const m=F.m,cs=F.pcs;if(!cs||!cs.pg||cs.fs0!==m.fs||m.age-cs.age0!==YPC)return'';const e=Object.keys(cs.pg).reduce((a,k)=>a+(['home','heir','gk','seed','seedW'].includes(k)?0:cs.pg[k]||0),0),l=(cs.rows||[]).reduce((a,r)=>a+(r.living||0),0),n=esc(m.name);if(Math.abs(e)<50||l<1)return'';const mo=Math.round(e/(l/(12*YPC)));
  return`<p class="ra5">In the last five years ${n}'s money ${e<0?`<b>lost ${raC(-e)}</b> in the markets.`:e>=l?`<b>earned ${raC(e)}</b>, more than the ${raC(l)} ${n} lived on.`:mo<1?`<b>earned ${raC(e)}</b>.`:`<b>earned ${raC(e)}</b>, enough for about ${mo} month${mo===1?'':'s'} of living.`}</p>`}
/* what is owned and owed, and how fast each part grows: the detail, one tap away */
function raMore(F){const m=F.m,own=POTS.reduce((a,[k])=>k==='heir'||k==='gk'||k==='seed'?a:a+m[k],0),owe=debtT(m),net=own-owe;
  return`<details class="ramore"${raOpen?' open':''}><summary>Own, owe and compounding</summary><p>${raTip('Own','**What you own**\n'+POTS.filter(([k])=>k!=='heir'&&k!=='gk'&&k!=='seed'&&m[k]>=500).map(([k,n])=>`${n} ${C(m[k])}`).join('\n'))} <b class="ok">${C(own)}</b> − ${raTip('owe',owe>1?debtTip(m):'**You owe nothing.**')} <b class="no">${C(owe)}</b> = net worth <b class="${net<0?'no':'ok'}">${net<0?'−':''}${C(Math.abs(net))}</b></p>${net<0&&m.d.student>-net*.6?'<small class="mut">Mostly the Kilnbury Plan student loan. It is only repaid from pay above a threshold and is written off after 40 years, so it works more like a tax than a debt.</small>':''}${cmpHTML(F)}</details>`}
function raInner(F){const a=raNow(F),r=a&&a.r,able=raAble(F),old=able&&(!a||a.k!==raKey(F)),v=r?raSay(F,r):null,help=higLine(F);
  return`${v?`<p class="rav ${v[0]}">${v[1]}</p>`:able&&!window.__audit?'<p class="rav mut">Looking down the road…</p>':''}<div class="raf${old&&r?' old':''}">${able&&(r||!window.__audit)?raLasts(F,r):''}${help?`<div class="rah">${help}</div>`:''}${raCover(F)}${able&&(r||!window.__audit)?'<div class="rag" id="rag"></div>':F.m.alive&&raWait(F)?'<p class="mut">The road ahead shows here once there is steady pay.</p>':''}</div>`}
/* the panel stands under the three boxes at the top of the turn screen, its details behind "All the money details" (51-turn-screen.js) */
function raDraw(F){const el=document.getElementById('road');if(!el)return;el.innerHTML=raInner(F);const d=document.getElementById('tsdet');if(d)d.innerHTML=raTypes(F)+raFive(F)+raMore(F);tsBoxDraw(F);raBind(F)}
function raPaint(F){const el=document.getElementById('road');if(!el||ME()!==F)return;raDraw(F);tsBar(F);if(typeof addTips==='function')addTips(document.body)}
function raBind(F){const el=document.getElementById('road');if(!el)return;const d=document.querySelector('#tsdet .ramore');if(d)d.ontoggle=()=>{raOpen=d.open};const a=raNow(F),g=el.querySelector('#rag');if(g&&a&&a.r)raChart(g,F,a.r);raAsk(F)}
/* called when the plan has changed: only the panel is redrawn, dimmed, while the new answer is worked out */
function raSync(F){const el=document.getElementById('road');if(!el||!F||!F.human)return;const a=raNow(F);if(a&&!a.part&&a.k===raKey(F)||raJob&&raJob.F===F&&raJob.k===raKey(F))return;raPaint(F)}

/* the range chart: the past in ink, then poor to good luck shaded with ordinary luck as the line. Point, drag or use the arrow keys to read any age */
function raChart(el,F,r){const m=F.m,age=m.age,w=Math.max(260,Math.round(el.clientWidth||380)),h=w>500?270:236,ret=r.ret,o=r.out[1],f=r.free;
  const end=ret?r.to:o<=r.to?clamp(o+2,Math.min(r.to,age+8),r.to):f&&f[1]<999?clamp(f[1]+12,Math.min(r.to,Math.max(80,age+8)),r.to):r.to,H=new Map();for(const k of[...RAP,'flL'])for(const x of(m.ph||{})[k]||[])if(x[0]<age)H.set(x[0],(H.get(x[0])||0)+x[1]);
  const hist=[...H].sort((a,b)=>a[0]-b[0]),A=r.B.filter(b=>b[0]<=end),top0=Math.max(1000,...A.map(b=>b[3]),...hist.map(x=>x[1])),st=[1,2,2.5,5].flatMap(a=>[1e2,1e3,1e4,1e5,1e6,1e7,1e8].map(b=>a*b)).sort((a,b)=>a-b).find(s=>top0/s<=4.6)||1e9;
  const lo=A.some(b=>b[1]<-.02*top0)?-.12*top0:0,mx=Math.max(top0*1.04,st),a0=hist.length?hist[0][0]:age,l=8,R=58,T=20,Bt=24,X=a=>l+(a-a0)/Math.max(1,end-a0)*(w-l-R),Y=v=>T+(1-(clamp(v,lo,mx)-lo)/(mx-lo))*(h-T-Bt);
  const cut=A.findIndex((b,i)=>i&&b[2]<Math.min(0,lo)),B=cut>0?A.slice(0,cut+1):A,pt=i=>B.map(b=>X(b[0]).toFixed(1)+','+Y(b[i]).toFixed(1)),e=B[B.length-1],need=ret?Math.max(0,r.Out-r.In0):0,now=A[0][1],tx=(x,y,t,c,an)=>`<text${c?' class="s"':''} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an||'start'}">${t}</text>`;
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img" tabindex="0" aria-label="${esc(`${m.name}'s money, from ${a0} to ${e[0]}. Now ${raC(now)}. At ${e[0]}: ${raC(e[1])} with poor luck, ${raC(e[2])} with ordinary luck, ${raC(e[3])} with good luck.`)}">`;
  for(let v=0;v<=mx;v+=st)s+=`<line x1="${l}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/>`+tx(w-R+6,Y(v)+4,raC(v));
  if(need>0)s+=`<polygon points="${X(age)},${Y(0)} ${X(age)},${Y(need*(r.to-age))} ${X(r.to)},${Y(0)}" fill="var(--ra-g)" opacity=".38"/>`;
  s+=`<polygon points="${pt(3).join(' ')} ${pt(1).reverse().join(' ')}" fill="var(--ra-a)" opacity=".2"/>${[3,1].map(i=>`<polyline points="${pt(i).join(' ')}" fill="none" stroke="var(--ra-a)" stroke-width="1.2" opacity=".6"/>`).join('')}<polyline points="${pt(2).join(' ')}" fill="none" stroke="var(--ra-a)" stroke-width="2" stroke-linejoin="round"/><polyline points="${hist.concat([[age,now]]).map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><circle cx="${X(age)}" cy="${Y(now)}" r="5" fill="var(--ink)" stroke="var(--panel)" stroke-width="2"/>`;
  const left=X(age)<96;s+=tx(left?l:X(age)-8,Math.max(14,Y(now)-10),'Now '+raC(now),1,left?'start':'end');
  /* the names go on the shaded part when there is room, and under the chart when there isn't */
  const p=B[Math.floor(B.length*(f&&Math.abs(X(f[1])-X(B[Math.floor(B.length*.72)][0]))<64?.92:.72))],gap=Y(p[1])-Y(p[3]),named=gap>52&&!(cut>0)&&X(p[0])-X(age)>66;
  if(named){const low=Y(0)-Y(p[1])>20&&(!need||Y(0)-Y(need*(r.to-p[0]))<Y(0)-Y(p[1])-16);s+=tx(X(p[0]),Y(p[3])-7,'Good luck',1,'end')+tx(X(p[0]),low?Y(p[1])+16:Y(p[1])-6,'Poor luck',1,'middle')}
  if(need>0&&X(age)>110&&o>age)s+=tx(X(age)-6,Y(0)-5,'Costs ahead',0,'end');
  if(o>age&&o<=r.to&&cut>0)s+=tx(clamp(X((age+e[0])/2),80,w-R-70),Math.max(14,Math.min(...B.map(b=>Y(b[3])))-9),`Nothing left, about ${o}`,1,'middle');
  if(f&&o>r.to&&f[1]<999&&f[1]<=end&&f[1]>age)s+=`<line x1="${X(f[1])}" x2="${X(f[1])}" y1="${T}" y2="${Y(0)}" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="6 4"/>`+tx(X(f[1])-5,T+2,'Work can stop',1,'end');
  const ticks=[a0,age,end,Math.round((age+end)/20)*10].filter((a,i,L)=>L.indexOf(a)===i&&a<=end);ticks.filter((a,i)=>ticks.slice(0,i).every(b=>Math.abs(X(a)-X(b))>24)).forEach(a=>{s+=tx(X(a),h-5,a,0,a===a0?'start':a===end?'end':'middle')});
  el.innerHTML=s+`<line class="x" y1="${T}" y2="${h-Bt}" stroke="var(--ink)" visibility="hidden"/></svg><div class="rap" hidden></div>${named?'':'<small>Shaded: from poor luck to good. Line: ordinary luck.</small>'}`;
  const sv=el.firstChild,x=el.querySelector('.x'),t=el.querySelector('.rap'),all=hist.concat(B);let ca=age;
  const show=a=>{const q=all.reduce((n,z)=>Math.abs(z[0]-a)<Math.abs(n[0]-a)?z:n);ca=q[0];const px=X(ca);x.setAttribute('x1',px);x.setAttribute('x2',px);x.setAttribute('visibility','visible');t.hidden=false;t.innerHTML=q.length<4||ca===age?`At ${ca}: <b>${raC(q[1])}</b>`:`At ${ca}<br><b>${raC(q[3])}</b> good luck<br><b>${raC(q[2])}</b> ordinary luck<br><b>${raC(q[1])}</b> poor luck`;const k=sv.clientWidth/w;t.style.left=(px*k>sv.clientWidth/2?Math.max(0,px*k-t.offsetWidth-10):px*k+10)+'px'},hide=()=>{t.hidden=true;x.setAttribute('visibility','hidden')};
  sv.onpointermove=sv.onpointerdown=v=>{const b=sv.getBoundingClientRect();show(a0+((v.clientX-b.left)/b.width*w-l)/(w-l-R)*(end-a0))};sv.onpointerleave=hide;sv.onblur=hide;sv.onfocus=()=>{if(sv.matches(':focus-visible'))show(ca)};
  sv.onkeydown=v=>{const d={ArrowLeft:-1,ArrowRight:1}[v.key];if(d){v.preventDefault();const i=all.findIndex(q=>q[0]===ca);show(all[clamp(i+d,0,all.length-1)][0])}}}
/* the chart is drawn to its own width, so it is drawn again when that changes */
function raBoot(){let w=innerWidth;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;const F=S&&S.fam&&S.fam.length?ME():null,g=document.getElementById('rag'),a=F&&raNow(F);if(g&&a&&a.r)raChart(g,F,a.r)})}
