// A big pay cut is shown on the answer itself (payCut in 10-turns.js), never only in a tooltip. Fails when:
//  - an answer on any event card takes a tenth or more off this year's pay (the plan's own budget, before and after) and the words on the answer don't give both figures;
//  - an answer shows a pay cut that isn't there;
//  - looking at the answers changes the life;
//  - the caring answers on "Can't live alone" don't show the pay the plan then shows, or don't fit a phone.
// Usage (repo root): node tools/pay-shown-check.js   (HTML=... for another build, SAY=1 lists the answers, SHOT=folder saves pictures)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
(async()=>{const b=await chromium.launch(),dev=process.env.WIDE?{viewport:{width:1280,height:850}}:devices['iPhone 13'],c=await b.newContext({...dev,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{const out=[],no=(k,x)=>out.push([k,x??'']),seen={};let n=0;
    const words=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent},snap=o=>JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v);
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();document.querySelectorAll('.mo').forEach(e=>e.remove());
    const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;S.gens=3;S.y=1;
    const life=(age,tr,lvl,o)=>{const m=F.m=JSON.parse(base);Object.assign(m,{hunt:null,noJob:0,study:0,forced:false,age,tmp:[],home:220000,chMult:1,pcDue:1,pt:null,kids:[]});setJob(m,tr,lvl);m.cash=60000;F.work='steady';F.human=true;
      if(o)m.crg={on:1,who:'Mum',fs:77,lvl:o,from:age,to:age+9,yrs:1,hi:o,ev:{}};return m};
    const inc=(o,m)=>{const G=JSON.parse(JSON.stringify(F));G.human=false;G.cs=G.cs||{};const a=budget(G).P.inc;o.f(G.m,G);return[a,budget(G).P.inc]};
    /* every card, every answer, in lives that differ in age, pay and caring */
    for(const age of[24,33,48,60])for(const[tr,lvl]of Object.keys(TRACKS).flatMap(t=>[[t,0],[t,2]]))for(const o of[0,1,2]){
      for(const cd of CARDS)for(let i=0;i<cd.c.length;i++){life(age,tr,lvl,o);const m=F.m,q=cd.c[i];let I;
        try{if(cd.ok&&!cd.ok(m)&&cd.id!=='mum')continue;if(q.ok&&!q.ok(m))continue;if(q.gam)continue;I=inc(q,m)}catch(e){continue}
        n++;const s0=snap(F.m),t=words(cardPreview(F,cd,i)),big=I[0]>=1000&&I[1]<=I[0]*.9,want=`Pay: ${C(I[0])} → ${C(I[1])} a year`;
        if(snap(F.m)!==s0)no('looking at an answer changed the life',cd.id);
        if(big){seen[cd.id+': '+q.l]=want;if(!t.includes(want))no('a big pay cut is not on the answer',`${cd.id} "${q.l}" ${want} | shows: ${t}`)}
        else if(/Pay: /.test(t)&&!(I[1]<=I[0]*.905))no('shows a cut that is not there',`${cd.id} "${q.l}" ${t}`)}}
    if(!seen['mum: Move them in and care for them']||!seen['mum: Care for them, and keep working'])no('the caring answers were not tried');
    /* the card on screen, then the plan's own figure after choosing */
    const card=CARDS.find(x=>x.id==='mum');for(const[i,l]of[[0,2],[2,1]]){life(48,'tech',3,0);const t=words(cardPreview(F,card,i));card.c[i].f(F.m,F);if(F.m.crg.lvl!==l)no('caring hours changed',l);const w=budget(F).P.inc;if(!t.includes('→ '+C(w)+' a year'))no('the plan shows another pay',`${t} | ${C(w)}`)}
    life(48,'tech',3,0);F.m.crg=null;F.moq=[];F.card='mum';S.phase='card';document.querySelectorAll('.mo').forEach(e=>e.remove());render();
    return{out,n,seen}});
  r.out.forEach(x=>bad(...x));await p.waitForTimeout(300);
  const L=await p.evaluate(()=>[...document.querySelectorAll('.opt button[data-c]')].map(b=>{b.scrollIntoView({block:'center'});const q=b.getBoundingClientRect();return{t:b.innerText,ok:q.left>=0&&q.right<=screen.width+1&&b.scrollWidth<=b.clientWidth+1}}));
  if(L.filter(x=>/Pay: /.test(x.t)).length!==2)bad('the card on screen should show two pay cuts',JSON.stringify(L));L.filter(x=>!x.ok).forEach(x=>bad('an answer does not fit the screen',x.t));
  if(process.env.SHOT){await p.locator('.opt').last().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(process.env.SHOT,`pay-${process.env.WIDE?'wide':'phone'}.png`)})}
  if(process.env.SAY)console.log(r.seen,L);
  await b.close();console.log(`${r.n} answers looked at, ${Object.keys(r.seen).length} kinds cut pay by a tenth or more\ngames ${r.n} / ${r.n} errors ${errs}`);process.exit(errs?1:0)})();
