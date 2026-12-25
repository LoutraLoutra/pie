// Window check: the start screen is a window on Hearthmere (v71.66). In a real browser, on a desktop and an iPhone,
// it checks that every start and settings action is still reachable from the scene, in few taps, with readable labels.
//  1. A new player sees the window with the Register glowing; one tap on it starts the story.
//  2. Every spot has a label and a 44 px target inside the screen; labels on the map don't overlap each other.
//  3. Each settings spot opens its choice and comes back to the window in 2 taps, and the choice sticks.
//  4. After a turn is saved, a lit house carries the meeple's name, and one tap on it continues that game.
//  7. The Crier's longest "What changed" tooltip (every rule changed at once) fits on the screen, at 12 px or more, on small phones too.
//  5. The first tap after reopening a game doesn't throw the plan. 6. Figures inside the pay bars are readable on every bar colour.
// Usage: node tools/window-check.js   (HTML=/path/to/index.html to check another build)
const {chromium,devices}=require('playwright');
const path=require('path');
const HTML=path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
const bad=[];let games=0,done=0,errs=0;
const fail=(k,m)=>{bad.push(k);console.log('  ✗ '+k+(m?': '+m:''))};
// Today's menu actions and the spot that now holds each one.
const MUST=['newfam','openreg','openreg2','pastesv','hwbank','hwmira','hwboats','hwmugs','hwcand','hwradio','hwbilly','hwpie'];
const SETTINGS=[['hwbank',null],['hwmira','off'],['hwmugs','2'],['hwcand','1'],['hwradio','1'],['hwbilly','1'],['hwboats','done']];

async function boxes(p){return p.evaluate(()=>[...document.querySelectorAll('.hws,.hwl,.hwr')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return{id:e.id||e.htmlFor||e.textContent,l:e.classList.contains('hwl')||e.classList.contains('hwr'),pri:e.classList.contains('pri'),x:r.x,y:r.y,w:r.width,h:r.height,fs:parseFloat(cs.fontSize),txt:(e.textContent||'').trim()}}))}
async function toWindow(p){await p.waitForSelector('.hw',{timeout:8000})}

