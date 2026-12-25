/* PIE game script: childcare (v72.38). Loutra chose 23 Dec: real costs to age 11 and five choices
   (doc "Childcare dilemmas in PIE: UK rules and proposed choices", thread "Model real childcare dilemmas for parents").
   UK rules, England 2026/27, all figures in the rule book:
   - Free hours: every 3 and 4 year old gets 15 a week in term time (UK.ccUH a year). Working parents get 30 a week (UK.ccFH)
     from 9 months to school, when every parent in the home earns at least UK.ccMin a year (16 hours at the minimum wage)
     and none has income over UK.taper. Pension saving lowers that income.
   - Tax-Free Childcare (the Nursery Top-up): the same test. The government adds 20% of the bill, up to UK.tfcX a child a year, to age 11.
     It can't be had together with Universal Credit.
   - Universal Credit (Hearth Relief) pays 85% of childcare up to a monthly cap, only when every adult in the home works.
     The childcare part is left out of the benefit cap.
   Prices: Coram Childcare Survey 2026 (nursery 50 hours a week by age, after-school club) and Holiday Childcare Survey 2026.
   The care week, m.ccw = {d, who, g, gw, gTo, set, ask}:
     d   = days a week of paid care, 0 to 5: nursery before school (school starts at 4), after-school club and holiday club after.
     who = who covers the other days: 'me', 'pt' (the partner) or 'both' (turn about). A single parent covers them alone.
     g   = days a grandparent covers (0 to 2), gw their name, gTo the meeple's age when that help ends.
   A parent who covers days works fewer: pay = days worked / 5, and at 3 days or fewer pay stops growing with experience
   (IFS 2016, "The gender wage gap": no wage progression in short-hours work). When a parent isn't working at all, they look
   after the children and nothing is paid for. Files 00-32 hold only functions and plain data; the cards are added in 99-boot.js. */

const CCSCH=4,CCTOP=11,CCWK=51,CCTERM=38,CCHOL2=6,CCHOL1=9;/* school from 4; care counted to 11; a nursery is open 51 weeks; term is 38 weeks; holiday-club weeks not covered by two parents' leave, or one parent's */
const ccKids=(m,a=m.age)=>(m.kids||[]).filter(k=>{const x=a-k.born;return x>=0&&x<=CCTOP&&!k.dead});
const ccOn=(m,a=m.age)=>m.alive!==false&&a<68&&ccKids(m,a).length>0;
const ccPtW=(m,a=m.age)=>{const p=m.pt;return!!(p&&p.on&&!p.retd&&!(p.noJob>0)&&!p.ill&&a+p.off<68&&p.w>0)};
const ccCpl=(m,a=m.age)=>{const p=m.pt;return!!(p&&p.on&&a+p.off<68)};
function ccMeW(F,m,a=m.age){return!!F&&F.work!=='stop'&&!m.forced&&!(m.noJob>0)&&!(m.study>0)&&a<68&&!(m.hunt&&!m.hunt.got)&&wage(m)>0}
function ccW(m){return m.ccw||{d:5,who:m.pt&&m.pt.on?'both':'me',g:0}}
/* who works how much this year. home: a parent isn't working, so they look after the children and no care is paid for */
function ccFr(F,m,a=m.age){const o={me:1,pt:1,d:0,g:0,u:0,home:0};if(!ccOn(m,a))return o;const w=ccW(m),cpl=ccCpl(m,a),mw=ccMeW(F,m,a);
 if(!mw||(cpl&&!ccPtW(m,a))){o.home=1;return o}
 const g=w.g>0&&(w.gTo??99)>a?Math.min(2,w.g):0,d=clamp(Math.round(w.d??5),0,5-g),u=Math.max(0,5-d-g);o.d=d;o.g=g;o.u=u;
 if(!cpl)o.me=(5-u)/5;else if(w.who==='pt')o.pt=(5-u)/5;else if(w.who==='both'){o.me=o.pt=(5-u/2)/5}else o.me=(5-u)/5;
 return o}
