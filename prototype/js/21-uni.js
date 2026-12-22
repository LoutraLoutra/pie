/* v71.47 University season (Loutra 21 Dec 2026: uni felt like three years passing in one blink).
   Like the job-hunt season, the turn stops for one short beat in each year of study, each with a real student dilemma:
    1. Starting out: live at home or in halls, and how many hours of part-time work (a slider; 15 hours a week is the most
       many universities advise in term time).
    2. The first summer: apply for a summer internship, work all summer, or rest and travel. A meeple who hates the course
       can switch to one that fits, for an extra year of fees and loans.
    3. Before the final year: apply for a year in industry (a paid placement year), then apply for graduate jobs in the autumn,
       or focus on the degree and look after graduating.
   Graduation: the degree class comes from work hours, how well the subject fits, focus and wellbeing; graduate offers are
   the yeses from the final-year applications (some need a 2:1). No yes means the job-hunt season after graduation.
   Real figures (2026/27 unless said): living-costs loan at home ◕9,118 (away, outside London, ◕10,830; GOV.UK); fees for a
   placement year are capped at 20% of the full fee (◕1,958); ISE 2025: 101 applications per internship hire, 123 per placement,
   140 per graduate vacancy; Save the Student 2025: 58% of students work, averaging about £547 a month; OfS: 28.8% of
   graduates got a first in 2023-24, about three in four a first or 2:1. Placement salaries average about £22,000 (estimate
   from ISE and university placement surveys). Bots pick at random among sensible options. */
const UNI_MLH=UK.mlH,UNI_HOME=5000,UNI_PLC=22000,UNI_PLCF=1958,UNI_WK=38,UNI_SUM=3500;
const uniPlc=m=>!!(m.uni&&m.uni.plcY!=null&&m.uni.plcY===(m.uni.n||0));
/* pay from the part-time job in a year of study: hours a week x 38 weeks (term-time shifts plus holidays) at the minimum wage */
const uniWork=(m,h)=>Math.round((h??(m.uni?m.uni.hrs:15))*UNI_WK*NMW(m.age)/100)*100;
function uniYearPay(m){if(!m.uni)return 6000;if(uniPlc(m))return UNI_PLC;const s=m.uni.sum||0;return uniWork(m)+s}
/* v71.59 family backing ladder (Loutra 21 Dec): the living-costs loan is means-tested on family income, and families top up what they can.
   2026/27 loans (GOV.UK): ◕10,830 away / ◕9,118 at home for household income up to £25,000; minimum ◕5,048 / ◕4,013 from about £62,000;
   about ◕7,700 / ◕6,500 near £45,000 (taper). Family help (Save the Student 2025, by household income): under £25k about £45 a month,
   £35k-55k about £100-160, over £65k about £340. A gen-1 meeple's start sets the family; an heir's comes from the late parent (fees paid = comfortable). */
const FAMLV={easy:{ml:5048,mlh:4013,help:4100,n:'a comfortable home'},normal:{ml:7700,mlh:6500,help:1500,n:'an ordinary home'},hard:{ml:UK.mlA,mlh:UK.mlH,help:500,n:'a hard start'}};
const famLvl=m=>m.heirD?(m.uniPaid?'easy':'normal'):((typeof S!=='undefined'&&S&&S.su&&S.su.diff)||'normal'),famML=(m,home)=>{const L=FAMLV[famLvl(m)]||FAMLV.normal;return home?L.mlh:L.ml};
function uniYearLoan(m){if(uniPlc(m))return 0;return famML(m,m.uni&&m.uni.home)}
const uniFamHelp=m=>m.uni&&!uniPlc(m)?(FAMLV[famLvl(m)]||FAMLV.normal).help:0;
/* v71.58 (Loutra 21 Dec): a student's rent and food are at least the real average, about ◕13,700 a year (Save the Student 2025: £1,142 a month);
   at home, about ◕5,000 less. Returns how much to take off the usual living costs (negative = add). Placement years cost what work costs. */