async function run(name,opts){games++;console.log(name);const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});const p=await b.newPage(opts);
  p.on('pageerror',e=>{errs++;console.log('  page error: '+e.message)});
  await p.goto('file://'+HTML);await toWindow(p);
  // 1. a new player
  const first=await p.evaluate(()=>({first:!!document.querySelector('.hw.first'),glow:!!document.querySelector('#newfam.glow'),lit:!!document.querySelector('#cont')}));
  if(!first.first||!first.glow)fail(name+' new player: the Register should glow and the rest stay quiet',JSON.stringify(first));
  if(first.lit)fail(name+' new player: a lit house with no saved game');
  // the logo is really there, and it is the only thing said beside the buttons
  const top=await p.evaluate(()=>{const i=document.querySelector('.top .logo');return{ok:!!i&&i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().height>=90&&i.alt==='PIE',p:document.querySelectorAll('.top p').length}});if(!top.ok)fail(name+' the PIE logo is missing, too small or did not load');if(top.p)fail(name+' the banner has a paragraph again');
  // Billy is the real drawing, whole, inside the scene, and on a wide screen his button covers him
  const bil=await p.evaluate(()=>{const g=document.querySelector('.hwbil svg'),s=document.querySelector('.hwsvg').getBoundingClientRect();if(!g)return null;const r=g.getBoundingClientRect(),b=document.querySelector('#hwbilly').getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;return{whole:r.left>=s.left&&r.right<=s.right&&r.bottom<=s.bottom+1,big:r.width/s.width>.15,ear:!!g.querySelector('.ear'),on:innerWidth<=640||b.left<=cx&&b.right>=cx&&b.top<=cy&&b.bottom>=cy&&b.width>=r.width*.8}});if(!bil||!bil.whole||!bil.big||!bil.ear||!bil.on)fail(name+' Billy is not whole, not his real drawing, or his button is not on him',JSON.stringify(bil));
  // 2. every action reachable, labelled, big enough, on screen
  const B=await boxes(p),vw=opts.viewport?opts.viewport.width:390;
  for(const id of MUST){const e=await p.$('#'+id);if(!e){fail(name+' missing spot '+id);continue}const v=await e.isVisible();if(!v)fail(name+' spot not visible: '+id)}
  for(const x of B.filter(x=>!x.l)){if(x.w<44||x.h<44)fail(name+' target under 44 px: '+x.id,`${Math.round(x.w)}x${Math.round(x.h)}`);if(x.x<0||x.x+x.w>vw+1)fail(name+' spot off screen: '+x.id)}
  const L=B.filter(x=>x.l||(!x.l&&x.txt&&x.w>44));for(const x of L){if(x.fs<11)fail(name+' label text under 11 px: '+x.id)}
  // v71.88 (Loutra, iPhone): region names were SVG text that shrank with the scene to about 5 px. Any text in the scene must read at 11 px or more.
  const svgT=await p.evaluate(()=>[...document.querySelectorAll('.hw svg text')].map(t=>({t:t.textContent,h:t.getBoundingClientRect().height})).filter(x=>x.h&&x.h<11));for(const x of svgT)fail(name+' scene text under 11 px: '+x.t,Math.round(x.h)+' px');
  const regs=B.filter(x=>x.l&&!x.pri&&/^(Saltmarsh|Hollow Downs|Sparkwright|Longfield|Kilnbury|Gildhaven|Brightwater)$/.test(x.txt));if(regs.length<7)fail(name+' region names missing on the map',regs.length+' of 7');
  const map=B.filter(x=>x.l);for(let i=0;i<map.length;i++)for(let j=i+1;j<map.length;j++){const a=map[i],c=map[j];if(a.x<c.x+c.w-2&&c.x<a.x+a.w-2&&a.y<c.y+c.h-2&&c.y<a.y+a.h-2)fail(name+' labels overlap: '+a.id+' and '+c.id)}
  const scroll=await p.evaluate(()=>document.documentElement.scrollWidth-Math.min(innerWidth,screen.width));if(scroll>1)fail(name+' page scrolls sideways by '+scroll+' px');
  // 3. each setting: tap the spot, tap a choice, back at the window
  for(const [id,pick] of SETTINGS){await p.click('#'+id);const ok=await p.waitForSelector('.mo.choose',{timeout:3000}).catch(()=>null);if(!ok){fail(name+' '+id+' opens no choice');continue}
    const sel=pick?`.mo.choose [data-ck="${pick}"]:not([disabled])`:'.mo.choose [data-ck]:not([disabled])';const btns=await p.$$(sel);if(!btns.length){fail(name+' '+id+' has no choice to tap');await p.click('.mo.choose [data-ck]:last-child');continue}
    await btns[btns.length-1].click();/* wait for it to close, not a fixed time: 450 ms was too short on a busy machine (25 Dec) */if(!await p.waitForSelector('.mo.choose',{state:'detached',timeout:3000}).then(()=>1,()=>0)){fail(name+' '+id+' needs more than 2 taps')}await toWindow(p).catch(()=>fail(name+' '+id+' does not come back to the window'))}
  const st=await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('pie-lastsu')||'{}');return{mira:__pie.S.mira||localStorage.getItem('pie-mira2'),humans:(l.humans||[]).length,billy:l.billy,snd:localStorage.getItem('pie-snd')}});
  if(st.humans!==2)fail(name+' mugs: two players did not stick',JSON.stringify(st));if(st.billy!==1)fail(name+' Billy: "always offered" did not stick');if(!/off/.test(String(st.mira)))fail(name+' Mira: lamp out did not switch her off');if(!/1/.test(String(st.snd)))fail(name+' radio: sound setting did not stick');
  // Commons Hall opens every rule on one page, and comes back
  await p.click('#openreg');if(!await p.waitForSelector('#begin',{timeout:3000}).catch(()=>null))fail(name+' Commons Hall does not open all settings');else{await p.evaluate(()=>{__pie.S.reg=false;__pie.render()});await toWindow(p)}
  // 4. play into the first plan turn (one player again), so a save exists, then reload: a lit house continues it in one tap
  await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('pie-lastsu')||'{}');l.humans=[''];l.billy=0;localStorage.setItem('pie-lastsu',JSON.stringify(l));localStorage.setItem('pie-intro','1')});
  await p.click('#newfam');let name0=null;
  for(let i=0;i<80;i++){const ph=await p.evaluate(()=>__pie.S.phase);if(ph==='plan'){name0=await p.evaluate(()=>__pie.S.fam.find(f=>f.human).m.name);break}
    /* setting-off moments (v71.68): tap the case's go button, else a thing in the picture */const c=(await p.$('.mo.somo .go'))||(await p.$('.mo.somo [data-so]:not([data-so="more"]):not([data-so="all"])'))||await p.$('.mo [data-ck]:not([disabled]), .mo .go, .mo button:not(.alt)')||await p.$('#go, #nx, #ok, #begin, #live, .plan .go');/* a pop-up's own button first: a life event over the page left the bot waiting 30 s a try on the button behind it, for 20 minutes (22 Dec) */if(c){await c.click({timeout:2000}).catch(()=>{})}await p.waitForTimeout(250)}
  if(!name0){fail(name+' could not reach the first plan turn to make a save');await b.close();return}
  await p.evaluate(()=>localStorage.setItem('pie-live','0'));await p.goto('file://'+HTML);await toWindow(p);
  const lit=await p.evaluate(()=>{const c=document.querySelector('#cont'),l=document.querySelector('label[for=cont]');return c&&{lab:l&&l.textContent,glow:!!document.querySelector('.hwglow')}});
  if(!lit)fail(name+' no lit house for the saved game');else{if(!lit.lab.includes(name0))fail(name+' lit house label lacks the meeple\'s name',lit.lab);
    await p.click('#cont');await p.waitForTimeout(600);const ph=await p.evaluate(()=>[__pie.S.phase,__pie.S.fam.find(f=>f.human).m.name]);if(ph[0]!=='plan'||ph[1]!==name0)fail(name+' continue did not reopen the saved game',ph.join(' '));
    /* 5. (v72.20) the first tap after reopening a game leaves the plan where it was: "Move up" on the ladder threw it by up to 400 px */
    await p.goto('file://'+HTML);await p.waitForFunction(()=>__pie.S.phase==='plan',null,{timeout:4000}).catch(()=>{});const now=await p.evaluate(()=>[rpK,S.phase+'|'+S.cur]);if(now[0]!==now[1])fail(name+' the first tap after reopening a game would throw the plan',now.join(' vs '))}
  /* 6. (v72.20) the figure inside a bar is readable on every colour a bar can have (WCAG AA 4.5:1) */
  const faint=await p.evaluate(()=>{const L=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]+.05};return[...new Set([...Object.values(FLOWC),...JARS.map(j=>j.c)])].map(c=>{const i=inkOn(c),a=L(c),b=L(i==='#fff'?'#ffffff':i);return[c,Math.max(a,b)/Math.min(a,b)]}).filter(x=>!(x[1]>=4.5)).map(x=>x[0]+' '+x[1].toFixed(2))});if(faint.length)fail(name+' a figure inside a bar is faint',faint.join(', '))
  /* 7. (v72.22) the longest tooltip the Crier can write: polCard's own words with every rule worse at once, shown from the top and the foot of the screen */
  const was=p.viewportSize();for(const[w,h]of name==='iphone'?[[was.width,was.height],[320,568],[375,553],[844,390]]:[[was.width,was.height]]){await p.setViewportSize({width:w,height:h});
    const t=await p.evaluate(()=>{const F=__pie.S.fam.find(f=>f.human),m=F.m,P=pull(),was={...P},K=[S.ch,m.polA,addMo,foodArr];let line='';
      try{S.ch=CPA;m.polA=null;foodArr=()=>[1,...Array(400).fill(2)];addMo=(q,o)=>{line=o.line};
        Object.assign(P,{sp:[[12548,68],['mt',75]],bnd:[1,.5],rel:[1,.5],mt:[1,.5],care:[1,2.4],jobW:[1,2],sickW:[1,2]});polCard(F)}finally{Object.assign(P,was);[S.ch,m.polA,addMo,foodArr]=K}
      const d=document.createElement('div');d.innerHTML=line;const s=d.querySelector('[data-tip]');if(!s)return{n:0};document.body.appendChild(s);const n=(s.dataset.tip.match(/\*\*/g)||[]).length/2,out=[];
      for(const y of[20,innerHeight-30]){s.style.cssText=`position:fixed;left:20px;top:${y}px`;showTip(s);const b=tipBox.getBoundingClientRect();out.push([b.left,b.top,b.right,b.bottom].map(Math.round));}
      const fs=parseFloat(getComputedStyle(tipBox).fontSize);hideTip();s.remove();return{n,out,fs,W:innerWidth,H:innerHeight}});
    if(t.n!==8)fail(name+' the longest Crier tooltip was not built: expected 8 things',String(t.n));else{const off=t.out.filter(b=>b[0]<0||b[1]<0||b[2]>t.W||b[3]>t.H);if(off.length||t.fs<12)fail(name+` the longest Crier tooltip does not fit on ${w}x${h}`,JSON.stringify(t));else console.log(`  longest Crier tooltip on ${w}x${h}: ${t.out[0][2]-t.out[0][0]}x${t.out[0][3]-t.out[0][1]} at ${t.fs} px`)}}
  await p.setViewportSize(was);
  /* 8. (v72.28) no plan is wider than the screen: every stage of life, working or stopped, poor or rich, every fold open. In retirement one long button pushed the plan 23 px off an iPhone, and taps landed beside the buttons */
  const wide=await p.evaluate(()=>{const W=Math.min(innerWidth,screen.width),keep=__pie.S,out=[];let n=0;for(const age of[18,24,30,40,55,62,68,75,83])for(const stop of[0,1])for(const rich of[0,1]){S=newGame({...keep.su,humans:['A'],bots:[],gens:3,mode:'Balanced',depth:'full'});S.cur=0;S.phase='plan';const F=ME(),m=F.m;m.age=age;m.adv1=m.advJ=18;if(stop)F.work='stop';if(rich)Object.assign(m,{cash:1e6,idx:2e6,sh:5e5,home:9e5,homeType:'family'}),m.d.mort=2e5;else m.d.card=2e4,m.d.student=6e4;
    render();document.querySelectorAll('.mo').forEach(e=>e.remove());document.querySelectorAll('#plan details').forEach(d=>d.open=true);n++;const x=document.documentElement.scrollWidth-W;if(x>1){const e=[...document.querySelectorAll('#plan *')].filter(e=>!e.children.length&&e.getBoundingClientRect().right>W+1)[0];out.push(`${age}${stop?', stopped work':''}: ${x} px, "${e?e.textContent.slice(0,40):'?'}"`)}}S=keep;render();return{n,out}});
  if(wide.n!==36)fail(name+' the plan was not measured at every stage of life',String(wide.n));if(wide.out.length)fail(name+' the plan is wider than the screen',wide.out.length+' of 36, e.g. '+wide.out[0]);
  done++;await b.close()}

(async()=>{await run('desktop',{viewport:{width:1280,height:900}});await run('iphone',devices['iPhone 13']);
  console.log(`games ${done} / ${games} errors ${errs}`);
  const c={};bad.forEach(k=>c[k]=(c[k]||0)+1);Object.entries(c).forEach(([k,n])=>console.log(`${n} x ${k}`));
  process.exit(bad.length||errs||done<games?1:0)})();