/* the meeple's pay factor from the care week (applied on top of the plan's work setting: the lower of the two wins) */
function ccMeP(F,m,a=m.age){if(!m.ccw)return m.soloTo>a?.6:1;const fr=ccFr(F,m,a);if(fr.me>=1)return 1;const wi=F?wkInc(F,m):1;return Math.min(1,fr.me/Math.max(wi,.01))}
/* the partner's pay factor while they cover days (p.ptm==='kids'); old saves with no care week keep 60% */
function ptKF(m,a){if(!m.ccw)return ptPT;return ccFr(FofM(m),m,a).pt}
/* income the free-hours test uses (adjusted net income): pay after pension saving and any pay swapped into the pension */
function ccMeG(F,m,a=m.age){if(!ccMeW(F,m,a))return 0;const g0=wage(m)*wkInc(F,m)*m.chMult*ccMeP(F,m,a),g=g0-g0*penRate(F,m),nyk=m.kids.filter(k=>kidAge(m,k)>=0&&kidAge(m,k)<18).length;return Math.max(0,g-ssAmt(F,m,g,nyk))}
function ccPtG(m,a=m.age){if(!ccPtW(m,a))return 0;const g=ptGross(m,a),r=ptPenR(m.pt);return g*(1-(r[2]==='db'?0:r[0]||0))}
const ccLine=age=>age<21?UK.ccMinY:UK.ccMin;
/* the year's bill: o.E forces the free-hours test either way (for "what if"), o.d tries another number of days */
function ccBill(m,a=m.age,o={}){const F=FofM(m),fr=ccFr(F,m,a),cpl=ccCpl(m,a),r={P:0,tfc:0,E:false,over:false,low:false,n:0,fr,kids:[],allWork:!fr.home};if(!ccOn(m,a))return r;
 const d=o.d!=null?clamp(o.d,0,5):fr.d,mg=ccMeG(F,m,a),pg=cpl?ccPtG(m,a):0;
 r.over=mg>UK.taper||pg>UK.taper;r.low=mg<ccLine(a)||(cpl&&pg<ccLine(a+m.pt.off));
 r.E=o.E!=null?o.E:!fr.home&&!r.over&&!r.low;
 for(const k of ccKids(m,a)){const x=a-k.born;let c=0;
  if(fr.home)c=0;
  else if(x<CCSCH){const p=(x<2?UKP.ccU2:x<3?UKP.ccT2:UKP.ccP)/50,free=r.E?UK.ccFH:x>=3?UK.ccUH:0;c=Math.max(0,CCWK*10*d-free)*p*(x===0?.25:1)}/* the first 9 months are parental leave */
  else c=UKP.ccA/5*d*CCTERM+(cpl?CCHOL2:CCHOL1)*d/5*UKP.ccH;
  c=Math.round(c);const t=r.E?Math.round(Math.min(UK.tfcR*c,UK.tfcX)):0;r.kids.push({k,x,c,t});r.P+=c;r.tfc+=t;if(c>0)r.n++}
 return r}
/* what the family pays: the bill, less the Nursery Top-up unless Hearth Relief pays its share instead (m._ccR, set by aid() each year) */
function ccNet(m,a=m.age){const b=ccBill(m,a);return Math.max(0,b.P-(m._ccR==='uc'?0:b.tfc))}
/* Hearth Relief's childcare part: 85% of the bill up to the cap, only when every adult works */
function ccUC(m,a=m.age){const b=ccBill(m,a);if(!b.allWork||!(b.P>0))return 0;return UK.uccR*Math.min(b.P,b.n>1?UK.uccM2:UK.uccM1)}
/* help worth having: what the free hours are worth this year (for the plan's words) */
function ccFreeV(m,a=m.age){const b=ccBill(m,a);if(!b.E)return 0;return Math.max(0,ccBill(m,a,{E:false}).P-b.P)}
/* the help lost by going over the line: free hours and the Top-up, for the words on the tax line */
function ccCliff(m,a=m.age){const b=ccBill(m,a,{E:true}),n=ccBill(m,a,{E:false});return Math.max(0,n.P-(b.P-b.tfc))}

