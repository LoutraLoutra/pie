// What stands around the home (js/54-around-home.js), in a real browser, on a computer and a phone.
// Fails when:
//  - a region has no welcome sign with its name, or two regions share a line-up of trees or of animals;
//  - a drawing holds NaN or undefined, or the page scrolls sideways;
//  - a sign, boards, graffiti or tumbleweed says something else than the state of the place (busy: whole; thinning: a letter hangs; shut: it has fallen);
//  - a shut place in a town that still turns out (three nights or more at the hall) has graffiti or tumbleweed, or no flower tubs; a thinning library has no volunteers' board;
//  - the hall's lit windows are not its real nights (js/42-hall.js);
//  - words on a sign take the page's text colour instead of their own (first build: dark on dark);
//  - the car stands on the road, or a bike rider is drawn from the front (Loutra, 25 Dec);
//  - the shared places or the welcome sign are outside what a phone shows;
//  - drawing the town changes the life or the save.
// Usage (repo root): node tools/around-home-check.js   (HTML=... for another build)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
async function one(b,[tag,o]){const c=await b.newContext({...o,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',tag+': '+e.message));await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(400);
  const out=await p.evaluate(async tag=>{await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();document.querySelectorAll('.mo').forEach(e=>e.remove());setMira(false);
    const F=S.fam.find(f=>f.human),m=F.m,E=[],no=(k,x)=>E.push([k,x]);S.lived=1;S.first=null;S.phase='plan';S.cur=S.fam.indexOf(F);Object.assign(m,{age:38,hunt:null,noJob:0,study:0,forced:false,tmp:[],pend:[],home:250000,homeType:'starter',rent:0,cash:15000,mortEnd:63});m.d.mort=120000;setJob(m,'tech',2);F.work='steady';F.card=null;render();await new Promise(r=>setTimeout(r,200));ME().moq=[];document.querySelectorAll('.mo').forEach(e=>e.remove());
    /* reading the town changes nothing: with the hall's record there and without it */
    for(const h of[undefined,{act:0,L:[0,1,0,1,1],out:{}},{act:-1,L:[1,1,1,1,1],out:{}}]){if(h)S.hall=h;else delete S.hall;const a=JSON.stringify(S);townFor(F);if(JSON.stringify(S)!==a)no('looking at the town changes the save',JSON.stringify(h))}
    delete S.hall;const real=townFor,el=document.querySelector('#homesc'),trees={},beasts={};let n=0;
    const STATES=[{hall:[1,1,1,1,1],lib:2,yth:2,own:2},{hall:[0,1,0,1,0],lib:1,yth:1,own:1},{hall:[0,0,0,0,0],lib:0,yth:0,own:0},{hall:[1,1,1,0,0],lib:0,yth:0,own:0}];
    for(const rg of Object.keys(VOICE))for(const[ai,age]of[20,38,60,72,86].entries())for(const[si,t]of STATES.entries()){n++;const at=`${tag}, ${VOICE[rg]}, ${age}, state ${si}`;m.reg=rg;m.age=age;window.townFor=townFor=F=>({...real(F),...t});el.dataset.k='';renderHome();tsWide();
      const v=el.querySelector('svg[data-wide]');if(!v){no('no town around the home',at);continue}
      if(/NaN|undefined/.test(v.outerHTML))no('a broken drawing',at);
      const w=v.querySelector('[data-town]');if(!w||w.dataset.town!==VOICE[rg]||!w.textContent.includes(VOICE[rg]))no('the welcome sign is wrong',at);
      const vb=v.getBoundingClientRect(),inn=e=>{const r=e.getBoundingClientRect();return r.left>=vb.left-2&&r.right<=vb.right+2};
      if(!inn(w))no('the welcome sign is cut off',at);for(const k of['hall','lib','yth']){const e=v.querySelector(`[data-place="${k}"] [data-sign]`);if(!e||!inn(e))no('a shared place is off the screen',at+': '+k)}
      for(const e of v.querySelectorAll('[data-place]')){const k=e.dataset.place,lv=+e.dataset.lv,want=k==='fnd'?2:si===3?(k==='hall'?1:0):2-si,cared=si===3&&lv===0;if(!!e.querySelector('[data-tubs]')!==cared)no('flower tubs in the wrong place',`${at}: ${k}`);if(k==='lib'&&!!e.querySelector('[data-volunteers]')!==(lv===1))no('the volunteers\' board is wrong',at);if(lv!==want)no('a place shows the wrong state',`${at}: ${k} ${lv}`);const sg=e.querySelector('[data-sign]');if(sg&&+sg.dataset.sign!==lv||!!e.querySelector('[data-fell]')!==(!!sg&&lv===0))no('a sign says something else',`${at}: ${k}`);if(!!e.querySelector('[data-graffiti]')!==(lv===0&&!!sg&&!cared))no('graffiti in the wrong place',`${at}: ${k}`)}
      if(!!v.querySelector('[data-tumbleweed]')!==(si===2))no('tumbleweed in the wrong town',at);
      for(const e of v.querySelectorAll('[data-sign] text,[data-town] text')){const s=getComputedStyle(e),L=(s.fill.match(/\d+/g)||[]).slice(0,3).reduce((a,x)=>a+ +x,0);if(L<560||s.stroke!=='none')no('a sign is hard to read',at+': '+e.textContent)}
      if(si===0){const T=[...new Set([...v.querySelectorAll('[data-tree]')].map(e=>e.dataset.tree))].sort(),A=[...new Set([...v.querySelectorAll('[data-animal]')].map(e=>e.dataset.animal))].sort();if(T.length<2)no('one kind of tree',at);if(!A.length)no('no animals',at);if(ai===1){trees[rg]=T.join();beasts[rg]=A.join()}}
      const q=v.querySelector('[data-car]');if(q){const tyre=[...q.querySelectorAll('circle')].map(e=>e.getBoundingClientRect().bottom),k=vb.height/380,road=v.getScreenCTM().f+340*v.getScreenCTM().d;if(tyre.length&&Math.max(...tyre)>road+1)no('the car is on the road',at)}
      const R=[...v.querySelectorAll('[data-rider]')];if(rg==='spark'&&!R.length)no('nobody rides a bike in Sparkwright',at);if(R.some(e=>e.dataset.rider!=='side'))no('a rider is not seen from the side',at);
    }
    for(const[k,x]of[['trees',trees],['animals',beasts]])if(new Set(Object.values(x)).size!==7)no('two regions share their '+k,JSON.stringify(x));
    /* the hall's windows are its nights, one by one */
    m.age=38;for(const L of[[1,0,0,0,0],[0,1,0,1,1],[1,1,1,0,1]]){townFor=F=>({...real(F),hall:L});el.dataset.k='';renderHome();const lit=[...el.querySelectorAll('[data-place="hall"] rect[width="14"][height="22"]')].map(e=>+/ffd45e|ffdf86/.test(e.getAttribute('fill')));if(lit.join()!==L.join())no('the hall lights the wrong nights',lit+' / '+L)}
    /* a scene kept from before the town still draws */
    const old={...window.__hsPrev};delete old.rg;delete old.town;if(/NaN|undefined|data-place/.test(PIEHome.render(old,{id:'o'})))no('an old saved scene breaks',tag);
    const y=scrollY;scrollTo(400,y);if(scrollX>0)no('the page scrolls sideways',tag+': '+scrollX);return{E,n}},tag);
  out.E.forEach(e=>bad(...e));n+=out.n;await c.close()}
(async()=>{const b=await chromium.launch();await Promise.all([['computer',{viewport:{width:1440,height:900}}],['phone',{...devices['iPhone 13']}]].map(s=>one(b,s).catch(e=>bad('stopped',s[0]+': '+e.message.slice(0,600)))));await b.close();console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0)})();
