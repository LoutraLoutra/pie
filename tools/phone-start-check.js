// Phone start check (v72.27): the first screens on an iPhone, from opening the game to setting off.
// Loutra, 22 Dec: "The starting screens weren't working smoothly on my iPhone." window-check.js looked at the start screen standing still and film-check.js at the film's
// pictures; nothing looked at the childhood pictures on a phone, at what happens between two screens, or at a game kept in the player's account.
//  1. While the scripts load, the page shows the window, not an empty game board.
//  2. Nothing moves inside the big picture (a phone would repaint all of it every frame), the account's answer doesn't redraw it, and quick taps don't zoom.
//  3. A game kept only in the account opens with one tap, and a failed fetch says so and can be tried again.
//  4. Every picture from "Where is the cradle?" to the suitcase: words of 10.5 px or more, things to tap 44 px or more, all on the screen, with the longest words the game has.
//  5. From the first question to the last the dark background never lets go (no flash of the page behind), and no tooltip lies over a question.
//  6. The film: its clock runs evenly when the phone's sound clock moves in steps, a phone gets no more dots than it needs, and it only softens the picture when that helps.
// It can't feel what a real iPhone feels like: frame rates here say nothing about one.
// Usage: node tools/phone-start-check.js   (HTML=/path/to/index.html to check another build)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
const bad=[];let done=0,errs=0;const fail=m=>{bad.push(m);console.log('  ✗ '+m)};
/* a stand-in for the player's account: a small store that answers after a moment, as over a phone network */
const ACCOUNT=()=>{const M=new Map();window.__acc={M,down:0,hold:!!window.__hold};const doc=k=>({get:async()=>{do await new Promise(r=>setTimeout(r,150));while(__acc.hold);if(__acc.down)throw Error('offline');return{exists:M.has(k),data:()=>M.get(k)}},set:async v=>{M.set(k,JSON.parse(JSON.stringify(v)))}});
  window.claude={use:async n=>n==='db'?{doc}:n==='user'?{id:async()=>'u1'}:null}};
const open=async(b,o={})=>{const c=await b.newContext({...devices['iPhone 13'],...o.ctx});if(o.block)await c.route(/\/js\/[^/]+\.js$/,r=>r.abort());const p=await c.newPage();if(!o.block)p.on('pageerror',e=>{errs++;console.log('  page error: '+e.message)});if(o.hold)await p.addInitScript(()=>{window.__hold=1});await p.addInitScript(ACCOUNT);await p.goto(HTML);if(!o.block)await p.waitForSelector('.hw');return p};

async function loading(b){const p=await open(b,{block:1});const r=await p.evaluate(()=>{const v=e=>!!e&&e.getClientRects().length>0,s=document.querySelector('.plan>*');return{board:v(document.querySelector('.board')),low:v(document.querySelector('.low')),win:!!s&&/window\.webp/.test(getComputedStyle(s).backgroundImage)&&s.getBoundingClientRect().height>150}});
  if(r.board||r.low)fail('loading: an empty game board shows before the start screen');if(!r.win)fail('loading: no window while the scripts load');done++;await p.context().close()}

async function still(b){const p=await open(b,{hold:1});
  const a=await p.evaluate(()=>document.getAnimations().filter(a=>{const t=a.effect.target,s=t.closest('svg');return a.effect.getTiming().iterations===Infinity&&s&&t!==s&&s.getBoundingClientRect().width>innerWidth*.5}).map(a=>a.animationName));
  if(a.length)fail('start screen: something moves inside the big picture ('+[...new Set(a)]+')');
  await p.evaluate(()=>{document.querySelector('.hwsvg').__same=1;__acc.hold=0});await p.waitForFunction(()=>CLOUD.st==='on',null,{timeout:5000});await p.waitForTimeout(400);
  const s=await p.evaluate(()=>({same:!!document.querySelector('.hwsvg').__same,line:document.querySelector('#cloudst').textContent}));if(!s.same)fail('start screen: drawn again when the account answers, though nothing changed');if(/Checking/.test(s.line))fail('start screen: still says it is checking the account');
  const t=await p.evaluate(()=>['html','body','.hws','.hwscene'].filter(q=>getComputedStyle(document.querySelector(q)).touchAction==='auto'));if(t.length)fail('two quick taps zoom the page: '+t);done++;await p.context().close()}