/* a grandparent who could help: the meeple's mum or dad, still alive and not yet needing care themselves.
   anc[0] is the parent the family story already has (their death age and the meeple's age then); a gen-1 meeple's parent ends
   when an inheritance from them is due, or within a few years */
function granOf(m){if(m.crg&&(m.crg.on||m.crg.done))return null;const a0=(m.anc||[])[0];let to,ga=null;
 if(a0&&a0.at!=null){to=a0.at-(a0.care?3:0);if(a0.age!=null)ga=a0.age-(a0.at-m.age)}
 else{const g=(m.pend||[]).find(x=>x.k==='inh'&&!x.up&&x.age>m.age);to=g?g.age-2:m.age+4+nHash(m.fs||1,77)%8}
 if(!(to>m.age+1)||(ga!=null&&ga>80))return null;return{name:a0&&a0.name||lbNames(m).parent,fs:a0?a0.fs:((m.fs||1)*13+5)>>>0,to}}

/* each year, before pay: set up the care week, end a grandparent's help, keep the partner's hours in step, slow the pay of short weeks */
function ccYear(F,m,cs){if(!m.ccMig){m.ccMig=1;m.tmp=m.tmp.filter(t=>!(t.k==='kid'&&t.a===5000&&t.y<=4))}/* old saves: the flat ◕5,000 nursery charge is now the care week */
 const a=m.age,p=m.pt,ev=(cs&&cs.ev)||[];
 if(!ccOn(m,a)){if(m.ccw&&p&&p.on&&p.ptm==='kids'&&!m.kids.some(k=>a-k.born>=0&&a-k.born<=CCTOP)){p.ptm=0;ev.push(`With the youngest at secondary school, ${p.name} went back to full-time work.`)}if(m.ccw)m.ccw.g=0;return}
 if(!m.ccw){m.ccw=p&&p.on&&p.ptm==='kids'?{d:3,who:'pt',g:0}:F.work==='part'?{d:3,who:'me',g:0}:!(p&&p.on)&&m.soloTo>a?{d:3,who:'me',g:0}:{d:5,who:p&&p.on?'both':'me',g:0}}
 const w=m.ccw;if(w.g>0&&(!(w.gTo>a)||(m.crg&&m.crg.on))){const n=w.g;ev.push(`${w.gw||'Gran'} couldn't manage the ${n>1?'two days':'one day'} a week any more. ${n>1?'The nursery took the extra days':'The nursery took the extra day'}, and the bill grew.`);w.d=Math.min(5,(w.d||0)+n);w.g=0;w.gEnd=a}
 const fr=ccFr(F,m,a);
 if(p&&p.on&&p.ptm!=='health'){if(fr.pt<1&&!fr.home){if(p.ptm!=='kids'){p.ptm='kids';p.ptmFrom=a}}else if(p.ptm==='kids'&&!fr.home&&fr.pt>=1){p.ptm=0}}
 if(!fr.home&&fr.me<=.6&&ccMeW(F,m,a)){m.wageX=(m.wageX||1)*.985;if(cs)cs.ccSlow=1}}

