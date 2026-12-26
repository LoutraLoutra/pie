// Journey bot: plays PIE the way a person does, in a real browser (Chromium),
// from the title screen to the end of the game, clicking only what is on screen.
// The money audit and bot smoke test run with window.__audit set, which skips
// everything only a human sees (intro, Mira, moments, asks, tutorial, heir meeting,
// autosave). This bot runs without it, so it walks the playtester's path.
//
// Usage (from the repo root):
//   node tools/journey.js [games]            default 2 games
//   PERSONA=new|explorer|mix  (default mix: game 1 "new player", then alternating)
//   DEVICE=desktop|iphone|mix (default mix: alternates desktop and iPhone 13)
//   FAMILY=1 or 2: every persona asks for that many babies in each life (the story player always asks for two), so a release run covers families with children
//   SCREENS=1: also write OUT/<game>-screens.json, every screen whole and what was tapped (for tools/readers.js)
//   GENS=3 (default; 1 for one life)   SEED=1   OUT=/tmp/journeys   HTML=/path/to/index.html
//
// It prints one summary line per game and "journeys N / N finished, issues K".
// Every issue gets a screenshot in OUT, and OUT/report.md lists them all.
const {chromium,devices}=require('playwright');
const fs=require('fs'),path=require('path'),SCAN=require('./screen-scan.js'),WARN=require('./warnings.js'),covered=require('./covered.js'),COV=require('./cover.js');

const GAMES=+process.argv[2]||2,GENS=+(process.env.GENS||3),SEED=+(process.env.SEED||1);
const HTML=path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
const OUT=path.resolve(process.env.OUT||'/tmp/journeys');
const CLAIMRX=/help .* could claim|a benefits check|Claim as usual|Help you could claim|turned down|^Still no/i;/* claim cards, counted for taps per claim */
const WORDS=+(process.env.WORDS||120),REPEAT=+(process.env.REPEAT||5);
// Moments that keep their own pop-up however often they come. Only Loutra adds to this list (docs/loops/ignored-warnings.md).
const KEEP=['A dream come true','A yes','# yeses!','Noes, then a yes','What next?'];
// A bill the Safety jar can't cover asks how to pay every time, so it can't fold. Loutra, 24 Dec: the same kind of bill may come up to six times a game.
const BILLRX=/in the Safety jar\. How will /,BILLS=6;
const repeats=(titles,bills)=>Object.entries(titles).filter(([k,v])=>(bills.has(k)?v>BILLS:v>=REPEAT)&&!KEEP.includes(k)).sort((a,b)=>b[1]-a[1]);
const COVER=process.env.COVER==='1'||require.main!==module;
const STORY=process.env.STORY!=='0',SCREENS=process.env.SCREENS==='1';
const MAX_STEPS=+(process.env.MAX_STEPS||3000),MAX_MIN=+(process.env.MAX_MIN||20);
fs.mkdirSync(OUT,{recursive:true});

// Seeded random for the bot's own choices (the game has its own seed).
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// Buttons around the game (sound, notes, album...) that a player mostly leaves alone.
// "New game" and "restart this life" would throw the run away, so the bot never presses them.
const CHROME=['snd','notesb','devb','album','thm','howto','recx','recexp','fbo','newg','openreg','rsg','nbtn','notesfab','tspt'];/* tspt: a tap on the partner only opens and shuts their pie, so a bot could press it for ever and call itself stuck */
const FORWARD=['newfam','begin','go','nx','ok','live','hgo'];

