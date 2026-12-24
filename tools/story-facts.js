// Story facts (story check v72.15): lines about money and family must match what really happened. Fails when:
//  - an insurance card states a bill other than the one left to pay (a tenant's flood is ◕2,500, not ◕30,000), says "covered"
//    when most of it was not, or the money that left the meeple differs from the card;
//  - a dream about one cause comes true on gifts to another, or doesn't come true once its own cause has had enough;
//  - the will names a cause that got nothing, leaves out one that got something, or the amounts don't add up to what was given;
//  - a one-off gift goes to a different cause from the one on its button;
//  - Mira's giving chat doesn't say which cause is the meeple's dream;
//  - someone with a partner, a child or a parent at home is said to eat alone;
//  - a partner of five years or more (or with a shared child) is never mentioned again after a break-up, or comes to a funeral after dying;
//  - last words don't say they are for the player (a reader took "You didn't give up on me" as said to the heir).
// Usage (repo root): node tools/story-facts.js   (HTML= for another build)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let errs=0,done=0;const bad=new Map(),flag=(k,ex)=>{const b=bad.get(k)||{n:0,ex};b.n++;bad.set(k,b)};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(5);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const run=(name,body)=>{try{const out=JSON.parse(dom.window.eval(`(()=>{const out=[],no=(k,x)=>out.push([k,String(x)]);
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
 S=newGame({...S.su,gens:3});const F=S.fam.find(f=>f.human),m=F.m;m.age=40;m.pend=[];m.cash=50000;F.moq=[];F.cs=newCS(m);
 ${body}
 window.__audit=1;return JSON.stringify(out)})()`));out.forEach(([k,x])=>flag(k,name+': '+x));done++}catch(e){errs++;console.log('EXC',name,e.stack.split('\n').slice(0,3).join(' | '))}};
let N=0;const T=(n,b)=>{N++;run(n,b)};
// Floods and a burglary, insured: the card's figures are what the insurance paid and what left the meeple's money.
for(const [n,set,left,id] of [['tenant flood','m.home=0',500,'flood'],['owner flood by the river','m.home=3e5;find(()=>riverHome(m))',500,'flood'],['Kilnbury flood off the river','m.home=3e5;find(()=>!riverHome(m)&&regOf(m)==="kiln")',500,'flood'],['burglary with checkout cover','m.home=0;m.gadTo=99',1500,'burgle']])
 T(n,`const find=ok=>{for(let i=0;i<9000;i++){m.fs=i+1;m.hNo=i%7;m.reg=Object.keys(FLR)[i%7];if(ok())return}throw new Error('no such home')};${set};F.ins.big=true;m.lv.r=40;window.__audit=0;const c0=m.cash;bump(F,false,false,BUMPS.find(b=>b&&b.id==='${id}'));
 const o=F.moq.find(x=>x.k==='insok');if(!o)no('no insurance card','');else{const s=txt(o.sub),own=c0-m.cash,paid=F.cs.claim;
  if(Math.abs(own-${left})>1)no('the bill left to pay is not what the cover leaves',own);
  if(!s.includes(C(paid))||!s.includes(C(own)))no('an insurance card states the wrong bill',s+' (left the meeple: '+C(own)+')');
  if(/covered$/.test(o.title)&&!/partly/.test(o.title)&&own>paid/2)no('says covered when most of it was not',o.title+' '+s)}`);
// Every pair of dream cause and cause given to.
T('dreams and wills',`const K=Object.keys(CAUSES);F.fnd=null;for(const d of K)for(const g of K){m.dr=[{id:'g_'+d,at:null,gone:0}];m.cg=0;m.helpG=0;delete m.cgK;delete m.helpK;delete m.found;m.bkAge=null;F.cs=newCS(m);
 m.cause=g;giveTo(F,6000*DRG());checkDreams(F);const met=!!m.dr[0].at;if(met!==(d===g))no(met?'a dream comes true on gifts to another cause':'a dream does not come true when its cause got enough',d+' dream, gave to '+g);
 if(d!==g){m.cause=d;giveTo(F,5000*DRG());checkDreams(F);if(!m.dr[0].at)no('a dream does not come true when its cause got enough',d+' after '+g)}
 const r={F,m,est:1e5,band:325000,tax:0,fee:0,net:1e5,N:1,lifePay:0,leg:0,legR:.4,gifts:[],trig:[]},W=txt(willHTML(r,null));
 for(const k of K){const n=CAUSES[k].n,want=k===g||k===d;if(W.includes(n)!==want)no(want?'the will leaves out a cause that was given to':'the will names a cause that got nothing',n+' / dream '+d+', gave '+g)}
 if(!W.includes(C(6000*DRG())))no('the will has the wrong amount for a cause',g)}`);
T('one-off gifts',`F.fnd=null;const K=Object.keys(CAUSES);for(const d of K)for(const g of K){m.dr=[{id:'g_'+d,at:null,gone:0}];m.cause=g;m.cgK={};m.cg=0;m.cash=0;m.idx=2e5;const before={...m.cgK};
 S.cur=S.fam.indexOf(F);S.phase='plan';F.dec={};render();const b=[...document.querySelectorAll('#plan *')].find(e=>/^(★ )?Donate/.test(e.textContent.trim())&&!e.children.length||/^(★ )?Donate/.test((e.firstChild&&e.firstChild.nodeValue||'').trim()));
 if(!b)no('no gift button to check',g);else if(!b.textContent.includes(CAUSES[(typeof giftK==='function'?giftK:causeOf)(m)].n))no('the gift button names another cause',b.textContent);
 if((typeof giftK==='function'?giftK:causeOf)(m)!==d)no('a one-off gift skips the dream',d+' vs '+g)}`);
T('Mira names the dream',`m.dr=[{id:'g_care',at:null,gone:0}];F.fnd=null;advChat(F,'give');const L=[...document.querySelectorAll('.mo.adv [data-i]')].filter(b=>/'s dream/.test(b.textContent));if(L.length!==1||!/nobody dies alone/i.test(L[0].textContent))no('Mira does not say which cause is the dream',L.length)`);
T('last words',`m.bkAge=23;m.dAge=78;const s=txt('<p class="'+(funeralHTML({m,F,N:1,h:null},F).split("lastw")[1]||"").slice(0,300));if(!s)no('no last words found','');else if(!/last words, to you, who played this life/.test(s))no('last words do not say who they are for',s)`);
// v72.43: nobody with a partner, a child or a parent at home lays the table for one or eats supper alone.
T('who is at the table',`const Q=OQ.find(o=>o.k==='love');m.solo=0;m.age=32;m.pt=null;m.crg=null;const kid=a=>[{name:'Ada',fs:8,born:32-a,tie:60}];
 const cases=[['a child of 4',()=>{m.kids=kid(4)},0],['a new baby',()=>{m.kids=kid(0)},0],['a child of 17',()=>{m.kids=kid(17)},0],['a partner',()=>{m.pt={on:true,name:'Rowan',fs:21,off:0}},0],['a parent at home',()=>{m.crg={on:1,who:'Edith',live:true}},0],['nobody',()=>{},1],['a grown child',()=>{m.age=45;m.kids=[{name:'Ada',fs:8,born:20,tie:60}]},1]];
 for(const[n,set,alone]of cases){m.age=32;m.kids=[];m.pt=null;m.crg=null;set();if(!!Q.q(m,F)!==!!alone)no(alone?'a meeple alone is never asked about the table':'someone with company lays the table for one',n);
  let sup=0;for(let i=0;i<60;i++){F.rdU=[];m.fs=i;sup+=/^Ate supper alone/.test(rdPick(F,m,RDP.r[1],'r1'))}if(!!sup!==!!alone)no(alone?'the lonely supper line is gone for everyone':'someone with company eats supper alone in the diary',n)}
 m.age=36;m.kids=kid(2);m.pt=null;m.crg=null;if(/Not yet/.test(Q.a(m,F,{})))no('a baby since then, and the table is still for one',Q.a(m,F,{}))`);
// v72.52: a partner you parted from comes back exactly once, by news of their death or at the funeral, even after a new partner.
T('a partner after a break-up',`const P=(name,fs,met,off)=>({name,fs,met,off,on:1,mar:0,w:2e4,pen:0,sp:'normal'}),base=()=>{m.kids=[];m.exs=undefined;m.pt=null;m.partner=0;m.home=0;m.alive=true;m.dAge=null;F.cs=newCS(m)};
 const fun=da=>{m.dAge=da;return txt(funeralHTML({m,F,N:1,h:null},F).split('class="speeches"')[0])};let news=0,came=0,late=0;
 for(let i=0;i<160;i++)for(const kid of [0,1])for(const next of [0,1])for(const da of [58,79,101]){base();m.age=50;m.pt=P('Ulrich',i*7919+3,20,i%9-4);if(kid)m.kids=[{name:'Ada',fs:8,born:28,tie:60}];ptEnd(F,'divorce');
  if(next){m.age=54;m.pt=P('Nnamdi',99,54,0)}
  let said=0;for(m.age=55;m.age<=Math.min(da,88);m.age++){F.cs.ev=[];const b=JSON.stringify([m.lv,m.cash,m.rs]);exYear(F);said+=F.cs.ev.filter(e=>/Ulrich/.test(e)).length;if(b!==JSON.stringify([m.lv,m.cash,m.rs]))no('news of a former partner moves a score, money or luck',i)}
  m.age=Math.min(da,88);const s=fun(da),in_=/Ulrich/.test(s),x=m.exs[0];if(said+(in_?1:0)!==1)no(said+in_?'a former partner comes back twice':'a former partner is never mentioned again',[i,kid,next,da,said,in_]);
  if(/Ulrich came/.test(s)&&da>x.die)no('a former partner comes to the funeral after dying',i);if(/undefined|NaN|null/.test(s))no('a broken funeral line',s);news+=said;came+=/Ulrich came/.test(s);late+=/Ulrich died first/.test(s)}
 if(!news||!came||!late)no('one of the three ways back never happens',[news,came,late]);
 base();m.age=30;m.pt=P('Ulrich',5,28,0);ptEnd(F,'divorce');if(/Ulrich/.test(fun(70)))no('a two-year relationship is at the funeral','');
 base();m.age=50;m.pt=P('Ulrich',5,20,0);ptEnd(F,'death');if(/Ulrich (came|died first)/.test(fun(70)))no('a partner who died is treated as one who left','');
 base();m.age=60;m.pt={...P('Ulrich',5,20,0),on:0,end:'divorce',endAge:50};if(!/together for 30 years and apart for 10/.test(fun(60)))no('an old save forgets the former partner',fun(60))`);
for(const[k,b]of bad)console.log(`${b.n} x ${k} | e.g. ${b.ex}`);
console.log('games',done,'/',N,'errors',errs);process.exitCode=done===N&&!errs&&!bad.size?0:1;