/* ---------- the plan: "The care week" (section "Do") ---------- */
function ccHTML(F){const m=F.m,a=m.age;if(!ccOn(m,a))return'';const w=ccW(m),fr=ccFr(F,m,a),b=ccBill(m,a),cpl=ccCpl(m,a),P=m.pt,kids=ccKids(m,a);
 const nm=kids.map(k=>`${esc(k.name)} (${a-k.born<1?'a baby':a-k.born})`).join(', ');
 if(fr.home){const who=!ccMeW(F,m,a)?m.name:P.name;return`<div class="grp ccg"><h3 data-tip="${esc('**The care week**\nWhile a parent is at home, they look after the children and no childcare is paid for. Every 3 and 4 year old still gets 15 free hours a week in term time.')}">The care week</h3><small class="mut">${esc(who)} is at home with ${nm}, so nothing is paid for childcare.</small></div>`}
 const net=ccNet(m,a),fv=ccFreeV(m,a),help=b.P-net,uc=m._ccR==='uc',cov=!cpl||w.who==='me'?m.name:w.who==='pt'?P.name:'You both';
 const line=d=>{const t=ccBill(m,a,{d});return Math.max(0,t.P-(uc?0:t.tfc))};
 const mk=[];if(b.E&&kids.some(k=>a-k.born<CCSCH))mk.push('About 3 days: the free hours cover most of the term');
 if(b.low&&!b.over)mk.push(`${cov==='You both'?'One of you':cov} earns under ◕${ukn('ccMin')} a year: the free hours and the Nursery Top-up stop`);
 if(b.over)mk.push(`Income over ◕${ukn('taper')}: no free hours and no Nursery Top-up`);
 const nxt=fr.d<5?line(fr.d+1)-net:0,cg=fr.d<5?(()=>{const f=ccFr(F,{...m,ccw:{...w,d:fr.d+1}},a);return f})():null;
 let gain=0;if(cg){const me0=wage(m)*wkInc(F,m)*m.chMult,nyk=m.kids.filter(k=>kidAge(m,k)>=0&&kidAge(m,k)<18).length;const mF=x=>Math.min(1,x/Math.max(wkInc(F,m),.01));gain+=netOf(m,me0*mF(cg.me),nyk)-netOf(m,me0*mF(fr.me),nyk);
  if(cpl&&P){const pg=ptGross(m,a)/(fr.pt||1),pn=g=>g-incomeTax(g)-natI(g);gain+=pn(pg*cg.pt)-pn(pg*fr.pt)}}
 const tip=`**The care week**\nHow many days a week ${nm} spend${kids.length>1?'':'s'} in paid care: nursery until school at 4, then after-school and holiday clubs to 11. On the other days ${cpl?'one of you is':m.name+' is'} at home, and works fewer days for less pay. At 3 days of work or fewer, pay stops growing. In real life it is mostly mothers who step back: five years after a first child their earnings are 42% lower on average, while fathers' hardly move.\nFree hours: 30 a week in term time from 9 months, if every parent earns at least ◕${ukn('ccMin')} a year and nobody earns over ◕${ukn('taper')}. Every 3 and 4 year old gets 15.\nNursery Top-up: 20% of the bill, up to ◕${ukn('tfcX')} a child. Universal Crust (UC) pays 85% instead, a month behind, when everyone works. Never both.`;
 const who=cpl?`<div class="modes">${[['pt',`${esc(P.name)} is home`],['me',`${esc(m.name)} is home`],['both','Turn about']].map(([k,l])=>`<button class="chip ${w.who===k?'on':''}" data-ccw="${k}">${l}</button>`).join('')}</div>`:'';
 return`<div class="grp ccg"><h3 data-tip="${esc(tip)}">The care week</h3><small class="mut">${nm}${fr.g?` · ${esc(w.gw||'Gran')} has them ${fr.g>1?'two days':'one day'} a week`:''}</small>
 <label class="fsl">Paid care: <output id="ccv">${fr.d} day${fr.d===1?'':'s'} a week</output><input type="range" id="ccr" min="0" max="${5-fr.g}" step="1" value="${fr.d}" aria-label="Days of paid care a week"></label>${who}
 ${mk.map(t=>`<small class="mut">◆ ${t}.</small>`).join('<br>')}
 <small>${fv>1?`Free hours save ${C(fv)} a year. `:''}This year: care ${C(b.P)}${help>1?`, less ${C(help)} from ${uc?'Universal Crust':'the Nursery Top-up'}`:''}. You pay ${C(net)}.${fr.me<1||fr.pt<1?` ${cov==='You both'?'You each work':esc(cov)+' works'} ${Math.round(5*Math.min(fr.me,fr.pt))} days a week.`:''}</small>
 ${cg?`<small class="mut" data-tip="${esc('**Does another day of work pay?**\nOne more day of paid care, against one more day of work after tax. A day that costs more than it earns this year can still pay later: pay keeps growing, the pension keeps filling and the career stays open.')}">One more day: care ${C(nxt)} a year, pay after tax ${C(Math.max(0,gain))} more.</small>`:''}</div>`}
