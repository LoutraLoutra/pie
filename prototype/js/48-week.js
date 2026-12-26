/* PIE game script: the week on the fridge (Loutra's pick, 25 Dec 2026; mock-up and evidence in the project's time-budget note).
   A week is 21 squares: seven days, each a morning, an afternoon and an evening. One square is about 3½ hours.
   Work, children and caring fill theirs first (fwWeek). The player gives away the rest, and every activity on the plan has a price in hours as well as coins.
   Ten free squares for a full-time worker is 35 hours a week, as the ONS finds (33.6; Leisure time in the UK, 2015); parents of under-fives have about 29, retired people 51.

   F.wk  = squares given to exercise (h), people (r), fun (f) and learning (l). This is what the player sets.
   F.pips = the same time as the slices read it (a square is .4, so ten squares weigh what four free-time points did; past four of a kind it is half that, fwEff), plus the squares of activities of the same kind.
            Only trimPips() writes it. Never set F.pips by hand: set F.wk and call trimPips(F).
   F.fwp = which square the player chose for what. Only for the picture: it never changes a number.
   F.fwN = {open, free, fix, had} from the last trimPips: open squares are the sofa, and too few free ones wear people down (fwRest, called by slices()).
   The screen and the engine read the same fwWeek(). fwHTML(F) draws the block and fwBind(F) wires it, so it can sit anywhere on the plan. Check: tools/week-check.js. */
const FWP=.4,FWFULL=4,FWH=3.5,FWIDLE=9,FWD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],FWPT=['morning','afternoon','evening'];
const fwDef=()=>({h:2,r:2,f:2,l:2});
const fwSq=(F,k)=>(((F.fwN||{}).sq||{})[k])??Math.round(((F.pips||{})[k]||0)/FWP),fwPh=(F,k)=>fwHr(fwSq(F,k))+' a week';
/* the first four squares of a kind (14 hours) do their full good, the ones after that half: the tenth hour of exercise doesn't do what the first did, and nobody thrives on one thing only */
const fwEff=n=>Math.min(n,FWFULL)+.5*Math.max(0,n-FWFULL);
/* 7 -> "7 hours", 1 square -> "3½ hours" */
const fwHr=n=>{const x=Math.round(n*FWH*2)/2,w=Math.floor(x);return(x%1?(w||'')+'½':w)+' hours'};
/* the four things anybody can do with an open square. at = the squares they go to first (day x 3 + part) */
const FWT={h:{n:'Move and rest',s:'h',fx:{h:3},at:[2,20,8,17],d:'A walk, a swim, an early night. Health keeps you going longer.'},
 r:{n:'Friends and family',s:'r',fx:{r:3},at:[14,17,19,11],d:'Long phone calls and short visits. Partners and children notice this one.'},
 f:{n:'Just for fun',s:'f',fx:{f:3},at:[11,5,16,8],d:'Whatever they love doing, for no reason at all.'},
 l:{n:'Read and learn',s:'p',fx:{p:2},at:[8,2,5,16],d:'Study, reading, practice. It lifts Purpose and grows skills.'}};
const FWAT={gym:[2,8],cook:[5,18],host:[17,14],vol:[16,18],side:[5,19],hobby:[11,8],xword:[18,20],ptclass:[8,5],grand:[10,13,4],gran:[19,18],gig:[16,19]};
const fwOk=(F,x)=>!!((F.acts||{})[x.k]&&(!x.ok||x.ok(F.m)));
const fwActs=F=>ACTS.filter(x=>x.t>0&&fwOk(F,x));
const fwActN=F=>fwActs(F).reduce((a,x)=>a+x.t,0);
/* what the weekdays hold, and how many of their ten squares */
function fwDays(F){const m=F.m;if(m.age>=68||m.forced||F.work==='stop')return['',0];if(m.study>0)return['study',10];if(m.sickNJ>0)return['ill',10];if(hOn(m)||m.noJob>0)return['hunt',10];
 const w0=wage(m)*wkInc(F,m);let w=Math.min((WM[F.work]||WM.steady).inc,ccFr(F,m).me);if(w0>0)w*=cgPay(m,w0*w)/(w0*w);
 cmtOn(m).forEach(c=>{if(c.k==='there'||c.k==='lead')w*=c.pay||1});return['work',clamp(Math.round(10*w),0,10)]}
