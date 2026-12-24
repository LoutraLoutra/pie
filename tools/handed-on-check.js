// The tattoo, the harbour wall and the half-built boat (prototype/js/41-handed-on.js). Real pages on a phone; plays every answer in all three stories through three lives. Fails when:
//  - a family that fetched its coats gets a second thing to hand on, a family gets two, or a life that fits none of them is given one early;
//  - a scene doesn't come when its moment does, comes twice, or lands on two other big scenes (the day a parent dies and the week the job goes may be the third);
//  - an answer isn't kept, or two answers lead to the same scene now or in a later life;
//  - money moves by anything but what the card or button says, or a slice or the pie moves at all;
//  - a scene is on screen with somebody who has died, or the audits or a computer family are asked;
//  - a card is taller than the phone, over 90 words, broken, or uses the word tradition.
// Usage (repo root): node tools/handed-on-check.js   (HTML=... for another build, SHOTS=folder to keep pictures, ONLY=tat|wall|boat)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS,ONLY=process.env.ONLY||'';
let errs=0,n=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,50)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async([SH,ONLY])=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set();let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;
    const fit=(m,age,o={})=>{Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,hf:null,en:null,age,...o});F.cs=newCS(m);F.moq=[];S.y=1;return m};
    const set=(age,o={})=>{S.ch=0;const m=F.m=JSON.parse(base);fit(m,age,{once:null,onP:null,pt:null,friend:null,home:0,jar:undefined,anc:[],kids:[],orphan:false,reg:'bright',dr:[],drDo:{},onOff:0,onOut:0,...o});setJob(m,'office',1);for(const[k]of POTS)m[k]=0;m.cash=9000;m.lv={h:50,r:50,p:50,f:50};F.work='steady';F.nc={coat:0};F.hl=undefined;F.jr={};S.log=[];onPals(m);return m};
    const lv=m=>JSON.stringify(m.lv)+(m.fb||0),own=m=>POTS.reduce((s,[k])=>s+(m[k]||0),0)-Object.values(m.d).reduce((s,v)=>s+v,0),pie=()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg');drawPie(v,slicePts(F.m),true);return v.innerHTML};
    /* play what is on screen until pr is over. a = which answer for each question in turn, moved = what the money should change by */
    const play=async(w,go,a=[],moved=0)=>{const L0=lv(F.m),M0=own(F.m),P0=moved?'':pie(),pr=go();if(!pr){no('a scene that never comes',w);return''}let on=1,all='',q=0;pr.then(()=>on=0);for(let i=0;i<80&&on;i++){await tick(SH?60:12);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';if(M.classList.contains('fmmo')){
        if(c.getBoundingClientRect().height>innerHeight||c.scrollHeight>c.clientHeight+1)no('taller than the phone',`${w}: ${H} ${Math.round(c.scrollHeight)}`);if(t.split(/\s+/).length>90)no('over 90 words',`${w}: ${H} ${t.split(/\s+/).length}`);M.querySelectorAll('button').forEach(b=>{if(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)no('a button too small for its words',b.innerText)})}
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);if(/tradition/i.test(t))no('it is called a tradition',t);const key=H+t.replace(/\d+/g,'');if(SH&&!seen.has(key)){seen.add(key);await tick(420);await snap(w+' '+H)}
        const b=L.length?L[a[q++]??0]:M.querySelector('.go');if(!b){no('an answer that is not there',w+' '+a);break}b.click()}
      if(on)no('a scene never ends',w);if(lv(F.m)!==L0)no('a scene moves a slice',w);if(Math.abs(own(F.m)-M0-moved)>1)no('money moves by something the card does not say',`${w}: ${Math.round(own(F.m)-M0)} not ${moved}`);if(P0&&pie()!==P0)no('a scene changes the pie',w);return all};
    /* the scene `id` is due now and nothing else is; then it plays, and doesn't come again next year */
    const due=async(w,id,a,moved)=>{w+=' '+id;const m=F.m,d=hlDue(F);if(d!==id){no('the wrong scene is due',`${w}: ${d}`);return''}
      if(!HLNOW.includes(id)){m.onN=[m.age-1,m.age-2];if(hlDue(F))no('lands on two other big scenes',w);m.onN=[]}
      const t=await play(w,()=>hlYear(F),a,moved);if(!m.onN.includes(m.age))no('not counted as a big scene',w);const x=m.age;fit(m,x+1);if(hlDue(F)===id)no('the same scene twice',w);fit(m,x);return t};
    const kid=(m,age,o={})=>({name:'Juniper',fs:52141,born:m.age-age,tie:60,mem:[],...o});
    const PT={on:true,name:'Odile',fs:771,off:2,met:20,job:'Nurse',inc:2e4,m:60,lv:{p:50}};
    const hand=()=>{const m=F.m;if(m.kids[0]){m.kids[0].tie=60;m.kids[0].mem??=[]}m.age=m.dAge=80;const row={F,m,N:1,net:5000,trig:[],g7:0};mkHeir(F,m,row,99);S.ch+=CPA;const h=F.m;h.hunt=null;h.cash=9000;return h};
    const differ=(all,L)=>{for(const[a,b]of L)if(all[a]===undefined||all[a]===all[b])no('two answers, one scene',a+' '+b)};
    /* the first baby, through the real plan */
    const born=async(w)=>{const m=F.m,k0=m.kids.length;(F.dec??={}).baby=1;S.log=[];F.cs=newCS(m);applyDec(F);F.dec.baby=0;F.moq=F.moq.filter(o=>o.k==='birth');const t=await play(w,()=>drainMo(F),[2]);if(m.kids[k0].nk)m.kids[k0].nk.t='a';return t};

    if(!ONLY||ONLY==='tat'){const all={},keep=(k,v)=>{all[k]??=v};
      for(const[t,first]of[[1,[0]],[1,[1,0]],[0,[1,1]]])for(const w2 of[0,1])for(const b of[0,1,2]){const w=`tattoo ${first} ${w2} ${b}`,m=set(22);m.lv.f=60;keep('t'+first,await due(w,'tat',first));if(F.hl.k!=='tat')no('the tattoo does not start',w);if(F.hl.t!==t)no('the tattoo is not kept',w);
        m.kids=[kid(m,0)];fit(m,29);const x=await due(w,'bea',[w2]);all['w'+t+w2]??=x;if(F.hl.w!==['tern','potato'][w2])no('what the child was told is not kept',w);fit(m,34);if(hlDue(F))no('something else turns up',w+hlDue(F));
        const h=hand(),at=h.anc[0].at;fit(h,at);if(hlDue(F))no('the stairs come before the funeral',w);fit(h,at+1);const y=await due(w,'wake',[b]);if(!/funeral/.test(y))no('the wrong heading',y);all['b'+t+b]??=y;
        h.kids=[kid(h,3)];const j=hand();fit(j,23);const g=await due(w,'milo');all['m'+t+w2+b]??=g;if(!/sixth|chips|photo|wall/i.test(g))no('the third life says nothing',w)}
      differ(all,[['t0','t1,0'],['t1,0','t1,1'],['w10','w11'],['w00','w01'],['w10','w00'],['b10','b11'],['b11','b12'],['b12','b02'],['m100','m110'],['m100','m101'],['m101','m102'],['m102','m002'],['m001','m011']])}

    if(!ONLY||ONLY==='wall'){const all={};
      for(const j of[0,1])for(const h1 of[0,1])for(const two of[0,1]){const w=`wall ${j} ${h1} ${two}`,m=set(28,{pt:{...PT}});const a=await born(w);if(!/bigger bag/.test(a)||F.hl.k!=='wall')no('the first baby is not told on the wall',w);if(/bigger bag/.test(await born(w+' second')))no('the wall comes twice',w);
        fit(m,41,{onOff:41});const x=await due(w,'job',[j]);all['j'+j]??=x;if(F.hl.j!==1-j)no('the job answer is not kept',w);if(!m.onOut)no('the friend tells the same news again',w);if(!/week|months/.test(x)&&!j)no('no word on how long the jar lasts',x);
        fit(m,58);const c=await due(w,'call');if(!/two ferries/.test(c))no('the child never rings',w);m.pt.on=0;m.pt.end='death';m.pt.endAge=70;m.partner=0;fit(m,71);const s=await due(w,'alone',[two]);all['s'+two]??=s;if(/\bdied in May\b/.test(s)===false)no('nobody says who died',w);fit(m,78);if(hlDue(F))no('something else turns up',w);
        const h=hand(),at=h.anc[0].at;for(const[who,ks,pt]of[['child',[kid(h,8)],null],['grown child',[kid(h,17)],null],['partner',[],{...PT,name:'Tibor',fs:880}]]){const d=JSON.stringify(F.hl.d);fit(h,at,{kids:ks.map(k=>({...k,born:at-(who==='child'?8:17)})),pt});h.onN=[at-1,at-2];if(hlDue(F)!=='kit')no('the day it happened has to wait its turn',w+who);h.onN=[];const y=await due(w+' '+who,'kit',[h1]);all['h'+h1+who]??=y;if(F.hl.h!==1-h1)no('the place is not kept',w);if(who!=='partner')F.hl.d=JSON.parse(d)}
        h.kids=[kid(h,20)];h.pt=null;const g=hand();fit(g,29,{pt:{...PT,name:'Tibor',fs:880,met:25}});const y=await born(w+' third');all['n'+h1]??=y;if(!/bigger bag/.test(y))no('the first words never come back',w)}
      differ(all,[['j0','j1'],['s0','s1'],['h0child','h1child'],['h0child','h0grown child'],['h0partner','h1partner'],['n0','n1']])}

    if(!ONLY||ONLY==='boat'){const all={},keep=(k,v)=>{all[k]??=v},c9=900;
      for(const p of[0,1,2])for(const e of[0,1,2]){const w=`boat ${p} ${e}`,m=set(34,{dr:[{id:'boat',at:null,gone:0}]});await due(w,'shed',[],-c9);if(F.hl.k!=='boat')no('the boat is not kept',w);m.kids=[kid(m,0)];
        if(p<2){fit(m,41);keep('p'+p,await due(w,'pencil',[p]));if(F.hl.p!==1-p)no('the pencil is not kept',w)}fit(m,55);const s=await due(w,'stop');if(!/just always thought/.test(s))no('no note',w);
        const h=hand();h.cash=9000;fit(h,h.anc[0].at+1);const G=h.age,c=[-hlCost(1400),hlCost(300),0][e],f=await due(w,'find',[e],c);all['e'+p+e]??=f;if(F.hl.e!==['fin','sell','leave'][e])no('what happened to the boat is not kept',w);
        fit(h,G+1);if(hlDue(F))no('the paint dries too fast',w);fit(h,G+3);if(e<2)keep('a'+p+e,await due(w,'after'));else if(hlDue(F))no('the bikes move themselves',w);
        h.kids=[kid(h,20)];const j=hand();fit(j,26);if(e===1){const x=j.anc[0].at;j.anc[0].at=20;if(hlDue(F))no('a phone call to somebody who has died',w);j.anc[0].at=x}keep('q'+p+e,await due(w,'jonah'))}
      differ(all,[['p0','p1'],['e00','e10'],['e10','e20'],['e00','e01'],['e01','e02'],['a00','a01'],['a00','a10'],['q00','q01'],['q01','q02'],['q00','q10']]);
      /* no money for it: the button isn't there, and nothing goes on the card */
      {const m=set(34,{dr:[{id:'boat',at:null,gone:0}]});m.cash=1500;if(hlDue(F))no('a boat nobody can afford','');m.cash=9000;await due('poor','shed',[],-c9);m.kids=[kid(m,20)];const h=hand();for(const[k]of POTS)h[k]=0;h.cash=900;h.idx=0;fit(h,h.anc[0].at+1);if(/Finish it/.test(await due('poor','find',[0],hlCost(300))))no('an answer nobody can pay for','')}
      {const m=set(34,{dr:[{id:'boat',at:20,gone:0}],drDo:{boat:20}});if(hlDue(F))no('somebody with a boat builds one','')}}

    /* who gets what, and who gets nothing */
    {const quiet=(w)=>{const d=hlDue(F);if(d)no('a scene out of nowhere',w+': '+d)};
      const m=set(22);m.lv.f=60;F.nc={coat:1};quiet('coats');for(const a of[28,34,41])fit(m,a),quiet('coats '+a);F.nc={coat:0};
      fit(m,22);m.lv.f=60;F.nc={};quiet('before the supper has come up');F.nc={coat:0};m.lv.f=45;quiet('no fun yet');fit(m,34);quiet('thirty-four, no boat');fit(m,41);if(hlDue(F)!=='tat')no('a life with nothing else never gets one',hlDue(F));
      m.friend=m.onP[0].n+'x';if(hlDue(F)!=='shed')no('somebody whose friend has gone gets nothing',hlDue(F));m.drDo={boat:30};quiet('no friend, and a boat already');
      set(35,{pt:{...PT}});F.m.onOff=35;if(hlDue(F)!=='job')no('a couple whose first news is a lost job never gets the wall',hlDue(F));await due('job first','job',[0]);if(F.hl.k!=='wall')no('the wall is not kept','job first');
      const B=S.fam.find(f=>!f.human);if(B&&hlYear(B))no('a computer family is asked','');window.__audit=1;set(22);F.m.lv.f=60;if(hlYear(F))no('the audits are asked','');window.__audit=0;
      const k=set(28,{pt:{...PT}});F.nc={coat:1};if(/bigger bag/.test(await born('coats and a baby')))no('a family with the coats gets the wall too','')}
    return{out,n}},[!!SH,ONLY]);
  r.out.forEach(x=>bad(...x));n+=r.n;await b.close();console.log('games',n,'/',n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
