// Whose turn is it? (prototype/js/62-whose-turn.js): the Midwinter toast, from the childhood supper to a grandchild's question. A real page on a phone. Fails when:
//  - it comes to a family with nothing to toast, counts something they never tried, comes twice in a life, in a crowded year, an audit or to a computer family;
//  - somebody who has died says it, or nobody does; the uncle's name changes; a grandchild is told about something this family never did, or the wrong person did it;
//  - any answer moves money or a slice;
//  - a card is over 90 words, taller than the phone, broken, or explains the toast.
// Usage (repo root): node tools/whose-turn-check.js   (HTML=... for another build, SHOTS=folder to keep pictures, TXT=file for the words)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,70)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set(),txt=[];let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;S.gens=3;S.firstAll=1;
    const NM={vi:'Vi',theo:'Theo',rosa:'Rosa',lin:'Lin',dev:'Dev',kath:'Kath',ok:'Mr Okoro'};
    const calm=(m,age)=>{Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,hf:null,en:null,homeless:0,age});F.cs=newCS(m);F.moq=[];S.y=1;return m};
    /* g: which life; dead: whoever used to say it has died */
    const set=(g,age,dead,o={})=>{S.ch=g*CPA;const m=F.m=JSON.parse(base);calm(m,age);Object.assign(m,{onP:null,pt:null,friend:null,kids:[],grand:null,mentee:null,mentee0:null,kinRel:null,pet:null,sibs:[],orphan:false,child:true,reg:'bright',crg:null,cp:null,moments:{},once:[{id:'trip',ans:'cant',a:21,who:'X'},{id:'hollow'},...(g||!dead?[]:[{id:'elder',ans:'yes',gone:1,c:'Gran'}])],
      anc:g?[{fs:(m.fs+2)>>>0,age:88,name:'Odile',at:age+(dead?-2:9)},...(g>1?[{fs:m.fs+9,age:80,name:'Bram',at:age-20}]:[])]:[]});m.lv={h:60,r:60,p:60,f:60};setJob(m,'office',2);m.cash=20000;F.nc={gone:g?1:dead?1:0};F.wt=undefined;F.pot=null;F.hall=null;F.su=null;F.fnd=null;
      if(o.pt){newPartner(F);m.pt.on=true}for(const a of o.kids||[]){m.next=null;newKid(m,age-a)}m.next=null;F.moq=[];return m};
    /* something that really ended, in life g at that age */
    const TRY={pot:(g,a)=>{F.pot={act:g,a0:a,a:'stop',w:'mar',u:50,nm:{...NM},d:{pot:a}}},hall:(g,a)=>{F.hall={k:'take',A:g,K:a-5,y:[],me:{n:F.m.name,fs:F.m.fs},d:{['after'+g]:a}}},bags:(g,a)=>{F.su={act:g,nm:{teo:'Teo',ines:'Ines',pri:'Priya'},a0:a-6,a1:5000,o1:0,d:{five:a}}},films:(g,a)=>{F.su={act:g-1,nm:{teo:'Teo',ines:'Ines',pri:'Priya'},a0:20,a1:0,o1:0,b0:a-6,a2:5000,o2:0,d:{five:20,five2:a}}}};
    const play=async(w,pr,picks=[])=>{let on=1,all='';const left=picks.slice(),q=[];pr.then(()=>on=0);
      for(let i=0;i<300&&on;i++){await tick(4);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';
        const words=[...c.querySelectorAll('.fmp p')].map(x=>x.innerText).join(' ').split(/\s+/).length;if(words>90)no('too many words',`${w}: ${H} ${words}`);if(c.scrollHeight>innerHeight)no('taller than the phone',`${w}: ${H} ${c.scrollHeight}`);
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+(c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)||[''])[0]);if(/tradition|custom|lesson|courage|brave|never give up|keep trying|what matters/i.test(t))no('a card explains the toast',`${w}: ${H}`);if(/\bthe the\b|\.\.|“”|  \w/.test(t))no('a slip in the words',`${w}: ${H}`);
        const key=H+t;if(!seen.has(key)){seen.add(key);txt.push('## '+w+' | '+t);if(SH){await tick(420);await snap(w+' '+H)}}
        if(L.length){const T=L.map(x=>x.querySelector('span').firstChild.textContent),j=T.findIndex(x=>x.startsWith(left[0]));if(j<0)no('an answer was never offered',`${w}: ${left[0]} in ${T}`);left.shift();q.push(T);L[Math.max(0,j)].click()}else M.querySelector('.go').click()}
      if(on)no('a scene never ends',w);if(left.length)no('no question came',`${w}: ${left}`);return{t:all,q}};
    const state=()=>{const m=F.m;return JSON.stringify([m.lv,POTS.map(([k])=>m[k]||0),m.d,m.tmp,m.cmt,F.pips])};
    const run=async(w,id,picks)=>{const d=wtDue(F);if(d!==id){no('the wrong scene is due',`${w}: ${d} not ${id}`);return{t:'',q:[]}}const s=state(),r=await play(w,wtYear(F),picks);if(state()!==s)no('money or a slice moves',w);if(F.m.onN.length!==1)no('not counted as a big scene',w);if(wtDue(F))no('due again the same year',w);return r};
    /* nine years old */
    for(const a of['Ask Gran','Ask Uncle','Dry']){const so={...randomSO({}),name:NAMES.indexOf('Bea'),look:2,luck:4242},t=(await play('nine '+a,soMomToast(so),[a])).t;if(!/sandbags/.test(t)||!so.un)no('the childhood never says what they tried',a);S.lived=1;S.su.so=so;so.un='Stan';set(0,40,1);if(wtUn(F,F.m)!=='Stan')no('the uncle changes his name','');S.lived=0}
    /* the supper: every kind of try, every life, somebody older there or gone, every company, every answer */
    const CO={alone:{},pair:{pt:1},small:{pt:1,kids:[8]},single:{kids:[8]},teen:{kids:[14]},grown:{kids:[24]}};
    for(const k in TRY)for(const g of[0,1,2])for(const dead of[0,1])for(const co in CO){if(k==='films'&&!g)continue;if(g===2&&co!=='small'&&co!=='alone')continue;for(const way of dead?['Stand up','Start clearing']:['“Mine','Look at']){
      const w=`${k} life ${g+1} ${dead?'gone':'here'} ${co} ${way}`,age=g||dead?50:42,m=set(g,age,dead,CO[co]);TRY[k](g,age-2);const{t}=await run(w,dead?'gone':'here',[way]);if(!t)continue;
      if(!/To the ones who tried/.test(t)||!/Whose turn is it/.test(t))no('half the toast is missing',w);if(!/two years ago|for five years/i.test(t))no('nobody is reminded what happened',w);const C=g?hlC(m):'Gran';if(dead&&new RegExp(`said ${C}\\b|${C} (dried|stands|gave)`).test(t))no('somebody who has died is at the table',w);if(!dead&&!new RegExp(`${C} (stands|doesn't stand)`).test(t))no('the wrong person says it',w);
      if(way==='Start clearing'&&!/“To the ones who tried,” said (?!Uncle)\S+/.test(t))no('nobody else says it',w);
      calm(m,age+4);if(wtDue(F))no('a second supper in one life',w)}}
    /* the question: tries from this life and the ones before, and every answer */
    const NONE={pot:'the savings pot',hall:'the key',bags:'the bags',films:'the launderette'};
    for(const g of[0,1,2])for(const[mine,old]of[['pot',null],['hall',null],['bags',null],['films',null],[null,'pot'],[null,'hall'],[null,'bags'],['pot','hall'],['hall','bags'],['pot','films']])for(const pt of[0,1]){if(old&&!g||mine==='films'&&!g||old==='films'&&g<2)continue;const go=()=>{const m=set(g,70,1,{pt,kids:[42]});if(old)TRY[old](g-1,50);if(mine)TRY[mine](g,50);m.grand={name:'Joss',fs:4111,born:63};return m},w0=`ask life ${g+1} ${mine} ${old} ${pt}`;
      go();const N=[mine,old].filter(Boolean),A=[...N.map(k=>'Tell Joss about '+NONE[k]),...(N.length<2?['Tell Joss about the sea wall']:[]),'“The washing-up'];
      for(const a of A){const m=go(),w=w0+' '+a,{t,q}=await run(w,'ask',[a]);if(!q[0])continue;if(q[0].length!==A.length)no('a grandchild is offered the wrong stories',`${w}: ${q[0]}`);if(old&&!new RegExp('That was '+(hlC(m)==='Mum'||hlC(m)==='Dad'?'my '+hlC(m).toLowerCase():hlC(m))).test(t))no('it doesn\'t say whose it was',w);if(!mine&&/That was me/.test(t))no('somebody else\'s try is claimed',w);calm(m,71);if(wtDue(F))no('asked twice',w)}}
    /* the first life's try, told in the third */
    {const m=set(2,70,1,{kids:[42]});TRY.pot(0,40);m.grand={name:'Joss',fs:4111,born:63};const{t}=await run('two lives back','ask',['Tell Joss about the savings pot']);if(!/That was my gran/.test(t))no('a grandparent\'s try is lost','')}
    /* who is asked */
    const q=(w,f)=>{f();if(wtDue(F))no('it comes when it should not',w+': '+wtDue(F))},ok=()=>{const m=set(0,50,1,{pt:1});TRY.pot(0,48);return m};ok();if(!wtDue(F))no('the plain case never comes','');
    q('nothing tried',()=>{ok();F.pot=null});for(const a of['cover','late','alone'])q('a pot that went on: '+a,()=>{ok();F.pot.a=a});q('said no to the key',()=>{set(0,50,1);F.hall={k:'no',A:0,K:40,d:{after0:48},y:[]}});q('put nothing into the bags',()=>{set(0,50,1);TRY.bags(0,48);F.su.a1=0});q('the bags took off',()=>{set(0,50,1);TRY.bags(0,48);F.su.o1=2});q('the same year',()=>{ok();F.pot.a0=50});q('long ago',()=>{ok();F.pot.a0=38});q('crowded',()=>{ok().onN=[49,48]});{const m=set(2,70,1,{kids:[42]});TRY.pot(0,40);m.grand={name:'Joss',fs:4111,born:62};m.onN=[69,68];if(wtDue(F)!=='ask')no('a grandchild of eight never gets to ask','')}q('homeless',()=>{ok().homeless=30});q('never knew them',()=>{const m=set(1,50,1);TRY.pot(1,48);m.orphan=true});q('a baby grandchild',()=>{const m=set(1,70,1,{kids:[42]});TRY.pot(0,40);m.grand={name:'Joss',fs:4111,born:68}});
    window.__audit=1;ok();if(wtYear(F))no('the audits are asked','');window.__audit=0;const B=S.fam.find(f=>!f.human);if(B&&wtYear(B))no('a computer family is asked','');
    return{out,n,txt:txt.join('\n')}},!!SH);
  if(process.env.TXT)fs.writeFileSync(process.env.TXT,r.txt);
  const g={};r.out.forEach(([k,x])=>{(g[k]??=[]).push(x)});for(const k in g)bad(k,`${g[k].length} times, e.g. ${[...new Set(g[k])].slice(0,4).join('  //  ')}`);await b.close();console.log('games',r.n,'/',r.n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
