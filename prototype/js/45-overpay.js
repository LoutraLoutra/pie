/* PIE game script: overpaying the mortgage (Loutra, 24 Dec 2026: "a slider that gives me some sense as to how much over-payment will cost me now versus save me in future").
   m.moX is the extra the player chose to pay each year; it stays until they change it. year() pays it at the 'mo' rung of the money ladder, from spare pay first and
   then from cash above the Safety jar (moRung). m.moB remembers the year's free allowance {a: age, b: what was owed as the year began, u: used}.
   While a fixed rate lasts, UK.moFree of the balance a year is free and the bank charges for anything above it (moErc). On a floating rate there is no limit.
   Every way of paying extra goes through moCut or stays inside moRoom, so no route avoids the charge. moProj plays the same sums forward for the words on screen.
   moHTML draws the whole control and moBind wires it: to move the slider, move those two calls. Check: tools/overpay-check.js. Declares only, so it can load anywhere before 99-boot.js. */

/* ---- the rules ---- */
const moFixed=(m,age=m.age)=>!!(m.mfix&&m.mfix.to>age);
/* the charge on each coin above the free part: 1% for each year the fix still has to run, 5% at most */
const moErc=(m,age=m.age)=>moFixed(m,age)?Math.min(UK.moErcM,UK.moErcY*Math.ceil(m.mfix.to-age)):0;
const moRate=m=>moFixed(m)?m.mfix.r:rNow();
/* what can still be paid this year with no charge */
function moRoom(m,age=m.age){if(!moErc(m,age))return Infinity;const y=m.moB&&m.moB.a===age?m.moB:{b:m.d.mort,u:0};return Math.max(0,UK.moFree*y.b-y.u)}
/* [paid off the mortgage, charge] for up to `want` extra when `have` must cover both */
function moSplit(m,want,have,age=m.age){const r=moErc(m,age),free=moRoom(m,age);let p=Math.max(0,Math.min(want,m.d.mort,have));if(r&&p>free&&p+r*(p-free)>have)p=Math.max(free,(have+r*free)/(1+r));return[p,r&&p>free?r*(p-free):0]}
/* opens the year's allowance (before that year's own payments) and counts what has gone in */
function moUse(m,p,age=m.age){if(!(m.moB&&m.moB.a===age))m.moB={a:age,b:m.d.mort,u:0};m.moB.u+=p}
/* take an extra payment off what is owed; the caller finds the money, charge included */
function moCut(F,p,fee,age=F.m.age){const m=F.m;moUse(m,p,age);m.d.mort=Math.max(0,m.d.mort-p);F.cs.moP=(F.cs.moP||0)+p;if(fee>0)F.cs.moFee=(F.cs.moFee||0)+fee}

/* ---- the yearly payment, inside year() ---- */
/* the Safety jar's target, or three months of costs if that is more, always stays put */
const moKeep=(F,m)=>costs(m)*Math.max(3,(F.plan&&F.plan.safeM)||0)/12;
/* returns what came out of spare pay for the mortgage, out of cash, and the charge */
function moRung(F,spare,age){const m=F.m,c0=Math.max(0,m.cash-moKeep(F,m)),[p,fee]=moSplit(m,m.moX||0,Math.max(0,spare)+c0,age);if(p<.01)return null;const pay=Math.min(Math.max(0,spare),p+fee),cash=p+fee-pay;if(cash>0)take1(m,'cash',cash);moCut(F,p,fee,age);return{p,fee,pay,cash}}

/* ---- the forecast on screen ---- */
/* plays the mortgage forward at today's rate, with x extra a year (x2 after this turn, when spare cash has run out) and a lump now: total interest and charges, and the age it is gone.
   Same steps as year(): interest, the normal payment, then the extra. A fix ends when it ends (a two-year one is renewed). */
function moProj(m,x,lump=0,lfee=0,x2=x){const q={d:{mort:m.d.mort},mortEnd:m.mortEnd||m.age+25,age:m.age,mfix:m.mfix?{...m.mfix}:null,moB:m.moB?{...m.moB}:null};let int=0,fee=lfee,extra=0,y1=0;if(lump>0){moUse(q,lump);q.d.mort=Math.max(0,q.d.mort-lump);if(m.fresh)q.moB=null/* paid before the new fix is signed */}
 for(let i=0;i<60&&q.d.mort>.5;i++){if(q.mfix&&q.age>=q.mfix.to)q.mfix=q.mfix.len===2?{r:rNow()+.002,to:q.age+2,len:2}:null;moUse(q,0);const it=q.d.mort*moRate(q),pr=prinOf(q,'mort');int+=it;q.d.mort-=pr;if(!i)y1=it+pr;const xi=i<YPC?x:x2;if(xi>0&&q.d.mort>.5){const[p,f]=moSplit(q,xi,Infinity);moUse(q,p);q.d.mort-=p;fee+=f;extra+=p}q.age++}
 return{int,fee,extra,end:q.age,y1}}