async function account(b){for(const old of[0,1]){const p=await open(b),n=old?'an earlier game':'a game';await p.waitForFunction(()=>CLOUD.st==='on');
  // a game in the account and nothing on this phone, as after the app clears its storage
  await p.evaluate(async old=>{const mk=()=>{S=newGame({...S.su,humans:['Player 1'],gens:3});S.phase='plan';return{v:PIEV,t:Date.now(),rs:S.rs,name:'Wren',reg:'kiln',age:33,act:1,gens:3,d:pack(S)}};await cloudPut(mk());if(old)await cloudPut(mk());
    ['pie-save','pie-save-old','pie-live'].forEach(k=>localStorage.removeItem(k));S=newGame(S.su);render();__acc.down=1},old);
  const id=old?'#contold':'#cont',lab=()=>p.evaluate(q=>(document.querySelector(`label[for="${q.slice(1)}"]`)||{}).textContent||'',id);if(!await p.$(id)){fail(`account: no lit house for ${n} kept there`);await p.context().close();continue}
  await p.tap(id);await p.waitForTimeout(900);if(!/try again/.test(await lab()))fail(`account: ${n} that can't be fetched says nothing`,await lab());
  await p.evaluate(()=>{__acc.down=0});await p.tap(id,{timeout:1500}).catch(()=>{});await p.waitForFunction(()=>S.phase==='plan',null,{timeout:4000}).catch(()=>fail(`account: ${n} kept only in the account does not open`));await p.context().close()}
  done++}

const LOOK=()=>{const m=document.querySelector('.mo.somo:not(.swap):not(.out)');if(!m)return null;const own=[...m.querySelectorAll('button[data-so]')].map(b=>b.dataset.so),out={h:m.querySelector('h2').textContent,small:[],tiny:[],off:[]};
  m.querySelectorAll('text').forEach(t=>{const c=t.getScreenCTM(),f=parseFloat(getComputedStyle(t).fontSize)*Math.hypot(c.a,c.b),r=t.getBoundingClientRect(),s=t.closest('svg').getBoundingClientRect();if(f<10.5)out.small.push(t.textContent+' '+f.toFixed(1)+' px');if(r.left<s.left-2||r.right>s.right+2)out.off.push(t.textContent)});
  m.querySelectorAll('[data-so]').forEach(e=>{if(e.tagName!=='BUTTON'&&own.includes(e.dataset.so))return;const r=(e.querySelector('.sohb')||e).getBoundingClientRect();if(r.width<44||r.height<44)out.tiny.push(e.dataset.so+' '+Math.round(r.width)+'x'+Math.round(r.height));if(r.left<0||r.right>innerWidth)out.off.push(e.dataset.so)});return out};
const judge=l=>{if(!l)return fail('a childhood picture never came');if(l.small.length)fail(`${l.h}: words too small to read (${l.small.slice(0,3).join('; ')})`);if(l.tiny.length)fail(`${l.h}: too small to tap (${l.tiny.slice(0,3).join('; ')})`);if(l.off.length)fail(`${l.h}: off the edge (${l.off.slice(0,3).join('; ')})`)};
async function walk(b){const p=await open(b);
  await p.evaluate(()=>{window.__gap=0;window.__on=0;const f=()=>{if(__on){let o=0;document.querySelectorAll('.mo').forEach(m=>o=Math.max(o,+getComputedStyle(m).opacity));if(o<.85){__low=(window.__low||0)+1;if(__low>1)__gap++}else __low=0}requestAnimationFrame(f)};f()});
  await p.evaluate(()=>{drOk=()=>true});/* v72.28: when the first dream rules out the other four, the game skips "And one more" by design, which failed this check about 1 time in 8 */
  await p.tap('#newfam');let n=0,seen=[];for(;n<36;n++){await p.waitForFunction(()=>document.querySelector('.mo.choose:not(.swap):not(.out)'),null,{timeout:4000}).catch(()=>{});await p.waitForTimeout(560);   // past the fade in
    const st=await p.evaluate(()=>{window.__on=1;const m=document.querySelector('.mo.choose:not(.swap):not(.out)'),t=document.querySelector('#tipbox.on');return{h:m&&m.querySelector('h2').textContent,tip:t&&t.textContent}});if(!st.h)break;if(st.tip)fail(`${st.h}: a tooltip lies over it ("${st.tip.slice(0,40)}")`);
    if(await p.$('.mo.somo')){judge(await p.evaluate(LOOK));seen.push(st.h)}const fm=await p.$('.mo.fmmo:not(.swap)'),last=!fm&&await p.$('.mo.somo .go');if(last)await p.evaluate(()=>{window.__on=0});
    const q=last?'.mo.somo .go':fm?(await p.$('.fmmo .go')?'.fmmo .go':'.fmmo [data-so]')/* v72.32: the scenes with several beats */:await p.$('.mo.somo')?'.mo.somo .sotown button, .mo.somo .soart [data-so], .mo.somo .soisle [data-so]':'.mo.choose [data-ck]:not([disabled])';await p.locator(q).first().tap();if(last)break;await p.waitForTimeout(230)}
  if(seen.length<9)fail('only '+seen.length+' of the childhood pictures came up: '+seen);const g=await p.evaluate(()=>__gap);if(g)fail(`the page behind flashes up between questions (${g} frames)`);
  if(!await p.waitForFunction(()=>S.phase!=='setup',null,{timeout:4000}).catch(()=>0))fail('closing the suitcase does not start the life');done++;await p.context().close()}
