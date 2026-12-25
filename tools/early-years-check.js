// The years to 23 in a new player's first life (Loutra, 23 Dec 2026: "the early years are important from a gameplay perspective").
// prototype/js/31-first-mornings.js, part 3: a dilemma and two free evenings each year. Fails when:
//  - an answer to a dilemma breaks a number, leaves a slice outside 0 to 100, or two answers do exactly the same thing;
//  - the evenings hand out more free time than any other life gets, or a different choice leads to the same free time;
//  - extra shifts give free time as well as money, or their pay is not the minimum wage after tax;
//  - the capital is offered as better paid to someone whose pay would not rise, or its figures differ from the move itself;
//  - a student or a worker gets no evenings, or someone out of work, a returning player or a robot does.
// Usage (repo root): node tools/early-years-check.js
const {chromium}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x}`)};
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(400);
  const r=await p.evaluate(async()=>{const out=[],bad=(k,x)=>out.push([k,String(x)]),seen=new Set();let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();
    const F=S.fam.find(f=>f.human),m0=F.m,base=JSON.stringify(m0),cs0=JSON.stringify(F.cs),plan0=JSON.stringify(F.plan);
    const fresh=(o={})=>{F.m=JSON.parse(base);F.cs=JSON.parse(cs0);F.plan=JSON.parse(plan0);F.wk=fwDef();const m=F.m;m.hunt=null;m.noJob=0;setJob(m,'office',0);m.age=20;m.fsSlip=19;m.cash=4000;m.fmHome='own';m.reg='bright';m.fmy={n:{},y:0,d:[]};S.phase='living';S.y=1;Object.assign(m,o);return m};
    const snap=m=>JSON.stringify([m.cash,m.cost,m.xp,m.wageX,m.reg,m.d,m.lv]),fin=m=>[m.cash,m.cost,m.xp,m.wageX,nw(m),wage(m),costs(m),...Object.values(m.lv)].every(Number.isFinite)&&Object.values(m.lv).every(v=>v>-6&&v<106);
    /* every dilemma, every answer */
    for(const o of[{},{fmHome:'share'},{job:'Apprentice baker'},{wage:60000},{cash:0}])for(let k=0;k<6;k++){const m=fresh(o);const done=[];for(let i=0;i<k;i++){const d=fmDil(F);if(d)m.fmy.d.push(d.k),done.push(d.k)}const d=fmDil(F);if(!d)continue;seen.add(d.k);const ends=[];
      for(let i=0;i<d.o.length;i++){const x=fresh(o);x.fmy.d=done.slice();const e=fmDil(F),s=e.o[i].f()||e.o[i].say;n++;if(!s||/undefined|NaN/.test(s+e.q+e.o[i].d))bad('a dilemma with broken words',d.k+' '+i);if(!fin(x))bad('a dilemma breaks a number',`${d.k} ${i} ${snap(x)}`);ends.push(snap(x))}
      if(new Set(ends).size<ends.length)bad('two answers do the same thing',d.k)}
    for(const k of['flat','wash','exam','step','move'])if(!seen.has(k))bad('a dilemma never comes up',k);
    /* moving: the offer is what the move does; nobody on the legal minimum is told the capital pays more */
    {const m=fresh({wage:60000}),q=fmMv(m,'kiln'),w=wage(m),c=m.cost;moveTo(F,'kiln');if(Math.abs(wage(m)-w-q.w)>10||Math.abs(m.cost-c-q.r)>10)bad('the move is not what was offered',`${wage(m)-w} ${m.cost-c} against ${q.w} ${q.r}`);
     const z=fresh({wage:1000});z.fmy.d=['flat','step'];const d=fmDil(F);if(d&&d.k==='move')bad('the capital offered with no better pay',fmMv(z,'kiln').w)}
    /* evenings: every pair, the same pair for four years */
    const K=FMEV.map(e=>e.k),res={};for(let i=0;i<K.length;i++)for(let j=i+1;j<K.length;j++){const m=fresh();m.fmy.n={[K[i]]:4,[K[j]]:4};fmPips(F);n++;/* the week is shared out the way the evenings were: two squares stay open, and an evening of extra shifts is an evening of work */const u=PIPS.reduce((a,[k])=>a+F.wk[k],0),A=pipsAvail(F),sh=K[i]==='shift'||K[j]==='shift'?1:0;if(u!==A-2||A!==10-sh||(fwWeek(F).n.work||0)!==10+sh||PIPS.some(([k])=>F.wk[k]<0))bad('the evenings do not add up to the free time there is',`${K[i]}+${K[j]} ${JSON.stringify(F.pips)} of ${A}`);(res[JSON.stringify(F.pips)]??=[]).push(K[i]+'+'+K[j])}
    if(Object.keys(res).length<9)bad('different evenings lead to the same life',JSON.stringify(res));
    {const m=fresh(),g=4*46*NMW(m.age),net=g*(1-UK.rb-UK.niR);if(Math.abs(fmShift(m)-net)>25)bad('extra shifts do not pay the minimum wage after tax',`${fmShift(m)} against ${net}`)}
    /* who is asked, clicking through the real cards */
    const tick=ms=>new Promise(z=>setTimeout(z,ms)),run=async(o,picks)=>{const m=fresh(o),c0=m.cash;let q=0,done=0;const y=fmYear(F);if(!y)return null;y.then(()=>{done=1});for(let i=0;i<60&&!done;i++){await tick(40);const M=document.querySelector('.mo.somo:not(.out)');if(!M)continue;const ev=/Two free evenings/.test(M.innerText);let t=null;if(ev&&M.querySelector('[data-so="go"]').disabled)t=picks.map(k=>M.querySelector(`[data-so="${k}"][aria-pressed="false"]`)).find(x=>x);t=t||M.querySelector('[data-so="go"]')||M.querySelector('[data-so]');if(ev)q=1;t.click()}return{done,q,n:JSON.stringify(m.fmy.n),got:m.cash-c0,pips:{...F.pips}}};
    const W=await run({fsSlip:20},['mum','shift']);if(!W||!W.done||!W.q||W.n!=='{"mum":1,"shift":1}'||W.got!==fmShift(F.m))bad('a worker\'s evenings',JSON.stringify(W));
    const U=await run({study:2,uni:{n:1,hrs:12},jobTBC:1},['ball','class']);if(!U||!U.done||!U.q)bad('a student gets no evenings',JSON.stringify(U));n+=2;
    fresh({hunt:{on:1}});if(fmYear(F))bad('someone looking for work is asked','');
    fresh();S.firstAll=1;if(fmYear(F))bad('"Show me everything" still asks','');S.firstAll=0;const f0=S.first;S.first=0;if(fmYear(F))bad('a returning player is asked','');S.first=f0;window.__audit=1;if(fmYear(F))bad('a robot is asked','');window.__audit=0;
    return{out,n,seen:[...seen],kinds:Object.keys(res).length}});
  r.out.forEach(x=>bad(...x));await b.close();console.log('dilemmas',r.seen.join(' '),'| free-time outcomes',r.kinds);console.log('games',r.n,'/',r.n,'errors',errs);process.exitCode=errs?1:0})();
