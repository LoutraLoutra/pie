// Every feature, reached: plays the real game from a start beside each scene (tools/starts.js), on the real screen, with real End turns,
// and says which scenes no bot has met. The same bot, the same eyes and the same checks as a whole game (journey.js).
//   node tools/reach.js                 every story, each once
//   node tools/reach.js pot knocks      only stories whose name starts so (a leg: pot:2)
//   node tools/reach.js --list          no play, a few seconds: fails while any scene in js/ has no start
//   node tools/reach.js --changed main  the stories of the files changed since that branch
//   node tools/reach.js --cards         every event card (or only those named after it), shown in a life where it can come (LIFE=1|2|3, default 1), then one turn
//   node tools/reach.js --controls      every button, tick box and slider on the plan, in each of the 32 lives (tools/sweep.js), then one turn; LIFE as above
//   A missed scene leaves <story>-<leg>-missed.json in OUT: the localStorage at the start and end of that leg
//   SEEDS=3 (each story so many times, with a different player and luck)   PART=1/3 (a share of them)   DEVICE=iphone|desktop (default: turns)   OUT=/tmp/reach   HTML=
// Fails on an error, a stuck screen, broken text, money that doesn't add up, or a scene that should have come and didn't.
process.env.OUT=require('path').resolve(process.env.OUT||'/tmp/reach');require('fs').mkdirSync(process.env.OUT,{recursive:true});
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),{chromium}=require('playwright'),{playGame}=require('./journey.js'),{build}=require('./ff.js'),COV=require('./cover.js'),STARTS=require('./starts.js'),SWEEP=require('./sweep.js');
const HTML=path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),A=process.argv.slice(2),WHO=['newbie','kid','saver','story','spender','explorer'];
const SAY=s=>JSON.stringify(s,(k,v)=>typeof v==='function'?v.toString():v),ids=w=>/^title:/.test(w)?[]:w.split('|'),soft=/^(text overlaps|button |page wider|too much text|same pop-up|text too small|faint text|card doesn't fit|person doesn't fit|pet written|the dead lend|diary names family|friend shares|child appears|screen jumped|hard word)/;
(async()=>{const browser=await chromium.launch(),T=COV.tables(HTML);let list=STARTS;
  if(A[0]==='--list'){const p=await browser.newPage();await p.exposeFunction('__seen',()=>{});await p.addInitScript(COV.watch,Object.keys(T));await p.goto('file://'+HTML);await p.waitForTimeout(500);const all=(await p.evaluate(COV.all)).scenes;await browser.close();
    const have=new Set(STARTS.flatMap(s=>s.legs.flatMap(l=>l.want.flatMap(ids))).filter(x=>!/^card:/.test(x))),skip=COV.PARTS,no=all.filter(s=>!have.has(s)&&!skip.includes(s.split('.')[0])),old=[...have].filter(s=>!all.includes(s));
    for(const s of no)console.log(`ERR no start | ${s} (js/${T[s.split('.')[0]]}): add it to a story in tools/starts.js`);for(const s of old)console.log(`ERR no such scene | ${s} is in tools/starts.js but not in the game`);
    console.log(`scenes ${all.length}, stories ${STARTS.length}`);console.log(`games 1 / 1 errors ${no.length+old.length}`);process.exit(no.length+old.length?1:0)}
  if(A[0]==='--changed'){const f=execSync(`git diff --name-only ${A[1]||'origin/main'}...HEAD`,{cwd:path.join(__dirname,'..')}).toString();const mine=new Set(Object.entries(T).filter(([,x])=>f.includes('/js/'+x)).map(([t])=>t));
    /* and stories that are new or rewritten themselves */
    let was={};try{const t=path.join(process.env.OUT,'starts-before.js');fs.writeFileSync(t,execSync(`git show ${A[1]||'origin/main'}:tools/starts.js`,{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','ignore']}));for(const s of require(t))was[s.id]=SAY(s)}catch(e){}
    const base=Object.keys(was).length;list=STARTS.filter(s=>base&&was[s.id]!==SAY(s)||s.legs.some(l=>l.want.some(w=>ids(w).some(i=>mine.has(i.split('.')[0])))));console.log(`changed: ${[...mine].join(', ')||'no scenes'}; stories to play: ${list.map(s=>s.id).join(', ')||'none'}`)}
  else if(A[0]==='--cards'){/* each card goes to a life whose own state lets it come; the least used one, so the lives share the work */
    const gen=+(process.env.LIFE||1),fits={},S={},used={};const c0=await browser.newPage();await c0.goto('file://'+HTML);await c0.waitForTimeout(400);const all=await c0.evaluate(()=>CARDS.filter(c=>!['boiler','flood','carer'].includes(c.id)).map(c=>c.id))/* switched off in the game: boilers break by age, floods come as bumps (07), and caring has its own story */;await c0.close();
    const ask=A.slice(1);for(const[i,L]of STARTS.LIVES.entries())if(!ask.length||ask.some(c=>!fits[c]))try{const b=S[L.n]=await build(browser,HTML,{...L,gen,id:L.n},(+(process.env.SEED||1))*1000+i);for(const c of b.cards)(fits[c]??=[]).push(L.n)}catch(e){console.log('ERR no such life | '+e.message.slice(0,200))}
    list=[];for(const c of new Set(all.filter(c=>A.length<2||A.slice(1).includes(c)))){const f=(fits[c]||[]).filter(n=>S[n]).sort((a,b)=>(used[a]||0)-(used[b]||0))[0];if(!f){console.log(`no life found | ${c}, life ${gen}${/^rs_/.test(c)?' (played by the way-back stories)':c==='startup'?' (only in a fourth life: the card that remembers has it before that)':''}`);continue}used[f]=(used[f]||0)+1;list.push({id:`card-${c}-life${gen}`,legs:[{gen,age:S[f].age,want:['card:'+c],made:S[f],card:c,turns:1}]})}
    console.log(`cards with a life: ${list.length} of ${new Set(all).size}`)}
  else if(A[0]==='--controls')list=STARTS.LIVES.map(L=>({id:'controls, '+L.n,legs:[{...L,gen:+(process.env.LIFE||1),want:[],turns:1,sweep:1}]}));
  else if(A.length)list=STARTS.filter(s=>A.some(a=>s.id.startsWith(a.split(':')[0])));
  const jobs=[];for(let k=0;k<+(process.env.SEEDS||1);k++)list.forEach((s,i)=>jobs.push({s,k,n:i}));const[pa,of]=(process.env.PART||'1/1').split('/').map(Number),S0=+(process.env.SEED||1);
  const met={},missed=[],bad=[],warn=[],code={};let done=0;
  for(const[j,{s,k,n}]of jobs.entries()){if(j%of!==pa-1)continue;let save=null;const had=new Set();const t0=Date.now(),notes=[],h=[...s.id].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
    for(const[i,l]of s.legs.entries()){let good=0,why,pressed;
      /* a life can end early, or a crowded year put a scene off, so a leg gets a second life before it counts as missed. An error counts the first time */
      for(let t=0;t<(l.made?1:2)&&!good;t++){let b;try{b=l.made||await build(browser,HTML,{...l,id:s.id},S0*10000+h+k*977+t*331,l.from==='new'?null:save)}catch(e){why=`could not start: ${e.message.replace(/^[^:]*: /,'').slice(0,160)}`;continue}
        const un=c=>l.want.filter(w=>/^card:/.test(w)?!c.cards.some(x=>x[0]===w.slice(5)):/^title:/.test(w)?!c.titles.some(z=>new RegExp(w.slice(6),'i').test(z)):!ids(w).some(x=>had.has(x)||c.seen.some(y=>y[0]===x)));/* a scene that came early, in the leg before, has been met */
        const persona=WHO[(h+k+i+t)%6],device=process.env.DEVICE||((h+k)%2?'iphone':'desktop'),r=await playGame(0,browser,{save:b.save,tag:`${s.id.replace(/\W+/g,'-')}-${i+1}-${k+1}${t?'b':''}`,persona,device,seed:S0*100+k*7+i+t*50,turns:l.turns||1,answers:l.answers,baby:l.baby,card:l.card,sweep:l.sweep?SWEEP:null,enough:l.card||l.sweep?null:c=>!un(c).length}).catch(e=>({fell:e.message.split('\n')[0].slice(0,160)}));if(r.fell){why='the bot fell over: '+r.fell;continue}
        COV.join(code,r.cov.code);pressed=r.cov.pressed;for(const[x,,a,g]of r.cov.seen)had.add(x),(met[x]??=[]).push(`${s.id}, life ${g} at ${a}`);for(const x of r.cov.cards)(met['card:'+x[0]]??=[]).push(`${s.id}, life ${x[3]} at ${x[2]}`);
        for(const[x,v]of Object.entries(r.issues)){const L=soft.test(x)?warn:bad;L.push(`${s.id}:${i+1} ${v.n} x ${x} | ${v.at} | ${String(v.ex).slice(0,300)}${v.shot?' | '+v.shot:''}`);if(L===bad)console.log('  '+bad.at(-1))}
        const u=un(r.cov);if(!u.length){good=1;save=r.store}else{why=`(${b.who}, life ${l.gen} at ${b.age}, ${persona}, ${device}): ${u.join(', ')}; saw ${r.cov.seen.map(x=>x[0]+'@'+x[2]).join(' ')||'nothing'}`;if(r.store)fs.writeFileSync(path.join(process.env.OUT,`${s.id.replace(/\W+/g,'-')}-${i+1}-missed.json`),JSON.stringify({start:b.save,end:r.store}))/* to look at afterwards */;if(!r.done)break}}
      notes.push(good?l.sweep?`${(pressed||[]).length} pressed`:'met':'MISSED');if(!good){missed.push(`${s.id}:${i+1} ${why}`);console.log('  '+missed.at(-1));break}}
    done++;console.log(`${s.id} #${k+1}: ${notes.join(', ')} (${Math.round((Date.now()-t0)/1000)}s)`)}
  await browser.close();const say=(t,L)=>{if(L.length)console.log(`\n${t}`);for(const x of L)console.log('  '+x)};say('Failures',bad);say('Scenes that should have come',missed);say('Warnings',warn);
  fs.writeFileSync(path.join(process.env.OUT,`reach-${pa}.json`),JSON.stringify({met,missed,bad,warn,code}));
  console.log(`\nscenes met ${Object.keys(met).length}`);console.log(`games ${done} / ${done} errors ${bad.length+missed.length}`);process.exit(bad.length+missed.length?1:0)})();
