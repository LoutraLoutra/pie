// The evening after (prototype/js/50-evening-after.js): a parent has been tricked by "the bank". A real page on a phone; plays every answer, every way it can go. Fails when:
//  - a line has a genuine bank asking anybody to move money or for a passcode, or the real bank doesn't say it never would;
//  - this life's money moves, or a refund isn't what the rule book gives;
//  - an answer only ever goes well or only ever goes badly, two outcomes read the same, or the second half never comes;
//  - it comes twice in a game, in a crowded year, with nobody else to tell, with a parent who's too old, cared for or gone, or in an audit or a computer family;
//  - in the first life the diary lets Mum die before the story ends;
//  - checking payments together costs no evenings when it's a yes, or some when it's a no;
//  - the old text from the bank is back, or a save that still holds one breaks;
//  - a card is taller than the phone, over 100 words or broken.
// Usage (repo root): node tools/evening-after-check.js   (HTML=... for another build, SHOTS=folder to keep pictures)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0,n=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext(process.env.WIDE?{viewport:{width:1280,height:800},reducedMotion:'reduce'}:{...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,60)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set(),all={};let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;S.gens=3;
    const fit=(m,age,o={})=>{Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,hf:null,en:null,age,...o});F.cs=newCS(m);F.moq=[];S.y=1;return m};
    /* a life with nothing else asking for the evening */
    const quiet=[{id:'trip',ans:'cant',a:21,who:'X'},{id:'hollow'},{id:'elder',ans:'yes',gone:1,c:'Gran'},{id:'hut'},{id:'wed',ans:'yes'}];
    const set=(age,o={},gen=0)=>{S.ch=gen*CPA;const m=F.m=JSON.parse(base);fit(m,age,{onP:null,pt:null,friend:null,home:0,jar:undefined,anc:[],kids:[],sibs:[],orphan:false,reg:'bright',once:JSON.parse(JSON.stringify(quiet)),onWd:1,tmp:[],cmt:[],crg:null,pcDue:0,cp:null,moments:{},...o});setJob(m,'office',1);m.cash=900;m.lv={h:50,r:50,p:50,f:50,...o.lv};F.work='steady';F.nc={coat:0};F.hl=undefined;F.ea=undefined;F.pot={act:9,a:'alone',d:{msg:1,next:1}};S.log=[];onPals(m);return m};
    const anc=(age,at,o={})=>[{name:'Odile',fs:125589,age,at,rel:'mum',...o}],sib=[{name:'Dex',fs:76200,off:-2,luck:.9,tie:60}];
    const own=m=>JSON.stringify([POTS.map(([k])=>m[k]||0),m.d,m.tmp,m.pend]);
    const play=async(w,id,a)=>{const m=F.m,d=eaDue(F);if(d!==id){no('the wrong scene is due',`${w}: ${d} not ${id}`);return''}
      if(id==='after0'){m.onN=[m.age-1,m.age-2];if(eaDue(F))no('lands on two other big scenes',w);m.onN=[]}const M0=own(m),pr=eaYear(F);let on=1,all='';pr.then(()=>on=0);
      for(let i=0;i<120&&on;i++){await tick(SH?60:12);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';
        if(innerWidth<500&&(c.getBoundingClientRect().height>innerHeight||c.scrollHeight>c.clientHeight+1))no('taller than the phone',`${w}: ${H} ${Math.round(c.scrollHeight)}`);if(t.split(/\s+/).length>125)no('too many words',`${w}: ${H} ${t.split(/\s+/).length}`);M.querySelectorAll('button').forEach(b=>{if(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)no('a button too small for its words',b.innerText)});
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);const key=H+t.replace(/\d+/g,'');if(SH&&!seen.has(key)){seen.add(key);await tick(420);await snap(w+' '+H)}
        const b=L.length?L[{keep:0,tell:1,both:2}[a]]:M.querySelector('.go');b.click()}
      if(on)no('a scene never ends',w);if(own(m)!==M0)no('this life\'s own money moves',w);if(!m.onN.includes(m.age)||m.onLast!==m.age)no('not counted as a big scene',w);if(eaDue(F))no('due again the same year',w);return all};
    /* both halves, with the luck set by hand */
    const both=async(w,mk,a,g)=>{const m=mk(),K0=F.work;const real=[eaLuck,eaBack,eaOmb];eaBack=()=>g.back??1;eaOmb=()=>g.omb??1;eaLuck=(f,k)=>k===443?g.good??1:k===445?g.yes??1:g.near??1;
      const r0=m.lv.r,t1=await play(w,'after0',a);const G=F.ea,q=cmtOn(m,m.age+YPC).filter(c=>c.k==='ea').reduce((s,c)=>s+c.t,0);/* t:.5 is one evening on the week's calendar (48) */if(q!==(a==='both'&&g.yes!==0?.5:0))no('the evenings are wrong',`${w}: ${q}`);if(cmtOn(m,m.age+2*YPC).some(c=>c.k==='ea'))no('the evenings never stop',w);
      if(!/never ask you to move your money/.test(t1)||!/never ask for a passcode/.test(t1))no('the real bank doesn\'t say what it never asks',w);if(!/number on the card/.test(t1))no('nobody rings the number on the card',w);
      if((g.back??1)&&!t1.includes(C(6000-100)))no('the refund is not the rule book\'s',w);const r1=m.lv.r,ag=m.age;fit(m,ag+2);if(eaDue(F))no('it comes back too soon',w);if(act()===0&&!eaOpen(F,m))no('the diary may let Mum die in the middle',w);
      fit(m,ag+4);const t2=await play(w+' after','after',a);if(eaOpen(F,m))no('the story never closes',w);fit(m,ag+6);if(eaDue(F))no('it comes a third time',w);[eaLuck,eaBack,eaOmb]=real;if((g.back??1)===0&&!t2.includes('ombudsman'))no('nobody hears from the ombudsman',w);return{t1,t2,d1:Math.sign(Math.round(r1-r0)),d2:Math.sign(Math.round(m.lv.r-r1))}};
    const lives={mum:()=>set(35),sib:()=>set(40,{anc:anc(84,58),sibs:JSON.parse(JSON.stringify(sib))},1),dad:()=>set(40,{anc:anc(84,58,{name:'Kwame',fs:121720,rel:'dad'}),pt:{on:1,name:'Mina',fs:46409,age:41,met:30,bond:60,job:'office',dr:[]}},2),kin:()=>set(40,{anc:anc(80,58),mentee0:1,sibs:JSON.parse(JSON.stringify(sib))},1)};
    /* our own parent's side of each story, both ways */
    for(const l in lives){if(l==='kin'){all[l]=await both(l,lives[l],'keep',{});if(/Mum|Dad/.test(all[l].t1+all[l].t2))no('an aunt is called Mum',l);continue}
      for(const[a,g]of[['keep',{near:1}],['keep',{near:0}],['tell',{good:1}],['tell',{good:0}],['both',{yes:1,near:1}],['both',{yes:1,near:0}],['both',{yes:0,near:1}],['both',{yes:0,near:0}],['keep',{back:0,omb:1}],['keep',{back:0,omb:0}]]){const w=[l,a,JSON.stringify(g).replace(/\W+/g,' ')].join(' ');all[w]=await both(w,lives[l],a,g)}
      const R=Object.keys(all).filter(k=>k.startsWith(l+' ')),T=R.map(k=>all[k].t1.split('## Before I went')[1]+all[k].t2);if(new Set(T).size!==T.length)no('two outcomes read the same',l);
      for(const a of['keep','tell','both']){const D=R.filter(k=>k.includes(' '+a+' ')).map(k=>all[k].d2);if(!D.includes(1)||!D.includes(-1))no('an answer only ever goes one way',l+' '+a)}}
    if(all.kin.t1.includes('undefined'))no('broken','');
    /* no genuine bank ever asks: the only one who asks for money to be moved, or a code, is him */
    {const T=Object.values(all).map(x=>x.t1+x.t2).join('\n');for(const s of T.split(/(?<=[.!?”])\s+|\n/))if(/passcode|read .* the code|move (your|her|his) money|safe account/i.test(s)&&/bank|woman|we /i.test(s)&&!/never|the man|“from the bank”/i.test(s))no('a bank asks for something it never would',s);if(/tradition|scam|lesson/i.test(T))no('the card names what it is about',(T.match(/.*(tradition|scam|lesson).*/i)||[])[0])}
    /* luck: never sure, and it leans the right way */
    {const P=(k,v)=>{let j=0;for(let i=0;i<600;i++)j+=eaLuck(nHash(i,5),k,v);return j/6};for(const k of[443,445,446]){const lo=P(k,5),mid=P(k,50),hi=P(k,100);if(lo<15||hi>88||!(lo<mid&&mid<hi))no('the luck is too sure, or leans the wrong way',[k,lo,mid,hi].join(' '))}
     let k=0,o=0;for(let i=0;i<600;i++){k+=eaBack(nHash(i,5));o+=eaOmb(nHash(i,5),0)}if(k<440||k>520)no('the bank pays back too often or too seldom',k);if(o<240||o>360)no('the ombudsman always says the same',o);for(let i=0;i<50;i++)if(!eaOmb(nHash(i,5),1))no('a parent already played loses money they had','')}
    /* who and when */
    {const D=()=>[eaDue(F),onDue(F),ptDue(F),hfReady(F),enReady(F),act()].join();const q=(w,f)=>{f();if(eaDue(F))no('it comes when it should not',w)},ok=(w,f)=>{f();if(eaDue(F)!=='after0')no('it does not come',w+' '+D())},S1=()=>JSON.parse(JSON.stringify(sib));
     ok('Mum, 35',()=>set(35));q('Mum, 44',()=>set(44));q('Mum, 25',()=>set(25));q('a parent of 55',()=>set(30,{anc:anc(84,59),sibs:S1()},1));q('a parent with five years left',()=>set(50,{anc:anc(84,55),sibs:S1()},1));q('a parent who has died',()=>set(60,{anc:anc(84,55),sibs:S1()},1));q('nobody else to tell',()=>set(40,{anc:anc(84,58)},1));
     q('a parent being cared for',()=>set(40,{anc:anc(84,58),sibs:S1(),crg:{on:1,lvl:1,who:'Odile',from:38,to:0,ev:{}}},1));q('a parent in a care home',()=>set(40,{anc:anc(84,58,{care:'ch'}),sibs:S1()},1));q('a second scene in a year',()=>set(35).onLast=35);q('endless mode',()=>set(40,{anc:anc(84,58),sibs:S1()},3));q('on the street',()=>set(35).homeless=1);
     ok('a crowded year, and time running out',()=>set(37).onN=[36,35]);q('three big scenes already',()=>set(37).onN=[36,35,34]);const hard=S.su.hard;S.su.hard=true;q('Dad left and nobody else',()=>set(35));S.su.hard=hard;
     let k=0;for(let i=0;i<300;i++){const m=set(35);m.fs=nHash(i,9);k+=!!eaDue(F)}if(k<110||k>190)no('not about half of first lives',k);
     window.__audit=1;set(35);if(eaYear(F))no('the audits are asked','');window.__audit=0;const B=S.fam.find(f=>!f.human);if(B&&eaYear(B))no('a computer family is asked','')}
    /* the old text is gone, and a save that still holds one goes on */
    {if(CARDS.some(c=>c.id==='textscam')||OFFERS.some(o=>o.id==='textscam'))no('the old text from the bank is back','');S.ch=0;const m=set(35);m.scheme=500;m.bets=[{id:'textscam',a:500}];try{setupFam(F)}catch(e){no('an old save with the text breaks',e.message)}if(m.scheme>1)no('an old save keeps the lost money',m.scheme)}
    return{out,n,txt:Object.entries(all).map(([k,x])=>`#### ${k} ${x.d1} ${x.d2}\n${x.t1}${x.t2}`).join('\n')}},!!SH);
  if(SH)fs.writeFileSync(path.join(SH,'words.txt'),r.txt);
  r.out.forEach(x=>bad(...x));n+=r.n;await b.close();console.log('games',n,'/',n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
