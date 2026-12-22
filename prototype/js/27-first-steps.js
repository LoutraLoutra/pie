/* PIE game script: first-steps. Functions and plain data only (see the note at the top of the other files).
   v72.04 (Loutra chose this, 22 Dec, after trying three starts side by side): live first, explain later.
   In a new player's first life the opening shows only what the first five years need. The rest of the plan opens at 23
   and at 28, or at once with "Show me everything". Mira asks about cash at 18, about pension, investing and insuring
   pay when the first payslip comes, and about disasters at 28. Nothing here changes a money rule.
   Asking as soon as pay arrives matters: spread over ten years, the same answers left test meeples worse off. */

/* S.first marks a guided game; it is set once, on the screen where you meet your meeple, and saved with the game.
   The audits skip Mira and the screens a person sees, so they never play one. */
function firstMark(){if(S.first==null)S.first=!window.__audit&&humans().length===1&&(store.get('pie-plays',0)<1||!!store.get('pie-guide',0))?1:0}
const firstOn=()=>!!(S&&S.first&&S.fam&&S.fam.length&&act()===0);
/* 0 = before and during the first five years, 1 = the plan at 23, 2 = everything is open */
const firstStep=()=>!firstOn()||S.firstAll||S.phase==='setup'?2:S.phase==='deal'?0:Math.min(2,S.ch);

/* Mira's questions in a guided first life. null = this talk is the same as in any other life */
function firstIds(m,kind,ok){const pay=[ok.dc&&'pen',ok.canM&&'match','idx',!m.advM&&'mixq',m.age<66&&'ip'];
  if(kind==='acct')return[m.fam>500&&m.age<=20&&'wg','safe',ok.dear&&'debt'];
  if(kind==='pay1')return pay;
  if(kind==='job')return[...(m.fsPay?[]:pay),'extra','skill',ok.sl&&'slq'];
  if(kind==='bad')return['big'];
  return null}
/* the disaster question comes once, a turn after the talk about pay; only one of Mira's optional talks a turn */
function firstDue(F,k){if(!firstOn())return k;const m=F.m;if(k&&!['inv','give'].includes(k))return k;
  if(!m.fsBad&&m.advJ&&m.age>m.advJ&&m.age<=45&&wage(m)>0&&!(m.noJob>0)&&!m.jobTBC&&F.work!=='stop')return'bad';
  return k==='give'&&m.fsBad===m.age?null:k}
/* the first payslip, in the middle of the five years */
function payTalk(F){const m=F.m;if(!F.human||!firstOn()||m.fsPay||!m.adv1||!miraOn()||m.jobTBC||m.noJob>0||m.study>0||hOn(m)||F.work==='stop'||!(wage(m)>0))return null;return advChat(F,'pay1')}

/* headings that stay on the plan at 18, and at 23. A heading not listed here waits, so a new section never lands on a new player by accident */
const FIRSTP=[/^(How .+ lives:|Leaving school|Where .+ lives|Job hunt)/,/^(How .+ lives:|Leaving school|Career moves|Where .+ lives|Job hunt|Family choices|Your money ladder|Spare cash|Pension|Rung|Spend and protect|Feed the engine|Free time|Your debts|Debts|Money on its way)/];
function firstDress(){const st=firstStep(),b=document.body,el=$('#plan');
  b.classList.toggle('fs-deal',st===0&&S.phase==='deal');b.classList.toggle('fs-first',st===0&&['card','plan','living','free'].includes(S.phase));
  if(st===2||!el)return;
  if(S.phase==='deal'){el.querySelectorAll('.lookb>*').forEach(x=>{if(x.tagName==='H3'?/dreams$/.test(x.textContent):!/^(Loves|Dreads) /.test((x.querySelector('.lbk')||x).textContent)&&x!==el.querySelector('.lookb p'))x.classList.add('fsx')});return}
  if(S.phase!=='plan'||el.querySelector('.fsall'))return;
  for(const c of[...el.children]){if(c.matches('.btns,.who,.note'))continue;const h=c.matches('h3')?c:c.querySelector('h3'),t=h?h.textContent.trim():'';if(h?!FIRSTP[st].test(t):st===0?!c.matches('.liqs'):c.matches('.lock'))c.classList.add('fsx')}
  const go=el.querySelector('.btns');if(!go)return;const d=document.createElement('div');d.className='fsall';
  d.innerHTML=(st===1?`<details class="grp"><summary><h3>In today's Crier</h3></summary>${crierHTML(0,ME())}</details>`:'')+'<button class="lnk" id="fsall">Show me everything</button>';
  go.before(d);d.querySelector('#fsall').onclick=()=>{S.firstAll=1;render()}}
