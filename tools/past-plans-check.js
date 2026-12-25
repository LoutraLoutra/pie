// Past plans check (prototype/js/58-past-plans.js): the small record of what was set on each plan, kept for a later life to find.
// Plays whole games with random plans. Fails when: a turn is missing or kept twice; what is kept differs from the plan on the screen (work, Safety jar, week, how spare pay is split);
// more than three lives are kept; three lives add more than 3,000 characters to a save (8,000 if every turn were the longest plan possible; a save is about 350,000); it doesn't survive a save and a load;
// a save from before it doesn't open and carry on; living the same five years again keeps both; or a computer family gets one.
// Usage (repo root): node tools/past-plans-check.js [games]   (HTML= for another build)
const {JSDOM}=require('jsdom'),html=require('./page.js')();
const N=+process.argv[2]||2,LIMIT=3000,WORST=8000,bad={};let errs=0,games=0,turns=0,most=0,save=0;const no=(k,x)=>{errs++;(bad[k]??={n:0,x}).n++};
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
(async()=>{for(let g=0;g<N;g++){
  const endless=g%2===1,LIVES=endless?4:2,R=mb(900+g);
  const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://pie.test/',beforeParse(w){w.Math.random=mb(70+g);let t=1.8e12;w.Date.now=()=>(t+=1000);w.__audit=1;w.matchMedia=()=>({matches:true,addEventListener(){}});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.scrollIntoView=()=>{};w.Element.prototype.animate=()=>({finished:Promise.resolve(),cancel(){},set onfinish(f){}});w.HTMLCanvasElement.prototype.getContext=()=>null;w.onerror=e=>no('script error',String(e))}}).window;
  const P=w.__pie,E=s=>w.eval(s),q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
  Object.assign(P.S.su,{gens:3,depth:'full'});P.S.su.bots=P.S.su.bots.slice(0,1);if(endless)P.S.su.endless=true;P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();q('#go').click();
  // what the plan says at the moment it is locked in, read a second time from the screen's own list of jars
  const seen={};let last=null;const keep=w.ppKeep;w.ppKeep=F=>{keep(F);if(!F.human)return;const m=F.m,v=F._vis||[],t=v.reduce((a,k)=>a+(+F.plan[k]||0),0),k=F.gens.length+':'+m.age;turns++;
    last={k,work:m.study>0?'study':m.age>=68?'stop':F.work,safeM:F.plan.safeM,wk:{...F.wk},jars:Object.fromEntries(v.filter(j=>F.plan[j]>0).map(j=>[j,Math.round(F.plan[j]/t*100)])),cash:Math.round(m.cash),stop:F.work==='stop'};seen[k]=last;
    const r=E('ppRead')(F,F.gens.length,m.age);if(!r)return no('turn not kept',k);
    if(r.work!==last.work)no('work differs',`${k} ${r.work} / ${last.work}`);if(Math.abs(r.safeM-last.safeM)>.051)no('Safety jar differs',`${k} ${r.safeM} / ${last.safeM}`);
    for(const j of['h','r','f','l'])if(r.wk[j]!==(last.wk[j]||0))no('week differs',`${k} ${j} ${r.wk[j]} / ${last.wk[j]}`);
    if(!last.stop&&JSON.stringify(Object.entries(r.jars).sort())!==JSON.stringify(Object.entries(last.jars).sort()))no('split differs',`${k} ${JSON.stringify(r.jars)} / ${JSON.stringify(last.jars)}`);
    if(r.cash!==last.cash||[r.left,r.owed,r.kids,r.pt].some(x=>!Number.isFinite(x)))no('money differs',k+' '+JSON.stringify(r));
    const n=JSON.stringify(F.past).length;most=Math.max(most,n);if(n>LIMIT)no('too big',n+' characters')};
  let tried=0;try{for(let i=0;i<9000;i++){const S=P.S,ph=S.phase,F=S.fam[S.cur],H=S.fam.find(f=>f.human);if(ph==='end'||H.gens.length>=LIVES){games++;break}
    if(ph==='plan'){for(const k in F.plan)if(k!=='safeM')F.plan[k]=Math.floor(R()*5)*10;F.plan.safeM=Math.floor(R()*13);F.wk={h:Math.floor(R()*4),r:Math.floor(R()*4),f:Math.floor(R()*3),l:Math.floor(R()*3)};if(!(F.m.age>=68)&&F.m.age>21&&!F.m.forced)F.work=['steady','easy','part','hustle'][Math.floor(R()*4)];P.render();
      // a save from before this was kept, and one with it, once a life
      if(H.gens.length===tried&&H.m.age>=38){tried++;const all=E('JSON.stringify(pack(S))');save=Math.max(save,all.length);const back=E('unpack')(w.JSON.parse(all));if(JSON.stringify(back.fam.find(f=>f.human).past)!==JSON.stringify(H.past))no('lost in a save',H.gens.length+'');
        if(tried===2){delete back.fam.find(f=>f.human).past;w.__old=back;E('S=__old');P.render();for(const k in seen)delete seen[k]}
        else{/* live the same five years again */const F2=P.S.fam.find(f=>f.human),g2=F2.gens.length;keep(F2);const was=F2.past[g2];F2.plan.safeM=11;keep(F2);if(F2.past[g2].split(';').length!==was.split(';').length||E('ppRead')(F2,g2,F2.m.age).safeM!==11)no('the same turn is kept twice',was)}}
      q('#live').click()}
    else if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
    else if(ph==='crash')P.crashChoice(false);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
    else{const b=q('#nx')||q('#ok')||q('#hgo')||q('#go');if(b)b.click();else if(ph!=='living'){no('stuck',ph);break}}
    await new Promise(r=>setImmediate(r))}}catch(e){no('exception',e.stack.split('\n').slice(0,3).join(' | '))}
  const H=P.S.fam.find(f=>f.human),L=Object.keys(H.past||{}),g1=H.gens.length;if(L.length>3)no('too many lives',L.join());if(P.S.fam.some(f=>!f.human&&f.past))no('a computer family has one','');
  for(const k in seen){const[a,b]=k.split(':');if(L.includes(a)&&!E('ppRead')(H,+a,+b))no('turn lost later',k)}
  // the worst case: three lives of 21 turns, every jar in use and big sums
  const F=H,m=F.m;Object.assign(m,{age:30,cash:123456789,study:0,forced:false,home:1});m.d.card=1234567;m.d.car=123456;F.work='hustle';F.plan.safeM=10.5;w.ppJars=()=>E('JARS');E('JARS').forEach(j=>F.plan[j.k]=10);F.wk={h:10,r:10,f:10,l:10};const one=E('ppTurn')(F).length+1,worst=3*(21*one+6);if(worst>WORST)no('worst case too big',worst+'');console.log(`game ${g+1}${endless?' (endless)':''}: ${g1} lives, kept ${L.map(k=>H.past[k].split(';').length+' turns').join(', ')}; longest turn possible ${one} characters, longest family ${worst}`);w.close()}
console.log('e.g. most kept',most,'characters in a save of',save);for(const k in bad)console.log('ERR',k,'x'+bad[k].n,'|',bad[k].x);console.log('turns',turns);console.log('games',games,'/',N,'errors',errs);process.exitCode=errs||games<N||!turns?1:0;process.exit()})();
