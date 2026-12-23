// Honest pull (Loutra, 21 Dec 2026): what the game promises at the end of a turn, it keeps.
// Plays bot games (jsdom, fixed seeds) that make their own choices, as a person would, and reads every recap. Fails on:
//  - a recap with a turn still to come and no open question, or a last recap that leaves one hanging;
//  - an open question that the very next recap of that life doesn't answer, or an answer to nothing;
//  - the same kind of question twice in four recaps (except the fallback), or an answer that disagrees with the game;
//  - a celebration (the ✦ card) that doesn't name a decision from an EARLIER turn, that lands in the turn of a
//    bankruptcy, or that never appears at all across the games (unless every game was played by the careless player);
//  - story contradictions: a dream come true (or an upbeat money line) in the turn of a bankruptcy, a lost home
//    or a letter about the rent; a "no card debt" dream met by a bankruptcy, "divorced" for a couple who never married,
//    good-news money lines in the turn of a bankruptcy, "nobody will lend" beside new card debt.
// The save at the recap needs a real browser: tools/journey.js reloads there.
// Usage (repo root): node tools/pull-check.js [games]   (G= generations, default 3; HTML= another build; V=1 prints every question)
const {JSDOM}=require('jsdom');
const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let planner=0;/* games by a player who plans (careful or mixed) */const N=+process.argv[2]||3,G=+(process.env.G||3),SEED=+(process.env.SEED||0);
const UP=/for once, smiled|fuller than I thought|stopped being the first thing I worry|Thank you, younger me|felt like a small raise|Some of the bills pay themselves|without me lifting a finger|work harder than I do/;
const HAPPY=/for once, smiled|fuller than I thought|stopped being the first thing I worry|Why it turned/;
const bad=new Map();let games=0,recaps=0,asked=0,answered=0,pays=0,bks=0,errs=0;const kinds={},pk={};
const flag=(k,ex)=>{const b=bad.get(k)||{n:0,ex};b.n++;bad.set(k,b)};
for(let g=0;g<N;g++){
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){const r=mb(4000+g+SEED);w.Math.random=r;let tt=1.8e12;w.Date.now=()=>(tt+=1000);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
 const w=dom.window,P=w.__pie,q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)],R=mb(9000+g+SEED);
 w.console.error=(...a)=>{errs++;console.log('ERR',String(a[0]&&a[0].stack||a[0]).slice(0,300))};
 let S=P.S;S.su.gens=G;S.su.depth='full';P.S=P.newGame(S.su);P.S.phase='deal';P.render();q('#go').click();
 let prev=null,lastKey='',hist=[],seenM=null,cardMet=null;
 // One careful, one careless, one in between: so good and bad outcomes both get checked.
 const style=['careful','careless','mixed'][(g+SEED)%3];if(style!=='careless')planner++;
 try{for(let i=0;i<9000;i++){S=P.S;const ph=S.phase,F=S.fam[S.cur],m=F&&F.m;
  if(ph==='end'){games++;break}
  if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
  else if(ph==='plan'){
   if(/nobody will lend/i.test((q('#plan')||{}).textContent||''))flag('says nobody will lend, but shortfalls still go on the card',`game ${g} ${m.name} ${m.age}`);
   if(style==='careless'){for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;F.plan.safeM=0}
   else{F.plan.safeM=6;F.plan.debt=30;F.plan.idx=20;F.plan.fun=15;F.ins.big=true;F.ins.ip=m.age<66;
    // The bots see no Mira chats, so note the answers a person would have given.
    if(m.age===18)m.advLog=[{id:'safe',a:'Six months',age:18},{id:'debt',a:'Yes, a good share',age:18},{id:'idx',a:'A good share',age:18},{id:'pen',a:'Join it',age:18}]}
   const o=qa('[data-dk]');for(let j=0;j<(style==='careful'?1:3)&&o.length;j++){const b=o[Math.floor(R()*o.length)];if(b.isConnected)b.click()}
   const lv=q('#live');lv&&lv.click()}
  else if(ph==='recap'){const key=S.ch+':'+(S.epi||0)+':'+S.cur+':'+m.name+m.age;
   if(F.human&&key!==lastKey){lastKey=key;recaps++;const who=`game ${g} ${m.name} ${m.age}`,txt=(q('#plan')||{}).textContent||'';
    if(m!==seenM){prev=null;hist=[];seenM=m;cardMet=null}
    const on=((q('.oqn')||{}).textContent||'').trim(),qa1=((q('.oqa small')||{}).textContent||''),an=((q('.oqa b')||{}).textContent||'').trim(),more=/Next five years|Next player/.test((q('#nx')||{}).textContent||'')&&m.alive;
    if(/undefined|NaN|null|\[object/.test(on+qa1+an))flag('broken words in a question or answer',`${who}: ${on} / ${an}`);
    if(more&&!on)flag('no open question at the end of the recap',who);
    if(!more&&on)flag('a question left hanging with no turn to come',`${who}: ${on}`);
    if(on&&!/\?$/.test(on))flag('the open question is not a question',`${who}: ${on}`);
    if(prev&&m.alive){if(!an||!qa1.includes(prev.q))flag('last turn\'s question was never answered',`${who}: "${prev.q}"`);else{answered++;
      // The answer has to agree with the game.
      const yes=/^(Yes|It did|Someone did|They did|Gone)/.test(an),K=prev.k,F0=prev;
      if(K==='job'&&yes&&(m.noJob>0||m.jobTBC))flag('answer disagrees with the game',`${who}: "${an}" but no job`);
      if(K==='keys'&&yes!==(m.home>0))flag('answer disagrees with the game',`${who}: "${an}" home ${m.home}`);
      /* since v72.43 a child or parent at home fills the second place too */if(K==='love'&&yes!==!!((m.pt&&m.pt.on)||w.homeWith(m)))flag('answer disagrees with the game',`${who}: "${an}"`);
      if(K==='card'&&!F.cs.bk&&(/^Smaller|^Gone/.test(an)&&m.d.card>=F0.card||/^Bigger/.test(an)&&m.d.card<=F0.card))flag('answer disagrees with the game',`${who}: "${an}" was ${F0.card}`);
      if(process.env.V)console.log(`  ${who} [${K}] ${prev.q} -> ${an}`)}}
    else if(!prev&&an)flag('an answer to a question nobody asked',`${who}: ${an}`);
    if(on){asked++;const k=m.oq&&m.oq.k||'?';kinds[k]=(kinds[k]||0)+1;if(k!=='good'&&hist.slice(-3).includes(k))flag('same kind of question again within four recaps',`${who}: ${k}`);hist.push(k);prev={q:on,k,card:m.d.card}}else prev=null;
    const pay=q('.payo');if(pay){pays++;const R0=F.recap.pay;pk[R0.k]=(pk[R0.k]||0)+1;if(!(+pay.dataset.from<F.recap.age0))flag('celebrates something not decided in an earlier turn',`${who}: ${pay.textContent}`);
      if(F.cs.bk)flag('celebration in the turn of a bankruptcy',who);if(!/\bat \d+|since \d+/i.test(pay.textContent)||/undefined|NaN/.test(pay.textContent))flag('celebration doesn\'t say when it was decided',`${who}: ${pay.textContent}`);if(process.env.V)console.log(`  ${who} ✦ ${pay.textContent.trim()}`)}
    // v72.07 (story check v72.06): no dream comes true, and no upbeat money line, in the turn of a collapse
    {const nr=x=>x!=null&&m.age-x<5,COL=/declared bankrupt|four bags|in a hostel|A letter came about the rent/,col=F.cs.bk||nr(m.homeless)||nr(m.rentW)||COL.test(txt);
     if(col&&/dream came true/.test(txt))flag('a dream comes true in the turn of a collapse',`${who}: ${(txt.match(COL)||['bankrupt/home lost'])[0]}`);
     if(col&&!F.cs.bk&&UP.test(txt))flag('good-news money line in the turn of a collapse',`${who}: ${txt.match(UP)[0]}`)}
    if(F.cs.bk){bks++;if(HAPPY.test(txt))flag('good-news money line in the turn of a bankruptcy',`${who}: ${txt.match(HAPPY)[0]}`)}
    const N0=F.cs.ptNews;if(N0&&N0.why==='divorce'&&!N0.mar&&/divorced? /i.test((q('.ptnews')||{}).textContent||''))flag('"divorced", but they never married',who);
    // the card-debt dream: bots have no Mira, so ask the rule directly after a bankruptcy
    if(F.cs.bk&&m.d.card<1&&w.eval('DR.mg_card.ok')(m,F))flag('a bankruptcy makes the "no card debt" dream come true',who)}
   const b=q('#nx');b&&b.click()}
  else if(ph==='crash')P.crashChoice(style==='careful'?0:R()<.5?1:0);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
  else{const b=q('#nx')||q('#ok');if(b)b.click();else{flag('stuck',ph);break}}}}catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}
 dom.window.close();
}
/* v71.95: CI plays one game per process, so "across the games" had become "in every game", and a careless player who saves nothing can honestly earn none (v71.88 fails the same way on SEED=4). A careful or mixed player must still earn one */
if(!pays&&planner)flag('no celebration of a player\'s own decision in any game',`${recaps} recaps`);
console.log('questions by kind',JSON.stringify(kinds),'| celebrations by kind',JSON.stringify(pk),'| bankruptcies',bks);
for(const[k,b]of bad)console.log(`${b.n} x ${k} | e.g. ${b.ex}`);
console.log('recaps',recaps,'asked',asked,'answered',answered,'celebrations',pays);
console.log('games',games,'/',N,'errors',errs);
process.exitCode=games===N&&!errs&&!bad.size?0:1;
