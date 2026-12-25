// The hall, lit by who opens it (prototype/js/42-hall.js). Real pages on a phone; plays every answer about the key through three lives. Fails when:
//  - a scene doesn't come when its moment does, comes twice, comes before the life can have it, or lands on two other big scenes;
//  - the key's answers lead to the same place later, or the hall in a later life doesn't show what was left;
//  - a hard year (a baby, every hour at work, bad health) isn't said on the card, or an ordinary year claims to be one;
//  - saying no, or anything read off it later, moves a slice; any scene moves money;
//  - whoever was rung first doesn't turn up again, or the four of them aren't worth the same;
//  - ringing round never ends, or always works, or hardly ever does;
//  - the food bank and the debt table are somewhere the hall says they aren't;
//  - a card is taller than the phone, over 90 words, or broken; or the audits or a computer family are asked.
// Usage (repo root): node tools/hall-check.js   (HTML=... for another build, SHOTS=folder to keep pictures)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),T={};let n=0;
  await Promise.all([0,1,2,3].map(async part=>{const c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${part}-${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,50)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async([SH,part])=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set();let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;
    const fit=(m,age,o={})=>{Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,hf:null,en:null,age,...o});m.lv={h:50,r:50,p:50,f:50};F.work='steady';F.cs=newCS(m);F.moq=[];S.y=1;return m};
    const set=(age,o={})=>{S.ch=0;S.hall=undefined;const m=F.m=JSON.parse(base);F.hall=undefined;F.hl=undefined;F.nc={coat:0};F.jr={};S.log=[];fit(m,age,{once:null,onP:null,pt:null,friend:null,jar:undefined,anc:[],kids:[],orphan:false,...o});m.cash=9000;onPals(m);return m};
    const own=m=>POTS.reduce((s,[k])=>s+(m[k]||0),0)-Object.values(m.d).reduce((s,v)=>s+v,0),lv=m=>JSON.stringify(m.lv);
    const kid=(m,age,o={})=>({name:'Juniper',fs:52141,born:m.age-age,tie:60,mem:[],...o});
    /* the scene `id` is due now; play it with the answers in a, and it doesn't come again next year. still: no slice may move */
    const due=async(w,id,a=[],still)=>{w+=' '+id;const m=F.m,d=hdDue(F);if(d!==id){no('the wrong scene is due',`${w}: ${d}`);return''}m.onN=[m.age-1,m.age-2];if(hdDue(F))no('lands on two other big scenes',w);m.onN=[];
      const M0=own(m),L0=lv(m),pr=hdYear(F);let on=1,all='',q=0;pr.then(()=>on=0);for(let i=0;i<60&&on;i++){await tick(SH?60:10);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent;n++;all+='## '+H+'\n'+t+'\n';
        if(c.getBoundingClientRect().height>innerHeight||c.scrollHeight>c.clientHeight+1)no('taller than the phone',`${w}: ${H} ${c.scrollHeight}`);if(t.split(/\s+/).length>90)no('over 90 words',`${w}: ${H} ${t.split(/\s+/).length}`);M.querySelectorAll('button').forEach(b=>{if(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)no('a button too small for its words',b.innerText)});
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);const key=H+t;if(SH&&!seen.has(key)){seen.add(key);await tick(420);await snap(w+' '+H)}
        const B=[...M.querySelectorAll('.fmdl')],g=M.querySelector('.go'),b=g||(q<a.length?B[a[q++]]:B.find(x=>!x.disabled));if(!b){no('nothing left to tap',w);break}b.click()}
      if(on)no('a scene never ends',w);if(own(m)!==M0)no('money moves',w);if(still&&lv(m)!==L0)no('a slice moves for a fair answer',w);if(m.onN.includes(m.age)!==HDBIG.includes(id))no('big and small scenes counted wrongly',w);const x=m.age,l=m.lv;fit(m,x+1);if(hdDue(F)===id)no('the same scene twice',w);fit(m,x);m.lv=l;return all};
    const hand=()=>{const m=F.m;if(m.kids[0]){m.kids[0].tie=60;m.kids[0].mem??=[]}m.age=m.dAge=82;mkHeir(F,m,{F,m,N:1,net:5000,trig:[],g7:0},99);S.ch+=CPA;const h=F.m;h.hunt=null;h.cash=9000;return h};
    /* a face whose friends give this answer: 0 all say yes, 1 Ravi can't, 2 Jean can't */
    const luck=(m,k)=>{let f=m.fs;const r=()=>nHash(f,9421)%10;while((k===1?r()!==8:k===2?r()!==9:r()>7))f+=2;m.fs=f>>>0};
    const T={},same=(k,v)=>{T[k]??=v};
    let WORTH;const HARD={baby:m=>{m.kids=[kid(m,1)]},hours:()=>{F.work='hustle'},ill:m=>{m.lv.h=20}};
    /* w: what happens, a: answers to the key, luck, hard */
    for(const[w,k,a,lk,hard]of[['take','take',[0]],['ask','ask',[1,0,1,3]],['ask, first the slow ones','ask',[1,1,2,3,1,0]],['ask, no Ravi','ask',[1,0,3,1,2],1],['ask, no Jean','ask',[1,3,0,1,2],2],['ask, Col first','ask',[1,2,0,3,1]],['ask, Jean first','ask',[1,3,0,1]],['no','no',[2]],['hard take','hold',[0],0,'baby'],['hard jean','hold',[1],0,'hours'],['hard no','hold',[2],0,'ill'],['hard take, ill','hold',[0],0,'ill']].filter((_,i)=>i%4===part))for(const up of[0,1]){
      let m=set(23);if(hdDue(F))no('too young',w);fit(m,28);luck(m,lk||0);const e=await due(w,'eight',[up]);same('eight'+up,e);if(F.hall.c!==1-up)no('the chairs are not kept',w);fit(m,34);if(hdDue(F))no('the key comes early',w);fit(m,41);const hs=hdHard(F);if(hs)no('an ordinary year is called hard',w+hs[0]);if(hard){HARD[hard](m);if(!hdHard(F))no('a hard year goes unsaid',w+hard)}
      const t=await due(w,'key',a,w==='no'||w==='hard no');same(w,t);if(F.hall.k!==k)no('the answer is not kept',`${w}: ${F.hall.k}`);if(hard&&!/slept|every hour|halfway/.test(t))no('the card does not say why',w);if(!hard&&!(up?/under most of it/:/good with the chairs/).test(t))no('Dot forgets the chairs',w);if(k==='ask'&&F.hall.y.length!==(lk?2:3))no('the wrong number of friends',w+F.hall.y);
      fit(m,k==='take'?47:43,{kids:[]});if(k==='hold'){if(hdDue(F))no('something else turns up',w)}else same(w+' after',await due(w,'after',[],k==='no'));if(k==='ask'){const f='rpcj'[a[1]];if(F.hall.f!==f)no('who was rung first is not kept',w+F.hall.f);fit(m,48);if(hdDue(F))no('the first one comes back too soon',w);fit(m,52);const r0=m.lv.r,t=await due(w,'first');same(w+' first',t);if(m.lv.r-r0!==(WORTH??=m.lv.r-r0)||m.lv.r<=r0)no('one of the four is worth more',w);if(!/hall/.test(t)||!/first|top/.test(t))no('nobody says why they came',w)}fit(m,58);if(hdDue(F))no('back too soon',w);fit(m,71);const y=await due(w,'back',[],k==='no');same(w+' back',y);if(!/Sam/.test(y))no('nobody comes back',w);if(k==='ask'&&/Mondays went when/.test(y)!==(lk!==1))no('Mondays misremembered',w);
      const L1=hdLater(F.hall);m.kids=[kid(m,41)];const h=hand(),at=h.anc[0].at;if(hdTown().L.join()!==L1.join())no('the town forgets',w);if(hdAt()!=='at the community hall')no('the food bank has gone too soon',w);fit(h,Math.max(20,at));if(hdDue(F))no('the spoon comes before the funeral',w);
      fit(h,at+2);const s=await due(w,'spoon',[1-up],!up);same(w+' spoon'+up,s);if(k==='ask'&&!/rang me first|rung his dad|off Jean's fridge/.test(s))no('the next life hears nothing of who was rung first',w);if(F.hall.i!==(up?'up':'leave'))no('the spoon is not kept',w);const L2=hdLast(k,L1,up);
      h.kids=[kid(h,24)];const j=hand();if(hdTown().L.join()!==L2.join())no('the town forgets the spoon',w);if((hdAt()==='at the community hall')!==!!L2[1])no('the food bank is in the wrong place',w);fit(j,30,{kids:[],pt:null});if(hdDue(F))no('nobody to ask, and somebody asks',w);const child=up===(k==='take'?1:0);fit(j,child?31:38,{kids:child?[kid(j,7)]:[]});const z=await due(w,'bo');same(w+' bo'+up,z);if(/stacking the chairs/.test(z)!==(hdN(L2)>=3))no('the last hall is wrong',w+L2);if(/holding a wooden spoon/.test(z)&&!up&&k!=='ask')no('a photo of somebody who never did it',w)}
    if(part)return{out,n,T};
    /* how often everybody says yes, over many lives */
    {let y=0;for(let i=0;i<4000;i++)if(nHash(1000+i*7,9421)%10<8)y++;if(y<3000||y>3400)no('ringing round is certain, or hopeless',y/40+'%')}
    /* nobody was asked in the first life: the hall goes quieter, and the next life gets the key */
    {let m=set(30);m.kids=[kid(m,0)];const h=hand();if(hdTown().L.join()!=='0,1,0,0,1')no('a hall nobody was asked about',hdTown().L);fit(h,28);h.anc[0].at=60;await due('second life','eight',[0]);fit(h,40);await due('second life','key',[0]);h.kids=[kid(h,20)];const j=hand();fit(j,38,{kids:[kid(j,7)]});await due('second life','bo')}
    /* old saves, computer families and the audits */
    {const m=set(41);S.ch=2*CPA;if(hdDue(F))no('a third life asked about nothing','');S.ch=0;const B=S.fam.find(f=>!f.human);if(B&&hdYear(B))no('a computer family is asked','');window.__audit=1;fit(m,41);if(hdYear(F))no('the audits are asked','');window.__audit=0}
    return{out,n,T}},[!!SH,part]);
  r.out.forEach(x=>bad(...x));n+=r.n;for(const k in r.T)T[k]??=r.T[k];await c.close()}));
  /* each of these must read differently */
  for(const[a,b]of[['take','ask'],['ask','no'],['ask','ask, no Ravi'],['hard take','hard take, ill'],['hard jean','hard no'],['eight0','eight1'],['take after','ask after'],['ask after','ask, no Jean after'],['ask first','ask, first the slow ones first'],['ask first','ask, no Ravi first'],['ask, Jean first first','ask, no Jean first'],['ask, Jean first first','ask, Col first first'],['take back','ask back'],['ask back','no back'],['ask back','hard jean back'],['hard jean back','hard no back'],['take spoon0','take spoon1'],['take spoon1','no spoon1'],['ask spoon1','take spoon1'],['hard jean spoon0','hard no spoon0'],['hard no spoon0','hard take spoon0'],['no bo0','no bo1'],['ask bo0','no bo0'],['take bo0','no bo0']])if(!T[a]||T[a]===T[b])bad('two answers, one scene',a+' / '+b);
  if(!/next town/.test(T['no bo0']))bad('nobody says where the food bank went','');
  await b.close();console.log('games',n,'/',n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
