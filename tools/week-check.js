// The week on the fridge (js/48-week.js): what the calendar shows is what the engine counts, in every kind of life.
// Built worst cases, not random draws: every work choice x children x caring x promises x activities, then taps on the real plan at three widths.
const path=require('path'),{chromium}=require('playwright');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,runs=0;const seen={},bad=(k,x)=>{errs++;if((seen[k]=(seen[k]||0)+1)<4)console.log(`ERR ${k} | ${x}`)};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(400);
  const r=await p.evaluate(async()=>{const out=[],bad=(k,x)=>out.push([k,String(x)]);let n=0;window.__audit=1;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();S.firstAll=1;
    const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m),K=PIPS.map(([k])=>k),sum=()=>K.reduce((a,k)=>a+F.wk[k],0);
    const kid=(m,a)=>({fs:7+m.kids.length*31,name:'Kit'+m.kids.length,born:m.age-a});
    const fresh=(o={},age=40,ages=[])=>{F.m=JSON.parse(base);const m=F.m;m.age=age;m.hunt=null;m.noJob=0;m.study=0;m.uni=null;m.jobTBC=0;setJob(m,'office',0);m.kids=[];ages.forEach(a=>m.kids.push(kid(m,a)));m.crg=null;m.cmt=[];m.prom=[];F.work='steady';F.acts={};F.dec={};F.wk=fwDef();F.fwp={};F.fwGave=null;F.pips=null;Object.assign(m,o);trimPips(F);return m};
    const care=l=>({crg:{on:1,lvl:l,who:'Mum',h:20,y:3}});
    const ok=tag=>{n++;const W=fwWeek(F),L=fwLay(F),used=W.g.filter(k=>k).length;
      if(W.g.length!==21||used+W.free!==21)bad('the week is not 21 squares',`${tag} ${used}+${W.free}`);
      if(K.some(k=>!(F.wk[k]>=0)||F.wk[k]%1))bad('a part square or less than none',`${tag} ${JSON.stringify(F.wk)}`);
      if(sum()+fwActN(F)>W.free)bad('more given away than there is',`${tag} ${sum()}+${fwActN(F)} of ${W.free}`);
      const open=L.g.filter(k=>!k).length;if(open!==W.free-sum()-fwActN(F)||open!==F.fwN.open)bad('the picture and the engine disagree on open squares',`${tag} ${open} ${F.fwN.open}`);
      for(const k of K)if(L.g.filter(x=>x===k).length!==F.wk[k])bad('time given but not drawn',`${tag} ${k}`);
      fwActs(F).forEach(x=>{if(L.g.filter(y=>y===x.k).length!==x.t)bad('an activity is not on the calendar for its hours',`${tag} ${x.k}`)});
      const own=k=>{const n=F.wk[k]+fwActs(F).filter(x=>x.w===k).reduce((a,x)=>a+x.t,0);if(fwSq(F,k)!==n)bad('the recap would name other hours',`${tag} ${k} ${fwSq(F,k)} ${n}`);/* the first four count in full, the rest for half */return(n>4?4+(n-4)/2:n)*FWP};for(const k of K)if(Math.abs(F.pips[k]-own(k))>.011)bad('the slices read other hours than the week shows',`${tag} ${k} ${F.pips[k]} ${own(k)}`);
      const h=fwHTML(F);if(/undefined|NaN|\[object/.test(h))bad('broken words',tag+' '+(h.match(/.{40}(undefined|NaN|\[object).{20}/)||[''])[0]);return W};
    /* what ordinary weeks come to */
    const want=(t,o,age,ages,work,free)=>{fresh(o,age,ages);F.work=work;trimPips(F);const W=ok(t);if(W.free!==free)bad('an ordinary week has moved',`${t}: ${W.free} free squares, expected ${free} ${JSON.stringify(W.n)}`)};
    want('full time',{},30,[],'steady',10);want('easy-going',{},30,[],'easy',12);want('part-time',{},30,[],'part',14);want('long hours',{},30,[],'hustle',7);want('retired',{},70,[],'stop',15);want('course',{study:2},19,[],'steady',10);want('looking for work',{noJob:2},30,[],'steady',10);
    /* each duty takes its hours, and more of it never frees any */
    {const f=(o,a=[],w='steady')=>{fresh(o,40,a);F.work=w;trimPips(F);return ok('duty').free},z=f({});
      if(!(f({},[8])<z&&f({},[2])<f({},[8])))bad('children cost no time',`${z} ${f({},[8])} ${f({},[2])}`);let last=z,lw=-99;for(const l of[0,1,2,3]){const c=f(care(l));/* heavier caring takes the paid hours first, as it does the pay */const W=fwWeek(F).n,o=(W.work||0)*-1+(W.care||0);if(c>last||c>=z||!(o>lw))bad('more caring, no less of a week',`level ${l}: ${c} free after ${last}, ${JSON.stringify(W)}`);last=c;lw=o}
      if(f({cmt:[{k:'book',t:1,a0:35,a1:50,why:'the book'}]})!==z-2)bad('a promise of time takes no time','');
      const m=fresh();F.acts.clean=1;trimPips(F);if(fwWeek(F).free!==z+1)bad('a cleaner gives nothing back',fwWeek(F).free);if(actMoney(F,wage(m)).c<3000)bad('a cleaner is free','')}
    /* every combination that can crowd a week */
    const T=ACTS.filter(x=>x.t||x.bk).map(x=>x.k);
    for(const work of Object.keys(WM))for(const ages of[[],[0],[2,4],[1,3,6],[5,8,11],[17]])for(const l of[-1,0,1,2,3])for(const c of[0,1,2])for(const a of[[],['gym','cook'],T]){
      fresh({...(l<0?{}:care(l)),cmt:c?Array.from({length:c},(_,i)=>({k:i?'band':'book',t:1,a0:35,a1:50,why:'x'})):[],grand:{name:'Bo'},hd:0},52,ages);F.work=work;a.forEach(k=>F.acts[k]=1);F.wk={h:9,r:9,f:9,l:9};trimPips(F);ok(`${work} kids ${ages} care ${l} promises ${c} acts ${a.length}`)}
    for(const o of[{study:3},{study:2,uni:{n:1,hrs:20}},{noJob:3},{forced:1},{sickNJ:2}])for(const age of[18,40,67,68,90]){fresh(o,age,age>30&&age<60?[3]:[]);if(o.forced)F.work='stop';trimPips(F);ok(JSON.stringify(o)+age)}
    /* time pays: more of a kind of time is never worse for its own slice, and a crowded week and an empty one both cost */
    {const S0=(w,o={},work='steady')=>{const m=fresh(o,45);F.work=work;F.wk={h:0,r:0,f:0,l:0,...w};F.cs=newCS(m);m.lv={h:50,r:50,p:50,f:50};F.cs.lv0={...m.lv};F.cs.fun=0;trimPips(F);slices(F);return{...m.lv}};
      const z=S0({});for(const[k,s]of[['h','h'],['r','r'],['l','p']])if(!(S0({[k]:4})[s]>z[s]+2))bad('hours given change nothing',`${k} ${z[s]} ${S0({[k]:4})[s]}`);
      const fun=[0,2,4,6].map(f=>S0({f})[`f`]);if(!(fun[3]>fun[0]))bad('time for fun is no fun',fun);
      const worn=[];{const m=fresh({...care(3),cmt:[{k:'book',t:1,a0:35,a1:50,why:'x'}]},45,[1]);F.work='steady';trimPips(F);if(F.fwN.free<4){F.cs=newCS(m);F.cs.lv0={...m.lv};const d=slices(F);if(!d.fx.h.some(x=>x[1]==='No time to rest'))bad('no free time and nobody is tired','')}else bad('round-the-clock care, a baby and a promise leave free time',F.fwN.free)}
      {const m=fresh({},70);F.work='stop';F.wk={h:0,r:0,f:0,l:0};trimPips(F);F.cs=newCS(m);F.cs.lv0={...m.lv};const d=slices(F);if(!d.fx.f.some(x=>x[1]==='Long empty days'))bad('an empty week costs nothing','')}}
    /* a save from before the week: the same balance of time, never more than there is */
    for(const q of[{h:1,r:1,f:1,l:1},{h:0,r:0,f:4,l:0},{h:2,r:2,f:2,l:2},{h:0,r:0,f:0,l:0}]){fresh();delete F.wk;delete F.fwp;delete F.fwN;F.pips={...q};trimPips(F);ok('old save '+JSON.stringify(q));for(const a of K)for(const c of K)if(q[a]>q[c]&&F.wk[a]<=F.wk[c])bad('an old save changed what mattered',JSON.stringify([q,F.wk]))}
    /* computer families fit too */
    for(const B of S.fam.filter(f=>!f.human)){if(sumB(B)>fwWeek(B).free)bad('a computer family gives away more than it has',B.id)}function sumB(B){return K.reduce((a,k)=>a+(B.wk[k]||0),0)+fwActN(B)}
    /* a thousand taps, in character with nobody: nothing lost, nothing doubled */
    {fresh({},52,[9]);F.acts={};trimPips(F);let u=11;const rnd=k=>(u=(u*1103515245+12345)%2147483648)%k;const A=ACTS.filter(x=>x.t);for(let i=0;i<1000;i++){const z=rnd(3),bf=JSON.stringify([F.wk,F.acts]),W0=F.fwN.open;const say=fwTap(F,z===0?{q:(()=>{const L=fwWeek(F).g.map((k,i)=>k?-1:i).filter(i=>i>=0);return L[rnd(L.length)]})()}:z===1?{t:K[rnd(4)]}:{a:A[rnd(A.length)].k});ok('tap '+i);if(z&&!say&&JSON.stringify([F.wk,F.acts])===bf)bad('a tap that does nothing and says nothing','')}}
    /* the tap lands where it was aimed */
    {fresh();const i=fwLay(F).g.findIndex(k=>!k);fwTap(F,{q:i});fwTap(F,{t:'r'});if(fwLay(F).g[i]!=='r')bad('the chosen square was not used',fwLay(F).g[i])}
    F.m=JSON.parse(base);F.wk=fwDef();F.fwp={};F.acts={};F.work='steady';F.dec={};trimPips(F);return{out,n}});
  r.out.forEach(x=>bad(...x));runs+=r.n;
  /* the real plan, at a computer's width, an iPhone and the narrow column of the new turn screen */
  await p.evaluate(()=>{window.__audit=0;S.firstAll=1;S.first=0;S.phase='plan';const F=ME(),m=F.m;m.hunt=null;m.noJob=0;setJob(m,'office',0);m.age=36;F.card=null;m.kids=[{fs:9,name:'Kit',born:34}];S.unl&&Object.keys(S.unl);render()});
  for(const w of[1280,390,346]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);const q=await p.evaluate(()=>{const c=document.querySelector('.fw');if(!c)return null;c.scrollIntoView();const R=c.getBoundingClientRect(),o=[];c.querySelectorAll('button,.fwq,h3,p,small').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.left<R.left-1||r.right>R.right+1))o.push(e.className||e.tagName)});return{o,sec:!!c.closest('.esi-time'),sq:c.querySelectorAll('.fwq').length,h3:c.querySelector('h3').innerText,over:document.documentElement.scrollWidth-innerWidth,min:Math.min(...[...c.querySelectorAll('button.fwq')].map(e=>Math.min(e.offsetWidth,e.offsetHeight)))}});runs++;
    if(!q){bad('no week on the plan',w);continue}if(!q.sec)bad('the week left the Time section',w);if(q.sq!==21)bad('not 21 squares drawn',`${w}: ${q.sq}`);if(q.o.length||q.over>1)bad('the week runs over its edge',`${w}: ${q.o} ${q.over}`);if(q.min<34)bad('a square too small to tap',`${w}: ${q.min}px`)}
  const tap=async(sel,t)=>{runs++;const h0=await p.locator('.fw h3').innerText();await p.evaluate(s=>document.querySelector('.fw '+s).click(),sel);/* not a mouse click: Mira may have come in to talk */const h1=await p.locator('.fw h3').innerText();if(t(h0,h1)===false)bad('a tap on the plan did not land',`${sel}: ${h0} -> ${h1}`)},N=h=>+(h.match(/: (\d+) square/)||[0,0])[1];
  await tap('.fwq.on',(a,c)=>N(c)===N(a)+1);await tap('.fwq.on',(a,c)=>N(c)===N(a)+1);await tap('[data-fwt="r"]',(a,c)=>N(c)===N(a)-1);await tap('[data-fwa="gym"]',(a,c)=>N(c)===N(a)-1);await tap('[data-w="part"]',(a,c)=>N(c)>N(a));await tap('[data-w="steady"]',()=>true);
  await b.close();Object.entries(seen).forEach(([k,c])=>c>3&&console.log(`  (${c} times) ${k}`));console.log('games',runs,'/',runs,'errors',errs);process.exitCode=errs?1:0})();
