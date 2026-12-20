// Diary check (story check, double loop): the meeple's own words must agree with the screen.
// Plays bot games (jsdom, fixed seeds) and reads every recap's diary next to what the screen shows.
// Fails on: a diary percentage that differs from the Passive income engine panel's "This covers N%",
// work lines from a meeple who is retired, the same diary sentence in too many diaries of one game,
// a ghost meeple that states its sum at the graveside, thought bubbles about work or paydays once retired
// or 'halfway there' below half on the panel, and a farewell letter that speaks to a pet that has died
// or talks about what is left in a way the estate doesn't back up.
// Usage (repo root): node tools/diary-check.js [games]   (G=3 generations by default; HTML= another build)
const {JSDOM}=require('jsdom');
const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=+process.argv[2]||3,G=+(process.env.G||3),MAXREP=+(process.env.MAXREP||4);
const BUBW=/\b(payday|at work|Work, sleep, work)\b/,WORK=/\b(at work|Work is work|Clocked in|the work this year|Fixed a thing at work)\b/;
const bad=[];let games=0,diaries=0,bubbles=0,letters=0,errs=0;
for(let g=0;g<N;g++){
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){const r=mb(2000+g);w.Math.random=r;let tt=1.8e12;w.Date.now=()=>(tt+=1000);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie,q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
 let S=P.S;S.su.gens=G;S.su.depth='full';P.S=P.newGame(S.su);P.S.phase='deal';P.render();q('#go').click();const R=mb(7000+g);
 const seen=new Map(),lastKey={};
 try{for(let i=0;i<8000;i++){S=P.S;const ph=S.phase,F=S.fam[S.cur];
  if(ph==='end'){games++;break}
  if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
  else if(ph==='plan'){const bub=(q('#meeple .bub')||{}).textContent||'',st=(q('.mjob')||{}).textContent||'',ep=(q('.engp')||{}).textContent||'',scr=+((ep.match(/covers (\d+)%/)||[])[1]||0),who=`game ${g} ${F.m.name} ${F.m.age}`;bubbles++;
   if(bub){if(/Retired/.test(st)&&BUBW.test(bub))bad.push(`bubble about work after retiring | ${who}: ${bub}`);if(/Halfway there/.test(bub)&&ep&&scr<50)bad.push(`bubble says halfway, panel says ${scr}% | ${who}`)}
   for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;const o=qa('[data-dk]');for(let j=0;j<3&&o.length;j++){const b=o[Math.floor(R()*o.length)];if(b.isConnected)b.click()}const lv=q('#live');lv&&lv.click()}
  else if(ph==='recap'){const d=q('.rdia p');if(d&&F.human!==false){const m=F.m,txt=d.textContent,who=`game ${g} ${m.name} ${m.age}`,k=who;if(lastKey[k]!==1){lastKey[k]=1;diaries++;
    const ep=(q('.engp')||{}).textContent||'',scr=(ep.match(/covers (\d+)%/)||[])[1],dm=txt.match(/(?:cover about|earn about|does about|pay for about) (\d+)%/);
    if(dm&&scr!=null&&Math.abs(+dm[1]-Math.min(100,+scr))>1)bad.push(`diary says ${dm[1]}%, screen says ${scr}% | ${who}`);
    const st=(q('.mjob')||{}).textContent||'';if(/Retired/.test(st)&&WORK.test(txt))bad.push(`work line after retiring | ${who}: ${txt.match(WORK)[0]}`);
    for(const s of txt.split(/(?<=[.!?])\s+/)){const t=s.replace(/\d+%/,'#%');if(t.length<25)continue;seen.set(t,(seen.get(t)||0)+1)}}}
   const b=q('#nx');b&&b.click()}
  else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
  else if(ph==='handover'){const t=(q('#plan')||{}).textContent||'';if(/would have grown to/.test(t))bad.push(`ghost meeple states its sum at the graveside | game ${g}`);S.hand.rows.forEach(r=>{const m=r.m;let lt='';try{lt=P.letterHTML?P.letterHTML(r,r.F):(w.letterHTML?w.letterHTML(r,r.F):r.letter||'')}catch(e){lt=r.letter||''}lt=String(lt).replace(/<[^>]*>/g,' ');if(!lt.trim())return;letters++;const live=m.pet&&m.pet.name;(m.pets||[]).forEach(x=>{if(x.name&&x.name!==live&&new RegExp('(Dear '+x.name+',|And '+x.name+', who|And '+x.name+'\\. Someone)').test(lt))bad.push(`letter speaks to ${x.name}, a pet that has died | game ${g} ${m.name}`)});
     if(r.net!=null&&r.net<20000&&/enough left for you|money worked hard so we/.test(lt))bad.push(`letter says there is enough to leave, estate passes on ${Math.round(r.net)} | game ${g} ${m.name}`);if(r.net!=null&&r.net>=20000&&/isn't more to leave/.test(lt))bad.push(`letter is sorry there isn't more, estate passes on ${Math.round(r.net)} | game ${g} ${m.name}`);if(/At -\d+ /.test(lt))bad.push(`letter has an odd freedom age | game ${g} ${m.name}`)});const b=q('#nx');b&&b.click()}
  else{const b=q('#nx')||q('#ok');if(b)b.click();else{bad.push('stuck '+ph);break}}}}catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}
 for(const[t,n]of seen)if(n>MAXREP)bad.push(`same diary line in ${n} diaries | game ${g}: "${t}"`);
}
{const u=[...new Set(bad)];bad.length=0;bad.push(...u)}
console.log('games',games,'/',N,'diaries',diaries,'bubbles',bubbles,'letters',letters,'errors',errs,'bad',bad.length);bad.forEach(b=>console.log('bad',b));
process.exitCode=games===N&&!errs&&!bad.length?0:1;