// Personas: who is playing. They follow PIE's audiences (Loutra, 20 Dec): new or experienced,
// little or good money knowledge, playing for the score or for the story, a 10-year-old or an adult.
// Scripted bots can only copy how each kind of player chooses, through words they lean to or away from.
// go: how strongly they take the highlighted option. plan: plan-screen tweaks per turn. noise: randomness.
const PERSONAS={
  newbie:{who:'New adult player, little money knowledge, follows the suggestions',go:3,plan:0,noise:1,likes:[[/thanks, mira/i,-5]]},
  kid:{who:'A 10-year-old: quick taps, fun and pets first, skips the reading',go:1,plan:1,noise:3,skipHelp:1,
    likes:[[/fun|dog|pet|party|go!|trip|holiday|treat|sea|game|play|big/i,2],[/skip|thanks, mira|continue/i,1]]},
  saver:{who:'Experienced, good money knowledge, plays for the score',go:.5,plan:2,noise:.6,skipHelp:1,
    likes:[[/invest|index|pension|insur|safety|save|isa|basket|ring the|hang up|pay (it )?off|overpay|cover|sign up/i,2.5],
      [/\bno\b|not now|pass|sit this one out|say no|keep the money|skip it|make do|ignore the tip|i'll manage/i,1.2],
      [/hype|go big|lavish|move the savings|lend it|on the card|buy now|splash/i,-3]]},
  story:{family:2,who:'Plays for the story: people, love, children and moments over money',go:.5,plan:1,noise:1,
    likes:[[/people|friend|family|together|child|kid|baby|adopt|partner|love|visit|keep saying yes|join|lead|volunteer|donate|give|trip|sea|dog|time with|stay|go,|yes/i,2.5],
      [/not now|skip it|say no|send a card|keep my days|thanks, mira/i,-1.5]]},
  spender:{who:'Little money knowledge, impulsive: buys, borrows and gambles',go:.5,plan:1,noise:1,
    likes:[[/hype|go big|lavish|comfortable|buy|treat|party|move the savings|lend|card|now|splash|new car|upgrade/i,2.5],
      [/pension|insur|safety|save/i,-1]]},
  explorer:{who:'Chaos tester: presses anything, moves sliders, opens panels',go:0,plan:3,noise:10,likes:[]}};
const ORDER=['newbie','kid','saver','story','spender','explorer'];

// Runs in the page: the handover facts for the human family (late meeple, death age, heir).
function handFacts(){const S=__pie.S,r=S.hand&&S.hand.rows&&S.hand.rows.find(x=>x.F&&x.F.human);if(!r)return null;const m=r.m,h=r.h;
  return{gi:S.hand.gi,late:m.name,da:m.dAge||m.age,heir:h&&h.name,stt:(document.querySelector('#stt')||{}).textContent||'',sts:(document.querySelector('#sts')||{}).textContent||''}}
// Runs in the page: checks on the heir, from the heir meeting to the second turn of the new life.
function heirScan(hv){const S=__pie.S,F=S.fam.find(f=>f.human),m=F&&F.m,out=[];if(!m)return out;
  const svgT=[...document.querySelectorAll('svg text')].map(e=>e.textContent).join(' '),tips=[...document.querySelectorAll('[data-tip]')].map(e=>e.getAttribute('data-tip')).join(' ');
  const all=(document.body.innerText||'')+' '+svgT+' '+tips;
  if(hv.heir&&all.includes(`${hv.heir}, ${hv.da}`))out.push(['heir shown at the late meeple\'s death age',`"${hv.heir}, ${hv.da}" on screen (${hv.late} died at ${hv.da})`]);
  if(m.name===hv.heir&&m.age===18){const mb=document.querySelector('#meeple b'),mj=mb&&mb.textContent.trim()===m.name?[...document.querySelectorAll('#meeple .mjob')].map(e=>e.textContent).join(' '):'';
    if(/Retired/.test(mj))out.push(['heir shown as retired',`${m.name}, ${m.age}`]);
    if(S.phase==='plan'&&m.job&&!m.jobTBC&&!(m.noJob>0)&&m.fjNo==null&&!m.fjDone&&!m.uni&&!(m.study>0))out.push(['heir has a job without applying',`${m.name}, ${m.age}: ${m.job}`])}
  return out}
// Runs in the page, on a recap: whether it is saved and says so, the open question, the answer to the last one, and the ✦ card.
function pullFacts(){const S=__pie.S,F=S.fam[S.cur],m=F.m,t=s=>{const e=document.querySelector(s);return e&&(!e.checkVisibility||e.checkVisibility())?e.textContent.replace(/\s+/g,' ').trim():''},e=document.querySelector('.payo');
  return{alive:m.alive,more:m.alive&&/Next five years|Next player/.test(t('#nx')),saved:!!(saveOK&&saveK===saveKey()),says:t('#svd'),q:t('.oqn'),was:t('.oqa small'),a:t('.oqa b'),pay:t('.payo p'),from:e?+e.dataset.from:null,age0:F.recap.age0,hand:m.hdD?{n:m.hdD.n,at:m.hdD.at,asked:!!m.hdD.asked,v:m.hdD.v||'',L:m.hdD.L.map(x=>x.id)}:null,age:m.age}}
// Runs in the page: babies born to the human meeple, and whether a partner was ever there.
function kidFacts(){const S=__pie.S,F=S.fam.find(f=>f.human),m=F&&F.m;if(!m)return null;return{name:m.name,age:m.age,ch:S.ch,kids:(m.kids||[]).filter(k=>!k.adopt&&!k.step).length,names:(m.kids||[]).map(k=>k.name),pt:!!(m.pt&&(m.pt.on||m.pt.met!=null)),ptOn:!!(m.pt&&m.pt.on)}}

// Life cards and moments must make sense for the meeple's life at that moment (Loutra, 20 Dec: a whole kind of bug,
// after "◕400 short" right after a big inheritance, and "Laid off" at 18 before a first job).
// Each rule names a card by its title (or, with body:1, any of its words; Mira's chats are skipped), and what the meeple must have for it to make sense.
// Add a rule whenever a human spots a card that contradicts the meeple's state (see ESCAPES.md).
const CARD_RULES=[
  {card:/laid off|work dried up|made redundant|off sick|sick pay/i,needs:'has lived some of this life (no job to lose or be off sick from on day one)',ok:x=>x.lived>0},
  {card:/landlord sold|landlord selling|landlord put the rent|rent rise|rent went up/i,needs:'rents, and has lived some of this life',ok:x=>x.rents&&x.lived>0},
  {card:/boiler|roof|subsidence|mortgage rate|remortgage/i,needs:'owns a home (or owned one this life), or lets out a flat',skip:/^(behind the boiler|the (new )?roof|the roof or the (library|kitchen)\?|the new roof looks just like the old one|the roof was mended over the summer|the roof men are here( again)?|three people, one roof)$/i/* the hall's roof, 55-leave-them.js, and the school's, 60-school-roof.js *//* a dead pet's tennis ball (17-extras.js): renters have boilers too */,ok:x=>x.owns||x.ownedEver||x.flat>20000},
  {card:/short before payday|◕400 short/i,needs:'little money to hand (under ◕1,500)',ok:x=>x.liquid<1500},
  {body:1,card:/not again|the second time|the third time|umpteenth|, again\b/i,skip:/^not this time/i,needs:'has lived some of this life (nothing can repeat on day one; later job-hunt rounds at 18 are fine)',ok:x=>x.lived>0},
  {card:/divorce|separated from|we split up/i,needs:'had a partner',ok:x=>x.partnerEver},
  {card:/great-aunt/i,needs:'young enough to have a living great-aunt (under 48)',ok:x=>x.age<48}];
// v71.14 (coordinator, 20 Dec): the people around the meeple must fit too ("Fabian, 15, chef, moves in" for an 18-year-old).
// Runs in the page; returns one line per person who doesn't fit. Rules: partners (and the partner on offer) at least 18;
// a career rung that fits the age (top rungs not before 25, nobody working under 16, retired not before 55);
// children younger than their parent, own children born when the parent was at least 16.
function peopleState(){const S=__pie.S,F=S.fam.find(f=>f.human),m=F&&F.m;if(!m||!m.alive)return[];const out=[];
  const adult=(who,a,job,lvl,retd)=>{if(a<18)out.push(`${who} is ${a}: partners must be at least 18`);if(job&&a<16)out.push(`${who} is ${a} but works as ${job}`);if(lvl>=2&&a<25)out.push(`${who} is ${a} but already ${job} (rung ${lvl+1})`);if(retd&&a<55)out.push(`${who} is retired at ${a}`)};
  const p=m.pt;if(p&&p.on){const a=m.age+(p.off||0);adult(`partner ${p.name}`,a,p.job,p.lvl||0,p.retd)}
  const c=m.ptC;if(c){const a=(c.at||m.age)+(c.off||0);let job='';try{job=TRACKS[c.track].t[c.lvl]}catch(e){}adult(`partner on offer ${c.name}`,a,job,c.lvl||0,0)}
  for(const k of m.kids||[]){if(k.born==null)continue;const ka=m.age-k.born;if(ka>=m.age)out.push(`child ${k.name} is ${ka}, not younger than ${m.name} (${m.age})`);else if(!k.adopt&&!k.step&&k.born<16)out.push(`child ${k.name} was born when ${m.name} was ${k.born}`)}
  return out.map(t=>`${m.name}, ${m.age}: ${t}`)}
// v71.31 (story check on v71.23, 20 Dec): the people in the story must be the right kind, and alive. Pets rang, had lunch and said
// "you look tired"; the late aunt, whose funeral the player had just seen, lent the heir money; the diary had grandchildren with no children;
// a friend and a daughter shared a name. Runs in the page; returns [kind, example] pairs.
function familyScan(){const S=__pie.S,F=S.fam.find(f=>f.human),m=F&&F.m;if(!m||!m.alive)return[];const out=[];
  const vis=e=>e&&(!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  const dl=[...document.querySelectorAll('[role=dialog],.mo,[aria-modal=true]')].filter(vis).filter(e=>!e.closest('#notesp,#notes'));
  const txt=(dl.length?dl[dl.length-1].innerText:document.body.innerText)||'';
  const dia=[...document.querySelectorAll('.rdia,.dpage,.bub,.thought')].filter(vis).map(e=>e.innerText).join(' ');
  const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  for(const pet of m.pets||[]){const n=rx(pet.name),re=new RegExp(`\\b${n} (rang|says|said|asked|called|is right)\\b|lunch with ${n}\\b|ring ${n}\\b|${n}'s birthday|treated ${n} to|chat with ${n}\\b`,'i'),mm=dia.match(re);
    if(mm)out.push(['pet written as a person',`${m.name}, ${m.age}: "${mm[0]}" (${pet.name} is a ${pet.k})`])}
  /* lives overlap by design (Loutra, 20 Dec): an earlier meeple can lend while alive in the heir's years; only after their death (anc.at, in the heir's ages) is it a slip */for(const n of new Set((m.anc||[]).filter(a=>a.name&&(a.at??0)<=m.age&&!(m.kids||[]).some(k=>k.name===a.name&&m.age-k.born>=25&&!k.gone)/* v72.52: a grown child can have been named after them */).map(a=>a.name))){const mm=txt.match(new RegExp(`\\b(Ask ${rx(n)}\\b[^.\\n]{0,20}for a loan|${rx(n)} lends|${rx(n)} lent)`));
    if(mm)out.push(['the dead lend money',`${m.name}, ${m.age}: "${mm[0]}" (${n} has died by this age in ${m.name}'s life)`])}
  /* v71.48 (Loutra, seed pot): a named grandchild only in the last life; earlier, the next life must stay free to choose its own children */if(m.grand&&Math.floor(S.ch/CPA)<S.gens-1&&!(S.su&&S.su.endless))out.push(['named grandchild before the last life',`${m.name}, ${m.age}: ${m.grand.name}, while act ${Math.floor(S.ch/CPA)+1} of ${S.gens}`]);
  /* v72.23: a seed money letter only comes from a grandparent who is still alive */if(/A letter from (Mum|Dad|Grandma|Grandad)\b/.test(txt)){const g=(m.anc||[])[0];if(!g||!(g.at>m.age))out.push(['a letter from someone who has died',`${m.name}, ${m.age}: ${g?g.name+' died when they were '+g.at:'no parent in the story'}`])}
  if(/\bgrand(child|children|kids?|son|daughter)\b/i.test(dia)&&!m.grand)out.push(['diary names family that does not exist',`${m.name}, ${m.age}: grandchildren in the diary, none in the life`]);
  const fam=[...(m.kids||[]).map(k=>k.name),m.pt&&m.pt.name,...(m.pets||[]).map(p=>p.name)].filter(Boolean);
  if(m.friend&&fam.includes(m.friend)&&dia.includes(m.friend))out.push(['friend shares a name with family',`${m.name}, ${m.age}: friend ${m.friend}`]);
  /* v71.45: a partner has their own portrait beside the meeple's, and it names the partner they are with now */{const mp=document.querySelector('#meeple');if(mp&&vis(mp)&&!mp.hidden){const pv=mp.querySelector('.pav strong'),P=m.pt&&m.pt.on?m.pt:null;
    if(P&&!(pv&&pv.textContent.includes(P.name)))out.push(['partner has no portrait',`${m.name}, ${m.age}: with ${P.name}, but no portrait of them beside the meeple`]);
    if(!P&&pv)out.push(['portrait of a partner who has gone',`${m.name}, ${m.age}: "${pv.textContent}" shown with no partner`])}}
  /* v72.07 (story check v72.06): facts about other lives must match those lives. An earlier meeple's pension age, a pet at a funeral,
     a grandchild who speaks, a mortgage nobody had. Each was wrong in a played game; each now fails here. */
  {const said=txt.match(/\b([A-Z][\p{L}'-]+) got theirs at (\d+)/u);if(said){const a=(m.anc||[]).find(x=>x.name===said[1]);if(a&&a.sp!==+said[2])out.push(['wrong fact about an earlier life',`${m.name}, ${m.age}: "${said[0]}" (${a.name}'s pension started ${a.sp?'at '+a.sp:'never'})`])}
   const nev=txt.match(/\b([A-Z][\p{L}'-]+) never lived to draw theirs/u);if(nev){const a=(m.anc||[]).find(x=>x.name===nev[1]);if(a&&a.sp)out.push(['wrong fact about an earlier life',`${m.name}, ${m.age}: "${nev[0]}" (${a.name} drew it from ${a.sp})`])}}
  {const r=S.phase==='handover'&&S.hand&&(S.hand.rows||[]).find(x=>x.F===F),d=r&&r.m;if(d){
    const pm=txt.match(/\b(Billy) came too|\b([A-Z][\p{L}'-]+) (lay by the stone|lay under the table)/u);if(pm&&!(d.pet&&d.pet.name===(pm[1]||pm[2])))out.push(['pet at the funeral of someone who never had it',`${d.name}'s funeral: "${pm[0]}" (${d.name}'s pet: ${d.pet?d.pet.name:'none'})`]);
    for(const g of txt.matchAll(/\b([A-Z][\p{L}'-]+), grandchild\b/gu))if(!(d.grand&&d.grand.name===g[1]))out.push(['a grandchild who does not exist',`${d.name}'s funeral: "${g[0]}"`])}}
  if(/last mortgage (letter|payment)|mortgage payment went out/i.test(txt)&&m.mortEnd==null&&!(m.d&&m.d.mort>0))out.push(['mortgage mentioned, but there never was one',`${m.name}, ${m.age}: ${m.home>0?'owns outright':'rents'}, no mortgage this life`]);
  return out}
function lifeState(){const S=__pie.S,F=S.fam.find(f=>f.human),m=F&&F.m;if(!m)return null;
  let liq=0;try{liq=liquid(m)}catch(e){liq=(m.cash||0)+(m.idx||0)+(m.bond||0)}
  return{name:m.name,age:m.age,lived:m.age-18,owns:m.home>0,flat:m.flat||0,ownedEver:(m.hNo||0)>0||!!m.homeType||!!m.mortFree,rents:!(m.home>0),liquid:Math.round(liq),partnerEver:!!m.pt,job:m.jobTBC?'looking':m.noJob>0?'between jobs':m.job||'none'}}

// Runs in the page: the lines a player can read right now (the open pop-up, or the game panels), for the story transcript.
function storyLines(){const vis=e=>e&&(!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  const dl=[...document.querySelectorAll('[role=dialog],.mo,[aria-modal=true]')].filter(vis).filter(e=>!e.closest('#notesp,#notes'));
  const roots=dl.length?[dl[dl.length-1]]:[...document.querySelectorAll('#plan,#meeple,#tbl,main')].filter(vis).slice(0,2);
  const out=[];for(const r of roots)for(const l of (r.innerText||'').split('\n')){const t=l.replace(/\s+/g,' ').trim();if(t.length>2)out.push(t.slice(0,700))}return out}

// Runs in the page: what's on screen now.
// Taps something on the plan and checks it stays put on screen (within 60px) once the plan has redrawn.
// Finds it again afterwards by its text, since the plan rebuilds its controls on every change.
async function jumpCheck(p,sel,what,againSel,text,st,issue){
  // A tap that takes the player to another part of the plan ("Choose which pot gives way" opens Move money) is meant to move the screen: tap it and let its smooth scroll finish, so the next tap isn't measured mid-scroll.
  if(await p.evaluate(s=>{const e=document.querySelector(s);return !!(e&&e.matches('[data-gomv]'))},sel).catch(()=>false)){await p.click(sel,{timeout:2500}).catch(()=>{});return p.waitForTimeout(1200)}
  // The key: the control's own data-*/id/name attributes (plus the input inside a label), else its text if that is unique.
  const before=await p.evaluate(([s,q])=>{const e=document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'center'});
    const key=x=>[...x.attributes].filter(a=>(a.name.startsWith('data-')&&!/^data-(jb|jt|tip)$/.test(a.name))||a.name==='id'||a.name==='name').map(a=>a.name==='id'?'#'+CSS.escape(a.value):`[${a.name}="${CSS.escape(a.value)}"]`).join('');
    const inp=e.matches('label')&&e.querySelector('input'),k=inp&&key(inp)?'#plan input'+key(inp):key(e)?'#plan '+e.tagName.toLowerCase()+key(e):null,t=(e.querySelector('b')||e).textContent.trim();
    const uniq=[...document.querySelectorAll(q)].filter(x=>((x.querySelector('b')||x).textContent.trim())===t).length===1;
    return{top:e.getBoundingClientRect().top,k,t:uniq?t:null,y:scrollY,pt:(document.querySelector('#plan')||{}).scrollTop}},[sel,againSel]);if(!before||(!before.k&&!before.t))return p.click(sel,{timeout:2500}).catch(()=>{});
  await p.click(sel,{timeout:2500}).catch(()=>{});await p.waitForTimeout(700);
  const after=await p.evaluate(([b,q])=>{if(document.querySelector('.mo,[role=dialog]'))return null;let e=b.k?document.querySelector(b.k):null;if(e&&e.matches('input')&&e.closest('label'))e=e.closest('label');if(!e&&b.t)e=[...document.querySelectorAll(q)].find(x=>((x.querySelector('b')||x).textContent.trim())===b.t);const pl=document.querySelector('#plan');return e?{top:e.getBoundingClientRect().top,y:scrollY,pt:pl&&pl.scrollTop,end:!!pl&&pl.scrollTop>=pl.scrollHeight-pl.clientHeight-2}:null},[before,againSel]);
  /* at the very end of the plan a shorter plan has to scroll back: that is the browser, not a jump */if(after!=null&&!after.end&&Math.abs(after.top-before.top)>60)await issue('screen jumped after a tap on the plan',`${what}: moved ${Math.round(after.top-before.top)}px (page scroll ${Math.round(before.y)}→${Math.round(after.y)}, plan scroll ${Math.round(before.pt)}→${Math.round(after.pt)})`,st)}
function look({chrome,overlap}){
  const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return (!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}))&&r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled&&!e.closest('[hidden]')};
  const dl=[...document.querySelectorAll('[role=dialog],.mo,[aria-modal=true],.tutcard')].filter(vis).filter(e=>!e.closest('#notesp,#notes')),dlg=dl[dl.length-1]||null;
  const C=new Set(chrome);
  const bs=[...(dlg||document).querySelectorAll('button,[data-c],[role=button],.chip')].filter(vis).filter(e=>!C.has(e.id)&&!e.closest('#notes,.notes,#notesp,#notesfab'));
  const lab=e=>((e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/)[0]:'')+' "'+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,40)+'"');
  document.querySelectorAll('[data-jb]').forEach(e=>e.removeAttribute('data-jb'));
  bs.forEach((e,i)=>e.setAttribute('data-jb',i));
  const S=window.__pie&&window.__pie.S,F=S&&S.fam&&S.fam[S.cur],m=F&&F.m;
  const txt=document.body.innerText||'';
  const dtxt=dlg?(dlg.innerText||'').trim():'';
  const plan=document.querySelector('#plan');
  const ranges=plan&&!dlg?[...plan.querySelectorAll('input[type=range]')].filter(vis).length:0;
  return{phase:S&&S.phase,ch:S&&S.ch,gens:S&&S.gens,cur:S&&S.cur,age:m&&m.age,name:m&&m.name,alive:m&&m.alive,human:F&&F.human,card:S&&S.phase==='card'&&F?F.card:null,
    dlg:dlg?(typeof dlg.className==='string'?dlg.className:'dialog'):'',dtitle:(((dlg&&dlg.querySelector('h1,h2,h3'))||{}).textContent||dtxt.split('\n').find(l=>/[a-z].*[a-z].*[a-z]/i.test(l))||'').trim().replace(/\s+/g,' ').slice(0,80),dwords:dtxt?dtxt.split(/\s+/).length-/* v72.85: shop and road signs in a picture of the home are scenery (the emptied home stacks four copies of it) */[...dlg.querySelectorAll('.bkroom svg text,svg[aria-label$="home"] text')].reduce((n,t)=>n+(t.checkVisibility()&&t.textContent.trim()?t.textContent.trim().split(/\s+/).length:0),0):0,dbody:dtxt.slice(0,500),
    btns:bs.map((e,i)=>({i,id:e.id,on:e.getAttribute('aria-pressed')==='true',cls:typeof e.className==='string'?e.className:'',lab:lab(e),full:(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,300),inPlan:!!(plan&&plan.contains(e))})),ranges,
    wide:document.documentElement.scrollWidth-Math.min(innerWidth,screen.width),/* v72.28: on a phone innerWidth grows with a page that is too wide, so the old sum was always 0 there */
    bad:(txt.match(/\bNaN\b|\bundefined\b|\[object [A-Z]\w*\]|\bInfinity\b|\$\{|◕\s*-\d|−◕?\s*-/g)||[]).slice(0,5),
    badCtx:(()=>{const mm=txt.match(/.{0,50}(\bNaN\b|\bundefined\b|\[object [A-Z]\w*\]|\bInfinity\b|\$\{|◕\s*-\d|−◕?\s*-).{0,50}/);return mm?mm[0].replace(/\s+/g,' '):''})(),
    money:(window.__auditLog||[]).length,
    overlap:overlap?textOverlap(dlg):null,
    read:overlap?readScan(dlg):null};
  // Readability: text too small, and text too faint against what's behind it (WCAG AA: 4.5:1, or 3:1 for large text).
  function readScan(root){
    const rgb=c=>{const m=c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]},lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
    const bgOf=e=>{let col=[255,255,255];const stack=[];for(let q=e;q;q=q.parentElement){const c=getComputedStyle(q);if(c.backgroundImage&&c.backgroundImage!=='none')return null;const b=rgb(c.backgroundColor);if((b[3]??1)>0){stack.push(b);if((b[3]??1)>=1)break}}
      for(let i=stack.length-1;i>=0;i--){const b=stack[i],a=b[3]??1;col=col.map((v,j)=>Math.round(b[j]*a+v*(1-a)))}return col};
    const small=new Set(),faint=new Set();const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);let n,seen=0;
    while((n=w.nextNode())&&seen<600){const t=n.textContent.trim();if(t.length<3||!/[a-z]/i.test(t))continue;const el=n.parentElement;if(!el||el.closest('svg,#homesc,#sndcap,#notesp,#notesfab,#tipbox,[hidden],script,style'))continue;
      if(!root&&el.closest('[role=dialog],.mo,.tutcard'))continue;if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
      const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.width<2)continue;seen++;const off=el.closest('button:disabled');// meant to look off, so its faintness is not a finding
      const c=getComputedStyle(el),fs=parseFloat(c.fontSize),bold=+c.fontWeight>=700;if(fs<11)small.add(`${Math.round(fs*10)/10}px "${t.slice(0,40)}"`);
      const bg=bgOf(el);if(!bg)continue;const fg=rgb(c.color),a=(fg[3]??1)*(+c.opacity||1),fgm=fg.slice(0,3).map((v,j)=>v*a+bg[j]*(1-a));
      const L1=lum(fgm),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05),large=fs>=24||(bold&&fs>=18.66);
      if(!off&&ratio<(large?3:4.5))faint.add(`${ratio.toFixed(1)}:1 "${t.slice(0,40)}" in ${(el.parentElement.className||el.parentElement.tagName)+">"+(el.className||el.tagName)}`.slice(0,110))}
    return{small:[...small].slice(0,8),faint:[...faint].slice(0,8)}}
  // Two pieces of text drawn on top of each other (in the open dialog, or on the page when none is open).
  function textOverlap(root){
    // A full-screen scene (the life reel) floats over the page: nothing underneath is readable, so don't judge it.
    if(!root&&[...document.querySelectorAll('body *')].some(e=>{const c=getComputedStyle(e);if(c.position!=='fixed'||c.visibility==='hidden'||+c.opacity<.2)return false;const r=e.getBoundingClientRect();return r.width*r.height>.4*innerWidth*innerHeight}))return null;
    const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT),L=[];let n,k=0;
    while((n=w.nextNode())){const t=n.textContent.trim();if(t.length<2)continue;const el=n.parentElement;if(!el||el.closest('svg,#homesc,#sndcap,[hidden],#notesp,#notesfab,.tipbox,#tip,#tipbox,.notestoast,#tkbar,.ts-run .livebar,.tsnx,.tsbar'))continue;/* the End turn buttons and the pay bar stand on a solid strip, and the page scrolls under them */
      if(!root&&el.closest('[role=dialog],.mo,.tutcard'))continue;if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
      const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects())if(r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight)L.push({r,k,t,el})
      k++}
    L.sort((a,b)=>a.r.top-b.r.top);
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length&&L[j].r.top<L[i].r.bottom;j++){const a=L[i],b=L[j];if(a.k===b.k)continue;
      const ox=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),oy=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(ox<=2||oy<=2)continue;
      const sm=Math.min(a.r.width*a.r.height,b.r.width*b.r.height);if(ox*oy<=.3*sm)continue;
      // Only count it if both are really drawn there: the point must not be clipped by a scroll box or covered by something else.
      const x=(Math.max(a.r.left,b.r.left)+Math.min(a.r.right,b.r.right))/2,y=(Math.max(a.r.top,b.r.top)+Math.min(a.r.bottom,b.r.bottom))/2,top=document.elementFromPoint(x,y);
      if(!top||!(a.el.contains(top)||b.el.contains(top)||top.contains(a.el)||top.contains(b.el)))continue;
      // A block that stays in sight while its list scrolls under it (position:sticky, with a solid background) hides what is behind it, as the week's calendar does.
      const stk=(e,o)=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(c.position==='sticky'&&!q.contains(o)&&!/^(transparent|rgba\(.*, 0(\.\d+)?\))$/.test(c.backgroundColor))return true}return false};if(stk(a.el,b.el)||stk(b.el,a.el))continue;
      const vis2=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(+c.opacity<.2)return false;if(/hidden|auto|scroll|clip/.test(c.overflow+c.overflowX+c.overflowY)){const R2=q.getBoundingClientRect();if(x<=R2.left||x>=R2.right||y<=R2.top||y>=R2.bottom)return false}}return true};
      if(!a.el.closest(".tspop")!==!b.el.closest(".tspop"))continue;/* the partner's quick look is a solid box over the page */if(vis2(a.el)&&vis2(b.el))return`"${a.t.slice(0,30)}" overlaps "${b.t.slice(0,30)}"`}
    return null}
}

