/* PIE game script: first-steps. Functions and plain data only (see the note at the top of the other files).
   v72.05 (Loutra chose this, 22 Dec, after trying three starts side by side): live first, explain later.
   In a new player's first life the opening shows only what the first five years need. The rest of the plan opens at 23
   and at 28, or at once with "Show me everything". Since v72.33 the plan at 18 is one question at a time (31-first-mornings.js) and Mira waits for
   the first payslip: the Safety jar and the pension then, investing and insuring pay a year later, disasters at 28. Nothing here changes a money rule.
   Asking as soon as pay arrives matters: spread over ten years, the same answers left test meeples worse off. */

/* The next few games show everything new (Loutra, 22 Dec: "the next 3 human playthroughs see all the new features
   including the new film", Max above all). For FRESH.n games on each device, a returning player gets what a new player
   gets: the film, the childhood moments, the first life step by step, and Billy on offer. A game counts once its meeple
   reaches 28, so one given up early doesn't use a turn. To show off something new, change FRESH.id: the count starts again.
   film: 1 plays introSeq() in those games too. Leave it 0 for news that has nothing to do with the film. */
const FRESH={id:'opening',n:3,film:1};   // opening: a new player's childhood, first morning and years to 23, with the film (23 Dec); before that film2, the longer film (22 Dec)
function showSeen(){const o=store.get('pie-show',{});return o.id===FRESH.id?o:{id:FRESH.id,n:0}}
const showNew=()=>!window.__audit&&showSeen().n<FRESH.n;
/* the film shows once for each of those games: filmKey changes when one of them is used up */
const filmKey=()=>FRESH.id+':'+showSeen().n;
const filmDue=()=>!window.__audit&&(!store.get('pie-intro',0)||!!FRESH.film&&showNew())&&store.get('pie-film','')!==filmKey();
/* S.show names this game's showing, so a reload or an older game never counts twice or for the wrong thing */
function showCount(){if(!S.show||window.__audit||act()===0&&S.ch<2)return;const o=showSeen(),s=S.show;S.show=0;
  if(s.startsWith(FRESH.id+':')&&o.g!==s)store.set('pie-show',{id:FRESH.id,n:o.n+1,g:s})}

/* S.first marks a guided game; it is set once, on the screen where you meet your meeple, and saved with the game.
   The audits skip Mira and the screens a person sees, so they never play one. */
function firstMark(){if(S.first!=null)return;if(showNew())S.show=FRESH.id+':'+Date.now();S.first=!window.__audit&&humans().length===1&&(store.get('pie-plays',0)<1||!!store.get('pie-guide',0)||showNew())?1:0}
const firstOn=()=>!!(S&&S.first&&S.fam&&S.fam.length&&act()===0);
/* 0 = before and during the first five years, 1 = the plan at 23, 2 = everything is open */
const firstStep=()=>!firstOn()||S.firstAll||S.phase==='setup'?2:S.phase==='deal'?0:Math.min(2,S.ch);

/* Mira's questions in a guided first life. null = this talk is the same as in any other life */
function firstIds(m,kind,ok){const jar=[m.fam>500&&m.age<=20&&'wg','safe',ok.dear&&'debt'],inv=['idx',!m.advM&&'mixq',m.age<66&&'ip'],pay=[...(m.advJar||(m.advLog||[]).some(e=>e.id==='safe')?[]:jar),ok.dc&&'pen',ok.canM&&'match'];
  if(kind==='acct')return jar;
  if(kind==='pay1')return pay;
  if(kind==='pay2')return inv;
  if(kind==='job')return[...(m.fsPay?[]:pay),...(m.fsPay2?[]:inv),'extra','skill',ok.sl&&'slq'];
  if(kind==='bad')return['big'];
  return null}
/* the disaster question comes once, a turn after the talk about pay; only one of Mira's optional talks a turn */
function firstDue(F,k){if(!firstOn())return k;const m=F.m;/* v72.33 (council, Loutra 23 Dec): the jar waits for the first payslip. No pay by 23 and she asks then */if(k==='acct'&&m.age<23)return null;if(k&&!['inv','give'].includes(k))return k;
  if(!m.fsBad&&m.advJ&&m.age>m.advJ&&m.age<=45&&wage(m)>0&&!(m.noJob>0)&&!m.jobTBC&&F.work!=='stop')return'bad';
  return k==='give'&&m.fsBad===m.age?null:k}
