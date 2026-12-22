// Bankruptcy check: a bankruptcy is seen before it is counted, and the home stays bare for as long as it should.
// Added in v71.82 (Loutra's first pick from the show-not-tell loop, 21 Dec). Before it, the emptied home showed only in
// the turn it happened, the moment came after the recap and listed slice numbers, and every bankruptcy read the same.
// Rules:
//  - the moment is shown before the recap, and says no slice numbers; the recap has them;
//  - the bailiffs only carry out what was in the home;
//  - the home stays bare until the going-without years end (m.bkUntil), then fills again;
//  - bankruptcies one to four read differently, and from the fifth there is no pop-up;
//  - a meeple who lost the home gets boxes in the new place, not pale marks from the old one.
// Prints "N x bad bankruptcy: ..." for each failure, so tools/ci-check.sh fails on it.
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s);let errs=0;const bad=[];
w.eval(fs.readFileSync(path.join(path.dirname(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),'home-scene.js'),'utf8'));
async function check(name,fn){try{const r=await fn();if(r!==true)bad.push(`bad bankruptcy: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad bankruptcy: ${name}: ${e.message}`)}}
w.localStorage.setItem('pie-tut','1');
// a fresh meeple with a rented home and far too much on the card
function setup(){P.S=P.newGame(P.S.su);E(`{const F=ME(),m=F.m;m.age=43;m.home=0;m.homeType=null;m.bud={};startChapter();m.d.card=90000;S.phase='plan';F.moq=[];window.__hsPrev=null;render()}`)}
const strip=h=>h.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
const words=o=>strip([o.title,o.line,o.sub,o.choice&&o.choice.l,o.choice&&o.choice.s].join(' '));
const NUM=/[−-]\s?\d/;
const scene=()=>E('PIEHome.sceneState(ME().m,{})');
(async()=>{
  setup();const seen=[];
  E('window.__seen=[];showMo=o=>{window.__seen.push({o,recap:S.phase==="recap"});return Promise.resolve()}');
  await E('endChapter()');const first=w.__seen.find(x=>x.o.k==='bk');
  await check('the moment comes before the recap',()=>first?!first.recap||'shown after the recap':'not shown by the time the recap opens');
  const o=first?first.o:E('(ME().moq||[]).find(o=>o.k==="bk")');
  await check('the moment says no slice numbers',()=>o?!NUM.test(words(o))||words(o).match(/.{0,25}[−-]\s?\d.{0,10}/)[0]:'no moment');
  await check('the recap has the slice numbers',()=>{const t=strip(E('document.querySelector("#app,main,body").innerHTML'));return /Bankruptcy[^.]{0,40}[−-]\s?\d/.test(t)||'no "Bankruptcy −N" on the recap'});
  await check('the home is bare in the turn it happens',()=>scene().bankrupt===true&&scene().bare===true||'not bare');
  await check('the home is still bare five years on',()=>{E('ME().m.age+=5');const s=scene();return s.bare===true&&s.stuff===0&&['bike','none'].includes(s.car)&&!s.bankrupt||`bare ${s.bare}, stuff ${s.stuff}, car ${s.car}`});
  await check('the home fills again when the going-without years end',()=>{E('ME().m.age=ME().m.bkUntil');return !scene().bare||'still bare'});
  await check('only what was there is carried out',()=>{setup();E('{const F=ME();window.__hsPrev=Object.assign({},window.__hsPrev,{car:"bike",stuff:0});F.cs.bk=1;F.m.bkN=1;F.m.bkAge=F.m.age;F.moq=[];bkHit(F)}');const t=words(E('ME().moq.find(o=>o.k==="bk")'));return !/the telly|the good sofa|the car\b/.test(t)||t.match(/.{0,20}(the telly|the good sofa|the car\b)/)[0]});
  await check('each bankruptcy reads differently, and the fifth has no pop-up',()=>{setup();const ts=[];for(let n=1;n<=5;n++){E(`{const F=ME();F.cs.bk=1;F.m.bkN=${n};F.m.bkAge=F.m.age;F.moq=[];bkHit(F)}`);const q=E('ME().moq.find(o=>o.k==="bk")');ts.push(q?strip(q.title+' '+q.line):null)}return ts[4]===null&&new Set(ts).size===5||JSON.stringify(ts)});
  await check('a lost home means boxes, not pale marks',()=>{setup();E('{const F=ME(),m=F.m;F.cs.bk=1;F.cs.homeLost=1;m.bkN=1;m.bkAge=m.age;F.moq=[];bkHit(F)}');const s=scene(),h=w.PIEHome.render(s,{id:'t'});return s.moved===true&&/few boxes/.test(h)&&!/Where the good sofa stood/.test(h)||'wrong marks'});
  for(const b of bad)console.log('1 x '+b);
  console.log(`games 1 / 1 errors ${errs}`);process.exit(0);
})();