function ccBind(F,el){const m=F.m,r=el.querySelector('#ccr');if(r){r.oninput=()=>{const o=el.querySelector('#ccv');if(o)o.textContent=`${r.value} day${r.value==='1'?'':'s'} a week`};r.onchange=()=>{m.ccw={...ccW(m),d:+r.value,set:1};seenF('ccweek');renderPlan()}}
 el.querySelectorAll('[data-ccw]').forEach(b=>b.onclick=()=>{m.ccw={...ccW(m),who:b.dataset.ccw,set:1};renderPlan()})}

/* ---------- the moments (cards; added to CARDS in 99-boot.js) ---------- */
const ccSet=(m,o)=>{m.ccw={...ccW(m),...o,set:1}};
const ccYk=m=>ccKids(m).slice().sort((x,y)=>y.born-x.born)[0]||null;
/* a full week at nursery for a baby, with and without the free hours, for the cards' words */
const ccWeekP=()=>Math.round(CCWK*UKP.ccU2/1000)*1000,ccWeekF=()=>Math.round((CCWK*10*5-UK.ccFH)*UKP.ccU2/50*(1-UK.tfcR)/1000)*1000;
/* 2. a grandparent offers to help */
const GRANCARD={id:'ccgran',ty:'Family',st:'LBPS',max:1,t:'An offer from home',
 due:m=>{const F=FofM(m),k=ccYk(m),g=granOf(m);return!!(k&&g&&m.age-k.born<=4&&!(m.ccw&&m.ccw.gAsk)&&F&&ccMeW(F,m)&&!ccFr(F,m).home)},
 pic:m=>{const g=granOf(m),k=ccYk(m);return dFace(m.fs,m.age)+(g?dFace(g.fs,70):'')+(k?dFace(k.fs,Math.max(1,m.age-k.born)):'')},
 x:m=>{const g=granOf(m),k=ccYk(m);return`${esc(g.name)} rang. “I could have ${esc(k.name)} a couple of days a week. I'd love to, really.” Two days of nursery cost about ${C(Math.round(ccBill(m,m.age,{d:2}).P/100)*100)} a year. Help like this can stop without warning.`},c:[
 {l:'Yes please, two days',s:'Two fewer days of nursery. Your child and their grandparent get close.',tag:'family',f:(m,F)=>{const g=granOf(m);ccSet(m,{g:2,gw:g.name,gTo:g.to,gAsk:1,d:Math.max(0,ccW(m).d-2)});fx(F,'Gran days',{r:3});return`Tuesdays and Thursdays belonged to ${g.name} now: biscuits before lunch, and the same three stories.`}},
 {l:'One day, so it doesn\'t wear them out',s:'One day less of nursery, and a lighter load for them.',tag:'smart',f:(m,F)=>{const g=granOf(m);ccSet(m,{g:1,gw:g.name,gTo:g.to,gAsk:1,d:Math.max(0,ccW(m).d-1)});fx(F,'Gran days',{r:2});return`Every Wednesday ${g.name} had the little one. They both looked forward to it all week.`}},
 {l:'No, they\'ve earned their rest',s:'The nursery keeps every day.',tag:'fun',f:(m,F)=>{const g=granOf(m);ccSet(m,{gAsk:1});return`${m.name} thanked ${g.name} and said no. Some help is better kept for emergencies.`}}]};