/* the first payslip, in the middle of the five years: the money picture, then Mira; and Mira again a year later */
function payTalk(F){const m=F.m;if(!F.human||!firstOn()||window.__audit||m.jobTBC||m.noJob>0||m.study>0||hOn(m)||F.work==='stop'||!(wage(m)>0))return null;const first=!m.fsSlip&&!m.fsPay&&m.age<=27;if(first)m.fsSlip=m.age;
  if(!miraOn())fsFree(F);const ask=()=>!miraOn()?null:!m.fsPay?advChat(F,'pay1'):!m.fsPay2&&m.fsPay<m.age?advChat(F,'pay2'):null;return first?fmSlip(F).then(ask):ask()}

/* headings that stay on the plan at 18, and at 23. A heading not listed here waits, so a new section never lands on a new player by accident */
const FIRSTP=[/^(How .+ lives:|Leaving school|Where .+ lives|Job hunt)/,/^(How .+ lives:|Leaving school|Career moves|Where .+ lives|Where .+ pay goes|Job hunt|Family choices|Your money ladder|Spare cash|Pension|Rung|Use another jar|Spend and protect|Feed the engine|.+'s week:|Your debts|Debts|Money on its way)/];
/* no pay goes into investments before Mira has asked: that share waits in the bank, so it is not spent either. Everything open, or Mira switched off, puts the usual starting share back */
function fsHold(F){if(F.fsIdx==null&&miraOn()&&!window.__audit){F.fsIdx=F.plan.idx||0;F.plan.safe=(F.plan.safe||0)+F.fsIdx;F.plan.idx=0}}
function fsFree(F){if(!F||F.fsIdx==null)return;if(!F.plan.idx&&!(F.m.advLog||[]).some(e=>e.id==='idx'))F.plan.idx=F.fsIdx;F.plan.safe=Math.max(0,(F.plan.safe||0)-F.fsIdx);F.fsIdx=null}
function firstDress(){showCount();const st=firstStep(),b=document.body,el=$('#plan'),hid=b.classList.contains('fs-first');
  b.classList.toggle('fs-deal',st===0&&S.phase==='deal');b.classList.toggle('fs-first',st===0&&['card','plan','living','free'].includes(S.phase));
  if(hid&&!b.classList.contains('fs-first')&&S.phase==='plan')flowDraw(ME(),false);/* the pay chart was drawn while it was still hidden, so it could not know its width */
  if(st===2||!el)return;
  if(S.phase==='deal'){if(S.lived)return;el.querySelectorAll('.lookb>*').forEach(x=>{if(x.tagName==='H3'?/dreams$/.test(x.textContent):!/^(Loves|Dreads) /.test((x.querySelector('.lbk')||x).textContent)&&x!==el.querySelector('.lookb p'))x.classList.add('fsx')});return}
  if(S.phase!=='plan'||el.querySelector('.fsall'))return;
  /* v72.13: the plan's Earn / Spend / Invest sections are dressed row by row; a section with every row waiting waits too. A folded row is named by its summary. */
  const dress=c=>{if(c.matches('.btns,.who,.note'))return;const h=c.matches('h3')?c:c.matches('details')?c.querySelector(':scope>summary'):c.querySelector('h3'),t=h?h.textContent.trim():'';if(h?!FIRSTP[st].test(t):st===0?!c.matches('.liqs'):c.matches('.lock'))c.classList.add('fsx')};
  for(const c of[...el.children]){if(c.matches('section.esi')){const k=[...c.children].filter(x=>!x.matches('.esih'));k.forEach(dress);if(k.every(x=>x.classList.contains('fsx')))c.classList.add('fsx');continue}dress(c)}
  const go=el.querySelector('.btns');if(!go)return;const d=document.createElement('div');d.className='fsall';
  d.innerHTML=(st===1?`<details class="grp"><summary><h3>In today's Crier</h3></summary>${crierHTML(0,ME())}</details>`:'')+'<button class="lnk" id="fsall">Show me everything</button>';
  go.before(d);d.querySelector('#fsall').onclick=()=>{S.firstAll=1;fsFree(ME());render()}}