/* the children's squares every week, on top of days off with them: bath and bed, lifts and matches */
function fwKidN(m){const A=m.kids.map(k=>kidAge(m,k)).filter(a=>a>=0&&a<16),u=A.filter(a=>a<5).length;return!A.length?0:(u?2:1)+(u>1||A.filter(a=>a<12).length>2?1:0)}
/* days off spent with a small child because nobody else has them */
function fwKidDay(F,off){const m=F.m;if(!off||!ccOn(m))return 0;const fr=ccFr(F,m),lit=m.kids.some(k=>{const a=kidAge(m,k);return a>=0&&a<CCSCH}),per=lit?2:1,w=ccW(m);
 if(fr.home){if(ccMeW(F,m))return 0;const p=ccCpl(m)&&!ccPtW(m);return Math.min(off,per*5/(p?2:1)|0)}
 return Math.min(off,Math.round(per*fr.u*(!ccCpl(m)||w.who==='me'?1:w.who==='both'?.5:0)))}
/* the squares nobody can move. Returns the picture, how many of each, and how many are free */
function fwWeek(F){const m=F.m,g=Array(21).fill(''),[dk,dn]=fwDays(F);let over=0;
 for(let i=0,n=0;i<15&&n<dn;i++)if(i%3<2){g[i]=dk;n++}
 const wd=()=>[...Array(15).keys()].filter(i=>i%3<2&&!g[i]),put=(k,n,at=[],late=1)=>{for(;n>0;n--){const i=[...at,...(late?[19,16,20,17,18,14,11,8,5,2]:[]),...wd()].find(i=>!g[i]);if(i==null){over+=n;return}g[i]=k}};
 const kd=fwKidDay(F,10-dn);put('kid',kd,wd(),0);
 const cg=m.crg&&m.crg.on?[3,6,10,14][m.crg.lvl]:0;put('care',Math.min(cg,wd().length),wd(),0);const cgR=cg-g.filter(x=>x==='care').length;
 /* a home gets more of the week the more of it is spent there: half for somebody home all week, a morning for somebody home half of it, nothing extra for a Friday off */{const o=wd(),h=10-dn-kd-Math.min(cg,10-dn-kd)>=8?Math.floor(o.length/2):Math.floor(o.length/5);for(let j=0;j<h;j++)g[o[2*j+1]]='home'}
 if(!((F.acts||{}).clean))put('home',1,[15]);
 put('kid',fwKidN(m),/* Tuesday evening belongs to the foundation (57, 61) while they go */cmtOn(m).some(c=>c.k==='tb'&&c.t>0)?[18,11]:[5,18,11]);
 if(dk==='work'&&F.work==='hustle')put('work',3,[8,11,2,5,15]);
 if(dk==='study'&&m.uni&&m.uni.hrs>0)put('work',Math.min(3,Math.round(m.uni.hrs/FWH)),[16,14,8]);
 if(m.fwSh&&m.age<m.fwSh.to)put('work',m.fwSh.n,[14,16,17]);
 put('care',cgR,[2,17,19,18,8,16]);
 cmtOn(m).forEach(c=>{if(c.t>0)put('cmt',2*c.t,[...(c.at||[]),16,18,20])});
 if(F.dec&&F.dec.keep&&(m.prom||[]).some(p=>!p.done&&p.id===F.dec.keep&&p.kind==='time'))put('prom',2,[19,16]);
 if(!m.kids.length&&m.mentee&&!m.mentee.rel&&m.age-m.mentee.born<18)put('ment',1,[16,19]);
 const n={};g.forEach(k=>{if(k)n[k]=(n[k]||0)+1});return{g,n,free:g.filter(k=>!k).length,over}}
