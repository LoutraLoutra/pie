// Checks "where players stop" (v71.86): the trail remembers the last screens, survives a reload, starts afresh for a new game,
// respects the recording switch, holds no typed words, and the reader finds only games left unfinished.
// Prints "N x bad trail: ..." for each failure, so tools/ci-check.sh fails on it.
const {JSDOM}=require('jsdom'),R=require('./stops.js');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.__saved={};w.claude={use:async()=>({doc:p=>({set:async d=>{w.__saved[p]=JSON.parse(JSON.stringify(d))}}),collection:()=>({})})}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s),wait=ms=>new Promise(r=>setTimeout(r,ms));let errs=0;const bad=[];
async function check(name,fn){try{const r=await fn();if(r!==true)bad.push(`bad trail: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad trail: ${name}: ${e.message}`)}}
const mine=()=>Object.entries(w.__saved).filter(([k])=>k.startsWith('runs/stop-')).map(([,d])=>d),pop=t=>E(`{const d=document.createElement('div');d.className='mo';d.innerHTML='<h2>${t}</h2><textarea>my private words</textarea>';document.body.appendChild(d)}`);
(async()=>{w.localStorage.setItem('pie-tut','1');P.S=P.newGame(P.S.su);E('S.phase="plan"');
  await check('a pop-up is remembered and saved',async()=>{pop('Bankrupt');await wait(30);await E('trailSend()');const d=mine()[0];return!!d&&JSON.parse(d.steps).some(s=>s.t==='Bankrupt')&&!d.done||JSON.stringify(d)});
  await check('taps on the screen are not counted as more pop-ups',()=>{E('TR=null;store.set("pie-trail",null)');pop('Billy');return wait(30).then(()=>{for(let i=0;i<23;i++)E('trailStep("")');const l=E('JSON.stringify(trailGet().steps.slice(-1)[0])'),s=JSON.parse(l);return s.t==='Billy'&&!(s.n>1)&&s.k===23||l})});
  await check('a pop-up without a heading is named, never by its words',async()=>{E("{const d=document.createElement('div');d.className='mo ask';d.textContent='my private words';document.body.appendChild(d)}");await wait(30);const t=E('trailGet().steps.slice(-1)[0].t');return t==='pop-up: mo ask'||t});
  await check('typed words are never saved',()=>!JSON.stringify(w.__saved).includes('private words'));
  await check('only the last dozen screens are kept',async()=>{for(let i=0;i<20;i++)pop('Card '+i);await wait(30);const n=E('trailGet().steps.length');return n===12||n});
  await check('a reload carries on the same trail',()=>{const a=E('trailGet().start');E('TR=null');return E('trailGet().start')===a});
  await check('a new game starts a new trail',()=>{const a=E('trailGet().rs');P.S=P.newGame(P.S.su);E('S.phase="plan"');return E('trailGet().rs')!==a&&E('trailGet().steps.length')===0});
  await check('nothing is saved when recording is off',async()=>{w.__saved={};E("store.set('pie-rec',0)");pop('Hidden');await wait(30);await E('trailSend()');E("store.set('pie-rec',1)");return mine().length===0});
  await check('a finished game is marked finished',async()=>{E('S.phase="end";trailStep("")');await E('trailSend()');return mine().some(d=>d.done===1)});
  await check('the reader lists only games left unfinished',()=>{const now=Date.parse('2027-01-10'),mk=(id,at,done)=>({id,data:{type:'stop',at,done,gen:1,age:33,mins:20,v:'v0',steps:'[{"p":"plan","g":1,"a":33,"t":"Bankrupt"}]'}}),t=[mk('a','2027-01-01T00:00:00Z',0),mk('b','2027-01-01T00:00:00Z',1),mk('c','2027-01-09T12:00:00Z',0),{id:'n',data:{type:'notes',at:'x'}}].map(x=>JSON.stringify(x)).join('\n');const r=R.report(R.docs(t),3,now);return/3 games started, 1 finished, 1 stopped, 1 still going/.test(r)&&/1 x gen 1, Bankrupt/.test(r)||r});
  for(const b of bad)console.log('1 x '+b);console.log(`games 1 / 1 errors ${errs}`);process.exit(0)})();
