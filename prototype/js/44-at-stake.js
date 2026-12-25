/* PIE game script: what's at stake, the line at the bottom of an event (Loutra, 24 Dec: "Sometimes it is however difficult for the player to work out, in the moment, likely trade-off"; picked "A line at the bottom" from the mock-up, https://claude.ai/artifact/1XSFT9vB5hmWgRhAUDtiQw).
   An event covers the pie and the budget. One quiet line under its answers says how this year stands, in the meeple's own voice. Tap it for the pie and the month's money.
   It is about the year, never about an answer: no price, no advice, nothing the meeple couldn't know, and nothing about what happens next. Scenes with nothing to weigh up have no line.
   A question says what its answers can move with st, next to its answers (o):
     m = money: what's in the jar and what's left over most months. l = only what's left over, for a card that already talks about the jar
     h r p f = that slice, mentioned only when it is under STLOW, and only the lowest of the ones named. t = evenings: when the meeple gets home
   sx = a few words after the money, such as what isn't counted in it.
   The figures are the plan's own (budget() in 00-money.js), so the line and the plan can't disagree. It only reads the life and never changes it. Functions and plain data only. Check: tools/at-stake-check.js */
const STLOW=40;
/* [under STLOW, under 25]: two ways to say each, so that a family doesn't repeat itself */
const STSAY={h:[['I\'m tired by the middle of the week.','I\'ve been asleep by nine most nights.'],['I\'ve not been well.','I\'ve not felt right for months.']],
 r:[['I\'ve not seen much of anybody lately.','I keep meaning to ring people.'],['I\'ve hardly seen anybody this year.','The phone doesn\'t ring much.']],
 p:[['I never quite know what to do with myself.','One week\'s been a lot like another.'],['Some mornings I can\'t think what I\'m getting up for.','I\'ve felt a bit useless this year.']],
 f:[['I\'ve not had much fun lately.','It\'s been one long list of jobs.'],['I can\'t remember when I last had a good laugh.','There\'s not been much to laugh about.']]};
/* the year's money, a month at a time. The parts always add up to what's left */
function stMoney(F){const m=F.m,b=budget(F),P=b.P,o=P.acts+P.give+P.ins;return{jar:Math.max(0,Math.round(m.cash)),away:Math.max(0,liquid(m)-m.cash),card:m.d.card,take:b.In/12,live:P.cost/12,debt:P.debt/12,other:o/12,left:(b.In-b.Out)/12}}
const stR=v=>{const a=Math.abs(v);return Math.round(a/(a>=1000?50:10))*(a>=1000?50:10)};
function stPurse(F,st,said){const x=stMoney(F),n=stR(x.left),L=n<10?'nothing':`about ${C(n)}`,neg=x.left<0&&n>=10;
  const jar=st.includes('l')||said?'':x.jar<1?'Nothing in the jar':`${C(x.jar)} in the jar`,far=!said&&x.away>=500?`, ${C(stR(x.away))} put away`:'';
  const left=neg?raFine(F)?`${L} a month comes from savings`:`${L} a month short`:`${L} left over most months`;return jar?`${jar}${far}, and ${left}`:soCap1(left)}
/* when they get home, only if the story has settled it (35-normal.js) and it is still the same job */
function stHome(F){const m=F.m,N=m.nm||{};if(!onWork(F,m))return'';if(F.work==='hustle')return'I\'m working every hour there is.';return N.own>=6&&N.w==='done'&&N.tr===m.track&&F.work==='steady'?`I'm ${N.own>7?'not home till':'home by'} ${NMH[N.own]} most nights.`:''}
function stLow(m,st){const k=['h','r','p','f'].filter(k=>st.includes(k)&&m.lv[k]<STLOW).sort((a,b)=>m.lv[a]-m.lv[b])[0];return k?STSAY[k][m.lv[k]<25?1:0][nHash(m.fs,m.age+k.charCodeAt(0))%2]:''}
/* the line. p: the card's own words, so that a jar it has just counted isn't counted again */
function stLine(F,st,sx,p){const m=F.m,said=/◕[\d,]+ in my jar|nothing at all in my jar/i.test(p.join(' ')),L=[];
  if(/[ml]/.test(st))L.push(stPurse(F,st,said)+(sx||'')+'.');if(st.includes('t'))L.push(stHome(F));L.push(stLow(m,st));return L.filter(Boolean).join(' ')||'My pie, this year'}
/* st and sx of a card, or nothing: for a child, and for a card without answers */
function stHTML(F,v){if(!v.st||!F||v.age<18)return'';const t=stLine(F,v.st,v.sx,v.p);return`<button class="stl" data-st="1" aria-label="${esc(t)} Tap for my pie and my money"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 12l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${t}</span></button>`}
/* the pie and the month's money, over the bottom of the event. Escape, the button or a tap outside puts it away */
function stSheet(F,ov,back){if(ov.querySelector('.sts'))return;const m=F.m,x=stMoney(F),r=slicePts(m),d=document.createElement('div'),row=(t,v,c)=>`<li${c?` class="${c}"`:''}><span>${t}</span> <b>${v}</b></li>`,mo=v=>C(Math.round(v));d.className='sts';
  /* rounded so that the rows on screen still add up */
  const T=Math.round(x.take),l=Math.round(x.live),b=Math.round(x.debt),o=Math.round(x.other),n=T-l-b-o;
  d.innerHTML=`<div role="dialog" aria-modal="true" aria-label="This year"><h2>This year</h2><ul class="stm">${row('In the Safety jar',C(x.jar))}${x.away>=1?row('Put away',C(x.away)):''}${x.card>=1?row('Owed on the card',C(x.card)):''}${row('Coming in, a month',mo(T))}${row('Living costs',mo(l))}${b>0?row('Debts',mo(b)):''}${o>0?row('Clubs, giving and cover',mo(o)):''}${n<0?row(raFine(F)?'From savings, a month':'Short, a month',mo(-n),'stn'):row('Left over, a month',mo(n),'stn')}</ul><div class="stp"><svg viewBox="0 0 200 200" aria-hidden="true"></svg><ul>${SL.map(([k,t,c])=>`<li><i style="background:${c}"></i>${t} <b>${Math.round(r[k])}</b></li>`).join('')}</ul></div><button class="go" data-stx="1">Back to the story</button></div>`;
  drawPie(d.querySelector('svg'),r,false);ov.appendChild(d);const shut=()=>{document.removeEventListener('keydown',key,true);d.remove();if(back&&back.isConnected)back.focus({preventScroll:true})},key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()}else if(e.key==='Tab'){e.preventDefault();d.querySelector('.go').focus()}};
  document.addEventListener('keydown',key,true);d.onclick=e=>{if(e.target===d||e.target.closest('[data-stx]'))shut()};d.querySelector('.go').focus({preventScroll:true})}
