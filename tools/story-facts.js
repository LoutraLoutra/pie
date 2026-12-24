// Story facts (story check v72.15): lines about money and family must match what really happened. Fails when:
//  - an insurance card states a bill other than the one left to pay (a tenant's flood is ◕2,500, not ◕30,000), says "covered"
//    when most of it was not, or the money that left the meeple differs from the card;
//  - a dream about one cause comes true on gifts to another, or doesn't come true once its own cause has had enough;
//  - the will names a cause that got nothing, leaves out one that got something, or the amounts don't add up to what was given;
//  - a one-off gift goes to a different cause from the one on its button;
//  - Mira's giving chat doesn't say which cause is the meeple's dream;
//  - someone with a partner, a child or a parent at home is said to eat alone;
//  - a partner of five years or more (or with a shared child) is never mentioned again after a break-up, or comes to a funeral after dying;
//  - a pet that died never comes up again (or does twice in a life), or the pie drawn at big school never turns up again, names the wrong slice, or is brought by a friend who has died;
//  - a death card puts the children in the room (the next life may say "I was at work"), the funeral tea is held twice, a teacher is
//    also a boy in the class, or the same thing breaks after the trip in two lives of one family (three readers, 24 Dec);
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
// v72.56: a pet that died comes back once a life, by name, and the next life with the same kind hears a different story. The school pie turns up once.
T('a pet that died',`window.__audit=0;const seen=new Set();for(const k of Object.keys(PETBK)){F.petBk={};const two=[];for(const life of [0,1]){Object.assign(m,{petBk:null,pet:null,alive:true,eol:null,pg:[{k,name:'Zebedee',age:40}]});const all=[];
 for(m.age=40;m.age<=80;m.age+=5){F.moq=[];const b=JSON.stringify([m.lv,m.cash,m.rs]);petBack(F,m);if(b!==JSON.stringify([m.lv,m.cash,m.rs]))no('a dead pet moves a score, money or luck',k);F.moq.forEach(o=>all.push([m.age,o]))}
 if(all.length!==1)no(all.length?'a dead pet comes back twice':'a dead pet is never mentioned again',k+' '+all.length);else{const[a,o]=all[0],t=txt(o.line);if(a<44||a>54)no('a dead pet comes back at the wrong time',k+' '+a);if(!(t+S.log[0].t).includes('Zebedee'))no('nobody says which pet',t);if(/undefined|null|NaN/.test(o.title+t))no('a broken pet line',t);two.push(t)}}
 if(two[0]===two[1])no('two lives hear the same pet story',k)}
 F.moq=[];Object.assign(m,{age:50,petBk:null,pet:null,pg:[{k:'dog',name:'Zebedee',age:42}]});familyNews(F);if(!m.petBk)no('the start of a turn never brings a pet back','');
 for(const k of Object.keys(PETN))if(!PETBK[k])no('a kind of pet that can never come back',k)`);
T('the pie from big school',`window.__audit=0;const L0=S.lived,M0=S.mode;m.anc=[];Object.assign(m,{alive:true,eol:null,onP:null,friend:null});const go=(mode,top,friend)=>{S.mode=mode;m.pieBk=null;m.onP=null;onPals(m);if(!friend)m.friend=null;for(const k of ['h','r','p','f'])m.lv[k]=k===top?90:20;const all=[];for(m.age=50;m.age<=88;m.age+=5){F.moq=[];const b=JSON.stringify([m.lv,m.cash,m.rs]);pieBack(F,m);if(b!==JSON.stringify([m.lv,m.cash,m.rs]))no('the school pie moves a score, money or luck','');if(F.moq.length){const v=slicePts(m);F.moq[0].big=SL.map(s=>s[0]).sort((a,b)=>v[b]-v[a])[0]}all.push(...F.moq)}return all};
 S.lived=0;if(go(SLMODE.f,'f',1).length)no('a school pie nobody drew','');S.lived=1;S.secret=0;
 for(const k of ['h','r','p','f'])for(const top of ['h','r','p','f'])for(const fr of [1,0]){const A=go(SLMODE[k],top,fr);if(A.length!==1){no('the school pie turns up '+A.length+' times',k);continue}const t=txt(A[0].line),big=A[0].big;
  if(!t.includes("I'd drawn "+SLN[k]+' the biggest'))no('the school pie names the wrong slice',t);if(big===k?!/It still is/.test(t):!t.includes("Now it's "+SLN[big]))no('the pie now names the wrong slice',t);
  if(/loft/.test(t)!==!!fr)no(fr?'the friend never brings it':'a friend who has gone brings it',t);if(/gap|seventh|missing|empty/i.test(t+A[0].sub.replace(/<svg.*?<\\/svg>/g,'')))no('the school pie explains the pie',t)}
 m.pieBk=null;m.age=60;F.moq=[];familyNews(F);if(!m.pieBk)no('the start of a turn never brings the school pie back','');S.lived=L0;S.mode=M0`);
// v72.62: four slips found by reading one whole game (tools/READERS.md). Each is a pair of scenes in different lives, so no single screen looks wrong.
T('the bedside',`for(const kids of [1,2])for(const pt of [0,1]){Object.assign(m,{age:70,dAge:70,end:'',eol:null,doom:false,home:0,hist:{h:[50],r:[50],p:[50],f:[50]},pt:pt?{name:'Ulrich',fs:5,on:1,off:0,since:30,w:0}:null,kids:[...Array(kids)].map((_,i)=>({name:['Ada','Ben'][i],fs:8+i,born:28,tie:60}))});
 const s=txt(JSON.stringify(selfDeathMo(m)));if(!/Ada/.test(s))no('the children are not mentioned at a death',s);if(/Ada[^.]*\\b(was|were) there\\b|turns to sit/.test(s))no('the children are in the room, and may be at work in the next life',s)}`);
T('what broke after the trip',`window.__audit=0;const c0=S.ch,seen=[];for(const a of [0,1,2]){S.ch=a*14;if(act()!==a)no('the check cannot change lives',act());m.age=20;m.cash=9000;m.once=null;const q=ONS.trip(F,m),b=q.o.find(x=>x.tag==='yes').go(),t=b[b.length-1].p.join(' ');if(/undefined|NaN/.test(t))no('a broken line',t);seen.push(t.split('.')[0],t.split('. ').pop())}S.ch=c0;if(new Set(seen).size!==seen.length)no('the same thing breaks in two lives',seen.join(' / '))`);
T('results in a later life',`window.__audit=0;m.age=40;m.kids=[{name:'Ada',fs:8,born:24,tie:60}];const say=ag=>{m.nm={ln:{k:'Ada',set:0,l0:6,h:4,need:0,q:[],mv:[],L:[4],buy:1,in:1,ag}};return txt(LNS.res(F,m).p.join(' '))};if(/at his dad/.test(say(1)))no('the teacher is also a boy in the class',say(1));if(!/at his dad/.test(say(0)))no('the first life lost its line',say(0))`);
T('one funeral tea',`const s=String(HDSC.spoon);if(/funeral/.test(s))no('the hall holds a second funeral tea','');if(!/birthday/.test(s))no('the hall tea has no reason','')`);
for(const[k,b]of bad)console.log(`${b.n} x ${k} | e.g. ${b.ex}`);
console.log('games',done,'/',N,'errors',errs);process.exitCode=done===N&&!errs&&!bad.size?0:1;