/* 3. a parent on their own */
const SOLOCARD={id:'ccsolo',ty:'Family',st:'LBPS',max:2,t:'One pair of hands',
 due:m=>{const F=FofM(m),k=ccYk(m);return!!(k&&!(m.pt&&m.pt.on)&&m.age-k.born<=4&&!(m.ccw&&m.ccw.solo)&&F&&ccMeW(F,m))},
 pic:m=>{const k=ccYk(m);return dFace(m.fs,m.age)+(k?dFace(k.fs,Math.max(1,m.age-k.born)):'')},
 x:m=>`Every day ${m.name} works needs someone with ${esc(ccYk(m).name)}. A full week of nursery costs about ${C(ccWeekP())} a year, and the free hours come only while ${m.name} works. Universal Crust pays 85% of the bill for a working parent, but a month behind: the first month comes out of the Safety jar.`,c:[
 {l:'Work full time',s:'Full pay, full nursery. Universal Crust or the Nursery Top-up helps with the bill.',tag:'smart',f:(m,F)=>{ccSet(m,{d:5,who:'me',solo:1});fx(F,'Doing it all',{h:-2,f:-1});return`${m.name} kept full hours. Mornings were a sprint: breakfast, bag, nursery gate, bus.`}},
 {l:'Work three days',s:'Three days\' pay, two days at home. Pay stops growing while the week is short.',tag:'family',f:(m,F)=>{ccSet(m,{d:3,who:'me',solo:1});fx(F,'More time at home',{r:2});return`${m.name} went down to three days. Money was tighter, and Fridays were theirs.`}},
 {l:'Ask family to help',ok:m=>!!granOf(m),s:'Two days with their grandparent, three at nursery, full pay. It lasts as long as they can manage.',tag:'fun',f:(m,F)=>{const g=granOf(m);ccSet(m,{d:3,who:'me',g:2,gw:g.name,gTo:g.to,gAsk:1,solo:1});fx(F,'Gran days',{r:3});return`${g.name} took two days a week, and refused to be paid in anything but tea.`}}]};
/* 4. the ◕100,000 line */
const CLIFFCARD={id:'cccliff',ty:'Money',st:'LBPS',max:1,t:'Just over the line',
 due:m=>{const F=FofM(m);if(!F||F.ssac||(m.ccw&&m.ccw.cliff)||!ccOn(m))return false;const g=ccMeW(F,m)?wage(m)*wkInc(F,m)*m.chMult*ccMeP(F,m)*(1-penRate(F,m)):0;return g>UK.taper*.97&&g<UK.taper*1.3&&ccCliff(m)>1000},
 pic:m=>dFace(m.fs,m.age),
 x:m=>`${m.name}'s pay is about to pass ◕${ukn('taper')}. One coin over and the family loses the free hours and the Nursery Top-up: about ${C(Math.round(ccCliff(m)/100)*100)} a year of childcare help, on top of the Tithe taking more. Pay swapped into the pension doesn't count.`,c:[
 {l:'Swap the extra into my pension',s:'Pay stays under the line; the extra grows in the pension, untaxed, until 58.',tag:'smart',f:(m,F)=>{F.ssac=1;ccSet(m,{cliff:1});return`${m.name} swapped the extra pay into the pension. The childcare help stayed, and so did the money, just further away.`}},
 {l:'Take it all as pay',s:'More pay now, and the childcare help stops.',tag:'fun',f:(m,F)=>{ccSet(m,{cliff:1});return`${m.name} took the full pay. The first nursery bill without the free hours was a shock.`}}]};
/* 5. Mira: two kinds of help that can't mix (called from aid() in a year when both are possible) */
function ccMira(F,m,uc,tfc){if(!F||!F.human||F.ccMira||typeof miraOn!=='function'||!miraOn())return;F.ccMira=1;const r=uc>=tfc;
 addMo(m,{k:'sn',pics:[advArt(m)],title:`${ADVN}: two kinds of help`,line:`“For childcare you can have Universal Crust or the Nursery Top-up, never both. I've picked the one worth more to you.”`,
 sub:`<p><b data-tip="Universal Credit pays 85% of childcare, up to a monthly limit, when everyone in the home works. It is paid a month after you pay the nursery.">Universal Crust:</b> ${C(uc)} a year in all, childcare included, paid a month behind.<br><b data-tip="Tax-Free Childcare: for every ◕8 you pay the nursery, the government adds ◕2, up to ◕${ukn('tfcX')} a child a year.">Nursery Top-up:</b> ${C(tfc)} a year, and no Universal Crust.</p><p>${r?'Universal Crust is worth more for now.':'The Top-up is worth more, so Universal Crust stops.'} I'll check again whenever your pay changes.</p>`})}
