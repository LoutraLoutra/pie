// Saved games from the live build still open in the new one, with the same life in them, and play on to the end.
// Usage (repo root): OLD=/path/to/live/prototype/index.html node tools/old-saves.js save1.json [save2.json ...]
// A save file is the localStorage of a real game as JSON. Collect them with SAVES=folder node tools/journey.js on the old build (from v72.50), at every reload.
// Fails when a save won't open, opens with other money, age, family or phase than the old build shows, breaks a screen, or can't reach the end.
const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path'),page=require('./page.js');
const NEW=process.env.HTML||path.join(__dirname,'..','prototype','index.html'),OLD=process.env.OLD;let errs=0,n=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x}`)};
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const open=(html,keep,tag)=>{const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){for(const k in keep)w.localStorage.setItem(k,keep[k]);w.localStorage.removeItem('pie-live');w.Math.random=mb(7);w.__audit=1;w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=()=>({finished:Promise.resolve(),cancel(){}});w.HTMLCanvasElement.prototype.getContext=()=>null;w.onerror=e=>bad('script error',tag+': '+e)}});
  dom.window.console.error=(...a)=>bad('script error',tag+': '+String(a[0]&&a[0].stack||a[0]).slice(0,300));return dom};
const LIFE=`(()=>{const F=S.fam.find(f=>f.human),m=F.m;return JSON.stringify({name:m.name,age:m.age,ch:S.ch,phase:S.phase,gens:F.gens.length,job:m.job,home:m.home,money:POTS.map(([k])=>Math.round(m[k]||0)),debts:Object.values(m.d).map(Math.round),slices:Object.values(m.lv).map(Math.round),kids:m.kids.map(k=>k.name),pt:m.pt&&m.pt.name})})()`;
const oldH=OLD&&page(OLD),newH=page(NEW);
for(const f of process.argv.slice(2)){const keep=JSON.parse(fs.readFileSync(f,'utf8')),tag=path.basename(f,'.json');n++;
  const dom=open(newH,keep,tag),w=dom.window,q=s=>w.document.querySelector(s);if(!w.eval('loadSave()')){bad('will not open',tag);continue}
  const a=w.eval(LIFE);if(oldH){const d0=open(oldH,keep,tag+' (old build)');d0.window.eval('loadSave()');const b=d0.window.eval(LIFE);d0.window.close();if(a!==b)bad('opens as another life',`${tag}\n  old ${b}\n  new ${a}`)}
  const P=w.__pie,g0=JSON.parse(a);let turns=0,i=0,top=g0.age,lives=new Set(),done=false;
  try{for(;i<4000;i++){const S=P.S,ph=S.phase,F=S.fam[S.cur],m=F&&F.m;if(ph==='end'){done=true;break}if(m)lives.add(m.name);
    if(/undefined|NaN|\[object/.test((q('#plan')||{}).textContent||'')){bad('broken words on screen',`${tag}, ${m&&m.name} ${m&&m.age}, ${ph}`);break}
    if(ph==='card')q('[data-c]').click();else if(ph==='plan'){turns++;F.plan.safeM=6;F.plan.idx=20;{const b=q('#live');b?b.click():P.donePlan()}}else if(ph==='crash')P.crashChoice(0);else if(ph==='free')P.freeChoice(false);else if(ph==='pass')P.afterPass();else{const b=q('#nx')||q('#ok')||q('#go');if(!b){bad('stuck',tag+' in '+ph);break}b.click()}}}catch(e){bad('stopped',tag+': '+e.stack.split('\n').slice(0,2).join(' '))}
  if(!done)bad('never reached the end',`${tag}, ${turns} turns`);const F=P.S.fam.find(x=>x.human);console.log(`${tag}: ${g0.name}, ${g0.age}, opened; ${turns} more turns, ${lives.size} lives met, ${done?'finished':'NOT finished'}; jar ${JSON.stringify(F.m.jar&&{own:F.m.jar.t.length,before:F.m.jar.old.length})}, number ${F.m.en?F.m.en.n:'none'}`);w.close()}
console.log('games',n,'/',n,'errors',errs);process.exitCode=errs||!n?1:0;