/* the fix picked on this screen but not signed yet counts too */
function moSoon(m,D){const n=+(D&&D.mfix);if(moFixed(m)||!(n===2||n===5))return m;return Object.assign(Object.create(m),{mfix:{r:rNow()+(n===5?.005:.002),to:m.age+n,len:n},moB:null,fresh:1})}
/* about how much a year pay and spare cash can put in over this turn, once the rungs above it are paid */
function moAfford(F){const m=F.m,b=budget(F),L=F.lad||[],i=L.indexOf('mo'),up=i<0?L.filter(k=>k!=='isa'):L.slice(0,i);let once=0,yr=Math.max(0,b.In-b.Out);
 if(up.includes('card')&&F.cardR!==false)once+=Math.max(0,m.d.card-(m._rvC||0));if(up.includes('safe'))once+=Math.max(0,costs(m)*(F.plan.safeM||0)/12-m.cash);if(up.includes('sl')&&m.d.student>1&&!(m.study>0))yr-=Math.min(m.d.student,slX(F.slMode||'min',F.slAmt,wage(m),F.slW0));if(up.includes('isa')&&F.isaMax)yr-=F.isaAmt||0;
 const pay=Math.max(0,yr-once/YPC),cash=Math.max(0,m.cash-moKeep(F,m)-(m._rv||0))/YPC;return{pay,cash,all:pay+cash}}
/* the smallest extra a year that ends it by an age */
function moBy(m,age,st){let lo=0,hi=Math.ceil(m.d.mort/st);if(moProj(m,hi*st).end>age)return 0;while(lo<hi){const k=(lo+hi)>>1;if(moProj(m,k*st).end<=age)hi=k;else lo=k+1}return lo*st}
/* everything the slider needs */
function moPlan(F,D){const m=moSoon(F.m,D),B=m.d.mort,st=B>150000?500:B>30000?250:100,af=moAfford(F),base=moProj(m,0),r=moErc(m),free=r?Math.floor(moRoom(m)/st)*st:0,M=[];
 if(free>=st)M.push(['Most with no charge',free,`**Most with no charge: ${C(free)}**\nWhile the rate is fixed, the bank lets you pay off ${ukpc('moFree')} of what you owe each year for nothing. Above that it charges ${Math.round(r*100)}% this year, and 1% less each year as the fix runs down.\n(= the overpayment allowance and early repayment charge on most UK fixed-rate mortgages)`]);
 const ag=base.end>60&&m.age<=57?60:base.end>m.age+YPC?m.age+YPC:0,by=ag?moBy(m,ag,st):0;if(by)M.push([`Gone by ${ag}`,by,`**Gone by ${ag}: ${C(by)} a year**\nPaid every year at today's rate, this clears the mortgage by ${ag} instead of ${base.end}.`]);
 const mx=Math.min(Math.ceil(B/st)*st,Math.ceil(Math.max(af.all*1.25,free*1.25,by*1.1,st*10)/st)*st);return{m,B,st,af,base,r,free,mx,M:M.filter(x=>x[1]<=mx).sort((a,b)=>a[1]-b[1])}}
