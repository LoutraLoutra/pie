/* v71.86 (Loutra): where players stop. Keeps the last dozen screens of the game in progress and saves them once a turn,
   and when the page is hidden, so a game that is never finished still shows where it was left. No typed words, no notes.
   Off when "Turn off" is chosen under the game (REC). Read with tools/stops.js; the loop is docs/loops/where-players-stop.md. */
const TRAILN=12;let TR=null,trBusy=false;
const trailOn=()=>!window.__audit&&REC.on()&&!!(S&&S.fam&&S.rs)&&!['setup','deal'].includes(S.phase);
/* the trail of this game: carried over a reload, started afresh for a new game */
function trailGet(){if(!TR)TR=store.get('pie-trail',null);if(!TR||TR.rs!==S.rs)TR={rs:S.rs,start:Date.now(),last:Date.now(),ms:0,steps:[],done:0,dirty:0};return TR}
/* one step: the screen, and the pop-up if one is open. Time counts only while someone is playing: a gap of over two minutes is a break */
function trailStep(pop){if(!trailOn())return;const T=trailGet(),H=S.fam.find(f=>f.human);if(!H)return;const now=Date.now(),gap=now-T.last;if(gap>0&&gap<12e4)T.ms+=gap;T.last=now;
  const x={p:S.phase,g:Math.floor(S.ch/CPA)+1,a:H.m.age,t:pop?String(pop).replace(/\s+/g,' ').trim().slice(0,60):''},l=T.steps[T.steps.length-1];
  /* n = times this pop-up opened or this screen was tapped; k = taps on the screen after a pop-up, which used to count as the pop-up's own ("23 taps on a pop-up", 22 Dec) */if(l&&l.p===x.p&&l.a===x.a&&l.g===x.g&&(!x.t||l.t===x.t)){if(l.t&&!x.t)l.k=(l.k||0)+1;else l.n=(l.n||1)+1}else{T.steps.push(x);T.steps=T.steps.slice(-TRAILN)}
  if(S.phase==='end')T.done=1;T.dirty=1;store.set('pie-trail',T)}
function trailPop(n){if(n.nodeType!==1)return;const d=n.matches('.mo,[role=dialog]')?n:n.querySelector&&n.querySelector('.mo,[role=dialog]');if(!d||d.id==='notesp')return;const h=d.querySelector('h2,h3');trailStep(h?h.textContent:'pop-up: '+(d.getAttribute('aria-label')||d.className))}
function trailDoc(){const T=trailGet(),l=T.steps[T.steps.length-1]||{};return{type:'stop',v:PIEV,at:new Date(T.last).toISOString(),rs:S.rs,gen:l.g||1,age:l.a||18,gens:S.gens,pull:S.su&&S.su.pull||'real',mins:Math.round(T.ms/6e4),phone:innerWidth<700?1:0,done:T.done,steps:JSON.stringify(T.steps)}}
async function trailSend(){if(!trailOn()||trBusy)return false;const T=trailGet();if(!T.dirty||!T.steps.length)return false;trBusy=true;try{const db=await window.claude?.use?.('db');if(!db)return false;T.dirty=0;await db.doc('runs/stop-'+T.rs+'-'+T.start.toString(36)).set(trailDoc());store.set('pie-trail',T);return true}catch(e){T.dirty=1;console.warn('trail not saved',e);return false}finally{trBusy=false}}
/* wiring, called once from 99-boot.js */
function trailInit(){new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>{try{trailPop(n)}catch(e){}}))).observe(document.body,{childList:true});
  let key='';document.addEventListener('click',()=>setTimeout(()=>{try{if(!trailOn())return;trailStep('');const k=S.ch+':'+(S.phase==='end');if(k!==key){key=k;trailSend()}}catch(e){}},60),true);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')trailSend()})}
