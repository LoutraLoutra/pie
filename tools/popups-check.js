// Pop-up check: news that comes round again folds into one recap line, and no pop-up runs over 120 words.
// Added in v71.93 (Loutra, 21 Dec: fix both of the old bot warnings). Before it, one game could show the same card 34 times.
// Rules:
//  - repeated news (safety net, rent letter, red envelope, the Crier) gets 2 or 3 full cards a game, then a recap line that says what happened;
//  - help claimed twice is claimed as before, with a recap line; help turned down waits on the plan with a button that works;
//  - a hunt that goes on keeps applying the same way, and says so on the recap; the plan can still change it;
//  - losing work: the same answer three times running becomes the habit, a changed answer keeps the question;
//  - every Mira chat, claim card and hunt card stays within 120 words, in words a player can see.
// Prints "N x bad pop-up: ..." for each failure, so tools/ci-check.sh fails on it.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{finished:Promise.resolve(),cancel(){},onfinish:null}};w.HTMLCanvasElement.prototype.getContext=()=>null}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s),MAX=120;let n=0;const bad=[];
async function check(name,fn){try{const r=await fn();if(r===true)console.log('ok',name);else bad.push(`bad pop-up: ${name}: ${r}`)}catch(e){bad.push(`bad pop-up: ${name}: ${e.message}`)}n++}
const text=h=>{const d=w.document.createElement('div');d.innerHTML=String(h).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<(br|small|\/p|\/button|\/b|\/small|\/h2)[^>]*>/g,' $&');return d.textContent.replace(/\s+/g,' ').trim()};
const words=h=>text(h).split(' ').filter(Boolean).length;
w.localStorage.setItem('pie-tut','1');
const setup=age=>{P.S=P.newGame(P.S.su);E(`{const F=ME(),m=F.m;m.age=${age};startChapter();S.phase='plan';F.moq=[];F.foldN={};window.__cards=[];choiceMo=o=>{window.__cards.push(o);return Promise.resolve(window.__pick?window.__pick(o):o.cur)}}`)};
const cardWords=o=>words(`${o.title} ${o.line} ${o.opts.map(x=>`${x.l} ${x.lock||x.s}`).join(' ')}`);
E('if(typeof foldHTML==="undefined")foldHTML=()=>""');/* so an older build fails on its behaviour, not on a missing name */
(async()=>{
  setup(30);
  await check('the rent letter folds after two',()=>{const r=E(`(()=>{const F=ME(),m=F.m;let cards=0;for(let i=0;i<4;i++){m.home=0;m.homeless=0;m.rentW=null;m.d.card=1e5;m.cash=0;m.idx=0;m.bond=0;F.cs.cutBack=1e5;F.moq=[];homeCheck(F);cards+=F.moq.filter(o=>o.title==='A letter about the rent').length}return{cards,line:foldHTML(F)}})()`);return r.cards===2&&/letter about the rent/.test(r.line)||`${r.cards} cards, recap "${text(r.line)}"`});
  await check('the red envelope folds after two',()=>{const r=E(`(()=>{const F=ME(),m=F.m;let cards=0;for(let i=0;i<4;i++){m.redL=null;m.d.card=.8*Math.max(25000,1.5*costs(m));F.moq=[];bkWarn(F);cards+=F.moq.length}return{cards,line:foldHTML(F)}})()`);return r.cards===2&&/red envelope/.test(r.line)||`${r.cards} cards, recap "${text(r.line)}"`});
  await check('the Crier folds after three',()=>{const r=E(`(()=>{const F=ME();F.moq=[];for(let i=0;i<6;i++)polMo(F.m,'Tax bands frozen','x','About 200 more a year','(= y)');return{cards:F.moq.length,line:foldHTML(F)}})()`);return r.cards===3&&/tax bands frozen/i.test(r.line)||`${r.cards} cards, recap "${text(r.line)}"`});

  setup(40);
  const claim=async(k,pick)=>{w.__cards=[];w.__pick=()=>pick;E(`{const F=ME(),m=F.m;S.ch++;m.hunt=null;m.owedY={${k}:3000};m.claim={};F.cs.foldL=[]}`);await E('claimAsk(ME())');w.__pick=null;return w.__cards.length};
  await check('help claimed twice is then claimed as before',async()=>{const a=[await claim('esa','yes'),await claim('esa','yes'),await claim('esa','yes')];const on=E('ME().m.claim.esa'),l=text(E('foldHTML(ME())'));return a.join()==='1,1,0'&&on===1&&/claimed Sickness pay/.test(l)||`cards ${a}, claimed ${on}, recap "${l}"`});
  await check('help turned down waits on the plan, one tap to claim',async()=>{const a=[await claim('ca','no'),await claim('ca','no')],l=text(E('foldHTML(ME())'));E('render()');const b=w.document.querySelector('[data-clmp]');if(!b)return`cards ${a}, no button on the plan`;b.click();return a.join()==='1,0'&&/unclaimed/.test(l)&&E('ME().m.claim.ca')===1&&!w.document.querySelector('[data-clmp]')||`cards ${a}, recap "${l}", claimed ${E('ME().m.claim.ca')}`});
  await check('losing work: the same answer three times becomes the habit',async()=>{let c=[];for(const v of['hold','hold','hold','hold']){w.__cards=[];w.__pick=()=>v;E(`ME().m.track='retail';ME().m.lvl=1;ME().m._jl={wx:1,nj:0,np:0}`);await E("runAsk(ME(),{id:'job'})");c.push(w.__cards.length)}w.__pick=null;const l=text(E('foldHTML(ME())'));return c.join()==='1,1,1,0'&&/held out/.test(l)||`cards ${c}, recap "${l}"`});
  await check('losing work: a changed answer keeps the question',async()=>{E('ME().jlH={v:"quick",n:1,t:5}');w.__cards=[];E(`ME().m._jl={wx:1,nj:0,np:0}`);await E("runAsk(ME(),{id:'job'})");return w.__cards.length===1||'not asked'});

  await check('a long hunt asks twice, then keeps on and says so',async()=>{setup(18);E(`{const F=ME(),m=F.m;m.hunt=null;m.job=null;hInit(F);F.boards=0;hP=()=>-1;window.hBoardMo0=hBoardMo;hBoardMo=F=>{F.boards++;return Promise.resolve([0,1])};hPurpose=function*(){};hSignOn=function*(){}}`);
    for(let y=0;y<4;y++){E(`S.y=${y}`);await E(`hStop(ME(),${y===0})`)}
    const t=w.__cards.filter(o=>/Not this time/.test(o.title)).length,b=E('ME().boards'),r=E('ME().m.hunt.r'),l=text(E('foldHTML(ME())'));return b<=2&&t<=3&&r>=7&&/kept applying/.test(l)||`${b} boards, ${t} "not this time" cards, ${r} rounds, recap "${l}"`});
  await check('hunt cards within 120 words',()=>{const x=w.__cards.map(o=>[o.title,cardWords(o)]).filter(x=>x[1]>MAX);return!x.length||x.map(x=>x.join(': ')).join('; ')});

  // the worst case, not a lucky draw (v72.02: one CI run drew long job titles and reached 132 words): every job carries the
  // longest title in the game, four answers came back, and every option that can be open is open
  const worst=(pre,run)=>async()=>{const out=[];for(const jg of[0,1])for(const rel of[0,1])for(const rich of[0,1])for(const later of[0,1]){setup(18);
    E(`{const F=ME(),m=F.m;window.__T0??=Object.fromEntries(Object.keys(TRACKS).map(k=>[k,TRACKS[k].t.slice()]));const L=Object.values(window.__T0).flat().sort((a,b)=>b.split(/\\s+/).length-a.split(/\\s+/).length||b.length-a.length)[0];for(const k in TRACKS)TRACKS[k].t=TRACKS[k].t.map(()=>L);m.name='Maximiliana';m.hunt=null;m.job=null;F.huntN=${later};hInit(F);const H=m.hunt;H.r=${later};H.mo=${jg?18:6};hRelief=()=>${!!rel};m.cash=${rich?1e6:0};m.idx=m.bond=0;${pre}}`);
    await E(run);out.push(...w.__cards.map(o=>[cardWords(o),o]));for(const d of w.document.querySelectorAll('.mo.choose .mocard'))out.push([words(d.innerHTML),{title:d.querySelector('h2').textContent,html:d.innerHTML}]);w.document.querySelectorAll('.mo').forEach(d=>d.remove())}
    E('for(const k in __T0)TRACKS[k].t=__T0[k].slice()');out.sort((a,b)=>b[0]-a[0]);const[k,o]=out[0]||[0];if(process.env.SHOW)console.log('longest',k,text(o.html||`${o.title} ${o.line} ${o.opts.map(x=>x.l+' '+x.s).join(' ')}`));return k>0&&k<=MAX||`"${(o||{}).title}" ${k} words`};
  const letters="hDrive((function*(){const F=ME(),r=yield* hLetters(F,[0,1,2,3],0);if(r&&r.none&&!r.down)yield* hNext(F,r.lines)})())";
  await check('a round of noes within 120 words at its longest',worst('hRoll=()=>false',letters));
  await check('four yeses within 120 words at their longest',worst('hRoll=()=>true;window.__pick=()=>"down"',letters));w.__pick=null;
  await check('the openings board within 120 words at its longest',worst('hBoardMo=hBoardMo0','void hBoardMo(ME())'));

  // every Mira chat: open it, answer each question, measure each card as it shows
  for(const[kind,age]of[['acct',22],['job',24],['inv',25],['give',30],['give',45],['inh',30],['inh',45],['lisa',60],['step',40],['home',33],['refix',38],['sl',26],['stop',62],['retire',58],['sp',68],['will',45]])await check(`Mira chat "${kind}" at ${age} within 120 words`,async()=>{setup(age);
    E(`{const F=ME(),m=F.m;m.cash=8000;m.idx=40000;m.shel=90000;m.d.card=2000;m.d.student=30000;m.home=${age>30?250000:0};m.d.mort=${age>30&&age<60?150000:0};m.mentee={name:'Wren'};F.pen=true;m.mfix={r:.04,to:m.age+1,len:5};if('${kind}'==='give'&&m.age===45){m.track='law';m.lvl=2;m.wageX=3;F.fnd={by:'Ada',fdr:'Ada',cf:'Library',ck:'books',cause:'books',reg:regOf(m),pot:1e5}}if('${kind}'==='inh'&&m.age===30){m.home=0;m.d.mort=0;m.inhNew={a:5e4,from:'Ada',hm:{v:2e5,n:'Rose Cottage',t:'terrace',N:2}}}/* v72.07: the worst case is no house to decide on, so the words of sorrow open the money card, with every kind of debt to clear (a 146-word card reached a story bot) */if('${kind}'==='inh'&&m.age===45){m.d.car=6000;m.inhNew={a:5e4,from:'Maximiliana'}}}`);
    const p=E(`advChat(ME(),'${kind}')`),over=[];let seen=0;for(let i=0;i<14;i++){const c=w.document.querySelector('.mo.adv .mocard');if(!c)break;seen++;const k=words(c.innerHTML);if(k>MAX){over.push(k);if(process.env.SHOW)console.log(kind,k,text(c.innerHTML))}const bs=[...c.querySelectorAll('[data-i]')],b=bs[bs.length-1];if(!b)break;b.click();await new Promise(r=>setTimeout(r,5))}
    [...w.document.querySelectorAll('.mo.adv')].forEach(o=>o.remove());return seen?!over.length||`${over.join(', ')} words`:'chat never opened'});
  await check('the first claim card within 120 words, four kinds at once',async()=>{setup(40);w.__cards=[];E(`{const F=ME(),m=F.m;m.hunt=null;m.owedY={hr:9000,dis:4000,ca:4000,esa:3000};m.claim={};m.bcNow=['sk','the illness']}`);await E('claimAsk(ME())');const k=cardWords(w.__cards[0]);return k<=MAX||`${k} words`});
  bad.forEach(b=>console.log(`1 x ${b}`));console.log(`games 1 / 1 errors ${bad.length}`);process.exit(bad.length?1:0)})();