// A whole game from the title screen, or (o.save, made by ff.js) a few turns from a start beside a scene, for reach.js:
// o = {save, tag, persona, device, seed, turns, answers: [patterns to pick first], enough: cov => true once everything wanted has been seen}
async function playGame(g,browser,o={}){
  const R=rng(o.seed??SEED*1000+g);
  const PL=(process.env.PERSONA&&process.env.PERSONA!=='mix'?process.env.PERSONA.split(','):ORDER);
  const persona=o.persona||PL[g%PL.length],P=PERSONAS[persona];if(!P)throw new Error('unknown persona '+persona);
  const wantKids=o.save?o.baby||0:process.env.FAMILY!=null?+process.env.FAMILY:P.family||0;let babyAt=null;
  const device=o.device||process.env.DEVICE&&process.env.DEVICE!=='mix'?process.env.DEVICE:(g%2===0?'desktop':'iphone');
  const ctx=await browser.newContext({...(device==='iphone'?devices['iPhone 13']:{viewport:{width:1280,height:800}}),reducedMotion:'reduce'});
  // Speed: every timer runs 20 times faster, keeping their order, so pauses and animations don't make a game take an hour.
  // Money checks: __chk turns on the per-year money audit without the bot shortcuts __audit brings.
  await ctx.addInitScript(()=>{const st=window.setTimeout;window.setTimeout=(f,d,...a)=>st(f,(+d||0)/20,...a);window.__chk=1;window.__journey=1});
  const p=await ctx.newPage();
  const tag=o.tag||`g${g+1}-${persona}-${device}`;if(o.save)await ctx.addInitScript(v=>{if(!sessionStorage.__start){sessionStorage.__start=1;for(const k in v)localStorage.setItem(k,v[k])}},o.save);
  const issues={},stat={bills:new Set(),small:new Map(),faint:new Map(),titles:{},wordy:new Map(),clicks:0,dialogs:{},turns:0,maxWords:{n:0,t:''},reloads:0,heirs:[],pull:{hand:{},recaps:0,saved:0,said:0,asked:0,answered:0,pays:0,q:null,list:[]},will:{asked:0,declined:0,noWill:0},claim:{cards:0,taps:0}};
  let shots=0;const log=SCAN.make();
  const issue=async(kind,ex,st)=>{const k=kind;if(!issues[k]){issues[k]={n:0,ex,at:st?`${st.phase} age ${st.age} gen ${Math.floor((st.ch||0)/14)+1}`:''};
      if(shots<25){shots++;const f=`${tag}-${shots}-${kind.replace(/[^a-z0-9]+/gi,'-').slice(0,40)}.png`;try{await p.screenshot({path:path.join(OUT,f)});issues[k].shot=f}catch(e){}}}
    issues[k].n++};
  p.on('pageerror',e=>{(stat.err??=[]).push('page error: '+e.message.split('\n')[0].slice(0,160)+' | '+((e.stack||'').match(/[\w-]+\.js:\d+:\d+/g)||[]).slice(0,4).join(' < '))});
  p.on('console',m=>{if(m.type()==='error'){const t=m.text();if(/favicon|net::ERR|Failed to load resource/.test(t))return;(stat.err??=[]).push('console error: '+t.split('\n')[0].slice(0,160))}});
  p.on('dialog',d=>{(stat.err??=[]).push('browser dialog: '+d.message().slice(0,80));d.dismiss().catch(()=>{})});
  // v72.55: a phone game stuck once on a card whose button works, and nothing said why. The page now keeps its last taps for the report.
  await p.addInitScript(()=>{window.__taps=[];for(const t of['pointerdown','pointerup','click'])window.addEventListener(t,e=>{const e0=e.target;__taps.push(`${t} ${e0.tagName||'page'}.${e0.getAttribute&&e0.getAttribute('class')||''} ${Math.round(e.clientX)},${Math.round(e.clientY)}`);if(__taps.length>9)__taps.shift()},true)});
  const cov={seen:[],cards:[],titles:[],all:null,code:{}};
  if(COVER){await p.exposeFunction('__seen',(id,who,age,gen)=>{cov.seen.push([id,who,age,gen])});await p.addInitScript(COV.watch,Object.keys(COV.tables(HTML)));const C0=()=>p.coverage.startJSCoverage({resetOnNavigation:false}),rl=p.reload.bind(p);/* Chromium forgets the count when a page goes, so it is read before every reload */await C0();
    cov.read=async()=>COV.code(await p.coverage.stopJSCoverage().catch(()=>[]),cov.code);p.reload=async(...a)=>{await cov.read();await C0();return rl(...a)}}
  await p.goto('file://'+HTML);await p.waitForTimeout(600);
  if(COVER)cov.all=await p.evaluate(COV.all);
  if(o.save){await p.waitForSelector('#cont',{timeout:20000});await p.click('#cont');await p.waitForTimeout(400);if(o.card)await p.evaluate(id=>{const F=S.fam.find(f=>f.human);document.querySelectorAll('.mo').forEach(e=>e.remove());F.seenC[id]=(F.seenC[id]||0)+1;F.card=id;S.phase='card';render()},o.card);if(o.sweep)cov.pressed=await o.sweep(p,(k,ex)=>issue(k,ex,null))}
  let turns0=0;
  // Ask for the chosen number of generations on the setup cards (the new player takes the highlighted option, which is three).
  const t0=Date.now();let screens=[],story=[],recent='',storySeen=new Set(),storyHead='',storyState='',dbgPh=null,dbgN=null,babyAsk=null,hv=null,heirTurns=0,seq=null,kidPrev=null,checkNext=true,st,last='',same=0,empty=0,fiddle=0,lastTurn=null,reloadAt=new Set(o.save||process.env.RELOAD==='0'?[]:(process.env.RELOAD||'3,17').split(',').map(Number)),done=false,setupPicks=0,recapReload=new Set(o.save||process.env.RELOAD==='0'?[]:[1,8]);
  for(let step=0;step<MAX_STEPS;step++){
    if((Date.now()-t0)/60000>MAX_MIN){await issue('took too long',`${MAX_MIN} minutes, ${step} steps`,st);break}
    const checked=checkNext;try{st=await p.evaluate(look,{chrome:CHROME,overlap:checkNext});checkNext=false}catch(e){await p.waitForTimeout(300);continue}
    if(st.read){for(const x of st.read.small){const k=x.replace(/^[\d.]+px /,'');if(!stat.small.has(k)){stat.small.set(k,x)}}for(const x of st.read.faint){const k=x.replace(/^[\d.]+:1 /,'');if(!stat.faint.has(k))stat.faint.set(k,x)}}
    if(checked)for(const c of await p.evaluate(covered).catch(()=>[]))await issue('button covered by another floating button',c+' in '+st.phase,st);
    if(st.overlap)await issue(`text overlaps in ${st.phase}${st.dlg?' ['+st.dlg.split(' ').filter(c=>c!=='mo'&&c!=='out')[0]+']':''}`,st.overlap,st);
    for(const e of (stat.err||[]).splice(0))await issue(e.replace(/\d+/g,'#'),e,st);
    if(st.bad.length)await issue('broken text on screen: '+st.bad[0],st.badCtx,st);
    if(st.wide>4)await issue(`page wider than the screen in ${st.phase}${st.dlg?' ['+st.dlg.split(' ')[0]+']':''}`,`${st.wide}px too wide`,st);
    if(st.money>0){const L=await p.evaluate(()=>{const l=window.__auditLog||[];window.__auditLog=[];return l});for(const x of L)for(const b of x.bad){if(/^fortune /.test(b)){stat.fortune=(stat.fortune||0)+1;continue}await issue('money check: '+b.replace(/ DETAIL.*/,'').replace(/-?\d+(\.\d+)?/g,'#'),`${x.who} age ${x.age}: ${b.slice(0,300)}`,st)}}
    // Handover: the funeral screen names the late meeple and their ages, never the heir (other thread's ask, 20 Dec).
    if(st.phase==='handover'&&!st.dlg){const h=await p.evaluate(handFacts);if(h&&(!hv||hv.gi!==h.gi)){if(await p.evaluate(()=>/With no will, the law passed/.test(document.body.innerText)))stat.will.noWill++;hv={...h};heirTurns=0;seq=[];
      if(!h.stt.includes(h.late)||(h.heir&&h.stt.includes(h.heir)))await issue('funeral heading names the wrong meeple',`#stt "${h.stt}" (late: ${h.late}, heir: ${h.heir})`,st);
      if(!new RegExp('18 to '+h.da+'\\b').test(h.sts))await issue('funeral ages wrong',`#sts "${h.sts}" (expected "Ages 18 to ${h.da}")`,st)}}
    if(hv&&heirTurns<2&&hv.heir){for(const[k,ex]of await p.evaluate(heirScan,hv))await issue(k,ex,st);
      if(seq&&st.dlg&&same===0)seq.push((st.dlg.split(' ').filter(c=>c!=='mo'&&c!=='out').join('+')||'dialog')+': '+st.dtitle);
      if(seq&&st.phase==='card'&&!st.dlg&&seq.length){
        // First turn of the new life: rules news, then job letters, then Mira's first account, then the card.
        const at=re=>seq.findIndex(x=>re.test(x)),pol=at(/^policy/),job=at(/yes|letter|no, no|not this time|^mon/i),adv=at(/adv|bank account|mira/i);
        const ord=[pol,job,adv].filter(i=>i>=0);if(ord.some((v,i)=>i&&v<ord[i-1]))await issue('first turn of the new life: moments out of order',seq.join(' > '),st);seq=null}}
    if(st.phase==='plan'&&!st.dlg){const k=await p.evaluate(kidFacts);
      if(k&&kidPrev&&k.name===kidPrev.name&&k.kids>kidPrev.kids&&!k.pt&&babyAsk==null&&!o.sweep)await issue('baby born with no partner and no choice',`${k.name}, ${k.age}: ${kidPrev.kids} -> ${k.kids} children`,st);
      // v71.31: every child who joins the family is introduced on screen (a birth, an adoption, a partner's child) before the next plan.
      if(k&&kidPrev&&k.name===kidPrev.name&&STORY)for(const n of k.names)if(!kidPrev.names.includes(n)&&!recent.includes(n))await issue('child appears with no moment',`${k.name}, ${k.age}: ${n} is in the family, but no screen since the last turn named them`,st);
      recent='';if(k){const o=(stat.fam??={})[k.name]??={kids:0};o.kids=Math.max(o.kids,k.kids)}
      if(k&&(!kidPrev||k.name!==kidPrev.name))babyAsk=null;kidPrev=k}
    if(process.env.DEBUG&&(st.phase!==dbgPh||st.name!==dbgN)){dbgPh=st.phase;dbgN=st.name;console.log('DBG',step,await p.evaluate(()=>{const S=__pie.S,F=S.fam.find(f=>f.human),m=F.m;return JSON.stringify({ph:S.phase,ch:S.ch,epi:S.epi,Fepi:F.epi,hd:S.handDone,name:m.name,age:m.age,alive:m.alive,end:m.end,dAge:m.dAge,gens:F.gens.length,work:F.work,forced:m.forced,mj:(document.querySelector("#meeple .mjob")||{}).textContent})}))}
    if(st.phase==='end'){done=true;break}
    /* from a start: stop on the plan after the last turn, or once everything it was for has been seen and the turn has ended */if(o.save&&st.phase==='plan'&&!st.dlg&&(turns0>=o.turns||turns0&&o.enough&&o.enough(cov))){done=true;break}
    if(st.phase==='plan'&&!st.dlg&&st.age!==lastTurn){if(lastTurn!=null)turns0++;lastTurn=st.age;stat.turns++;fiddle=0;if(hv)heirTurns++;
      // Save and reload, the way a phone drops a tab: the game should come back to the same turn.
      if(reloadAt.has(stat.turns)){reloadAt.delete(stat.turns);const before={ch:st.ch,age:st.age,name:st.name};await p.waitForTimeout(200);if(process.env.SAVES){/* keep the save, for tools/old-saves.js */fs.mkdirSync(process.env.SAVES,{recursive:true});fs.writeFileSync(path.join(process.env.SAVES,`${tag}-${stat.turns}.json`),await p.evaluate(()=>JSON.stringify({...localStorage})))}await p.reload();await p.waitForTimeout(800);stat.reloads++;
        const a=await p.evaluate(look,{chrome:CHROME,overlap:false});if(a.ch!==before.ch||a.age!==before.age||a.name!==before.name)await issue('reload lost the game',`before ${JSON.stringify(before)} after ${JSON.stringify({phase:a.phase,ch:a.ch,age:a.age,name:a.name})}`,a);continue}}
    /* v71.87 (Loutra, honest pull): every recap is saved, asks one open question while a turn is still to come, and answers the last one; and closing the game on a recap brings that same recap back */
    if(st.phase==='recap'&&!st.dlg&&st.human){const id=[st.ch,st.age,st.name,st.cur].join('|');if(id!==stat.recapId){stat.recapId=id;await p.waitForTimeout(100);const H=stat.pull;H.recaps++;
      const x=await p.evaluate(pullFacts);if(H.name!==st.name){H.q=null;H.name=st.name}
      /* v71.98 (Loutra): a relative's farewell letter named dreams they never reached; once they have died, the offer must have come */
      if(x.hand){H.hand[st.name]=`${x.hand.n}'s letter (${x.hand.L.join(', ')}): ${x.hand.v?(x.hand.v==='no'?'declined':'took on '+x.hand.v):x.hand.asked?'nothing left to offer':'not read yet'}`;if(x.age>x.hand.at&&!x.hand.asked)await issue('the farewell letter never reached the heir',`${st.name}, ${st.age}`,st)}
      if(x.saved)H.saved++;else await issue('recap is not saved',`${st.name}, ${st.age}`,st);
      /* v71.96 (Loutra): the player is told on the first two recaps, then never again */
      if(x.says)H.said++;if(H.recaps===1&&x.says!=='Saved.'&&!o.save/* a game carried on has said it before */)await issue('first recap does not say it is saved',x.says||'nothing',st);if(x.says&&H.said>2)await issue('recap keeps saying it is saved',`${st.name}, ${st.age}: ${x.says}`,st);
      if(x.more){if(x.q)H.asked++;else await issue('recap has no open question',`${st.name}, ${st.age}`,st)}else if(x.q)await issue('question left open at the end of a life',`${st.name}, ${st.age}: ${x.q}`,st);
      if(H.q&&x.alive){if(x.a&&x.was.includes(H.q))H.answered++;else await issue('open question never answered',`${st.name}, ${st.age}: "${H.q}"`,st)}
      H.q=x.q||null;H.list.push(`${st.name}, ${st.age}: ${x.a?`“${x.was.replace(/^Five years ago: /,'').replace(/[“”]/g,'')}” ${x.a} | `:''}${x.q?`asks “${x.q}”`:'(last recap)'}${x.pay?` | ✦ ${x.pay}`:''}`);
      if(x.pay){H.pays++;if(!(x.from<x.age0))await issue('celebrates something the player did not decide earlier',`${st.name}, ${st.age}: ${x.pay}`,st)}
      if(recapReload.has(H.recaps)){recapReload.delete(H.recaps);await p.reload();await p.waitForTimeout(800);stat.reloads++;const a=await p.evaluate(look,{chrome:CHROME,overlap:false}),y=await p.evaluate(pullFacts).catch(()=>({}));
        if(a.phase!=='recap'||a.ch!==st.ch||a.age!==st.age||a.name!==st.name||y.q!==x.q)await issue('closing on a recap lost the turn',`before ${JSON.stringify({age:st.age,name:st.name,q:x.q})} after ${JSON.stringify({phase:a.phase,age:a.age,name:a.name,q:y.q})}`,a);continue}}}
    if(st.phase==='heirMeet'&&!stat.heirs.includes(st.ch)){stat.heirs.push(st.ch);
      /* v72.07: a named grandchild "will play the final act" must be the one who does */const pr=[...story.join('\n').matchAll(/\b([A-Z][\p{L}'-]+) will play the final act/gu)].pop();
      if(pr&&Math.floor((st.ch||0)/14)+1===GENS&&GENS>=3&&st.name!==pr[1])await issue('promised heir never played',`"${pr[0]}", but ${st.name} plays the final act`,st)}
    if(COVER&&st.card&&st.human&&!st.dlg&&cov.lastCard!==st.card+st.age){cov.lastCard=st.card+st.age;cov.cards.push([st.card,st.name,st.age,Math.floor((st.ch||0)/14)+1])}
    const fp=[st.phase,st.ch,st.age,st.cur,st.dlg,st.dtitle,st.btns.length].join('|');
    // Story transcript: only lines the player hasn't been shown before, under a heading per generation, age and screen.
    /* v71.31: moments that pop up while the years play (births, deaths, pets, dreams) are story too. Before, the transcript skipped the whole living phase, so the story check saw children with no birth */
    if(STORY&&fp!==last&&(st.phase!=='living'||st.dlg)){// The plan screen is controls, not story: only its status line goes in. Short labels (under 3 words) are left out.
      const raw=(st.phase==='plan'&&!st.dlg)?[]:await p.evaluate(storyLines).catch(()=>[]);recent+=' '+raw.filter(l=>!/^[\p{L} '-]{1,30}, \d+\b/u.test(l)).join(' ');/* not the family strip ("Sanne, 2"): a name there is not a moment */const L=raw.filter(l=>!storySeen.has(l)&&l.split(' ').length>=3);
      if(L.length||(st.phase==='plan'&&!st.dlg)){const h=`### Gen ${Math.floor((st.ch||0)/14)+1}, ${st.name||''} ${st.age||''}, ${st.phase}${st.dlg?' (pop-up)':''}`;if(h!==storyHead){story.push('',h);storyHead=h;
          if(st.phase==='plan'){const x=await p.evaluate(lifeState).catch(()=>null);if(x){const sl=`[state] ${x.job}, ${x.owns?'owns a home':'rents'}, ◕${x.liquid} to hand${x.partnerEver?', has had a partner':''}`;if(sl!==storyState){story.push(sl);storyState=sl}}}}
        for(const l of L){if(storySeen.has(l))continue;storySeen.add(l);story.push(l)}}}
    if(process.env.TRAIL&&fp!==last)console.log('TRAIL',st.phase,'gen',Math.floor((st.ch||0)/14)+1,'age',st.age,st.name,st.dlg?'['+st.dlg.replace(/\b(mo|out)\b/g,'').trim()+'] '+st.dtitle:'', '| btns:',st.btns.slice(0,5).map(b=>b.lab).join(' ; ').slice(0,200));
    // SCREENS=1: the same game screen by screen, whole (nothing left out as already seen) and with what was tapped, for the readers (READERS.md).
    if(SCREENS&&(st.dlg||!/^(plan|living|setup)$/.test(st.phase))){const l=await p.evaluate(storyLines).catch(()=>[]),r=screens.at(-1);if(l.length&&!(r&&!r.tap&&r.lines.join()===l.join()))screens.push({gen:Math.floor((st.ch||0)/14)+1,name:st.name||'',age:st.age||'',phase:st.phase,dlg:st.dlg,title:st.dtitle,lines:l,opts:st.btns.map(b=>b.lab)})}
    // Tooltips, telling and emotional peaks: read each new screen once (screen-scan.js).
    if(fp!==last&&st.phase!=='setup'&&(st.phase!=='living'||st.dlg)){const x=await p.evaluate(SCAN.page,SCAN.WORDS).catch(e=>{if(process.env.DEBUG)console.log('SCAN',e.message);return null});if(x)SCAN.add(log,x)}
    if(fp===last)same++;else{same=0;last=fp;checkNext=true}
    if(same>40){const why=await p.evaluate(()=>{const S=__pie.S,F=S.fam.find(f=>f.human),b=document.querySelector('[data-c]'),r=b&&b.getBoundingClientRect(),h=r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return JSON.stringify({phase:S.phase,card:F&&F.card,cur:S.cur,wired:b&&!!b.onclick,top:r&&Math.round(r.top),high:r&&Math.round(r.height),under:h&&h.tagName+'.'+h.getAttribute('class')+'#'+h.id,taps:window.__taps})}).catch(e=>e.message);console.log('  stuck, state: '+why);(stat.stuck??=[]).push(why);await issue('stuck: clicking does nothing',`${st.phase} ${st.dlg} "${st.dtitle}" buttons: ${st.btns.slice(0,6).map(b=>b.lab).join(', ')}`,st);break}
    if(!st.btns.length){empty++;if(empty>60){await issue('stuck: nothing to click',`${st.phase} ${st.dlg} "${st.dtitle}"`,st);break}await p.waitForTimeout(250);continue}
    empty=0;
    if(st.dlg&&same===0&&st.dtitle!==stat.lastT&&!/intro|tutcard/.test(st.dlg)&&st.phase!=='setup'){const hit=/\badv\b/.test(st.dlg)?[]:CARD_RULES.filter(r=>!(r.skip&&r.skip.test(st.dtitle))&&r.card.test(r.body?st.dtitle+' '+st.dbody:st.dtitle));
      if(hit.length){const x=await p.evaluate(lifeState);if(x)for(const r of hit)if(!r.ok(x))await issue(`card doesn't fit the meeple's life: ${st.dtitle.slice(0,40)}`,`"${st.dtitle}" needs: ${r.needs}. ${x.name}, ${x.age}: ${x.job}, ${x.owns?'owns':'rents'}, ◕${x.liquid} to hand`,st)}}
    if(same===0&&st.phase!=='setup'&&(st.dlg?st.dtitle!==stat.lastT:st.age!==stat.pplAge)){stat.pplAge=st.age;const bad=await p.evaluate(peopleState).catch(()=>[]);for(const t of bad)if(!(stat.ppl||(stat.ppl=new Set())).has(t)){stat.ppl.add(t);await issue(`person doesn't fit their life: ${t.replace(/^[^:]*: /,'').replace(/\d+/g,'#').slice(0,50)}`,`${t}${st.dtitle?` (on "${st.dtitle}")`:''}`,st)}
      for(const[k,ex]of await p.evaluate(familyScan).catch(()=>[]))if(!(stat.famS||(stat.famS=new Set())).has(ex)){stat.famS.add(ex);await issue(k,ex,st)}}
    /* v72.29: Mira says nothing is due, and the next pop-up at the same age says help went unclaimed */if(st.dlg&&same===0&&st.dbody){if(stat.bcN===st.name+'/'+st.age&&/owed and not claimed|could have had about/.test(st.dbody))await issue('Mira says nothing is due, then help is unclaimed',`${st.name}, ${st.age}: "${st.dbody.slice(0,140)}"`,st);if(/Nothing new is due/.test(st.dbody))stat.bcN=st.name+'/'+st.age}
    if(!st.dlg)stat.lastT='';
    if(st.dlg&&st.dtitle&&same===0){if(cov.titles.at(-1)!==st.dtitle)cov.titles.push(st.dtitle);const k=st.dlg.split(' ').filter(c=>c!=='mo'&&c!=='out')[0]||'dialog';stat.dialogs[k]=(stat.dialogs[k]||0)+1;
      /* a Mira chat asks several questions under one title: count it once per chat (title + turn) *//* v72.41: so does a childhood scene before the game starts: five or six cards, one title, one visit *//* v72.50: a drawn scene the player steps back and forth in (the school map) is one scene, and a bill's news and the question of how to pay it are one bill */const twice=/\bchoose\b/.test(st.dlg)&&stat.prevT===st.dtitle+'@'+st.name+'/'+st.age;stat.prevT=st.dtitle+'@'+st.name+'/'+st.age;const chatK=twice||/\badv\b|\bfmmo\b/.test(st.dlg)||st.phase==='setup'?st.dtitle+'@'+st.name+'/'+st.age:null;const newChat=!twice&&(!chatK||!(stat.chats||(stat.chats=new Set())).has(chatK));if(chatK)stat.chats.add(chatK);
      /* the ticker's settings sheet (tkset) is opened by the player's own tap, not pushed by the game, so it is no repeat */if(BILLRX.test(st.dbody||''))stat.bills.add(st.dtitle.replace(/\d[\d,.]*/g,'#').slice(0,50));if(k!=='tutcard'&&k!=='intro'&&k!=='tkset'&&st.dtitle!==stat.lastT&&newChat){if(CLAIMRX.test(st.dtitle))stat.claim.cards++;const tt=st.dtitle.replace(/\d[\d,.]*/g,'#').slice(0,50);stat.titles[tt]=(stat.titles[tt]||0)+1;stat.lastT=st.dtitle;if(st.dwords>WORDS&&!stat.wordy.has(tt))stat.wordy.set(tt,st.dwords)}if(st.dwords>stat.maxWords.n)stat.maxWords={n:st.dwords,t:`${k}: ${st.dtitle}`}}
    // Choose what to press.
    const B=st.btns,fwd=B.filter(b=>FORWARD.includes(b.id));
    // Score each option the way this persona would see it.
    /* v72.14: a person doesn't tap an option that is already ticked ("✓ Halls" on Starting university); a story bot liked its words and tapped it 40 times */const choose=L=>{if(L.some(b=>!b.on))L=L.filter(b=>!b.on);/* v72.85: the line under the answers (stl) opens the meeple's year. One look a card is enough: a story bot liked "I keep meaning to ring people" and opened it 1,480 times */const seen=stat.stl===st.dtitle+st.age;if(seen&&L.some(b=>!/(^|\s)stl(\s|$)/.test(b.cls)))L=L.filter(b=>!/(^|\s)stl(\s|$)/.test(b.cls));let best=null,bs=-1e9;for(const b of L){let v=(/(^|\s)go(\s|$)/.test(b.cls)?P.go:0)+R()*P.noise;
      /* a label is cut at 40 letters, so an answer known only by its small print is asked for with 'full:' in front */for(const x of o.answers||[])if(new RegExp(x.replace(/^full:/,''),'i').test(/^full:/.test(x)?b.full:b.lab))v+=50;for(const[re,w]of P.likes)if(re.test(b.lab))v+=w;if(P.skipHelp&&/(^|\s)(lnk|ghost2)(\s|$)/.test(b.cls))v+=1.5;if(v>bs){bs=v;best=b}}return best};
    let pick,fidPick=null;
    // Wills (coordinator, 20 Dec): the spender and the 10-year-old wave Mira's will question away ("Not now"),
    // so the no-will path (the sibling inherits first) gets played and seen at the funeral.
    if(st.dlg&&/Without a will, the law decides/.test(st.dtitle+' '+st.dbody)){const nn=B.find(b=>/^not now/i.test(b.lab.trim())),mk=B.find(b=>/^make a will/i.test(b.lab.trim()));if(same===0)stat.will.asked++;
      if(/^(spender|kid)$/.test(persona)&&nn)pick=nn;if(pick&&same===0)stat.will.declined++;else if(mk&&same===0&&!pick)stat.will.offered=1}
    // A pick-several pop-up (job openings) can keep a bot ticking and unticking for ever; a person would press send. After 12 presses in one pop-up, press its send or go button.
    if(st.dlg&&st.dtitle===stat.runT)stat.run++;else{stat.runT=st.dtitle;stat.run=0}
    if(!pick&&st.dlg&&stat.run>12)pick=B.find(b=>/send|continue|done|go on|^\S*\s*"(ok|next)/i.test(b.lab))||B.find(b=>/(^|\s)go(\s|$)/.test(b.cls));
    if(pick){}else if(st.phase==='setup'&&st.dlg.includes('choose')){setupPicks++;/* setting off (v71.6x): the packed case lets you tap any item to change it, or live the childhood again. A person closes the case after a look or two; a bot that likes 'friends' would loop for ever. Second time on a screen, take its main button. */if(same===0){(stat.setT??={})[st.dtitle]=(stat.setT[st.dtitle]||0)+1}if((stat.setT[st.dtitle]||0)>=2){const g=B.find(b=>/(^|\s)go(\s|$)/.test(b.cls));if(g)pick=g}
      // The second setup card is the number of lives; force the GENS setting.
      const txt=B.map(b=>b.lab).join(' ');if(/candle/i.test(txt))pick=B.find(b=>GENS===1?/One candle/.test(b.lab):/Three candles/.test(b.lab));
      if(!pick)pick=choose(B)}
    else if(st.dlg){if(!pick)pick=choose(B)}
    // Children of their own (v72.41). Before this no bot ever pressed "Have a baby", so whole releases were tested on families whose heirs were nieces and nephews.
    else if(st.phase==='plan'&&wantKids&&babyAt!==st.age&&await p.evaluate(n=>{const S=__pie.S,m=S.fam.find(f=>f.human).m;if(m.age<23||m.kids.length>=n)return false;const b=document.querySelector('#plan [data-dk="baby"][data-dv="1"]');if(!b||b.getAttribute('aria-pressed')==='true')return false;for(let d=b.closest('details');d;d=d.parentElement.closest('details'))d.open=true;b.scrollIntoView({block:'center'});return b.getBoundingClientRect().height>0},wantKids)){
      babyAt=st.age;babyAsk=st.age;stat.babyAsk=(stat.babyAsk||0)+1;await p.click('#plan [data-dk="baby"][data-dv="1"]',{timeout:2500}).catch(async()=>{/* Mira or a moment can open between the look and the tap: try again after it */if(await p.evaluate(()=>!!document.querySelector('.mo,[role=dialog]')).catch(()=>true))babyAt=null;else await issue('could not press "Have a baby"',`age ${st.age}`,st)});stat.clicks++;await p.waitForTimeout(60);continue}
    else if(st.phase==='plan'&&fiddle<P.plan&&R()<.7){fiddle++;
      // Try the plan screen like a curious player: move a slider or press a plan button.
      if(st.ranges&&R()<.5){await p.evaluate(r=>{const s=[...document.querySelectorAll('#plan input[type=range]')].filter(e=>e.getBoundingClientRect().width>0);const e=s[Math.floor(r*s.length)];if(!e)return;const mn=+e.min||0,mx=+e.max||100;e.value=String(mn+Math.round((mx-mn)*((r*7)%1)));e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},R());stat.clicks++;await p.waitForTimeout(80);continue}
      const opts=B.filter(b=>b.inPlan&&!FORWARD.includes(b.id));pick=persona==='explorer'?opts[Math.floor(R()*opts.length)]:choose(opts);fidPick=pick}
    else if(!fwd.length)pick=choose(B);
    if(!pick)pick=fwd[0]||choose(B);
    if(pick&&/adopt|baby|child|foster|try for|have two/i.test(pick.lab))babyAsk=st.ch;
    if(pick&&/(^|\s)stl(\s|$)/.test(pick.cls))stat.stl=st.dtitle+st.age;
    // Jumps (Loutra, v71.25: ticking "How Gabe spends their life" threw the screen to the next section): a tap on the plan
    // must leave what was tapped where it was. Sometimes tick an activity instead, as a player does, and measure both.
    const planTap=fidPick&&pick===fidPick&&!FORWARD.includes(pick.id);
    if(st.phase==='plan'&&!st.dlg&&fiddle>0&&R()<.35){const n=await p.evaluate(r=>{const l=[...document.querySelectorAll('#plan label.act')].filter(e=>e.getBoundingClientRect().height>0);const e=l[Math.floor(r*l.length)];if(!e)return null;e.setAttribute('data-jt','1');return(e.querySelector('b')||e).textContent.trim()},R()).catch(()=>null);
      if(n){await jumpCheck(p,'[data-jt="1"]',`activity "${n}"`,'#plan label.act',n,st,issue);stat.clicks++;continue}}
    // Click it the way a person would: it must be visible, on screen (after scrolling) and not covered.
    if(planTap){try{await p.evaluate(i=>{const e=document.querySelector(`[data-jb="${i}"]`);if(e)e.setAttribute('data-jt','1')},pick.i);await jumpCheck(p,'[data-jt="1"]',`"${pick.lab.slice(0,40)}"`,'#plan button,#plan .chip,#plan [data-c]',null,st,issue);stat.clicks++;await p.waitForTimeout(60);continue}catch(e){}}
    /* v72.55: a button half under the news ticker is brought clear of it first, as a person would; the bot's tap on the very edge landed on the ticker, for ever */
    await p.evaluate(i=>{const e=document.querySelector(`[data-jb="${i}"]`),t=document.querySelector('#tkbar:not([hidden])');if(!e||!t||t.contains(e))return;const r=e.getBoundingClientRect(),k=t.getBoundingClientRect().top;if(r.top<k&&r.bottom>k)e.scrollIntoView({block:'center',behavior:'instant'})},pick.i).catch(()=>{});
    try{await p.click(`[data-jb="${pick.i}"]`,{timeout:2500})}
    catch(e){
      // A dialog that opened just now (Mira, a moment) covers the screen: that's the game's turn, not a bug.
      const gone=await p.evaluate(i=>!document.querySelector(`[data-jb="${i}"]`),pick.i).catch(()=>true);if(gone){stat.clicks++;continue}
      const a=await p.evaluate(look,{chrome:CHROME,overlap:false}).catch(()=>null);if(a&&a.dlg&&a.dlg!==st.dlg){stat.clicks++;continue}
      const why=/intercepts pointer/.test(e.message)?'covered by something else':/outside of the viewport/.test(e.message)?'off the screen':'not clickable';
      await issue(`button ${why}`,`${pick.lab} in ${st.phase}${st.dlg?' ['+st.dlg+']':''}: ${e.message.replace(/\x1b\[\d+m/g,'').split('\n').filter(l=>/intercepts|outside|waiting|not/.test(l)).slice(-2).join(' / ').slice(0,200)}`,st);
      try{await p.evaluate(i=>{const e=document.querySelector(`[data-jb="${i}"]`);e&&e.click()},pick.i)}catch(e2){}}
    stat.clicks++;if(st.dtitle&&CLAIMRX.test(st.dtitle))stat.claim.taps++;
    if(SCREENS&&screens.length&&(st.dlg||!/^(plan|living|setup)$/.test(st.phase)))screens.at(-1).tap=pick.lab;
    await p.waitForTimeout(st.phase==='living'?150:60);
  }
  // Design warnings: too much text, the same pop-up again and again, small text, faint text.
  const rep=repeats(stat.titles,stat.bills);
  const D={wordy:[...stat.wordy].map(([t,n])=>`${t} (${n} words)`),repeats:rep.map(([t,n])=>`${t} x${n}`),small:[...stat.small.values()],faint:[...stat.faint.values()]};
  stat.design={wordy:D.wordy.length,repeats:D.repeats.length,small:D.small.length,faint:D.faint.length,ex:D};
  if(D.wordy.length)issues['too much text in pop-ups']={n:D.wordy.length,ex:D.wordy.slice(0,4).join('; '),at:''};
  if(D.repeats.length)issues['same pop-up again and again']={n:D.repeats.length,ex:D.repeats.slice(0,4).join('; '),at:''};
  if(D.small.length)issues['text too small to read']={n:D.small.length,ex:D.small.slice(0,4).join('; '),at:''};
  if(D.faint.length)issues['faint text (low contrast)']={n:D.faint.length,ex:D.faint.slice(0,4).join('; '),at:''};
  const gaps=[...log.gaps.values()].sort((a,b)=>b.n-a.n);stat.tips=gaps;
  if(gaps.length)issues['hard word with no tooltip']={n:gaps.length,ex:gaps.map(g=>`${g.word} (${g.why}) x${g.n}: "${g.ctx.slice(0,60)}"`).join('; '),at:gaps[0].at};
  for(const[k,x]of log.bad)issues[k]={n:x.n,ex:x.ex.join('; '),at:''};
  delete stat.small;delete stat.faint;stat.bills=[...stat.bills];stat.wordy=D.wordy;
  if(!done&&!Object.keys(issues).some(k=>k.startsWith('stuck')||k.startsWith('took')))await issue('did not reach the end',`stopped at ${st&&st.phase} age ${st&&st.age}`,st);
  const end=done?await p.evaluate(()=>{const S=__pie.S,F=S.fam.find(f=>f.human);return{gens:S.gens,chapters:S.ch+1,score:F?Math.round(__pie.famScore(F)):null,lives:F?F.gens.map(g=>g.age):[],gensRaw:F?F.gens.map(g=>({name:g.name,age:g.age,end:g.end,score:Math.round(g.score||0)})):[]}}):null;
  try{await p.screenshot({path:path.join(OUT,`${tag}-end.png`)})}catch(e){}
  if(SCREENS)fs.writeFileSync(path.join(OUT,`${tag}-screens.json`),JSON.stringify(screens));
  if(STORY)fs.writeFileSync(path.join(OUT,`${tag}-story.md`),`# Story transcript: ${tag}\n\nWho: ${P.who}. Each heading is a new screen; lines shown earlier are not repeated.\n`+story.join('\n')+'\n');
  const store=o.save?await p.evaluate(()=>({...localStorage})):null;
  if(COVER){await cov.read();delete cov.lastCard;delete cov.read;fs.writeFileSync(path.join(OUT,`${tag}-cover.json`),JSON.stringify(cov))}
  await ctx.close();
  return{tag,persona,device,cov,store,done,end,log,secs:Math.round((Date.now()-t0)/1000),issues,stat};
}

module.exports={playGame,PERSONAS};
if(require.main===module)(async()=>{
  const browser=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  const ver=(fs.readFileSync(path.join(path.dirname(HTML),'js','04-household.js'),'utf8').match(/PIEV='([^']+)'/)||[])[1]||'?';
  const res=[];
  for(let g=0;g<GAMES;g++){const r=await playGame(g,browser);res.push(r);
    const n=Object.keys(r.issues).length;
    console.log(`${r.tag}: ${r.done?'finished':'DID NOT FINISH'}${r.end?` (family score ${r.end.score}, lives ended at ${r.end.lives.join(', ')})`:''} in ${r.secs}s, ${r.stat.clicks} clicks, ${r.stat.turns} turns, ${r.stat.reloads} reloads, ${n} issue${n===1?'':'s'}`);
    for(const[k,v]of Object.entries(r.issues))console.log(`  ${v.n} x ${k} | ${v.at} | ${String(v.ex).slice(0,200)}`)}
  await browser.close();
  const all={};res.forEach(r=>Object.entries(r.issues).forEach(([k,v])=>{(all[k]??={n:0,games:[],ex:v.ex,at:v.at,shot:v.shot}).n+=v.n;all[k].games.push(r.tag)}));
  const fin=res.filter(r=>r.done).length,K=Object.keys(all).length;
  let md=`# Journey bot report, ${ver}\n\n${fin} of ${res.length} games reached the end. ${K} distinct issue${K===1?'':'s'}.\n\n| Game | Who | Finished | Score | Time | Clicks | Turns | Dialogs | Longest dialog (words) | Wordy | Repeats | Small | Faint |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
  res.forEach(r=>{const d=Object.values(r.stat.dialogs).reduce((a,b)=>a+b,0);md+=`| ${r.tag} | ${PERSONAS[r.persona].who} | ${r.done?'yes':'**no**'} | ${r.end?r.end.score:''} | ${r.secs}s | ${r.stat.clicks} | ${r.stat.turns} | ${d} | ${r.stat.maxWords.n} (${r.stat.maxWords.t.replace(/\|/g,'/')}) | ${r.stat.design.wordy} | ${r.stat.design.repeats} | ${r.stat.design.small} | ${r.stat.design.faint} |\n`});
  md+=`\n## Issues\n\n`+(K?Object.entries(all).sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>`- **${k}** (${v.n}x, ${v.games.join(', ')}) at ${v.at}. ${String(v.ex).slice(0,300)}${v.shot?` [screenshot](${v.shot})`:''}`).join('\n'):'None.')+'\n';
  // Ignored-warnings loop: where each warning stands (tools/warnings.js; the release lead settles them before publishing).
  md+=`\n## Warnings, and how long they have been let through\n\n`+WARN.table(WARN.judge(WARN.tally([res]),WARN.ledger()));
  const dk={};res.forEach(r=>Object.entries(r.stat.dialogs).forEach(([k,v])=>dk[k]=(dk[k]||0)+v));
  md+=`\n## Families (children of their own in each life)\n\n`+res.map(r=>`- ${r.tag}: ${Object.entries(r.stat.fam||{}).map(([n,o])=>`${n} ${o.kids}`).join(', ')}; "Have a baby" pressed ${r.stat.babyAsk||0}x`).join('\n')+'\n';
  md+=`\n## Wills\n\n`+res.map(r=>`- ${r.tag}: will question ${r.stat.will.asked}x, declined ${r.stat.will.declined}x, no-will funeral ${r.stat.will.noWill}x`).join('\n')+'\n';
  md+=`\n## Honest pull (Loutra, 21 Dec: a real stopping point, one open question, celebrations earned by a decision)\n\n`+res.map(r=>{const H=r.stat.pull;return`- ${r.tag}: ${H.recaps} recaps, ${H.saved} saved (${H.said} say so), ${H.asked} open questions, ${H.answered} answered, ${H.pays} celebrations${Object.entries(H.hand).map(([n,t])=>`\n  - Handed down to ${n}: ${t}`).join('')}\n${H.list.map(l=>'  - '+l).join('\n')}`}).join('\n')+'\n';
  md+=`\n## Claiming help (taps per claim, Loutra 20 Dec: support without the chore)\n\n`+res.map(r=>`- ${r.tag}: ${r.stat.claim.cards} claim cards, ${r.stat.claim.taps} taps${r.stat.claim.cards?` (${(r.stat.claim.taps/r.stat.claim.cards).toFixed(1)} per card)`:''}`).join('\n')+'\n';
  md+=`\n## Dialogs shown (all games)\n\n`+Object.entries(dk).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${v}`).join(', ')+'\n';
  fs.writeFileSync(path.join(OUT,'show-not-tell.md'),SCAN.tellMd(res));fs.writeFileSync(path.join(OUT,'peaks.md'),SCAN.peakMd(res));
  md+=`\n## Show, not tell, and emotional peaks\n\n`+res.map(r=>{const T=SCAN.telling(r.log),P=SCAN.peaks(r.log);return`- ${r.tag}: ${T.length} telling lines (${T.reduce((a,x)=>a+x.read,0)} words read); ${P.length} peaks, ${P.filter(p=>SCAN.flags(p).length).length} to look at`}).join('\n')+'\n\nDetails: show-not-tell.md and peaks.md, beside this file.\n';
  fs.writeFileSync(path.join(OUT,'report.md'),md);fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(res,(k,v)=>k==='log'?undefined:v,1));
  // Layout findings (overlaps, covered buttons, page too wide) are warnings: worth a look, but timing can fake them.
  // Everything else (errors, stuck, broken text, money, reload, handover) fails the run.
  // Card logic is a warning while its rules are new; make it fail once they have run clean for a while.
  const soft=k=>/^(text overlaps|button |page wider|too much text|same pop-up|text too small|faint text|card doesn't fit|person doesn't fit|pet written|the dead lend|diary names family|friend shares|child appears|screen jumped|hard word)/.test(k),hard=Object.keys(all).filter(k=>!soft(k));
  if(process.env.GITHUB_ACTIONS)Object.entries(all).forEach(([k,v])=>console.log(`::${soft(k)?'warning':'error'}::Journey bot: ${k} (${v.games.join(', ')}) ${String(v.ex).slice(0,150)}`));
  console.log(`journeys ${fin} / ${res.length} finished, issues ${K} (${hard.length} failing, ${K-hard.length} warnings)`);console.log(`report: ${path.join(OUT,'report.md')}`);
  process.exit(fin===res.length&&hard.length===0?0:1);
})();
