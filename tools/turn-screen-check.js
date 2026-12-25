// The turn screen and the End turn stage (js/51-turn-screen.js, layout D), on three window sizes and a phone.
// Fails when:
//  - the order across the page breaks: home scene at the very top, then people, PIE and money, then "What next?" as Earn, Spend, Invest, Do;
//  - a box appears twice (left over, owned, owed, "Work can stop at", living costs covered), or the page scrolls sideways;
//  - the home scene is not as wide as the window, or is redrawn without the street on either side;
//  - a box is shorter than what is in it, so its last lines run over the next one (the Crier ticker is on, as in a real game);
//  - the partner's quick look does not open, is cut off by the window, or does not close;
//  - the years on the stage do not add up to what the money engine did, a question half-way loses the years before it,
//    or the PIE at the end of the stage is not the PIE on the next screen.
// Usage (repo root): node tools/turn-screen-check.js   (HTML=... for another build)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
const SIZES=[['1000',{viewport:{width:1000,height:800}}],['1440',{viewport:{width:1440,height:900}}],['1920',{viewport:{width:1920,height:1080}}],['iphone',{...devices['iPhone 13']}]];
async function open(b,o){const c=await b.newContext({...o,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(5000);await p.addInitScript(()=>{localStorage.setItem('pie-intro','1')});await p.goto(HTML);await p.waitForTimeout(400);
  await p.evaluate(async()=>{await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();document.querySelectorAll('.mo').forEach(e=>e.remove());setMira(false);
    const F=S.fam.find(f=>f.human),m=F.m;S.lived=1;S.first=null;S.ch=4;S.phase='plan';S.cur=S.fam.indexOf(F);Object.assign(m,{hunt:null,noJob:0,study:0,forced:false,age:38,tmp:[],pend:[],home:250000,rent:0,cash:15000,idx:20000,mortEnd:63});m.d.mort=120000;setJob(m,'tech',2);F.work='steady';F.card=null;F.cardMsg=null;F.moq=[];if(!m.pt||!m.pt.on)newPartner(F);F.moq=[];render();document.querySelectorAll('.mo').forEach(e=>e.remove())});
  await p.waitForTimeout(500);await p.evaluate(()=>{ME().moq=[];document.querySelectorAll('.mo').forEach(e=>e.remove())});return p}
async function one(b,[tag,o]){n++;const p=await open(b,o);p.on('pageerror',e=>bad('page error',tag+': '+e.message));
  const r=await p.evaluate(()=>{const top=q=>{const e=document.querySelector(q);return e&&e.checkVisibility()?e.getBoundingClientRect().top+scrollY:null},hs=document.querySelector('#homesc').getBoundingClientRect(),x=()=>{const y=scrollY;scrollTo(400,y);const v=scrollX;scrollTo(0,y);return v};
    const v=q=>[...document.querySelectorAll(q)].filter(e=>e.checkVisibility()),t=v('.board>*').map(e=>e.innerText).join('\n');
    return{home:top('#homesc'),gen:top('.status'),me:top('#meeple'),pie:top('#pie'),bars:Math.min(...v('.piebox .bar,.piebox [data-k]').map(e=>e.getBoundingClientRect().top+scrollY)),money:top('#tsmoney'),flow:top('#flow'),plan:top('#tsh'),over:['#plan','.board','#meeple','.piebox','#tsmoney','#road'].filter(q=>{const e=document.querySelector(q);return e&&e.checkVisibility()&&e.scrollHeight>e.clientHeight+3}),x:x(),w:[Math.round(hs.left),Math.round(hs.right),innerWidth],side:+(document.querySelector('#homesc svg[data-wide]')?.getAttribute('viewBox')||'0 0 0').split(' ')[2]>900,
      esi:v('#plan .esi').map(e=>(e.querySelector('h2,h3')||e).innerText.trim().split(/\s/)[0]),dup:[['left over',/left over each year/gi],['owned',/^owned$/gim],['owed',/^owed$/gim],['living costs covered',/of living costs covered/gi],['how long',/How long the money lasts/gi]].map(([k,x])=>[k,(t.match(x)||[]).length]).filter(x=>x[1]>1)}});
  if(!(r.home<r.gen&&r.gen<r.me&&r.me<=r.pie&&r.money<r.plan&&r.me<r.plan)||r.home==null||r.pie==null)bad('the page is in the wrong order',tag+': '+JSON.stringify(r));
  if(r.esi.join()!=='Earn,Spend,Invest,Do')bad('"What next?" is not Earn, Spend, Invest, Do',tag+': '+r.esi);if(r.over.length)bad('a box is shorter than what is in it',tag+': '+r.over);if(r.x)bad('the page scrolls sideways',tag+': '+r.x);if(r.dup.length)bad('the same box twice',tag+': '+JSON.stringify(r.dup));
  if(Math.abs(r.w[0])>1||r.w[2]-r.w[1]>20)bad('the home is not as wide as the window',tag+': '+r.w);if(tag!=='iphone'&&!r.side)bad('nothing stands on either side of the home',tag);
  /* a rung of the ladder keeps room for its words, however long its money line is (v72.78: on a phone the ISA rung was a column two words wide) */
  const nar=await p.evaluate(()=>{const F=ME();F.lad=['card','safe','isa','sl'];F.isaMax=true;F.isaAmt=0;render();return[...document.querySelectorAll('#plan .ladg .rung')].filter(e=>e.checkVisibility()).map(e=>[Math.round(e.querySelector('.rb').clientWidth/e.clientWidth*100),e.querySelector('.rb').innerText.slice(0,30)]).concat([[document.querySelector('#plan [data-isaamt]')?100:0,'no ISA rung']]).filter(x=>x[0]<50)});
  if(nar.length)bad('a rung is squeezed',tag+': '+JSON.stringify(nar));
  /* a redraw keeps the street */
  if(tag!=='iphone'&&!(await p.evaluate(async()=>{const e=document.querySelector('#homesc');e.dataset.k='';renderHome();await new Promise(r=>setTimeout(r,100));const v=e.querySelector('svg[data-wide]');return!!v&&+v.getAttribute('viewBox').split(' ')[2]>900})))bad('the street is gone after a redraw',tag);
  /* the partner's quick look */
  await p.locator('#tspt').scrollIntoViewIfNeeded();await p.locator('#tspt').click();await p.waitForTimeout(150);
  const q=await p.evaluate(()=>{const e=document.querySelector('.tspop');if(!e)return null;const r=e.getBoundingClientRect();return{l:r.left,r:r.right,t:r.top,b:r.bottom,w:innerWidth,h:innerHeight,d:/Dream/.test(e.textContent)}});
  if(!q)bad('no quick look at the partner',tag);else{if(q.l<0||q.r>q.w+1||q.t<-1||q.b>q.h+1)bad('the quick look is cut off',tag+': '+JSON.stringify(q));if(!q.d)bad('the quick look leaves out their dream',tag)}
  await p.locator('#tspt').click();if(await p.evaluate(()=>!!document.querySelector('.tspop')))bad('the quick look does not close',tag);
  /* a turn, with a market crash half-way */
  await p.mouse.move(2,2);
  await p.evaluate(()=>{window.__R=null;window.__q=0;const o=tsEnd;tsEnd=async(F,a)=>{window.__rows=F.cs.rows.map(rowVals).map(({I,O,ti})=>({out:O.living+O.int+(O.rep||0),in:ti-(I.drI||0)-(I.drP||0)}));window.__T=TS.R.map(y=>y&&y.go);window.__n=TS.R.filter(Boolean).length;return o(F,a)};document.querySelector('#live').click()});
  let end=null,crash=0;for(let i=0;i<240&&!end;i++){await p.waitForTimeout(60);const s=await p.evaluate(()=>{const mo=[...document.querySelectorAll('.mo')].pop();if(mo){const b=[...mo.querySelectorAll('button')].filter(x=>!x.disabled&&x.checkVisibility());(b.find(x=>/\bgo\b/.test(x.className))||b[0])?.click();return{}}if(['crash','free'].includes(S.phase)){document.querySelector('#plan .card .opt button')?.click();return{c:1}}
      if(document.querySelector('#tsn')){const T=document.querySelector('#tst');return{end:{rows:__rows,go:__T,n:__n,dots:T.querySelectorAll('.tsyr .dn').length,say:document.querySelector('#tsi').textContent,want:Ck(__T.reduce((a,y)=>a+y.in,0)),sl:[...T.querySelectorAll('.tssl [data-k]')].map(e=>[e.dataset.k,parseInt((e.querySelector('em')||e).textContent.replace(/^\D+/,''))]),v:slicePts(ME().m),gap:document.documentElement.scrollWidth-Math.min(innerWidth,screen.width)}}}return{}});if(s.c)crash=1;if(s.end)end=s.end}
  if(!end){bad('the stage never ends',tag+': '+await p.evaluate(()=>S.phase));await p.context().close();return}
  if(end.n!==5||end.go.length!==5||end.dots!==5)bad('the stage lost a year',`${tag}: ${end.n} of 5, ${end.dots} lit`);
  end.go.forEach((g,i)=>{const w=end.rows[i];if(!w||!g)return;if(Math.abs(g.in-w.in)>1||Math.abs(g.live+g.debt-w.out)>1)bad('the stage and the money engine disagree',`${tag}, year ${i+1}: ${Math.round(g.in)} / ${Math.round(w.in)}, ${Math.round(g.live+g.debt)} / ${Math.round(w.out)}`)});
  if(end.say!==end.want||/◕0$/.test(end.say))bad('the five-year total is wrong',`${tag}: ${end.say} / ${end.want}`);
  for(const[k,v]of end.sl)if(v!==Math.round(end.v[k]))bad('the PIE on the stage is not the one that follows',`${tag}, ${k}: ${v} / ${Math.round(end.v[k])}`);if(end.sl.length!==6)bad('not six slices on the stage',tag);
  /* a redraw while the player reads (the ticker's settings redraw the page) keeps the totals, the reasons and the button */
  {const q=await p.evaluate(()=>{const t=()=>document.querySelector('#tst').innerText.replace(/\s+/g,' '),a=t();render();return[a===t(),!!document.querySelector('#tsn'),document.querySelectorAll('#tswhy .in').length]});if(!q[0]||!q[1]||!q[2])bad('a redraw at the end loses the stage',tag+': '+q)}
  await p.evaluate(()=>document.querySelector('#tsn').click());let ph='';for(let i=0;i<100&&ph!=='recap';i++){await p.waitForTimeout(80);ph=await p.evaluate(()=>{document.querySelectorAll('.mo').forEach(m=>m.querySelector('button.go,button')?.click());return S.phase})}
  if(ph!=='recap')bad('no recap after the stage',tag+': '+ph);else if(await p.evaluate(()=>!!document.querySelector('.twhy,.ba')||document.body.classList.contains('ts-run')))bad('the recap still has the old boxes, or the stage is still up',tag);else if(await p.evaluate(()=>{const e=document.querySelector('#plan');return e.scrollHeight>e.clientHeight+3}))bad('a box is shorter than what is in it',tag+': recap');
  await p.context().close()}
/* the years before a question half-way stay on the stage */
async function half(b){n++;const p=await open(b,SIZES[1][1]);const r=await p.evaluate(()=>{const F=ME(),m=F.m;S.phase='living';S.y=2;F.cs=newCS(m);const T=tsState(F);T.R[0]={go:{in:1}};T.R[1]={go:{in:2}};S.phase='crash';tsBody();S.phase='living';const e=document.createElement('div');document.body.append(e);const T2=tsState(F);m.age++;const T3=tsState(F);m.age--;return T2===T&&T3===T&&T2.R.length===2});if(!r)bad('a question or a redraw half-way empties the stage');await p.context().close()}
(async()=>{const b=await chromium.launch();await Promise.all([...SIZES.map(s=>one(b,s).catch(e=>bad('stopped',s[0]+': '+e.message.replace(/\s+/g,' ').slice(0,700)))),half(b)]);await b.close();console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0)})();