/* squares left for the four kinds of time once the activities have theirs */
const pipsAvail=F=>Math.max(0,fwWeek(F).free-fwActN(F));
/* fits the plan into the week, and turns squares into what the slices read. Returns the names of whatever had to come off */
function trimPips(F){const off=[],K=PIPS.map(([k])=>k);if(!F.wk){/* a save from before the week: each old point was about two and a half squares */F.wk={};K.forEach(k=>F.wk[k]=Math.round(((F.pips||{})[k]||0)/FWP));let u=()=>K.reduce((a,k)=>a+F.wk[k],0),A=pipsAvail(F),i=0;while(u()>A&&i++<99){const k=K.reduce((a,b)=>F.wk[b]>=F.wk[a]?b:a);F.wk[k]--}}
 const free=fwWeek(F).free,sum=()=>K.reduce((a,k)=>a+(F.wk[k]||0),0);let a=free-fwActN(F);
 for(let i=0;sum()>Math.max(0,a)&&i<99;i++){const k=K.reduce((x,y)=>(F.wk[y]||0)>=(F.wk[x]||0)?y:x);F.wk[k]--;if(!off.includes(FWT[k].n))off.push(FWT[k].n)}
 for(const x of fwActs(F).reverse()){if(a>=0)break;F.acts[x.k]=0;a+=x.t;off.push(x.n)}
 const sq={};K.forEach(k=>sq[k]=F.wk[k]||0);fwActs(F).forEach(x=>{if(x.w)sq[x.w]+=x.t});F.pips={};K.forEach(k=>F.pips[k]=Math.round(fwEff(sq[k])*FWP*100)/100);
 const W=fwWeek(F);F.fwN={open:Math.max(0,W.free-fwActN(F)-sum()),free:W.free,over:W.over,sq};return off}
/* the same, and the player hears about it: the calendar says what had to give */
function fwTrim(F){const off=trimPips(F);if(off.length&&F.human)F.fwGave=[...new Set([...(F.fwGave||[]),...off])];return off}
/* shares a week out by weights. Computer families do it in character and use every square, as they used every point before; keep = squares left for the sofa */
function fwBot(F,base,keep=0){const A=Math.max(0,pipsAvail(F)-keep),K=Object.keys(base),t=K.reduce((a,k)=>a+base[k],0)||1;F.wk={};let n=0;K.forEach(k=>{F.wk[k]=Math.floor(A*base[k]/t);n+=F.wk[k]});K.sort((a,b)=>base[b]-base[a]);for(let i=0;n<A;i++,n++)F.wk[K[i%K.length]]++;trimPips(F)}
/* open squares are the sofa: good up to a point. Under about two free hours a day wears people down, and so do long empty days (Sharif, Mogilner and Hershfield, 2021) */
function fwRest(F,a){const w=F.fwN;if(!w)return;const s=Math.max(0,4-w.free)+w.over;a('f','Evenings on the sofa',.9*Math.min(4,w.open));a('h','Time to rest',.6*Math.min(3,w.open));
 if(w.open>FWIDLE){a('f','Long empty days',-3);a('p','Long empty days',-3)}if(s>0){a('h','No time to rest',-2.5*Math.min(4,s));a('f','No time of their own',-1.5*Math.min(4,s))}}

