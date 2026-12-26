// Sol's hat (prototype/js/63-sols-hat.js): a yellow hat bought instead of a boat, through three lives and every answer, with real handovers. A real page on a phone. Fails when:
//  - a scene doesn't come when its moment does, comes twice, or lands in a crowded year; a family gets the hat and something else from js/41, or the rhyme's families get the hat;
//  - money moves by anything but what the card says: 4 for the hat, 18 for the hour, the boat at the dream's own price and upkeep, the gift arriving whole in the child's own life;
//  - an answer isn't kept, or a later life tells it wrong: a harbour pass for a boat nobody bought, a partner at the funeral who has died, the wrong name for who wore it;
//  - a slice moves, except through the dream and the deposit help, which move what the plan's own buttons move;
//  - a card is over 90 words, taller than the phone, broken, or says what the hat stands for.
// Usage (repo root): node tools/sols-hat-check.js   (HTML=... for another build, SHOTS=folder to keep pictures, TXT=file for the words)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,70)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set(),txt=[];let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;S.gens=3;S.firstAll=1;
    /* a face for each side of the toss */
    const face=(odd,hat)=>{for(let f=5000+odd;;f+=2)if((hlToss(f)==='hat')===hat)return f};
    const fit=(m,age,o={})=>{Object.assign(m,{hunt:null,noJob:0,jobTBC:0,study:0,uni:null,onN:[],nmN:[],onLast:0,forced:false,eol:null,sch2:1,hf:null,en:null,homeless:0,crg:null,cp:null,age,...o});if(F.work==='stop')F.work='steady';m.kids.forEach(k=>{if(k.nk)k.nk.t='a'});F.cs=newCS(m);F.moq=[];S.y=1;return m};
    const purse=(m,cash)=>{for(const[k]of POTS){m[k]=0;m.basis[k]=0}m.cash=m.basis.cash=cash;m.d.card=0};
    const set=(odd,o={})=>{S.ch=0;const m=F.m=JSON.parse(base);fit(m,28,{fs:face(odd,true),once:null,onP:null,pt:null,friend:null,home:0,jar:undefined,anc:[],kids:[],grand:null,sibs:[],orphan:false,child:true,reg:'bright',dr:[{id:'boat',at:null,gone:0}],drDo:{},gl:[],g7:[],dep:0,...o});setJob(m,'office',1);purse(m,3000);m.lv={h:55,r:55,p:55,f:55};F.nc={coat:1,gone:1};F.hl=undefined;F.jr={};S.log=[];onPals(m);return m};
    const kid=(m,age,o={})=>({name:'Juniper',fs:52141,born:m.age-age,tie:60,tieN:1,mem:[],...o}),PT=m=>({on:true,name:'Odile',fs:771+(m.fs%2?1:0),off:2,met:22,job:'Nurse',inc:2e4,m:60,bond:70,lv:{h:60,r:60,p:50,f:50}});
    const own=m=>POTS.reduce((s,[k])=>s+(m[k]||0),0)-Object.values(m.d).reduce((s,v)=>s+v,0),lv=m=>JSON.stringify(m.lv);
    const play=async(w,pr,left=[])=>{let on=1,all='';left=[...left];pr.then(()=>on=0);
      for(let i=0;i<300&&on;i++){await tick(4);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';
        const words=[c.querySelector('h2').innerText,...[...c.querySelectorAll('.fmp p,.fmdl')].map(x=>x.innerText)].join(' ').split(/\s+/).length;if(words>90)no('too many words',`${w}: ${H} ${words}`);if(c.scrollHeight>c.clientHeight+1||c.scrollHeight>innerHeight)no('taller than the phone',`${w}: ${H} ${c.scrollHeight}`);
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);if(/tradition|stands for|dream|symbol|heirloom/i.test(t))no('a card explains the hat',`${w}: ${H}`);if(/\b(\w+) \1\b(?!”)|\.\.|“”|  \w| ,/.test(c.querySelector('.fmp').innerText.replace(/\n+/g,' ')))no('a slip in the words',`${w}: ${H} ${c.querySelector('.fmp').innerText}`);
        const key=H+t.replace(/◕[\d,]+/g,'');if(!seen.has(key)){seen.add(key);txt.push('## '+w+' | '+t);if(SH){await tick(420);await snap(w+' '+H)}}
        if(L.length){const T=L.map(x=>x.querySelector('span').firstChild.textContent),j=T.findIndex(x=>x.startsWith(left[0]));if(j<0)no('an answer was never offered',`${w}: ${left[0]} in ${T}`);left.shift();L[Math.max(0,j)].click()}else M.querySelector('.go').click()}
      if(on)no('a scene never ends',w);if(left.length)no('no question came',`${w}: ${left}`);return all};
    /* the scene is due now, waits in a crowded year (unless late), moves exactly that much money, and isn't due again */
    const run=async(w,id,a,o={})=>{w+=' '+id;const m=F.m;if(htDue(F)!==id){no('the wrong scene is due',`${w}: ${htDue(F)}`);return''}m.onN=[m.age-1,m.age-2,m.age-3];if(htDue(F))no('it comes in a crowded year',w);m.onN=[m.age-1,m.age-2];if(!!htDue(F)!==!!o.late)no('the wrong thing waits its turn',w);m.onN=[];
      const M0=own(m),L0=lv(m),t=await play(w,htYear(F),a);if(Math.abs(own(m)-M0-(o.moved||0))>1)no('money moves by something the card does not say',`${w}: ${Math.round(own(m)-M0)}, not ${o.moved||0}`);if(!o.lv&&lv(m)!==L0)no('a slice moves',w);if(!m.onN.includes(m.age))no('not counted as a big scene',w);const x=m.age;fit(m,x+1);if(htDue(F)===id)no('the same scene twice',w);fit(m,x);return t};
    const hand=(o={})=>{const m=F.m;m.age=m.dAge=74;const row={F,m,N:1,net:5000,trig:[],g7:0};mkHeir(F,m,row,99);S.ch+=CPA;const h=F.m;purse(h,9000);h.lv={h:55,r:55,p:55,f:55};return h};
    const B=DR.boat.c;
    /* the first life; way: boat, gift, no, poor, plan (the boat bought from the plan) or none (a life with no time for it) */
    const first=async(w,odd,way,{pt=1,leak=0,school=0,buy=0}={})=>{const m=set(odd);if(pt)m.pt=PT(m);const a=await run(w,'buy',[['Just buy','Say I'][buy]],{moved:buy?0:-4});if(F.hl.k!=='hat'||!htThing(m))no('the hat never gets home',w);if(!/very yellow/.test(a))no('nobody says how yellow it is',w);
      m.kids=[kid(m,0)];fit(m,33);await run(w,'leak',[['Put the hat under','Put the hat on'][leak]]);fit(m,39);await run(w,'school',[['Give','Wear'][school]]);
      fit(m,way==='poor'?60:55,pt==='gone'?{pt:{...m.pt,on:false,end:'death',endAge:50}}:{});const cost=m.cost,c=hlC;
      if(way==='poor')await run(w,'again',[]);else if(way==='plan'){m.drDo.boat=50;htTick(F,F.hl);if(htDue(F))no('somebody with a boat is offered one',w)}else if(way!=='none'){purse(m,60000);const t=await run(w,'again',[{boat:'Buy',gift:'Give the money',no:'Go home'}[way]],{moved:way==='no'?0:-B,lv:way==='gift'});if(!/27 years ago/.test(t))no('it doesn\'t say how long ago',w)}
      if(way==='boat'&&(m.drDo.boat!==m.age||m.cost!==cost+800||F.hl.e!=='boat'))no('the boat is not the dream\'s own boat',w);if(way==='gift'){const g=m.gl.at(-1);if(!g||g.k!=='dep'||g.a!==B||g.ka!==27||!m.dep||m.g7.at(-1).a!==B)no('the gift is not the plan\'s own deposit help',w)}
      htTick(F,F.hl);return m};
    const WAY=['boat','gift','no','poor','plan','none'],BYE=['On top','On me','Leave it'],NOW=['Take it','Give it','Leave it'],WREN=['“You never','Put it on'];let i=0;
    for(const way of WAY)for(const pt of[1,0,'gone'])for(let v=0;v<3;v++){const odd=i++%2,w=`${way} ${pt} ${v}`;await first(w,odd,way,{pt,leak:v%2,school:(v+i)%2,buy:v===1?1:0});const g=F.hl,h=hand(),at=h.anc[0].at;
      if(way==='gift'){const x=h.pend.find(q=>q.k==='dep');if(!x||x.a!==B||x.age!==27)no('the money never reaches the child, or not all of it',w+' '+JSON.stringify(h.pend))}
      if(htThing(h))no('the hat is in two homes',w);fit(h,at-1);if(htDue(F))no('the funeral comes before the death',w);if(v)h.kids=[kid(h,12,{born:at-12,name:'Tibor',fs:880})];fit(h,at);const t=await run(w,'bye',[BYE[v]],{late:1}),C=odd?'Mum':'Dad',E=odd?'Dad':'Mum';
      if(!new RegExp(`^## ${C} died on Tuesday`).test(t))no('the wrong name for who died',w);if((pt===1)!==new RegExp(`\\b${E}\\b`).test(t))no('the wrong people at the funeral',`${w}: ${E}`);if(/harbour pass/i.test(t)!==['boat','plan'].includes(way))no('the wrong paper in the band',w);if(/◕25,/.test(t))no('the old advert has a new price',w);if(way==='gift'!==/going spare/.test(t))no('the gift is remembered wrongly',w);
      if(way==='boat'&&!/for nineteen years/.test(t)||way==='plan'&&!/for 24 years/.test(t))no('the years in the boat are wrong',w);if(!htThing(h))no('the hat never reaches the next home',w);
      fit(h,at+4);if(htDue(F))no('too soon',w);const a=Math.max(58,at+8);h.kids=v===2?[]:[kid(h,26,{born:a-26,name:'Tibor',fs:880})];h.age=a;const k2=v===2?0:v;fit(h,a);if(way==='no')h.drDo={boat:40};
      const u=await run(w,'now',[NOW[v===2?2:way==='poor'?0:k2]],{moved:(v!==2&&(way==='poor'||!k2))&&way!=='no'?-18:0});if(/Saturday/.test(u)!==['boat','plan'].includes(way))no('the boat is remembered wrongly',w);
      if(way==='no')h.drDo={};if(!h.kids.length)h.kids=[kid(h,26,{born:a-26,name:'Tibor',fs:880})];h.kids[0].adopt=0;const j=hand();j.anc[0].at=v===1?20:60;const given=g.w==='kit';j.kids=v===2?[]:[kid(j,5,{born:31,name:'Bea',fs:4105})];fit(j,v===2?40:36);
      if(!!htThing(j)!==(given||j.anc[0].at<=j.age))no('the hat is in the wrong home',w);const s=await run(w,'wren',[WREN[v%2]]);if(!new RegExp(`my ${odd?'gran\\b':'grandad'}`).test(s))no('the third life has the wrong grandparent',w);if(/leaving/.test(s)!==(!given&&j.anc[0].at>j.age))no('the hat is in the wrong hall',w);if(!htThing(j))no('the hat is left behind',w)}
    /* a farewell that was crowded out */
    {await first('crowded',0,'gift');const h=hand(),at=h.anc[0].at;fit(h,at+2);htTick(F,F.hl);if(F.hl.f!=='hook'||!htThing(h))no('a missed farewell loses the hat','');h.age=Math.max(50,at+9);fit(h,h.age);if(htDue(F)!=='now')no('a missed farewell ends the story',htDue(F))}
    /* who gets it, and who doesn't */
    {const q=(w,f)=>{f();if(htDue(F))no('the hat comes when it should not',w)};set(0);if(htDue(F)!=='buy')no('the plain case never comes','');for(const k of['tat','wall','boat','rhyme'])q('beside '+k,()=>{set(0);F.hl={k,d:{}}});q('the rhyme\'s family',()=>{set(0,{fs:face(0,false)})});q('a boat already',()=>{set(0,{drDo:{boat:24}})});q('enough for the boat',()=>{purse(set(0),B+500)});q('nothing at all',()=>{purse(set(0),10)});q('too old',()=>{fit(set(0),35)});q('no wish for one yet',()=>{set(0,{dr:[]})});set(0,{dr:[]});fit(F.m,30);if(htDue(F)!=='buy')no('nobody else ever fancies a boat','');
      F.hl={k:'hat',d:{}};F.nc={coat:0};for(const a of[22,34,41,55]){fit(F.m,a);if(hlDue(F))no('the hat\'s family gets something else as well',hlDue(F))}{let c=0;for(let f=0;f<4000;f++)c+=hlToss(f*7919)==='hat';if(c<1800||c>2200)no('the toss is not even',c)}
      window.__audit=1;set(0);if(htYear(F))no('the audits are asked','');window.__audit=0;const C=S.fam.find(f=>!f.human);if(C&&htYear(C))no('a computer family is asked','')}
    return{out,n,txt:txt.join('\n')}},!!SH);
  if(process.env.TXT)fs.writeFileSync(process.env.TXT,r.txt);
  const g={};r.out.forEach(([k,x])=>{(g[k]??=[]).push(x)});for(const k in g)bad(k,`${g[k].length} times, e.g. ${[...new Set(g[k])].slice(0,4).join('  //  ')}`);await b.close();console.log('games',r.n,'/',r.n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
