// A new player's first life opens step by step (Loutra, 22 Dec 2026: "A, softened"; prototype/js/27-first-steps.js).
// Plays the same meeple, luck and answers twice in a real browser, once as a new player and once as a returning one, to age 33. Fails when:
//  - a question that was put off is never asked: cash, pension (where the job has one), investing, insuring pay, disasters;
//  - Mira asks a new player the same thing twice, or money goes into investments before the player is asked;
//  - the opening is not clearly shorter (over 75% of a returning player's words, or over 2,050), or anything on the plan is still hidden at 28;
//  - the first plan is not one question with three equal doors (working, studying, both), or an answer sets the wrong choice;
//  - Mira asks before the first payslip has been shown;
//  - "Show me everything" leaves something hidden, or turning Mira off leaves investing switched off;
//  - Mira stops the player to ask about looking back on an earlier choice (Loutra had it removed, 22 Dec);
//  - a returning player does not get the new start, film and childhood in the next FRESH.n games (Loutra, 22 Dec: "the next
//    3 human playthroughs see all the new features"), gets it for longer, or loses a turn to a game given up before 28;
//  - money kept out of investments until Mira asks is spent instead of saved, or "Where shall I live?" does not follow the letters
//    (v72.33: both left new players a few thousand short at 23, found by tracing the two games side by side);
//  - in most of the games, the new player ends up more than 8% poorer at 33 than the returning one. Since v72.33 the two games no longer share
//    every draw of luck (jobs, partners, pay), so one game either way says nothing and the middle one is used.
// Usage (repo root): node tools/first-steps-check.js [games, up to 4]
const {chromium}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
const SEEDS=['Stream · Pancake · Roll · Seal · Lotus · Pillow · 11','Fennel · Parsley · Oak · Fawn · Flour · Peak · 41','Blackberry · Kiln · Cowslip · Fudge · Turnip · Puppet · 91','Nougat · Rake · Bacon · Ridge · Toffee · Cherry · 21'].slice(0,+process.argv[2]||3);
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x}`)};

async function open(b,plays){const c=await b.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),p=await c.newPage();
  p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(n=>{localStorage.setItem('pie-plays',n);localStorage.setItem('pie-intro','1')},String(plays));
  await p.goto(HTML);await p.waitForTimeout(400);
  if(plays)await p.evaluate(()=>store.set('pie-show',{id:FRESH.id,n:FRESH.n}));/* a returning player whose showings are used up */return p}

// one tap, the way a sensible newcomer would: tick openings, take the job, say yes, else the highlighted button
function tap(){const mo=[...document.querySelectorAll('.mo:not(.out)')].pop();if(document.querySelector('.mo.out'))return;const r=mo||document.querySelector('#plan');if(!r)return;
  const L=[...r.querySelectorAll('button')].filter(x=>x.checkVisibility()&&!x.disabled&&!/advoff|\blnk\b/.test(x.className)),has=re=>L.find(x=>re.test(x.innerText));let t=null;
  if(mo&&/Tick up to|Tick at least/.test(mo.innerText)){const C=L.filter(x=>/chance/i.test(x.innerText)),on=C.filter(x=>/✓/.test(x.innerText));t=on.length>=Math.min(4,C.length)?has(/^Send the/):C.find(x=>!/✓/.test(x.innerText))}
  /* v72.33: the first plan is one question at a time */if(!mo&&r.querySelector('.fmpl')){const K=[...r.querySelectorAll('[data-fmh]')];t=r.querySelector('[data-fmhome="0"]')||r.querySelector('[data-fmp="work"]')||K.find(x=>x.getAttribute('aria-pressed')!=='true')}
  if(mo&&/Pick [12] more/.test(mo.innerText))t=['mum','ball','hob','rest'].map(k=>r.querySelector(`[data-so="${k}"][aria-pressed="false"]`)).find(x=>x);
  if(!t&&!mo)t=r.querySelector('#go,#live,#nx,#ok');
  t=t||has(/^Take it|guaranteed interview/)||L.find(x=>/\bgo\b/.test(x.className))||has(/yes|join|little|three months|^3 months|take/i)||L[0];if(t)t.click()}
// words met: each line counts once, figures aside
function words(){const W=window.__w??={s:new Set(),n:0},mo=[...document.querySelectorAll('.mo:not(.out)')].pop();
  for(const e of mo?[mo]:['#plan','#meeple','#tbl','.piebox','.status'].map(q=>document.querySelector(q))){if(!e||!e.checkVisibility())continue;for(const l of e.innerText.split('\n')){const k=l.trim().replace(/[\d.,]+/g,'#');if(/[a-z]/i.test(k)&&!W.s.has(k)){W.s.add(k);W.n+=l.trim().split(/\s+/).length}}}return W.n}

async function play(b,seed,plays){const p=await open(b,plays),o={w:0,early:0,hid28:null};await p.evaluate(s=>{startFromSeed(s)},seed);let last='';
  for(let i=0;i<260;i++){await p.waitForTimeout(170);const s=await p.evaluate(()=>{const F=S.fam.find(f=>f.human),m=F.m;return{ph:S.phase,age:m.age,ch:S.ch,mo:!!document.querySelector('.mo'),lb:/look back on|^Looking back$/m.test((document.querySelector('.mo.adv')||{}).innerText||''),first:S.first,idx:firstOn()&&!S.firstAll&&S.phase!=='deal'&&S.phase!=='setup'&&!m.fsPay2&&miraOn()&&!(document.querySelector('.mo.adv'))?F.plan.idx:0}});
    if(s.ph!=='recap'&&s.age<23||s.ph==='living'&&s.ch===0)o.w=await p.evaluate(words);
    if(s.lb)o.lb=1;if(s.idx>0)o.early=s.idx;o.first=s.first;
    // give Mira time to sit down before moving on, as a person would
    const k=s.ph+s.age;if(!s.mo&&['card','plan'].includes(s.ph)&&k!==last){last=k;await p.waitForTimeout(1250);continue}
    if(s.ph==='plan'&&s.age===28&&!s.mo)o.hid28=await p.evaluate(()=>document.querySelectorAll('#plan .fsx').length);
    if(s.age>=33&&s.ph==='recap'){Object.assign(o,await p.evaluate(()=>{const F=S.fam.find(f=>f.human),m=F.m;return{done:1,nw:Math.round(nw(m)),pt:m.pt&&m.pt.on?m.pt.name:'',pay:wage(m)>0&&!!m.advJ,dc:penT(m)==='dc',slip:m.fsSlip||0,q:(m.advLog||[]).map(e=>e.id+'@'+e.age)}}));break}
    await p.evaluate(tap)}
  await p.context().close();return o}

async function corners(b){const p=await open(b,0);await p.evaluate(s=>{startFromSeed(s)},SEEDS[0]);await p.waitForTimeout(300);
  const d=await p.evaluate(()=>({first:S.first,crier:!!(e=>e&&e.checkVisibility())(document.querySelector('#plan .crier')),go:document.querySelector('#go').checkVisibility(),name:!!document.querySelector('[data-nm]')}));
  if(!d.first)bad('a first game is not guided','S.first '+d.first);if(d.crier||!d.go||!d.name)bad('meeting your meeple shows the wrong things',JSON.stringify(d));
  const r=await p.evaluate(async()=>{const o={},F=S.fam.find(f=>f.human);const i0=F.plan.idx,s0=F.plan.safe||0,vis=()=>document.querySelectorAll('#plan .fsx').length,q=s=>document.querySelector(s),shown=s=>!!q(s)&&q(s).checkVisibility();document.querySelector('#go').click();o.held=F.plan.idx===0&&F.plan.safe===s0+i0;o.phase=S.phase;o.card=!!F.card;
    o.doors=['work','study','both'].map(k=>shown(`[data-fmp="${k}"]`)&&Math.round(q(`[data-fmp="${k}"]`).getBoundingClientRect().width));o.other=shown('#meeple')||shown('.piebox')||shown('#tbl');o.b0=document.querySelectorAll('#plan button').length;
    /* each door leads to a page that can be sent off, and its answer is the one the money engine reads */o.routes={};for(const k of['work','study','both']){q(`[data-fmp="${k}"]`).click();const off=q('#live').disabled,p=q('[data-fmh],[data-fms]');p.click();o.routes[k]=[off,!q('#live').disabled,k==='study'?!!F.dec.study&&!(F.dec.hb||[]).length:!F.dec.study&&(F.dec.hb||[]).length===1&&(k!=='both'||F.m.hunt.b.o.filter(x=>x.k==='app').length>=3&&F.m.hunt.b.o[F.dec.hb[0]].k==='app')];if(k==='work'){q('#live').click();const h=document.querySelectorAll('[data-fmhome]').length;q('[data-fmh0]').click();o.homeQ=h===2&&S.phase==='plan'&&!!q('#live')}q('[data-fmp=""]').click()}o.clean=!F.dec.study&&!(F.dec.hb||[]).length;
    advChat(F,'pay1');o.mid=F.plan.idx;o.jars=document.querySelectorAll('.mo.adv .fmjq~.advq svg').length;o.lead=document.querySelectorAll('.mo.adv .advq .go').length;document.querySelector('.advoff').click();o.i0=i0;o.i1=F.plan.idx;o.s1=(F.plan.safe||0)===s0;await new Promise(z=>setTimeout(z,400));document.querySelector('#fsall').click();o.after=vis();o.after=vis();o.full=shown('#live')&&!q('.fmpl');o.box=['#meeple','#tsmoney','#road'].every(shown);return o});
  if(r.phase!=='plan'||r.card)bad('a surprise comes before the first choice',JSON.stringify(r));
  if(r.doors.some(w=>!w)||new Set(r.doors).size>1||r.other||r.b0>5)bad('the first plan is not one question with three equal answers',JSON.stringify(r));
  if(Object.values(r.routes).some(x=>x.some(y=>!y))||!r.clean)bad('working, studying or both does not set the right choice',JSON.stringify(r.routes));
  if(!r.held||!r.s1)bad('money waiting for Mira is not saved in the bank',JSON.stringify(r));
  if(!r.homeQ)bad('nobody asks where to live, or there is no way back',JSON.stringify(r));
  if(r.jars!==3||r.lead)bad('the Safety jar question lacks its three jars, or marks one as best',JSON.stringify([r.jars,r.lead]));
  if(!r.full)bad('"Show me everything" does not open the whole plan',JSON.stringify(r));
  if(r.after||!r.box)bad('"Show me everything" leaves something hidden',JSON.stringify(r));
  if(r.mid!==0||r.i1!==r.i0)bad('Mira off leaves investing switched off',JSON.stringify(r));
  await p.context().close()}

// the next FRESH.n games on a device show a returning player everything; a game counts once, at 28
async function showings(b){const p=await open(b,3),r=await p.evaluate(async s=>{store.set('pie-show',{});store.set('pie-billy10',10);const o=[];
    const start=async()=>{const x={film:filmDue(),childhood:!soRepeat()};await startFromSeed(s);x.first=S.first;x.billy=!!S.billyAll;o.push(x)},reach=c=>{S.phase='plan';S.ch=c;firstDress();const keep=S.show;return keep};
    FRESH.film=1;await start();reach(1);const early=showSeen().n;
    for(let i=0;i<FRESH.n;i++){await start();const tag=S.show;reach(2);S.show=tag;reach(2)}
    await start();const after=o.pop();FRESH.id+='-next';await start();const again=o.pop();FRESH.film=0;const nofilm=filmDue();return{o,early,after,again,nofilm,n:FRESH.n}},SEEDS[0]);
  const all=x=>x.film&&x.childhood&&x.first&&x.billy,none=x=>!x.film&&!x.childhood&&!x.first&&!x.billy;
  if(r.o.length!==r.n+1||!r.o.every(all))bad('a returning player is not shown everything new',JSON.stringify(r.o));
  if(r.early)bad('a game given up before 28 used a showing',r.early);
  if(!none(r.after))bad('the showing goes on too long',JSON.stringify(r.after));
  if(!all(r.again))bad('something new does not start the count again',JSON.stringify(r.again));
  if(r.nofilm)bad('the old opening replays before the new film is in','');
  await p.context().close()}

(async()=>{const b=await chromium.launch();let n=0;const ratio=[];const one=async s=>{const[N,R]=await Promise.all([play(b,s,0),play(b,s,3)]),t=s.split(' · ')[0];
    if(!N.done||!R.done){bad('game did not reach 33',t);return}n++;ratio.push((N.nw+2000)/(R.nw+2000));
    if(!N.first||R.first)bad('wrong player is guided',`${t}: new ${N.first}, returning ${R.first}`);
    const ids=N.q.map(x=>x.split('@')[0]),need=['safe',...(N.pay?['idx','ip','big',...(N.dc?['pen']:[])]:[])];
    if(!N.slip)bad('the first payslip is never shown',t);if(N.q.some(x=>/@18$/.test(x))&&!(N.slip<=18))bad('Mira asks before the first payslip',`${t}: ${N.q}`);
    for(const k of need)if(!ids.includes(k))bad('a put-off question is never asked',`${t}: ${k}, asked ${N.q}`);
    for(const k of ids)if(ids.indexOf(k)!==ids.lastIndexOf(k)&&k!=='safe')bad('Mira asks twice',`${t}: ${k}`);
    if(N.early)bad('money invested before the question',`${t}: ${N.early}`);if(N.hid28)bad('still hidden at 28',`${t}: ${N.hid28}`);
    if(N.lb||R.lb)bad('Mira offers to look back on an old choice (Loutra, 22 Dec: it breaks the flow)',t);
    /* v72.97 folded the returning player's plan into lines, so their opening lost about 300 words; the new player's did not change. The ceiling keeps the old limit (65% of about 3,100) */if(N.w>R.w*.75||N.w>2050)bad('the opening is not shorter',`${t}: ${N.w} words against ${R.w}`);
    console.log(`${t}: words to 23 new ${N.w}, returning ${R.w}; worth at 33 new ${N.nw}, returning ${R.nw}; asked ${N.q.join(' ')}`)};
  await corners(b);await showings(b);for(let i=0;i<SEEDS.length;i+=2)await Promise.all(SEEDS.slice(i,i+2).map(one));
  ratio.sort((x,y)=>x-y);const mid=ratio[Math.floor((n-1)/2)];if(n&&mid<.92)bad('new players end up poorer',`the middle game has ${Math.round(mid*100)}% of the returning player's`);
  await b.close();console.log('games',n,'/',SEEDS.length,'errors',errs);process.exitCode=errs||n<SEEDS.length?1:0})();