/* ---------- the picture ---------- */
const FWI={work:'<rect x="4" y="11" width="24" height="16" rx="3"/><path d="M12 11V7h8v4M4 18h24"/>',study:'<path d="M3 12l13-6 13 6-13 6zM9 15v7c4 3 10 3 14 0v-7M29 12v8"/>',hunt:'<path d="M4 9h24v16H4zM4 10l12 9 12-9"/>',ill:'<path d="M4 8v18M4 21h24v5M28 21v-3a5 5 0 0 0-5-5H12v8"/><circle cx="8" cy="16" r="2"/>',home:'<path d="M6 14h20l-2 13H8zM10 14l5-9M22 14l-5-9"/>',kid:'<rect x="4" y="17" width="11" height="11" rx="2"/><rect x="17" y="17" width="11" height="11" rx="2"/><rect x="10.500" y="4" width="11" height="11" rx="2"/>',care:'<path d="M5 12h17v8a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6zM22 14h3a3 3 0 0 1 0 7h-3M11 4v4M16 4v4"/>',cmt:'<path d="M9 4h14M9 28h14M10 4c0 7 12 9 12 12s-12 5-12 12M22 4c0 7-12 9-12 12s12 5 12 12"/>',prom:'<path d="M16 27C4 19 5 9 11 9c3 0 5 3 5 5 0-2 2-5 5-5 6 0 7 10-5 18z"/>',ment:'<circle cx="11" cy="9" r="4"/><circle cx="23" cy="15" r="3"/><path d="M4 27c0-9 14-9 14 0M18 27c0-6 10-6 10 0"/>',
sofa:'<path d="M7 15V9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6M4 15a3 3 0 0 1 5 2v3h14v-3a3 3 0 0 1 5-2v10H4zM7 25v3M25 25v3"/>',
h:'<path d="M10 4v13l-4 4v5h20v-3l-8-4V4zM6 26h20M18 10h-4M18 14h-4"/>',r:'<path d="M4 10h9v14H4zM19 10h9v14h-9zM4 15h9M19 15h9M15 5l1 3M19 4l-1 3"/>',f:'<path d="M16 4l3.500 8 8.500 1-6.500 6 2 9-7.500-5-7.500 5 2-9L4 13l8.500-1z"/>',l:'<path d="M16 9c-3-3-8-3-12-2v18c4-1 9-1 12 2 3-3 8-3 12-2V7c-4-1-9-1-12 2zM16 9v18"/>',
gym:'<path d="M4 12v8M9 9v14M23 9v14M28 12v8M9 16h14"/>',cook:'<path d="M4 13h20v6a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7zM24 15h5M10 4v5M16 4v5"/>',host:'<path d="M3 16h26M6 16v11M26 16v11M10 16v-4h4v4M19 16l1-7h4l1 7"/>',vol:'<path d="M4 13h24v14H4zM4 13l4-7h16l4 7M16 24c-6-4-3-7 0-4 3-3 6 0 0 4z"/>',side:'<path d="M5 27l3-9L22 4l6 6-14 14zM19 7l6 6"/>',hobby:'<path d="M20 4l8 4M24 6l-9 11"/><circle cx="11" cy="21" r="7"/><circle cx="11" cy="21" r="2"/>',xword:'<rect x="4" y="4" width="24" height="24" rx="2"/><path d="M12 4v24M20 4v24M4 12h24M4 20h24"/><path d="M12 12h8v8h-8z" fill="currentColor"/>',ptclass:'<circle cx="11" cy="7" r="3"/><circle cx="21" cy="7" r="3"/><path d="M11 10v9l-4 9M11 19l4 9M21 10v9l4 9M21 19l-4 9M11 14h10"/>',grand:'<circle cx="21" cy="8" r="4"/><circle cx="9" cy="17" r="3"/><path d="M15 28v-8c0-8 12-8 12 0v8M5 28v-3c0-5 8-5 8 0v3"/>',gran:'<path d="M4 15L16 5l12 10M7 13v14h18V13M13 27v-8h6v8"/>',gig:'<path d="M3 9h16v14H3zM19 14h6l4 4v5H19z"/><circle cx="9" cy="24" r="3"/><circle cx="23" cy="24" r="3"/>',clean:'<path d="M18 3l-5 13M8 16h11l2 12H5zM10 22v6M15 22v6"/>'};
const fwSvg=k=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FWI[k]||FWI.f}</svg>`;
const FWC={h:'#1f7d46',r:'#b9500f',p:'#5b5bd6',f:'#0b6f88',w:'#8a5a2b',s:'#8a5a00'};
/* the words on a square that is already taken */
function fwName(F,k){const m=F.m,K=m.kids.filter(x=>{const a=kidAge(m,x);return a>=0&&a<18});return{work:'Work',study:'Course',hunt:'Job hunt',ill:'Getting well',home:'Home jobs',kid:K.length===1?'With '+K[0].name:'The children',care:'With '+(m.crg?m.crg.who:'a parent'),cmt:'Promised',prom:'My promise',ment:m.mentee?'With '+m.mentee.name:'Mentoring'}[k]}
/* where everything sits: the player's own choices first, then the usual places */
function fwLay(F){const W=fwWeek(F),g=W.g.slice(),P=F.fwp||{},rest=[];const N={};PIPS.forEach(([k])=>N[k]=(F.wk||{})[k]||0);fwActs(F).forEach(x=>N[x.k]=x.t);
 for(const i in P)if(!g[i]&&N[P[i]]>0){g[i]=P[i];N[P[i]]--}
 [...fwActs(F).map(x=>x.k),...PIPS.map(([k])=>k)].forEach(k=>{for(;N[k]>0;N[k]--){const i=[...((FWT[k]||{}).at||FWAT[k]||[]),14,17,16,19,20,18,...Array(21).keys()].find(i=>!g[i]);if(i==null)return;g[i]=k}});return{g,W}}
let fwArm=-1,fwMsg='',fwAt='';
/* an activity's effects, the time itself included: the gym is an evening of exercise, and the gym */
const fwFx=x=>{const o={...x.fx};if(x.w)for(const k in FWT[x.w].fx)o[k]=(o[k]||0)+FWT[x.w].fx[k]*x.t;return o};
function fwHTML(F){const m=F.m,gave=F.fwGave||[],key=S.ch+'|'+S.cur+'|'+m.age;if(fwAt!==key){fwAt=key;fwArm=-1;fwMsg=''}F.fwGave=null;
 if(gave.length)fwMsg=`<b>Something had to give.</b> There weren't enough hours for all of it: ${esc(gave.join(', ').toLowerCase())}.`;
 const{g,W}=fwLay(F),open=g.filter(k=>!k).length,few=firstStep()<2;if(fwArm>=0&&g[fwArm])fwArm=-1;
 const old=m.age>=68||m.forced,wk=few?'':`<div class="modes">${Object.entries(WM).filter(([k])=>old?k==='stop':true).map(([k,w])=>`<button class="chip ${F.work===k?'on':''}" data-w="${k}" aria-pressed="${F.work===k}"${k!=='stop'&&m.age>=45&&!old?` data-tip="${esc(wkTip(m,k))}"`:''}>${w.n}</button>`).join('')}</div><small class="mut">${fwWorkSay(F)}</small>`;
 const sq=(i)=>{const k=g[i],w=FWD[Math.floor(i/3)]+' '+FWPT[i%3];if(W.g[i]){const n=fwName(F,k);return`<div class="fwq fx-${k}" role="img" aria-label="${esc(w+': '+n)}">${fwSvg(k)}<span>${esc(n)}</span></div>`}
  if(!k)return`<button type="button" class="fwq open${fwArm===i?' arm':''}" data-fwq="${i}" aria-pressed="${fwArm===i}" aria-label="${w}: open. Tap to choose what goes here">${fwSvg('sofa')}<span>Open</span></button>`;
  const a=ACTS.find(x=>x.k===k),n=a?a.n:FWT[k].n;return`<button type="button" class="fwq on" data-fwq="${i}" style="background:${FWC[a?a.s:FWT[k].s]}" aria-label="${esc(w+': '+n)}. Tap to take it off">${fwSvg(k)}<span>${esc(n)}</span></button>`};
 let cal=FWD.map((d,i)=>`<b class="${i>4?'we':''}">${d.slice(0,3)}</b>`).join('');for(let p=0;p<3;p++)for(let d=0;d<7;d++)cal+=sq(d*3+p);
 const ks=[...new Set(W.g.filter(k=>k))],why=k=>k==='cmt'?fwName(F,k)+': '+esc([...new Set(cmtOn(m).filter(c=>c.t>0&&c.why).map(c=>c.why))].join(', ')):esc(fwName(F,k));
 const it=(k,n,s,line,d,on,at)=>`<button type="button" class="fwi${on?' on':''}" ${at}="${k}" ${at==='data-fwa'?`aria-pressed="${!!on}" `:''}data-tip="${esc('**'+n+'**\n'+d)}"><i style="background:${FWC[s]}">${fwSvg(k)}</i><span><b>${n}</b><small>${line}</small></span></button>`;
 const acts=few?[]:ACTS.filter(x=>x.t&&(!x.adv||has(x.adv))&&(!x.ok||x.ok(m))&&(x.k!=='gig'||m.age<75)),AC=olActs(F,acts),ai=x=>it(x.k,x.n,x.s,actLine(F,m,x),x.d+(x.dn?x.dn(m):''),F.acts[x.k],'data-fwa');
 if(fwArm>=0&&AC.rest.length){if(!F._fo||F._fo.a!==m.age)F._fo={a:m.age};F._fo['ol-week']=true}/* an open square is asking what goes there */
 return`<div class="grp fw"><h3 data-tip="${esc('**The week**\nEach square is half a day, about 3½ hours.\nWork, children and caring take theirs first. The rest is yours to give away.\nOpen squares are the sofa: good for you, up to a point.')}">${esc(m.name)}'s week: ${open?`${open} square${open===1?'':'s'} open, about ${fwHr(open)}`:'no squares left'}</h3>${wk}<div class="fwk">${ks.map(k=>`<small><i class="fx-${k}"></i>${why(k)}</small>`).join('')}<small><i class="open"></i>Open: the sofa, for now</small></div><div class="fws"><div class="fwc">${cal}</div><p class="fwm" role="status">${fwMsg||(fwArm>=0?`<b>${FWD[Math.floor(fwArm/3)]} ${FWPT[fwArm%3]}.</b> What goes here?`:'Tap something to put it in the week. Tap it in the week to take it off.')}</p></div><div class="fwl">${PIPS.map(([k])=>{const n=(F.wk||{})[k]||0,T=FWT[k],less=fwSq(F,k)>=FWFULL,nx={};for(const j in T.fx)nx[j]=T.fx[j]*(less?.5:1)-(less?.1:0);return it(k,T.n+(n>1?` ×${n}`:''),T.s,`${fwHr(1)} a week${n>1?' each':''} · ${fxText(nx)}${less?' for one more':''}`,T.d,n,'data-fwt')}).join('')}${AC.open.map(ai).join('')}</div>${AC.rest.length?olH(F,'week','Add something to the week',olActsSay(F,AC.rest),`<div class="fwl">${AC.rest.map(ai).join('')}</div>`,open>FWIDLE):''}</div>`}
