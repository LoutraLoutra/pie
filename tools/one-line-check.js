// Answers in a line on the plan (js/70-one-line.js), on a computer, an iPhone and a small phone.
// Fails when:
//  - a line does not say what is chosen inside it, or still says the old answer after a change;
//  - a line stands open on a returning player's plan with nothing due, does not open with one tap, closes after a choice inside it, or is still open next turn;
//  - the control a player taps inside a line moves more than 3px;
//  - a jar with money in it is hidden without being named, or a jar changes places within a turn;
//  - tapping an open square of the week does not open the list of what could go there;
//  - "Cut back a commitment" does not open how they live, or the rung arrows can't be reached;
//  - a new player's first ladder is shut, or is still open five years later;
//  - the number, words and handle of a rung stand in another order;
//  - the plan gets wider than the screen, or as long as it was before v72.97.
// Usage (repo root): node tools/one-line-check.js   (HTML=... for another build)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML=path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
const KID="{name:'Ada',born:29,fs:9,tie:80,tieN:1,lean:{}}",OWN='m.home=250000;m.rent=0;m.d.mort=120000;m.cash=15000;m.idx=30000;m.shel=60000;m.maxCard=500;';
const LIVES=[['24','m.age=24;m.cash=4000'],['38','m.age=38;newPartner(F);m.kids=['+KID+'];'+OWN],['72',"m.age=72;F.work='stop';m.kids=["+KID+'];m.home=300000;m.rent=0;m.cash=40000;m.idx=150000;m.shel=200000']];
/* the longest the plan may be at 38 with every line shut, in px: it was 5044, 7228 and 7600 or so with everything open */
const LONG={computer:3900,iphone:4900,'small phone':5200};
/* line, the control inside it (a selector), and what the line must say after */
const TAPS=[['ol-live','[data-budall="-1"]',/^Frugal/],['ol-live','[data-life="trim"]',/being trimmed/],['ol-mo','[data-moa]:not([data-moa="0"])',/extra a year/],['ol-rate','[data-dv="5"]',/✓ Fix for 5 years/],['ol-r-card','[data-lcard="0"]',/off/],['ol-r-safe','[data-sja="0"]',/◕0/],['ol-r-isa','[data-isaamt="5000"]',/5,000/],['ol-week','[data-fwa="xword"]',/crossword/],['ol-year','label:has([data-a="give"])',/Give to charity, 5%/],['ins','label:has(#i-big)',/disaster shield/],['pen','label:has(#penx)',/you 1\d%/]];
async function one(b,[tag,o]){const c=await b.newContext({...o,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>bad('page error',tag+': '+e.message));await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto('file://'+HTML);await p.waitForTimeout(500);
  await p.addStyleTag({content:'.mo{display:none!important}'});/* this check is about the plan only */
  await p.evaluate(async()=>{await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();setMira(false);const F=S.fam.find(f=>f.human);S.lived=1;S.first=null;S.ch=5;S.phase='plan';S.cur=S.fam.indexOf(F);window.B=JSON.stringify(F.m);window.P0=JSON.stringify(F.plan);
    window.setup=js=>{const F=ME(),m=F.m=JSON.parse(B);F.plan=JSON.parse(P0);Object.assign(m,{hunt:null,noJob:0,study:0,pt:null,fcS:null,moX:0,bud:{}});setJob(m,'tech',1);F.work='steady';F.life=null;F.pen=true;F.penX={};F.cardR=true;F.isaMax=true;F.isaAmt=0;F.lad=null;F.dec={};F.acts={};F.ins={};F._fo=null;F._olJ=F._olA=null;F.card=null;['more','ins','mkt','shel','gift'].forEach(k=>{try{unlock(F,k)}catch(e){}});new Function('F','m',js)(F,m);F.moq=[];render()}});
  const say=id=>p.evaluate(id=>{const d=document.querySelector(`#plan [data-fold="${id}"]`);return d?{open:d.open,t:d.querySelector('summary').textContent.replace(/\s+/g,' ').trim(),a:d.querySelector('.ola')?.textContent.trim()}:null},id);
  const wide=async at=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-Math.min(innerWidth,screen.width));if(w>1)bad('the plan is wider than the screen',at+': '+w)};
  const tap=async id=>{const s=p.locator(`#plan [data-fold="${id}"]>summary`);await s.evaluate(e=>e.scrollIntoView({block:'center'}));/* the left end of the words, never a money word that explains itself */await s.click({position:{x:tag==='computer'?8:6,y:12}})};
  for(const[name,js]of LIVES){n++;const at=tag+', '+name;await p.evaluate(js=>setup(js),js);
    const r=await p.evaluate(()=>[...document.querySelectorAll('#plan details[data-fold^="ol-"]')].map(d=>({id:d.dataset.fold,open:d.open,t:d.querySelector('summary').textContent,a:d.querySelector('.ola')?.textContent.trim(),rung:!!d.closest('.rung')})));
    if(r.length<5)bad('too few lines',at+': '+r.map(x=>x.id));for(const x of r){if(x.open&&!(x.id==='ol-week'&&name==='72'))bad('a line is open with nothing due',at+': '+x.id);if(!x.rung&&!x.a||/undefined|NaN|null/.test(x.t))bad('a line does not say its answer',at+': '+x.t)}
    const o=await p.evaluate(()=>[...document.querySelectorAll('.rung')].map(r=>{const x=q=>r.querySelector(q)?.getBoundingClientRect(),z=+getComputedStyle(document.documentElement).zoom||1,n=x('.rn'),b=x('.rb b'),g=x('.grip');return!(n.right<=b.left&&b.left-n.right<24*z&&(!g||g.left>=x('.rb').right-1))?r.textContent.slice(0,40):''}).filter(Boolean));if(o.length)bad('a rung is out of order: number, words, handle',at+': '+o);
    await wide(at);const h=await p.evaluate(()=>document.querySelector('#plan').offsetHeight);if(name==='38'&&h>LONG[tag])bad('the plan is long again',at+': '+h);
    if(name==='38')for(const[id,q,want]of TAPS){n++;await p.evaluate(js=>setup(js),js);const s0=await say(id);if(!s0){bad('a line is missing',at+': '+id);continue}
      await tap(id);if(!(await say(id)).open){bad('a line does not open with one tap',at+': '+id);continue}await wide(at+' '+id);
      const L=p.locator(`#plan [data-fold="${id}"] ${q}`).first();if(!await L.isVisible().catch(()=>false)){bad('a choice can not be reached',at+': '+id+' '+q);continue}
      await L.evaluate((e,q)=>{e.scrollIntoView({block:'center'});window.y0=window.y1=null;/* measured straight after the tap: the money words get their explanations a moment later (tips.js), and that can still shift a line */addEventListener('click',()=>setTimeout(()=>{const n=document.querySelector(q);window.y1??=n?n.getBoundingClientRect().top:null}),{once:true,capture:true});addEventListener('pointerdown',()=>{window.y0??=e.getBoundingClientRect().top},{once:true,capture:true})},`#plan [data-fold="${id}"] ${q}`);await L.click();
      await p.waitForFunction(()=>window.y1!=null,null,{timeout:2000}).catch(()=>{});const mv=await p.evaluate(()=>y0==null||y1==null?0:Math.abs(y1-y0)),s1=await say(id);if(mv>3)bad('the tapped choice moved',at+': '+id+' '+Math.round(mv)+'px');if(!s1.open)bad('a line closes after a choice',at+': '+id);if(!want.test(s1.a||'')&&!want.test(s1.t))bad('a line still says the old answer',at+': '+s1.t);
      await p.evaluate(()=>{ME().m.age+=5;S.ch++;ME().dec={};render()});const s2=await say(id);if(s2&&s2.open&&!(id==='ol-rate'))bad('a line is still open next turn',at+': '+id);await p.evaluate(()=>S.ch--)}
    if(name!=='38')continue;
    /* jars: an empty one filled inside the line is named on it; an open one emptied stays where it is */
    n++;await p.evaluate(js=>setup(js),js);const j=await p.evaluate(()=>{const F=ME(),set=(k,v)=>{const e=document.querySelector('#s-'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},inn=k=>!!document.querySelector('#s-'+k).closest('[data-fold="ol-jars"]');const a=inn('idx'),b=inn('fun');set('idx',50);const live=document.querySelector('#olj').textContent;set('fun',0);renderPlan();return{a,b,live,after:document.querySelector('#olj').textContent,a2:inn('idx'),b2:inn('fun'),shut:!document.querySelector('[data-fold="ol-jars"]').open}});
    if(!j.a||j.b)bad('the wrong jars share the line',at+': '+JSON.stringify(j));if(!/index fund \d+%/.test(j.live)||!/index fund \d+%/.test(j.after))bad('a jar with money in it is hidden and not named',at+': '+j.live+' / '+j.after);if(j.a2!==j.a||j.b2!==j.b)bad('a jar changed places within a turn',at);
    await p.evaluate(()=>{ME().m.age+=5;S.ch++;render()});if(await p.evaluate(()=>!!document.querySelector('#s-idx').closest('[data-fold="ol-jars"]')))bad('a jar in use is still behind the line next turn',at);await p.evaluate(()=>S.ch--);
    /* the week */
    n++;await p.evaluate(js=>setup(js+';F.wk={h:1,r:1,f:1,l:1};fwTrim(F)'),js);const sq=p.locator('#plan [data-fwq].open').first();if(await sq.count()){await sq.click();if(!(await say('ol-week')).open)bad('an open square asks what goes there, and the list stays shut',at)}else bad('no open square to try',at);
    /* the arrows, and the way back to living costs */
    n++;await p.evaluate(js=>setup(js),js);await tap('ol-r-safe');const up=p.locator('#plan [data-lmv="safe:-1"]');if(!await up.isVisible())bad('the arrows of a rung can not be reached',at);else{await up.click();if(await p.evaluate(()=>ME().lad[0])!=='safe')bad('the arrow does not move the rung',at)}
    const go=await p.evaluate(()=>{const el=document.querySelector('#plan'),a=document.createElement('a');a.dataset.gobud='';el.append(a);goBind(el,el);a.click();const d=el.querySelector('[data-fold="ol-live"]');return d.open});if(!go)bad('"Cut back a commitment" opens nothing',at);
    /* a new player: the ladder's first turn is open, the next is not */
    n++;const f=await p.evaluate(js=>{setup(js);const F=ME(),m=F.m,see=()=>{renderPlan();return document.querySelector('[data-fold="ol-r-safe"]').open};S.first={};S.ch=1;m.age=23;m.olS=null;const a=see();S.ch=2;m.age=28;const b=see();S.first=null;S.ch=5;return{a,b}},js);if(!f.a)bad("a new player's first ladder is shut",at);if(f.b)bad("a new player's ladder is still open five years on",at)}
  await c.close()}
(async()=>{const b=await chromium.launch();await Promise.all([['computer',{viewport:{width:1280,height:900}}],['iphone',{...devices['iPhone 13']}],['small phone',{...devices['iPhone SE']}]].map(s=>one(b,s).catch(e=>bad('stopped',s[0]+': '+e.message.slice(0,600)))));await b.close();console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0)})();