/* the words under the slider: now on one side, later on the other */
function moSay(F,D,P,x){const m=P.m,lp=(pdPlan(F.m,D).find(k=>k[0]==='mort')||[0,0,0]),L=lp[1],lf=lp[2]||0,eff=Math.min(x,P.af.all),short=x>P.af.all+P.st/2,y=short?Math.floor(eff/50)*50:x,y2=Math.min(y,Math.floor(P.af.pay/50)*50),pr=moProj(m,y,L,lf,y2),sv=Math.max(0,P.base.int-pr.int-pr.fee),f1=moErc(m)?moErc(m)*Math.max(0,Math.min(y,P.B)-moRoom(L?Object.assign(Object.create(m),{moB:m.fresh?{a:m.age,b:P.B-L,u:0}:{a:m.age,b:P.B,u:L}}):m)):0,on=y>0||L>0,
 now=on?[L>0?`${C(L+lf)} from savings today`:'',y>0?`${C(y)} a year${pr.end-m.age<=1?'':L>0?' on top':' extra'}`:''].filter(Boolean).join(', then '):'Nothing extra',
 later=on?`${sv>=1?`About ${C(Math.round(sv/100)*100)} less to the bank`:'Nothing: the charge costs more than it saves'}`:`${C(Math.round(P.base.int/100)*100)} of interest still to pay`,
 when=pr.end<P.base.end?`Gone at ${pr.end}, not ${P.base.end}.`:on?`Gone at ${pr.end}, with smaller payments on the way.`:`Gone at ${P.base.end}.`,fee=lf+f1;
 const run=y2<y&&pr.end-m.age>YPC,note=short&&y<1?`There's nothing spare to pay it with yet. The bills and the rungs above it come first.`:short||run?`${short?`Only about ${C(y)} a year is there to pay it with. `:''}${run?(y2>0?`About ${C(y-y2)} a year of it is spare cash, gone in five years. After that, pay covers ${C(y2)}.`:`It's all spare cash, gone in five years.`):''} The figures above count on that.`:'';
 return`<div class="mopair"><div><small>Costs now</small><b>${now}</b></div><div><small>${on?'Saves later':'Costs later'}</small><b>${later}</b><span>${when}</span></div></div>${fee>=1?`<small class="mochg">Over the free ${ukpc('moFree')}: the bank charges about ${C(fee)} ${lf>=1&&f1<1?'today':'in the first year'}. That's counted in the saving.</small>`:''}${note?`<small class="mochg">${note}</small>`:''}`}
function moHTML(F,D){const m0=F.m,P=moPlan(F,D),x=Math.min(m0.moX||0,P.mx),m=P.m,pc=v=>Math.min(100,v/Math.max(1,P.mx)*100),on=!!D.pd_mort,can=availW(m0)+(m0._rv||0),nm=esc(m0.name),
 tip=esc(`**Overpaying the mortgage**\nAnything extra comes straight off what you owe, so it stops costing interest for good.\nIt comes from spare pay first, then from cash above the Safety jar. At least three months of costs always stay in the jar.\n${moFixed(m)?`The rate is fixed until ${nm} is ${m.mfix.to}. Until then, ${ukpc('moFree')} of the balance a year can be paid off with no charge.`:'On a floating rate there is no limit and no charge.'}\nThe saving is certain. The same money invested might grow more, or less. Once it's in the house, it's hard to get back out.\nFigures use today's rate, in today's coins.`);
 return`<div class="moov" id="moov">${olH(F,'mo',`<span data-tip="${tip}">Mortgage</span> <span class="neg">${C(P.B)}</span> at ${pct(moRate(m))} a year${moFixed(m)?`, fixed until ${m.mfix.to}`:''}`,on?'All I can, today':x?`${C(x)} extra a year`:'nothing extra',`<label class="fsl" for="mor">Pay extra each year: <output id="moo">${x?C(x):'nothing'}</output></label><div class="sjw"><input type="range" id="mor" min="0" max="${P.mx}" step="${P.st}" value="${x}" aria-label="Extra mortgage payment a year"><div class="sjt">${P.M.map(([t,v])=>`<i style="left:${pc(v)}%" title="${esc(t+': '+C(v))}"></i>`).join('')}</div><div id="mot">${moSay(F,D,P,x)}</div><div class="modes sjm"><button class="chip ${x||on?'':'on'}" data-moa="0">Nothing extra</button>${P.M.map(([t,v,h])=>`<button class="chip ${x===v?'on':''}" data-moa="${v}" data-tip="${esc(h)}">${t} · ${C(v)}</button>`).join('')}${on||can>500?`<button class="chip ${on?'on':''}" data-mopd="1" data-tip="${esc(`**All I can, today**\nSells savings and investments (not the pension) and pays off as much of the mortgage as they cover, once.${moErc(m0)?` The rate is fixed, so anything over ${ukpc('moFree')} is charged ${Math.round(moErc(m0)*100)}%.`:''}`)}">${on?'✓ ':''}All I can, today</button>`:''}</div></div>`)}</div>`}
function moBind(F,el){const D=F.dec||(F.dec={}),r=el.querySelector('#mor'),set=v=>{const m=F.m;m.moX=Math.max(0,v);if(v>0){F.lad??=['card','safe','isa','sl'];moLad(F)}renderPlan()};if(!r)return;let P=null;
 r.oninput=()=>{P??=moPlan(F,D);const o=el.querySelector('#moo'),t=el.querySelector('#mot');if(o)o.textContent=+r.value?C(+r.value):'nothing';if(t)t.innerHTML=moSay(F,D,P,+r.value)};r.onchange=()=>set(+r.value);
 el.querySelectorAll('[data-moa]').forEach(b=>b.onclick=()=>{if(!+b.dataset.moa)D.pd_mort=0;set(+b.dataset.moa)});el.querySelectorAll('[data-mopd]').forEach(b=>b.onclick=()=>{D.pd_mort=D.pd_mort?0:1;renderPlan()})}
/* the rung sits after the dear card and the Safety jar, and before the ISA, until the player moves it */
function moLad(F){if(!F.lad||F.lad.includes('mo'))return;const i=F.lad.indexOf('isa');if(i<0)F.lad.push('mo');else F.lad.splice(i,0,'mo')}