/* the line under the work buttons: what this choice means now */
function fwWorkSay(F){const m=F.m;if(m.forced)return'Health means work is no longer possible.';let s=WM[F.work].d+'.';if(m.age>=68)return s;
 const[dk,dn]=fwDays(F),off=dk==='work'?Math.round(10*Math.min(WM[F.work].inc,F.work==='stop'?0:1))-dn:0;if(off>0)s+=` For now ${off>1?`${off} half-days`:'one half-day'} of that ${off>1?'go':'goes'} to the people who need ${esc(m.name)}, unpaid.`;
 if(F.work!=='stop'){const j=jlOf(m,m.track);s+=` ${esc(m.name)} ${j>0?'loves this work, which softens the wear':j<0?'dreads this work, and it wears twice as hard':'finds this work fine'}.`;
  if(m.age>=45){const w=wearOf(m,F.work),sx=sickX(F,m.age);if(w>=.5||sx>1.15)s+=`<br><span class="neg">At ${m.age}: ${w>=.5?`Health ▼${Math.round(w)} and Fun ▼${Math.round(w)} a turn from work`:''}${w>=.5&&sx>1.15?'; ':''}${sx>1.15?`illness and burnout ${sx.toFixed(1)}× as likely`:''}.</span>`}}
 const gap=Math.max(0,costs(m)-passive(m)),rw=gap>0?liquid(m)/Math.max(1,gap):99;return s+(ratio(m)<1?` If ${esc(m.name)} stopped work now, savings would cover the gap for ${rw<1?'less than a year':`about ${rw>=60?'60+':Math.floor(rw)} year${Math.floor(rw)===1?'':'s'}`}${m.shel>0&&m.age<58?' (not counting your pension pot, locked until 58)':''}.`:' Your money already pays your costs: you are free to stop.')}
