// Ticker check (v72.29). Loutra, 23 Dec, on an iPhone: the ticker "was much, much too fast" and its options button was "hidden underneath the dev notes button".
//  1. Speed, measured on the moving band: a player who never chose gets Slow, also where the old default was saved for them; a chosen Slow or Fast is kept; no speed is faster than 50 px a second.
//  2. On every phone size, with the longest things the corner can hold, no floating button lies under another: on the plan, while years pass, with a pet's card, with the settings open, ticker on and off.
//  3. A real tap on ⚙ opens the settings, all of the sheet is on the screen or scrolls, and taps on a speed and "off" work.
// Usage: node tools/ticker-check.js   (HTML=/path/to/index.html to check another build; SHOTS=folder to keep pictures)
const {chromium,devices}=require('playwright'),path=require('path'),covered=require('./covered.js');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SHOTS=process.env.SHOTS;
const MAX=50,bad=[];let done=0,errs=0;const fail=m=>{bad.push(m);console.log('  ✗ '+m)};
const PHONES={'iPhone SE':devices['iPhone SE'],'iPhone 13':devices['iPhone 13'],'iPhone 14 Pro Max':devices['iPhone 14 Pro Max'],'iPhone 13 sideways':devices['iPhone 13 landscape']};
const quiet=p=>p.evaluate(()=>document.querySelectorAll('.mo,#tutov,.pwalk').forEach(m=>m.remove()));

async function open(b,o,tk){const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('  page error: '+e.message)});
  await p.addInitScript(tk=>{localStorage.setItem('pie-plays','9');localStorage.setItem('pie-intro','1');if(tk&&!localStorage.getItem('pie-tk'))localStorage.setItem('pie-tk',JSON.stringify(tk))},tk);
  await p.goto(HTML);await p.waitForSelector('.hw');await p.evaluate(()=>{if(typeof FRESH!=='undefined')store.set('pie-show',{id:FRESH.id,n:FRESH.n});startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');S.phase='living';render()});
  await p.waitForFunction(()=>/tkscroll/.test((document.querySelector('.tkrun')||{style:{}}).style.animation)||tkSet().on===0,null,{timeout:6000});await quiet(p);return p}
const speed=p=>p.evaluate(async()=>{const r=document.querySelector('.tkrun'),x=()=>new DOMMatrix(getComputedStyle(r).transform).e,a=x(),t=performance.now();await new Promise(f=>setTimeout(f,1000));return Math.abs(x()-a)/(performance.now()-t)*1000});

async function speeds(b){const V={};for(const[k,tk]of[['never chose',null],['old default saved',{on:1,sp:'normal',t:{fun:0}}],['chose slow',{on:1,sp:'slow'}],['chose fast',{on:1,sp:'fast'}],['chose normal',{on:1,sp:'normal',v:2}]]){
    const p=await open(b,devices['iPhone 13'],tk);V[k]=await speed(p);const s=await p.evaluate(()=>tkSet());if(tk&&tk.t&&s.t.fun)fail(k+': the topics they picked are lost');await p.context().close()}
  console.log('px a second: '+Object.entries(V).map(([k,v])=>`${k} ${v.toFixed(0)}`).join(', '));const same=(a,b)=>Math.abs(V[a]-V[b])<3;
  if(!same('never chose','chose slow'))fail('a player who never chose a speed does not get Slow');if(!same('old default saved','chose slow'))fail('the old default speed is kept as if it had been chosen');
  if(!(V['chose slow']+5<V['chose normal']&&V['chose normal']+5<V['chose fast']))fail('Slow, Normal and Fast are not three different speeds');for(const k in V)if(V[k]>MAX+2)fail(`${k}: ${V[k].toFixed(0)} px a second is too fast to read`);done++}

async function corner(b,name){const p=await open(b,PHONES[name],null);
  const see=async w=>{await p.waitForTimeout(600);for(const m of await p.evaluate(covered))fail(`${name}, ${w}: ${m}`);const o=await p.evaluate(v=>[...document.querySelectorAll('.livebar button,.pwalk button,#tkcog,#notesfab')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<0||r.right>v.width+1||r.top<0||r.bottom>v.height+1)}).map(e=>e.id),p.viewportSize());/* innerWidth grows with a page that is too wide */if(o.length)fail(`${name}, ${w}: off the screen: ${o}`);
    if(SHOTS)await p.screenshot({path:path.join(SHOTS,`${name}-${w}.png`.replace(/ /g,'_'))})};
  await p.evaluate(()=>{for(let i=0;i<12;i++)noteAdd('a note');notesBadge()});/* the widest badge */if(!await p.$('#notesfab'))fail(name+': no notes button, so nothing was tested');
  await see('years passing');
  await p.evaluate(()=>{const d=document.createElement('div');d.className='pwalk';d.innerHTML=`<span class="pbody">${petSvg(pkey({k:'dog',name:'Bartholomew'}))}</span><div><b>Bartholomew</b> has brought you the lead.<br><button class="go">🦮 Walkies</button> <button class="lnk">Not now</button></div>`;document.querySelector('.livebar').remove();document.body.appendChild(d)});await see('pet card');await quiet(p);
  await p.tap('#tkcog',{timeout:3000}).catch(()=>{fail(name+': a tap on ⚙ does not reach it');return p.evaluate(()=>document.querySelector('#tkcog').click())});await see('settings open');
  const sh=await p.evaluate(()=>{const e=document.querySelector('#tkset');if(!e)return null;const r=e.getBoundingClientRect();return r.top<0||r.bottom>innerHeight});if(sh==null)fail(name+': ⚙ opens nothing');else if(sh)fail(name+': the settings run off the screen');
  for(const[sel,ok]of[['[data-tksp=fast]',()=>tkSet().sp==='fast'],['#tkoff',()=>tkSet().on===0]]){await p.tap(sel,{timeout:3000}).catch(()=>fail(`${name}: a tap on ${sel} does not reach it`));if(!await p.evaluate(ok))fail(`${name}: ${sel} does nothing`)}
  await p.evaluate(()=>render());await quiet(p);await see('ticker off');done++;await p.context().close()}

(async()=>{const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  const J=[['speeds',()=>speeds(b)],...Object.keys(PHONES).map(n=>[n,()=>corner(b,n)])];await Promise.all(J.map(([k,f])=>f().catch(e=>fail(k+': '+e.message.split('\n')[0]))));await b.close();
  console.log(`games ${done} / ${J.length} errors ${errs}`);bad.forEach(m=>console.log('1 x '+m));process.exit(bad.length||errs||done<J.length?1:0)})();