/* the uplift is the real average less an ordinary young adult's living costs in the game (◕11,000 at 18, rising with age), so extras such as a hard start's money sent home stay on top */
const UNI_LIVE=13700,uniUp=m=>Math.max(0,UNI_LIVE-(11000+coreUp(m))),uniLive=m=>costs(m)+uniUp(m),uniHomeCut=m=>!m.uni||uniPlc(m)?0:costs(m)-uniLive(m)+(m.uni.home?UNI_HOME:0);
/* odds for one batch of applications (one tick is about six letters), in the style of hP */
function uniP(m,tr,kind){const U=m.uni||{};let p=kind==='int'?.2:kind==='plc'?.3:.26;if(U.ret===tr)p+=.3;
 const j=jlOf(m,tr);p+=j>0?.04:j<0?-.04:0;if(m.subjFit==='love')p+=.04;if(m.str==='studious')p+=.05;p+=Math.min(.1,(m.xp||0)/80000);
 if((U.hrs||0)>18)p-=.03;if(S.su&&S.su.hard)p-=.06;if(['slump','crash'].includes((S.W[S.ch]||{}).type))p-=.06;return clamp(p,.05,.85)}
const uniRoll=(m,k)=>(((m.fs>>>0)^Math.imul(k+(m.uni.n||0)*977+31,2246822519))>>>0)%1000/1000;
/* graduate openings for the subject: two or three from the subject pool, plus where the meeple interned or did a placement */
function uniBoard(m){const U=m.uni,P=(GPOOL[m.subj]||GPOOL.mid).filter(o=>TRACKS[o[0]]),h=k=>(((m.fs>>>0)^Math.imul(k*977+13,2654435761))>>>0)%997;
 const O=P.map((o,i)=>[h(i),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(o=>o[0]!==U.ret).slice(0,U.ret?3:4).map(o=>({tr:o[0],l:o[1]}));
 if(U.ret&&TRACKS[U.ret])O.unshift({tr:U.ret,l:0,ret:1});return O}
function uniPause(F){const m=F.m,U=m.uni;if(!F.human||!U||!(m.study>0)||m.alive===false)return null;const n=U.n||0;
 let g=null;if(n===0&&!U.b1)g=uniB1(F);else if(n>=1&&!U.b2)g=uniB2(F);else if(m.study===1&&!U.b3)g=uniB3(F);else if(m.study===1&&U.b3&&!U.fin&&!uniPlc(m))g=uniFin(F);
 return g?hDrive(g):null}
const uniArt=m=>moFace(m.fs,m.age);

/* 1. Starting out */
function* uniB1(F){const m=F.m,U=m.uni,nm=esc(m.name);U.b1=1;
 let v;if(window.__audit)v={home:rn(m)<.25?1:0,hrs:[8,12,15,15,20][Math.floor(rn(m)*5)]};else v=yield uniB1Mo(F);
 U.home=v.home?1:0;U.hrs=v.hrs;
 if(U.home){fx(F,'Living at home while studying',{f:-1});F.cs.ev.push(`${m.name} stayed at home to study: a smaller loan, no rent, and a long bus ride to lectures.`)}
 else F.cs.ev.push(`${m.name} moved into halls.`);
 if(U.hrs>15){fx(F,'Long shifts beside lectures',{f:-2,h:-1});F.cs.ev.push(`${m.name} worked ${U.hrs} hours a week beside the course. The money helped. The essays were written at 2am.`)}
 else if(U.hrs===0){fx(F,'Time for clubs and friends',{r:2});F.cs.ev.push(`${m.name} didn't take a job, and had time for clubs and friends. Money was tight.`)}
 else F.cs.ev.push(`${m.name} found ${U.hrs} hours a week of shop and bar work.`);try{seenF('uni')}catch(e){}}
function uniB1Mo(F){const m=F.m,nm=esc(m.name),cost0=uniLive(m);
 return new Promise(res=>{const ov=document.createElement('div');ov.className='mo choose';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');let home=0,hrs=12;
  const fh=(FAMLV[famLvl(m)]||FAMLV.normal).help;const draw=()=>{const pay=uniWork(m,hrs),ln=famML(m,home),need=cost0-(home?UNI_HOME:0),left=pay+ln+fh-need;
   ov.innerHTML=`<div class="mocard"><div class="mofaces">${uniArt(m)}</div><h2>Starting university</h2><p class="moline">Where will ${nm} live, and how much will ${nm} work?</p>
   <div class="chopts" style="grid-template-columns:1fr 1fr"><button class="${home?'alt':'go'}" data-uh="0" aria-pressed="${!home}">${home?'':'✓ '}Halls<small>Loan ${C(famML(m,0))} a year. New friends, own front door.</small></button><button class="${home?'go':'alt'}" data-uh="1" aria-pressed="${!!home}">${home?'✓ ':''}At home<small>Loan ${C(famML(m,1))}, and about ${C(UNI_HOME)} a year less rent. Quieter.</small></button></div>
   <label class="unisl" style="display:block;margin-top:12px"><b>Part-time work: ${hrs} hours a week</b> <span class="mut">(${C(pay)} a year)</span><input type="range" min="0" max="25" step="1" value="${hrs}" id="unihrs" style="width:100%" aria-label="Hours of part-time work a week" list="unimk"><datalist id="unimk"><option value="0"></option><option value="15"></option><option value="25"></option></datalist>
   <small style="display:flex;justify-content:space-between"><span>0: time to study</span><span data-tip="${esc('**15 hours a week**\nThe most many universities advise in term time. Students who work more tend to get lower marks.')}">15: advised most ▲</span><span>25</span></small></label>
   <p class="moline" style="margin-top:8px">${hrs>15?'<b>More than advised:</b> marks and Fun will suffer. ':hrs===0?'Time for clubs and the library. ':''}Each year: work ${C(pay)} + loan ${C(ln)}${fh?` + family ${C(fh)}`:''} − rent and food ${C(need)} = <b class="${left<0?'neg':'pos'}">${left<0?'short '+C(-left):C(left)+' spare'}</b>${left<0?'. Savings, then a card, fill the gap.':''}</p>
   <div class="chopts"><button class="go" data-ck="go">Off to university</button></div></div>`;
   ov.querySelectorAll('[data-uh]').forEach(b=>b.onclick=()=>{home=+b.dataset.uh;draw()});
   const r=ov.querySelector('#unihrs');r.oninput=()=>{hrs=+r.value;const f=document.activeElement===r;draw();if(f){const r2=ov.querySelector('#unihrs');r2&&r2.focus()}};
   ov.querySelector('[data-ck=go]').onclick=()=>{ov.classList.add('out');setTimeout(()=>{ov.remove();res({home,hrs})},RM?0:300)}};
  draw();document.body.appendChild(ov)})}

/* 2. The first summer */
function* uniB2(F){const m=F.m,U=m.uni,nm=esc(m.name);U.b2=1;
 const P=(GPOOL[m.subj]||GPOOL.mid).filter(o=>TRACKS[o[0]]),h=k=>(((m.fs>>>0)^Math.imul(k*131+7,2654435761))>>>0)%997,I=P.map((o,i)=>[h(i),o[0]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,2);
 const opts=[...I.map(tr=>({k:'i:'+tr,l:`Apply for a summer internship: ${esc(TRACKS[tr].t[0].toLowerCase())} · ${hWord(uniP(m,tr,'int'))}`,s:`Ten paid weeks, about ◕4,000. About 101 applications for every place. A yes makes a graduate offer there much likelier. ${nm} ${JLW(jlOf(m,tr))}.`})),
  {k:'job',l:'Work all summer',s:`Bar and shop shifts: about ${C(UNI_SUM)} for the year ahead.`},{k:'rest',l:'Travel and rest',s:'Fun and Relationships up. Costs about ◕800.'}];
 if(m.subjFit==='hate')opts.push({k:'switch',l:'Switch to a course that fits',s:`Start again in something ${nm} likes: one more year of fees (${C(UNI_FEE)}) and loans. Purpose up.`});
 const v=window.__audit?opts[Math.floor(rn(m)*opts.length)].k:yield choiceMo({art:uniArt(m),title:'The first summer',line:m.subjFit==='hate'?`A year in, and the course still isn't right. What now?`:`A year done. What will ${nm} do with the summer?`,cur:opts[0].k,opts});
 if(v.startsWith('i:')){const tr=v.slice(2);if(uniRoll(m,tr.charCodeAt(0)*17)<uniP(m,tr,'int')){U.ret=tr;U.sum=4000;m.xp=(m.xp||0)+4000;fx(F,'A summer internship',{p:2});F.cs.ev.push(`${m.name} landed a summer internship as ${/^[aeiou]/i.test(TRACKS[tr].t[0])?'an':'a'} ${TRACKS[tr].t[0].toLowerCase()}, and was told to apply again after graduating.`)}
  else{U.sum=UNI_SUM;F.cs.ev.push(`${m.name} sent off a stack of internship applications. No yes this time, so it was a summer of bar shifts instead.`)}}
 else if(v==='job'){U.sum=UNI_SUM;F.cs.ev.push(`${m.name} worked all summer.`)}
 else if(v==='rest'){const how=pay(F,800);fx(F,'A summer of travel',{f:3,r:2});F.cs.ev.push(`${m.name} spent the summer travelling (${how}).`)}
 else if(v==='switch'){m.study+=1;m.gradAt=(m.gradAt||m.age)+1;m.d.student+=UNI_FEE;m.subjFit='fine';fx(F,'A course that fits',{p:3});F.cs.ev.push(`${m.name} switched course and started again. One more year of fees and loans, and a lot less dread.`)}}

/* 3. Before the final year: a placement year, then graduate applications */
function* uniB3(F){const m=F.m,U=m.uni,nm=esc(m.name);U.b3=1;U.sum=0;
 const tr=U.ret||((GPOOL[m.subj]||GPOOL.mid).find(o=>TRACKS[o[0]])||['office'])[0],p=uniP(m,tr,'plc');
 const v=window.__audit?(rn(m)<.35?'plc':'no'):yield choiceMo({art:uniArt(m),title:'A year in industry?',line:`Before the final year, ${nm} could spend a year working${U.ret?' where the internship was':''}, then come back to finish.`,cur:'no',opts:[
  {k:'plc',l:`Apply for a placement year: ${esc(TRACKS[tr].t[0].toLowerCase())} · ${hWord(p)}`,s:`Paid about ${C(UNI_PLC)}, with fees of only ${C(UNI_PLCF)} that year. Graduation comes a year later, with real experience to show. About 123 applications for every place.`},
  {k:'no',l:'Go straight into the final year',s:'Graduate on time.'}]});
 if(v==='plc'){if(uniRoll(m,tr.charCodeAt(0)*31+5)<p){U.plcY=U.n||0;U.ret=tr;m.study+=1;m.gradAt=(m.gradAt||m.age)+1;m.d.student+=UNI_PLCF;m.xp=(m.xp||0)+8000;F.cs.ev.push(`${m.name} got a placement year as ${/^[aeiou]/i.test(TRACKS[tr].t[0])?'an':'a'} ${TRACKS[tr].t[0].toLowerCase()}: a real wage for a year, then back for the final year.`);return}
  F.cs.ev.push(`${m.name} applied for placement years. None came through.`)}
 yield* uniFin(F)}
function* uniFin(F){const m=F.m,U=m.uni,nm=esc(m.name);U.fin=1;U.sum=0;const O=uniBoard(m);
 let pick;if(window.__audit)pick=rn(m)<.2?[]:O.map((o,i)=>i).sort((a,b)=>uniP(m,O[b].tr,'grad')-uniP(m,O[a].tr,'grad')).slice(0,3);else pick=yield uniFinMo(F,O);
 if(!pick.length){U.focus=1;F.cs.ev.push(`${m.name} put the job hunt off until after the exams, and gave the final year everything.`);return}
 U.apps=pick.length;U.yes=[];for(const i of pick){const o=O[i];if(uniRoll(m,i*7919+o.tr.charCodeAt(0))<uniP(m,o.tr,'grad'))U.yes.push(o)}
 if(pick.length>=3)fx(F,'Applications on top of a final year',{f:-1});
 F.cs.ev.push(`${m.name} spent the autumn of the final year on graduate applications: about ${pick.length*6} of them.${U.yes.length?' By spring, some letters said yes.':' By spring, nothing yet.'}`)}
function uniFinMo(F,O){const m=F.m,nm=esc(m.name);return new Promise(res=>{const ov=document.createElement('div');ov.className='mo choose';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 const A=new Set([O.map((o,i)=>i).sort((a,b)=>uniP(m,O[b].tr,'grad')-uniP(m,O[a].tr,'grad'))[0]]);
 const draw=()=>{ov.innerHTML=`<div class="mocard"><div class="mofaces">${uniArt(m)}</div><h2>The final year</h2><p class="moline">Graduate jobs open in the autumn, long before the exams. About 140 people apply for each. Tick up to three, or focus on the degree and look after graduating.</p><div class="chopts">${O.map((o,i)=>`<button class="${A.has(i)?'go':'alt'}" data-ubo="${i}" data-tip="${esc(jobInfo(m,o.tr,o.l))}" aria-pressed="${A.has(i)}">${A.has(i)?'✓ ':''}${esc(TRACKS[o.tr].t[o.l])} · ${hWord(uniP(m,o.tr,'grad'))}<small>${o.ret?'Where the internship or placement was. ':''}${hPayS(m,o.tr,o.l)}. ${nm} ${JLW(jlOf(m,o.tr))}.</small></button>`).join('')}
  <button class="go" data-ck="send" ${A.size?'':'disabled'}>Send the applications<small>${A.size?`About ${A.size*6} applications, alongside the final year.`:'Tick at least one.'}</small></button><button class="alt" data-ck="focus">Focus on the degree<small>Better marks. The job hunt starts after graduating.</small></button></div></div>`;
  ov.querySelectorAll('[data-ubo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ubo;if(A.has(i))A.delete(i);else if(A.size<3)A.add(i);draw()});
  const end=v=>{ov.classList.add('out');setTimeout(()=>{ov.remove();res(v)},RM?0:300)};
  ov.querySelector('[data-ck=send]').onclick=()=>{if(A.size)end([...A])};ov.querySelector('[data-ck=focus]').onclick=()=>end([])};
 draw();document.body.appendChild(ov)})}

/* Graduation (runs inside year(), human players only): degree class, then offers or the job-hunt season */
const UNI_CLS=['a first','a 2:1','a 2:2','a third'];
function uniGrad(F,m){const U=m.uni;if(!U||U.done)return;U.done=1;U.sum=0;
 const s=rn(m)+(m.subjFit==='love'?.1:m.subjFit==='hate'?-.12:0)-Math.max(0,(U.hrs||0)-15)*.025+(U.hrs===0?.03:0)+(U.focus?.07:0)-(U.apps||0)*.012+(U.plcY!=null?.05:0)+(m.str==='studious'?.05:0)+((m.lv.h||50)-50)/500;
 const c=U.cls=s>.71?0:s>.24?1:s>.05?2:3;
 let yes=(U.yes||[]).filter((o,i,a)=>a.findIndex(x=>x.tr===o.tr)===i),lost=[];if(c>=2){lost=yes.filter(o=>!o.ret&&uniRoll(m,o.tr.charCodeAt(0)*3+c)<.5);yes=yes.filter(o=>!lost.includes(o))}
 const ev=(F.cs.ev??=[]);ev.push(`${m.name} graduated with ${UNI_CLS[c]}.${lost.length?` The offer${lost.length>1?'s':''} from ${lost.map(o=>TRACKS[o.tr].t[o.l].toLowerCase()).join(' and ')} had needed a 2:1, and ${lost.length>1?'were':'was'} withdrawn.`:''}`);
 if(c===0)fx(F,'A first',{p:3});else if(c>=2)fx(F,UNI_CLS[c]==='a third'?'A third':'A 2:2',{p:-1});
 m.uniNoJob=0;m.fjFail=0;
 if(yes.length){if(m.hunt&&!m.hunt.got)m.hunt.got={uni:1,age:m.age};const O=yes.map(o=>[o.tr,o.l]);m.gradOff=m.jobTBC?O:[[m.track,m.lvl],...O];return}
 if(m.jobTBC){const H=m.hunt??={rec:{},cv:[],ap:[]};Object.assign(H,{on:1,uni:0,got:null,r:0,quiet:0,mo:0,b:null,lv1:null,stop:null,postGrad:1});H.rec=H.rec||{};H.cv=[...(H.cv||[]),'a degree'];H.ap=[];if(U.ret)H.rec[U.ret]=(H.rec[U.ret]||0)+.2;
  ev.push(`No job lined up yet. ${m.name}'s job hunt starts now, degree in hand.`);return}
 ev.push(`No graduate offer yet, so ${m.name} went back to work as ${/^[aeiou]/i.test(m.job)?'an':'a'} ${jobLc(m.job)}.`)}