/* one tap on the week or the list. Returns what to say, if anything */
function fwTap(F,o){const P=(F.fwp??={}),full='<b>The week is full.</b> Something has to come out first.';
 const pin=k=>{if(fwArm>=0)P[fwArm]=k;fwArm=-1},un=k=>{for(const i in P)if(P[i]===k)delete P[i]};
 if(o.q!=null){const g=fwLay(F).g,k=g[o.q];if(!k){fwArm=fwArm===o.q?-1:o.q;return''}
  /* everything else of this kind stays where it is */g.forEach((x,i)=>{if(x===k)P[i]=k});delete P[o.q];fwArm=-1;if(FWT[k])F.wk[k]--;else{F.acts[k]=0;un(k)}trimPips(F);return''}
 if(o.t){if(pipsAvail(F)-PIPS.reduce((a,[k])=>a+(F.wk[k]||0),0)<1)return full;F.wk[o.t]=(F.wk[o.t]||0)+1;pin(o.t);trimPips(F);return''}
 const x=ACTS.find(x=>x.k===o.a);if(F.acts[x.k]){F.acts[x.k]=0;un(x.k);const off=trimPips(F);return off.length?`<b>Something had to give.</b> ${esc(off.join(', '))} came off the week.`:''}
 if(x.t>0&&F.fwN.open<x.t)return F.fwN.open?`<b>Not enough open squares.</b> ${x.n} needs ${x.t}.`:full;F.acts[x.k]=1;if(x.t>0)pin(x.k);trimPips(F);return''}
function fwBind(F,el=document){const go=o=>()=>{fwMsg=fwTap(F,o)||'';renderPlan()};
 el.querySelectorAll('[data-fwq]').forEach(b=>b.onclick=go({q:+b.dataset.fwq}));el.querySelectorAll('[data-fwt]').forEach(b=>b.onclick=go({t:b.dataset.fwt}));el.querySelectorAll('[data-fwa]').forEach(b=>b.onclick=go({a:b.dataset.fwa}))}
