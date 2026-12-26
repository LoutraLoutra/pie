// Handed-down dreams (Loutra, 21 Dec 2026): a farewell letter names dreams the late meeple never reached, and the heir may take one on.
// Builds a late meeple and an heir on a real page, once for each dream that can be handed on and for pairs of them. Fails when:
//  - the letter leaves out a missed dream, names one that came true, or names one nobody else can carry (finding love);
//  - the offer comes before the relative has died, comes twice, or offers something the heir already has, already did, or is too late for;
//  - saying no changes anything about the heir's slices, money or dreams, or a handed-on dream that fails costs Purpose;
//  - a handed-on dream that comes true doesn't say whose dream it was, or an unreached one is forgotten by the next letter.
// Usage (repo root): node tools/handdown-check.js
const {JSDOM}=require('jsdom');const html=require('./page.js')();
let errs=0,done=0;const bad=new Map(),flag=(k,ex)=>{const b=bad.get(k)||{n:0,ex};b.n++;bad.set(k,b)};
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(5);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const w=dom.window,ev=s=>w.eval(s);
const kinds=ev('HANDK.slice()'),sets=[...kinds.map(k=>[k]),...kinds.map((k,i)=>[k,kinds[(i+1)%kinds.length]])],N=sets.length;
w.__case=ids=>ev(`(()=>{const out=[];const no=(k,x)=>out.push([k,x||'']);const ids=${JSON.stringify(ids)};
 S=newGame({...S.su,gens:3});const F=S.fam.find(f=>f.human),m=F.m;m.kids=[{name:'Nell',fs:77,born:30,tie:60,tieN:1}];m.age=80;m.dAge=80;F.nw=F.nw||[];
 m.dr=[...ids.map(id=>({id,at:null,gone:1})),{id:'top',at:50,gone:0},{id:'love',at:null,gone:0}];
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
 const L=txt(letterHTML({m},F));ids.forEach(id=>{if(!L.includes(DR[id].miss))no('letter leaves out a missed dream',id)});if(L.includes(DR.top.miss)||L.includes(DR.love.miss))no('letter regrets a dream it should not',ids.join());if(!/that is fine too/.test(L))no('letter puts a duty on the heir',ids.join());
 const row={F,m,N:1,net:0,trig:[]};let h=mkHeir(F,m,row,99);h=h||row.h;if(!h||!h.hdD){no('heir has no letter',ids.join());return JSON.stringify(out)}
 F.m=h;F.cs={ev:[],cfx:[]};F.moq=[];h.dr=[{id:'table',at:null,gone:0}];window.__audit=0;
 h.age=h.hdD.at;handAsk(F);h.age++;h.pend=[{k:'inh',a:1,age:h.age}];handAsk(F);h.pend=[];if(F.moq.length)no('offered while the relative is still alive',h.age+' of '+h.hdD.at);
 h.hdD.at=39;h.age=40;h.home=0;h.lv={h:50,r:50,p:50,f:50};handAsk(F);handAsk(F);if(F.moq.length!==1)no('offer does not come exactly once',F.moq.length+' for '+ids.join());
 const Q=askQ(F,{id:'hand'});if(!Q||ids.some(x=>!Q.o.some(o=>o[0]===x)))no('a dream in the letter is not offered',ids.join());if(Q&&Q.cur!=='no')no('taking it on is the default','');
 const snap=()=>JSON.stringify([h.lv,h.cash,h.idx,h.dr,h.d]);const keep=JSON.stringify(h),b4=snap();askOn(F,'hand','no');if(snap()!==b4)no('saying no costs something',ids.join());if(askQ(F,{id:'hand'})&&h.hdD.v!=='no')no('no is not remembered','');
 F.m=h=JSON.parse(keep);F.cs={ev:[],cfx:[]};const id=ids[0];askOn(F,'hand',id);const d=h.dr.find(x=>x.id===id);if(!d||!d.hd)no('taking it on does nothing',id);else{
  if(!drStrip(h).includes('for '+m.name))no('the dream strip does not say whose dream it is',id);
  // it comes true
  const s2=JSON.stringify(h);F.moq=[];h.drDo={[id]:41};h.home=1e5;h.found=1;h.cmt=[{k:'book',a1:40}];h.age=id==='fit'?60:41;h.lv.h=70;checkDreams(F);/* a dream with a scene of its own (67-dream-scenes.js) says it there, with no card */let mo=(F.moq||[]).find(o=>o.k==='dream'&&/first/.test(o.sub||''));if(DR[id].sc){if(mo)no('a card as well as a scene',id);h.ctry={at:40,from:'kiln'};mo={sub:DSS[id](F,h).before.map(b=>b.p.join(' ')).join(' ')}}if(!mo||!mo.sub.includes(m.name))no('the moment forgets whose dream it was',id);
  // it never does
  F.m=h=JSON.parse(s2);F.cs={ev:[],cfx:[]};h.age=90;const p0=JSON.stringify(h.lv);checkDreams(F);if(JSON.stringify(h.lv)!==p0||(F.cs.cfx||[]).some(x=>/let go/.test(JSON.stringify(x))))no('failing a handed-on dream costs something',id);
  h.kids=[{name:'Ivo',fs:5,born:30}];if(!txt(letterHTML({m:h},F)).includes("It was "+m.name+"'s dream before it was mine"))no('the next letter forgets it',id)}
 // already done, already theirs, too late
 F.m=h=JSON.parse(keep);h.dr.push({id,at:null,gone:0});if(handFit(h,F).some(x=>x.id===id))no('offers a dream the heir already has',id);
 F.m=h=JSON.parse(keep);h.age=91;if(handFit(h,F).some(x=>!DR[x.id].cause))no('offers a dream it is too late for',id);
 window.__audit=1;return JSON.stringify(out)})()`);
for(const ids of sets){try{JSON.parse(w.__case(ids)).forEach(([k,x])=>flag(k,x));done++}catch(e){errs++;console.log('EXC',ids.join(),e.stack.split('\n').slice(0,3).join(' | '))}}
for(const[k,b]of bad)console.log(`${b.n} x ${k} | e.g. ${b.ex}`);
console.log('games',done,'/',N,'errors',errs);process.exitCode=done===N&&!errs&&!bad.size?0:1;
