// The baby's name and supper with your coats on (prototype/js/40-names-coats.js). Real pages on a phone; plays every name and both suppers through three lives. Fails when:
//  - the first name the game picked is still anywhere after the player chose another (the birth card, the story, the log), or a baby called after somebody has the wrong face for the name;
//  - a baby can be given the name of somebody living the player knows, or their own name, or two choices are the same;
//  - naming comes twice in a life, or for an adopted child, a computer family or the audits;
//  - what a child was told at nine does not come back when their own baby arrives, or a new name has no scenes of its own;
//  - the supper comes up when it was never answered, or the two answers lead to the same scene; the phone call is not heard again from the other end, or comes after the parent has died;
//  - any of it moves money, a slice or the pie, lands on two other big scenes, or uses the word tradition;
//  - a card is taller than the phone, over 90 words or broken.
// Usage (repo root): node tools/names-coats-check.js   (HTML=... for another build, SHOTS=folder to keep pictures)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0,n=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,50)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set();let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;
    const fit=(m,age,o={})=>{Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,age,...o});F.cs=newCS(m);F.moq=[];S.y=1;return m};
    const set=(age,o={})=>{S.ch=0;const m=F.m=JSON.parse(base);fit(m,age,{once:null,onP:null,hf:null,pt:null,friend:null,home:0,jar:undefined,anc:[],kids:[],orphan:false,...o});setJob(m,'office',1);for(const[k]of POTS)m[k]=0;m.cash=9000;m.lv={h:50,r:50,p:50,f:50};F.work='steady';F.nc=undefined;F.jr={};S.log=[];return m};
    const money=m=>JSON.stringify([POTS.map(([k])=>m[k]),m.d,m.lv,m.fb]),pie=()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg');drawPie(v,slicePts(F.m),true);return v.innerHTML};
    /* play what is on screen until pr is over. a = which answer, by number, for each question in turn */
    const play=async(w,pr,a=[],same=1)=>{if(!pr){no('a scene that never comes',w);return''}const B=money(F.m),P=pie();let on=1,all='',q=0;pr.then(()=>on=0);for(let i=0;i<60&&on;i++){await tick(SH?60:12);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';if(M.classList.contains('fmmo')){
        if(c.getBoundingClientRect().height>innerHeight||c.scrollHeight>c.clientHeight+1)no('taller than the phone',`${w}: ${H} ${Math.round(c.scrollHeight)}`);if(t.split(/\s+/).length>90)no('over 90 words',w+': '+H);M.querySelectorAll('button').forEach(b=>{if(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)no('a button too small for its words',b.innerText)})}
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);if(/tradition/i.test(t))no('it is called a tradition',t);const key=H+t.replace(/\d+/g,'');if(SH&&!seen.has(key)){seen.add(key);await tick(420);await snap(w+' '+H)}
        const b=L.length?L[a[q++]??0]:M.querySelector('.go');if(!b){no('an answer that is not there',w+' '+a);break}b.click()}
      if(on)no('a scene never ends',w);if(same&&money(F.m)!==B)no('a scene moves money or slices',w);if(same&&pie()!==P)no('a scene changes the pie',w);return all};
    /* a birth, through the real plan */
    const born=async(w,a)=>{const m=F.m,k0=m.kids.length;(F.dec??={}).baby=1;S.log=[];F.cs=newCS(m);applyDec(F);F.dec.baby=0;const k=m.kids[k0],was=k.name,left=m.onN.length,t=await play(w,drainMo(F),a);
      const txt=JSON.stringify([F.moq,F.cs.ev,F.cs.cfx,S.log]);if(was!==k.name&&new RegExp('(?<!\\p{L})'+was+'(?!\\p{L})','u').test(txt+t.split('## ').at(-1)))no('the first name is still there',`${was} for ${k.name}: ${w}`);if(!txt.includes(k.name)||!t.includes(k.name+' is born'))no('the new name did not arrive',w);
      if(k.nk&&k.nk.of&&fem(k)!==!!(k.nk.fs%2))no('a face that does not go with the name',k.name);if(k.nk&&m.onN.length!==left+1)no('naming is not counted as a big scene',w);return[k,t]};
    const hand=()=>{const m=F.m;m.kids[0].tie=60;m.kids[0].mem??=[];m.age=m.dAge=80;F.nw=F.nw||[];const row={F,m,N:1,net:5000,trig:[],g7:0};mkHeir(F,m,row,99);S.ch+=CPA;const h=F.m;h.hunt=null;return h};
    const opts=t=>t;
    /* twelve, both ways */
    for(const v of[1,0]){const so={...randomSO({}),name:NAMES.indexOf('Bea'),look:2,luck:4242},t=await play('twelve '+v,soMomCoat(so),[v?0:1]);if(so.coat!==v)no('the answer at twelve is not kept',v);if(v!==+/bright red/.test(t))no('the wrong supper',t);S.lived=1;S.su.so=so;set(25);if(ncCoat(F)!==v)no('the life does not know what happened at twelve',v);S.lived=0;await play('winter',soMomWinter(so))}
    /* three lives: every name, both suppers, both answers at nine */
    const all={};for(const coat of[1,0])for(const nm of[0,1,2])for(const told of[0,1]){const w=`${coat?'coats':'no coats'}, name ${nm}, told ${told}`,m=set(24,{pt:nm===1?{on:true,name:'Odile',fs:771,off:2,job:'Nurse',inc:2e4,m:60,lv:{p:50}}:null});
      const f=await play(w,ncYear(F),[coat?0:1]);if(!/Thirteen years today/.test(f))no('a player who skipped the childhood never sees the supper',w);if(ncOf(F).coat!==coat)no('the supper is not kept',w);if(ncDue(F))no('the supper comes twice',w);
      fit(m,28);const[k,t1]=await born(w,[nm]),who=['gran','grandad','new'][nm];if(k.nk.k!==who)no('the wrong name',`${w} ${k.nk.k}`);if(!/two buses/.test(t1))no('nobody comes to see the baby',w);all['born'+nm]??=t1;
      fit(m,29);const[k2]=await born(w+' second',[]);if(k2.nk)no('the second child is named by hand too',w);
      fit(m,38);const t2=await play(w+' ask',ncYear(F),[told]);if(k.nk.t!=='ab'[told]||!/spellings/i.test(t2))no('the child never asks',w);all['ask'+nm+told]??=t2;
      fit(m,42);const t3=nm===2&&!coat?(F.nc.gone=0,await play(w+' gran',ncYear(F))):await(async()=>{onAdd(m,'elder','Gran',1,told?'no':'yes',{c:'Gran',rg:told});m.once.at(-1).a=30;return play(w+' gone',onYear(F),[],0)})();if(!/February/.test(t3)||coat!==+/a bowl/.test(t3)||coat===+/traffic/.test(t3))no('the wrong night after Gran died',w+t3);if(ncDue(F)==='gran')no('Gran dies twice',w);
      m.onN=[39,41];m.age=53;k.born=28;m.onLast=0;m.onN=[50,52];if(ncDue(F))no('lands on top of two other big scenes',w);fit(m,53);const t4=await play(w+' ring',ncYear(F));if(coat!==+/against the salt/.test(t4)||coat===+/Neither of us hung up/.test(t4))no('the wrong phone call',w);fit(m,60);if(ncDue(F))no('the phone rings twice',w);
      /* the next life */
      const from=m.name,h=hand();if(!h.nk||h.nk.t!=='ab'[told])no('the heir does not know about their name',w);if(h.name!==k.name)no('the wrong heir',w);
      fit(h,F.nc.ring.k,{pt:null});if(h.anc[0].at>h.age){const t5=await play(w+' rung',ncYear(F));if(coat!==+/go down the hall/.test(t5))no('the call sounds different from the other end',w);if(ncDue(F)==='rung')no('the same call twice in a life',w)}else no('the parent is gone too soon for the check',w);
      const nm2=(nm+told)%3;fit(h,30);const[g,t6]=await born(w+' life 2',[nm2]);if(!/It runs in the family|not as hard as it looks|meant to be easier|went straight to sleep|seeing that again|much room left/.test(t6))no('what they were told never comes back',w+t6);if(nm2===0&&g.name!==from)no('not named after the parent the player has just been',g.name);
      fit(h,40);await play(w+' ask 2',ncYear(F),[1-told]);
      const J=h.jar.from.at;fit(h,J+1);const t7=await play(w+' funeral',jrYear(F));if(!/funeral/.test(t7)||coat!==+/Nobody took their coat off/.test(t7))no('the wrong funeral',w+t7);
      /* the last life: the grandchild */
      const j=hand();fit(j,30);await born(w+' life 3',[1]);fit(j,40);await play(w+' ask 3',ncYear(F),[told]);fit(j,j.jar.from.at+1);const t8=await play(w+' funeral 3',jrYear(F));if(coat!==+/very small cousin/.test(t8))no('the third funeral is the same as the second',w);
      j.age=60;j.grand=null;F.moq=[];newGrand(j);j.grand.play=false;const t9=await play(w+' grandchild',drainMo(F)),after=F.nc.ks.includes('after');if(after&&![j.anc[0].name,j.anc[1].name,...j.kids.map(x=>x.name)].includes(j.grand.name)&&!/After nobody/.test(t9))no('a family that hands names down stops',w);if([j.name,...j.kids.map(x=>x.name)].includes(j.grand.name))no('the grandchild has the name of somebody at the table',w);all['grand'+after+F.nc.r]??=t9}
    for(const[a,b]of[['ask00','ask01'],['ask10','ask11'],['ask20','ask21'],['born0','born1'],['born1','born2']])if(all[a]===all[b])no('two answers, one scene',a+' '+b);
    /* the choices themselves, over many families */
    let few=0;for(let i=0;i<400;i++){const m=set(28);m.fs=1000+i*7919;m.name=NAMES[i%NAMES.length];m.reg=RKEYS[i%RKEYS.length];S.ch=(i%3)*CPA;if(i%3){m.anc=[{name:NAMES[(i*7)%NAMES.length],fs:i*31+1,age:80,at:i%2?50:20},...(i%3===2?[{name:NAMES[(i*11+3)%NAMES.length],fs:i*17,age:80,at:20}]:[])];m.child=true}onPals(m);const k=newKid(m,29);F.moq=[];const W=ncWho(F,m,k),N=W.map(x=>x.n),live=[m.name,m.friend,...m.onP.map(x=>x.n)];n++;if(new Set(N).size<N.length||N.some(x=>live.includes(x)||!x))no('a name that is already taken',N+' / '+live);if(W.length<2||i%3===0&&W.length<3)few++;if(i%3===0&&(!FEMN.has(N[0])||!MALE.has(N[1])))no('Gran or Grandad has the wrong sort of name',N)}if(few>12)no('too few names to choose from',few+' of 400');
    /* who is never asked */
    {const m=set(30);const k=newKid(m,25,1);await play('adopted',(async()=>{await drainMo(F)})());if(k.nk)no('an adopted child is renamed','');const B=S.fam.find(f=>!f.human);if(B&&(ncYear(B)||(B.m.kids=[],newKid(B.m,30),(B.moq||[]).length)))no('a computer family is asked','');window.__audit=1;set(24);if(ncYear(F))no('the audits are asked','');window.__audit=0}
    /* a life nobody answered in: an older save, already past thirty */
    {const m=set(35);if(ncDue(F))no('an older save gets a scene out of nowhere',ncDue(F));if(ncGone(F,m).length||ncWake(F,m,{k:'kid',C:'Mum'}).length)no('the coats come up when nobody ever wore one','')}
    return{out,n}},!!SH);
  r.out.forEach(x=>bad(...x));n+=r.n;await b.close();console.log('games',n,'/',n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