/* the longest words each picture can hold, every one of them, not a lucky draw */
async function longest(b){const p=await open(b);const N=await p.evaluate(()=>{const P=soDrPool(),by=(a,f)=>[...a].sort((x,y)=>f(y)-f(x)),wide=s=>Math.max(...String(s).split(' ').map(w=>w.length))*3+String(s).length,D=by(P.map((d,i)=>i),i=>wide(DR[P[i]].sh||DR[P[i]].t));window.__pic=[];
    const add=(h,svg)=>__pic.push([h,svg]);for(let i=0;i<D.length;i+=5)add('dreams '+i,()=>soWallArt(P,D.slice(i,i+5)));for(let i=0;i<SOLOVE.length;i+=5)add('toys '+i,()=>soToyArt(SOLOVE.slice(i,i+5)));
    const nm=by(NAMES.map((x,i)=>i),i=>NAMES[i].length);add('babies',()=>soBabyArt(nm.slice(0,4).map((n,k)=>[n,k,7+n])));
    const w=by(SOWORDS,x=>x.length).slice(0,6).map(soCap1).join(' · ')+' · 88';SOLOVE.forEach((x,i)=>add('suitcase '+x,()=>{const so={...randomSO({}),love:i,dread:(i+1)%12,name:nm[0],good:i%4,diff:i%3,reg:4},o=recipeCode;recipeCode=()=>w;try{return soCaseArt(so)}finally{recipeCode=o}}));return __pic.length});
  for(let i=0;i<N;i++){const l=await p.evaluate(([i,L])=>{document.querySelectorAll('.mo').forEach(m=>m.remove());soScene({title:__pic[i][0],line:'',svg:__pic[i][1]()});return eval('('+L+')')()},[i,LOOK.toString()]);judge(l)}
  done++;await p.context().close()}

async function film(b){const p=await open(b);const r=await p.evaluate(()=>{if(typeof filmClock!=='function'||typeof filmPace!=='function')return null;const o={};
    // the sound's clock starts late and moves on only every quarter of a second
    let t=0,c={},lo=9,hi=0,off=0;for(let i=1;i<60*40;i++){const now=i*1000/60,a=Math.max(0,Math.floor((now-300)/250)*.25),was=t;t=filmClock(c,t,1/60,a,now);const v=(t-was)*60;lo=Math.min(lo,v);hi=Math.max(hi,v);if(i>60*20)off=Math.max(off,Math.abs(t-(now-300)/1000))}o.clock=[lo,hi,off];
    // how a phone copes: ms a frame takes as the picture gets softer
    const run=f=>{const q=filmPaceNew();let low=1,soft=0;for(let i=0;i<1500;i++){filmPace(q,f(q.crisp,i));low=Math.min(low,q.crisp);if(q.crisp<1)soft++}return{end:q.crisp,low,soft,half:q.half}};
    o.fine=run(()=>16.7);o.saver=run(()=>33.3);o.heavy=run(k=>k>.7?33.3:16.7);o.uneven=run((k,i)=>i%2?16.7:33.3);
    o.dots=[[390,844,3],[430,932,3],[844,390,3]].map(([w,h,d])=>w*h*filmDots(w,h,d,true)**2/1e6);return o});
  if(!r){fail('film: no steady clock for a phone');done++;return p.context().close()}
  if(r.clock[0]<.9||r.clock[1]>1.1)fail('film: it speeds up and slows down with the sound clock ('+r.clock.map(v=>v.toFixed(2))+')');if(r.clock[2]>.3)fail('film: picture and sound drift '+r.clock[2].toFixed(2)+' s apart');
  if(r.fine.low<1||r.fine.half)fail('film: softened for no reason');if(r.saver.end<1||r.saver.soft>60)fail('film: Low Power Mode leaves the picture soft '+JSON.stringify(r.saver));if(r.heavy.end>.7||r.heavy.end<.5)fail('film: a slow phone does not get a lighter picture '+JSON.stringify(r.heavy));if(!r.uneven.half)fail('film: an uneven picture is not steadied to 30 a second');
  if(r.dots.some(v=>v>1.31))fail('film: more dots than a phone needs: '+r.dots.map(v=>v.toFixed(1))+' million');done++;await p.context().close()}

(async()=>{const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  const jobs={loading,still,account,walk,longest,film};await Promise.all(Object.entries(jobs).map(([k,f])=>f(b).catch(e=>fail(k+': '+e.message.split('\n')[0]))));await b.close();
  console.log(`games ${done} / 6 errors ${errs}`);bad.forEach(m=>console.log('1 x '+m));process.exit(bad.length||errs||done<6?1:0)})();
