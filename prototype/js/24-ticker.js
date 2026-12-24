/* PIE game script: the Crier ticker (Max's idea, Loutra 20 Dec).
   A news band along the bottom of the screen: the player chooses whether to read it, how fast it runs and what it covers.
   Loutra 21 Dec: only news a paper would print for the whole of Hearthmere, never about the player's own meeple, and no money advice.
   It builds the world, drops hints of big changes coming that a shrewd player can plan around, and tells lighter stories.
   Kinds of item: Hearthmere (the state of the nation, and world events once their year has come), Coming up (leaked plans
   and forecasts that come true, read from Stoker's drift), Markets (pundits, who are no better than a coin toss),
   Around Hearthmere (stories from the regions) and the lighter side. Old Stoker is felt (everyone upgrading, things dearer) but never named.
   Files 00-19 rule: only functions and plain data here; tkInit() is called from 99-boot.js. */

const TK_TOPICS=[['world','Hearthmere','The state of the nation, and crashes, booms and price rises as they happen'],['rum','Coming up','Leaked plans and forecasts about the years ahead'],['mkt','Markets','What the pundits at the Counting Rows are saying'],['life','Around Hearthmere','Stories from the towns and regions'],['fun','Lighter side','Odd and cheerful stories']];
/* pixels a second. v72.30: 38, 60 and 95 were far too fast to read on a phone (Loutra), so even Fast is now slower than the old Normal, and Slow is the default */
const TK_SPEED={slow:28,normal:38,fast:50};
const TK_TAG={world:'Hearthmere',rum:'Coming up',mkt:'Markets',life:'Around Hearthmere',fun:'And finally'};
const TK_PHASES=['plan','card','living','recap','pass','crash','free'];

/* before v72.30 any change to the settings also saved the old default speed, so a saved 'normal' without v:2 was probably never chosen: it becomes slow */
function tkSet(){const d={on:1,sp:'slow',t:{world:1,rum:1,mkt:1,life:1,fun:1}},s={...(store.get('pie-tk',null)||{})};if(!s.v&&s.sp==='normal'||!TK_SPEED[s.sp])delete s.sp;s.v=2;return{...d,...s,t:{...d.t,...(s.t||{})}}}
function tkSave(s){store.set('pie-tk',s)}

/* a small seeded shuffle, so the order holds steady within a turn */
function tkRng(n){let a=(n*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function tkShuffle(L,r){for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}

/* Around Hearthmere: the regions and their people, the way a paper reports them. g = the earliest generation (0-2) a story fits */
const TK_LIFE=[
 [0,'Hollow Downs pit museum opens in the old winding house. Former miners give the tours; most say it is the first time anyone has asked.'],
 [0,'Kilnbury Bakehouse marks four hundred years of the Register of Births. The first entry, a baker\'s daughter, is on show behind glass.'],
 [0,'Brightwater dockers end a three-week strike with a deal on pay and Sunday shifts.'],
 [0,'Saltmarsh fishing fleet down to forty boats, from three hundred in living memory. The harbour café now opens only at weekends.'],
 [0,'National Hearth Service nurses vote on pay. A Longfield ward sister says she has “never seen the corridors this full”.'],
 [0,'Commons Hall roof leaks again. Repairs to cost ◕40 million; members debate whether to fix it or move.'],
 [0,'Gildhaven: one house in four stands empty all winter as second homes. Locals queue for the few flats to rent.'],
 [0,'Sparkwright\'s biggest thinking-machine firm is now worth more than every business in the Hollow Downs put together.'],
 [0,'Longfield farmers report the earliest harvest on record. Older hands are not sure it is good news.'],
 [0,'Ember Isles ferry fares double over the summer. Islanders say the visitors keep the place alive, and price them out of it.'],
 [0,'Kilnbury food banks served more working families this winter than out-of-work ones, for the first time.'],
 [0,'New cars on Baker\'s Row: three this month. “Everyone\'s upgrading,” says a neighbour, who then upgraded.'],
 [0,'Ember Isles bookings up again. “If you haven\'t been, you haven\'t lived,” says the advert.'],
 [0,'Birthday parties for six-year-olds now average a pony, a magician and a bouncy castle, survey finds.'],
 [0,'Price of a loaf up again. Bakers blame flour; millers blame the weather; the weather is unavailable.'],
 [1,'Last Saltmarsh cannery closes. The building will become flats; the smell, residents say, will take longer to go.'],
 [1,'Hollow Downs gets its first new factory in thirty years: batteries, two hundred jobs. Four thousand people applied.'],
 [1,'Hearth Council trims library hours in seven towns. Volunteers keep three of them open on Saturdays.'],
 [1,'Kitchen islands now in “nearly every home worth visiting”, claims a Gildhaven showroom. Showroom owner has two.'],
 [2,'Sea wall at Saltmarsh raised for the third time this century. Some streets behind it are being let go.'],
 [2,'More Hearthians over seventy still at work than ever recorded. “I like it,” says a Kilnbury bus driver, 74. “Mostly.”'],
 [2,'Long Table carvers report fewer names of givers to strangers this year, for the fifth year running.']];

/* Lighter side: warmth and the world, with no lesson */
const TK_FUN=['Brightwater gull steals third pasty this week from the same tourist. “He knows me now,” says the tourist.','Kilnbury Bake-Off final ends in a tie. Judges blame the oven; the oven declined to comment.','Loaf found in a Sparkwright bakery bearing a strong likeness to the Speaker of the Commons. The Speaker “can\'t see it”.','Brightwater baker asks why the tax comes out of her wages before lunch. “It\'s Pay As You Eat,” says the Tithe Office. “We just eat first.”','Ember Isles ferry runs on time for a whole week. Islanders suspect a mistake.','Hollow Downs brass band plays the old miners\' song for the 400th year. Nobody remembers the second verse; everybody sings it anyway.','Saltmarsh lighthouse keeper, 88, retires. Her cat has refused to.','Longfield sheep escape, visit the library, return. Librarian: “Quieter than most readers.”','Gildhaven sandcastle contest won by a nine-year-old with a model of the Counting Rows. It collapsed by teatime, which judges called “accurate”.','Kilnbury pigeon learns to ride the tram. Pays no fare. Inspectors “looking into it”.','Record crowds at the Long Table as the Compact Day loaf is broken. Crumbs, as ever, go to the ducks.','Sparkwright inventor unveils a toaster that tells you your future. It says “toast”.','Bakehouse Bank\'s new coin design shows a pie with a slice missing. Officials say it “just looked nicer”.'];

/* Markets: what the pundits say. It is noise, whatever happens next; the tooltip says so plainly */
const TK_MKT=['Counting Rows veteran in a very nice hat: “A crash is coming.” He has said so every spring since he was thirty.','Sparkwright newsletter, ◕99 a month, calls Hype coins “the future of money”. Its founder is selling his.','Bakehouse Bank economists expect “modest growth, give or take”. Rival economists expect the opposite, give or take.','Brightwater fund manager tops this year\'s league table. Last year he was near the bottom.','Pundits split on the Counting Rows: half say too high, half say too low. Both halves are on the radio.'];
const TK_MKT_TIP='**The pundits**\nForecasts of where markets go next turn out right about as often as a coin toss. Over long stretches, markets have tended to grow; nobody reliably knows which year.';

/* Coming up: news of changes that really are coming for the next generation (read from Stoker's drift, so they always come true).
   The tooltip explains the rule; deciding what to do about it is the player's job. */
const TK_ENG={id:'eng',h:'Sparkwright makers say thinking machines will change office, design and newsroom work within twenty years. Nobody agrees how much.',tip:'**Thinking machines**\nMachines that can write, draw and work things out. Some jobs shrink, some change, and some new ones appear. (In the real world: artificial intelligence. Studies disagree on how many jobs it will affect.)'};
function tkLeaks(a){/* the machines can cost a job in any generation and on every setting, so the warning always runs */if(!S.gens||a+1>=S.gens)return[TK_ENG];const P=pull(),n=x=>DRX(P[x],a,x),f=x=>DRX(P[x],a+1,x),sh=x=>DRX(P.sh[x],a,'sh'),shf=x=>DRX(P.sh[x],a+1,'sh'),L=[TK_ENG],o=nation(a),q=nation(a+1);
 const[s0,g0]=n('sp'),[s1,g1]=f('sp');
 if(g1>g0)L.push({id:'spAge',h:`Commons papers seen by the Crier: the Hearth Pension age to rise to ${g1} for the next generation.`,tip:`**Hearth Pension age**\nThe age the Hearth Pension starts. It is ${g0} now and ${g1} for the next generation. (In the real world: the State Pension age is rising, to 67 and then 68.)`});
 if(s1==='mt'&&s0!=='mt')L.push({id:'spMt',h:'Leaked Treasury note: within a generation, the Hearth Pension may go only to those with little saved.',tip:'**A means-tested pension**\nPaid only to people whose savings and income are below a limit.'});
 else if(typeof s1==='number'&&typeof s0==='number'&&s1<s0)L.push({id:'spAmt',h:`Leaked Treasury note: the Hearth Pension to shrink to ${C(s1)} a year for the next generation.`,tip:'**The Hearth Pension**\nA pension paid by the Hearth to everyone who reaches pension age. (In the real world: the State Pension.)'});
 if(f('rel')<n('rel')-.01)L.push({id:'rel',h:`Cabinet papers left on a Kilnbury tram: Universal Crust to be trimmed by about ${Math.round((1-f('rel')/n('rel'))*100)}% over the coming years.`,tip:'**Universal Crust (UC)**\nHelp from the Hearth for households on low pay or out of work. (In the real world: UC is Universal Credit.)'});
 if(f('bnd')<n('bnd')-.01)L.push({id:'bnd',h:'Tithe Office insider: tax bands to stay frozen “for the foreseeable future”. More workers will pay the higher rate as pay rises.',tip:'**Frozen tax bands**\nWhen bands stay put while pay rises, more of each pay rise falls into the higher rate. (In the real world: frozen income tax thresholds, sometimes called fiscal drag.)'});
 if(q.rent>o.rent)L.push({id:'rent',h:`Lettings agents expect rents to take ${q.rent}% of pay within a generation, up from ${o.rent}% now.`});
 if(q.yrs>o.yrs+.3)L.push({id:'hp',h:`Estate agents\' long view: a starter home will cost about ${q.yrs} years\' pay within a generation, up from ${o.yrs}.`,tip:'**House prices**\nHomes have grown dearer than pay for decades, in the real world as in Hearthmere.'});
 if(f('care')>n('care')+.01)L.push({id:'care',h:'Care home owners warn fees will rise “faster than anyone\'s pension” over the next generation.',tip:'**Care costs**\nLater-life care is costly, and the Hearth only helps once savings are low. (In the real world: council-funded care is means-tested.)'});
 if(f('jobW')>n('jobW')+.01)L.push({id:'jobs',h:'Employers\' guild memo: firms expect to let people go more readily over the next generation.'});
 if(f('mt')<n('mt')-.001)L.push({id:'mt',h:`Employers\' guild memo: pension matching for new starters to be cut to ${Math.round(f('mt')*100)}%.`,tip:'**Employer matching**\nMany employers add to a worker\'s pension when the worker pays in. (In the real world: workplace pension employer contributions.)'});
 if(shf('climate')>sh('climate')*1.3)L.push({id:'clim',h:'Weather office: storms and floods to come “noticeably more often” over the next generation. Insurers are redrawing their maps.'});
 if(shf('unrest')>sh('unrest')*1.3)L.push({id:'unrest',h:'Hearth Council report warns of “growing anger” over rents and wages. Ministers call it alarmist.'});
 if(shf('wait')>sh('wait')+.03)L.push({id:'wait',h:`National Hearth Service planners expect hospital waits to stretch to ${q.wait} weeks within a generation.`});
 return L}

/* The state of the nation, as the Crier's front page shows it, in one line each */
function tkNation(a){const n=nation(a),one=p=>`1 in ${Math.max(2,Math.round(100/Math.max(1,p)))}`;return[
 {id:'n-home',h:`Starter homes now cost ${n.yrs} years of typical pay (${C(n.home)}).`},
 {id:'n-rent',h:`Rent takes ${n.rent}% of a typical pay packet.`},
 {id:'n-relief',h:`${one(n.relief)} families now get some Universal Crust.`},
 {id:'n-wait',h:`Typical hospital wait: ${n.wait} weeks.`},
 {id:'n-storm',h:`${n.storms} storm and flood warnings this year.`},
 {id:'n-trust',h:`Trust in the Hearth Council: ${n.trust}%.`},
 {id:'n-reg',h:'Estate agents\' league table: homes in Saltmarsh and Longfield cost about two-thirds of the average; Kilnbury, about one and a half times. Kilnbury pay runs a fifth higher.'}]}

/* World events as they happen this turn (never before the years they fall in) */
const TK_WEV={crash:['The FTSE 100 falls a third at the Counting Rows. Old hands: “Stay calm. Stay spread out.”','Second day of panic selling at the Counting Rows.'],slump:['Firms cut jobs as Hearthmere\'s economy shrinks. The FTSE 100 slides.'],boom:['Boom times: Hype coins soar, and everyone\'s cousin is suddenly an expert.'],infl:['Prices up 8% this year. Coins in the jar buy less every month.'],rates:['Bakehouse Bank raises rates. Loans cost more; savers and bonds earn more.'],flat:['Markets go nowhere for another year. “Boring,” say traders. “Normal,” say their grandparents.'],calm:['Quiet year at the Counting Rows. Steady growth, no headlines.']};
function tkWorld(){const w=S.W&&(S.W[S.ch+(S.epi||0)]||S.W[S.ch]);if(!w)return[];const live=['living','crash','recap','free'].includes(S.phase);if(!live)return[];
 const cy=w.cy??0,past=S.phase==='recap'?YPC:S.y;if(past<=cy)return[];const L=TK_WEV[w.type]||[];return L.slice(0,w.type==='crash'&&w.slide?2:1).map((h,i)=>({id:'w-'+w.type+i,t:'world',h,hot:['crash','slump','infl','rates'].includes(w.type)}))}

/* What happened to the family last turn: the recap's events, already seen, now as headlines */

function tkItems(){if(!S||!S.fam||!TK_PHASES.includes(S.phase))return[];const a=act(),r=tkRng(S.ch*131+a*7+(S.epi||0)),set=tkSet(),out=[];
 const world=tkWorld();
 const nat=tkShuffle(tkNation(a).map(x=>({...x,t:'world'})),r).slice(0,3);
 const leaks=tkShuffle(tkLeaks(a),r).slice(0,S.ch%CPA>=4?3:2).map(x=>({...x,t:'rum'}));
 const mkt=tkShuffle(TK_MKT.slice(),r).slice(0,1).map(h=>({id:'m-'+h.slice(0,14),t:'mkt',h,tip:TK_MKT_TIP}));
 const life=tkShuffle(TK_LIFE.filter(([g])=>g<=a),r).slice(0,3).map(([,h])=>({id:'l-'+h.slice(0,14),t:'life',h}));
 const fun=tkShuffle(TK_FUN.slice(),r).slice(0,2).map((h,i)=>({id:'fun'+i,t:'fun',h}));
 /* fresh news first, then the rest woven together so no kind bunches up */
 out.push(...world);const rest=[nat,leaks,life,mkt,fun];let more=true;for(let i=0;more;i++){more=false;for(const L of rest)if(L[i]){out.push(L[i]);more=true}}
 return out.filter(x=>set.t[x.t])}

function tkItemHTML(x){const tag=TK_TAG[x.tag||x.t];return`<span class="tki tk-${x.tag||x.t}${x.hot?' hot':''}"${x.tip?` data-tip="${esc(x.tip)}" tabindex="0"`:''}><b>${tag}</b>${esc(x.h)}${x.tip?' <i class="tkq" aria-hidden="true">ⓘ</i>':''}</span>`}

/* the audits and checks run the game in jsdom: a ticker timer there would keep them from ever finishing */
const tkHeadless=()=>!!window.__audit||/jsdom/i.test(navigator.userAgent||'');
let tkKey='',tkStepI=0,tkStepT=0;
function tkRender(force){const bar=document.getElementById('tkbar');if(!bar)return;const set=tkSet(),show=set.on&&!tkHeadless()&&!!(S&&S.fam)&&TK_PHASES.includes(S.phase);
 document.body.classList.toggle('tk-on',show);bar.hidden=!show;{const b=document.getElementById('tkoffb');if(b)b.hidden=!(!set.on&&S&&S.fam&&TK_PHASES.includes(S.phase))}
 if(!show){tkKey='';return}
 const L=tkItems(),key=set.sp+'|'+(RM?'s':'m')+'|'+L.map(x=>x.id).join(',');if(key===tkKey&&!force)return;tkKey=key;
 const run=bar.querySelector('.tkrun');if(!L.length){run.innerHTML='<span class="tki mut">No news is good news.</span>';run.style.animation='none';return}
 if(RM){clearInterval(tkStepT);tkStepI=0;const step=()=>{run.innerHTML=tkItemHTML(L[tkStepI%L.length]);tkStepI++};step();tkStepT=setInterval(()=>{if(!bar.matches(':hover,:focus-within'))step()},9000);run.style.animation='none';return}
 const h=L.map(tkItemHTML).join('<span class="tksep" aria-hidden="true">◆</span>')+'<span class="tksep" aria-hidden="true">◆</span>';run.innerHTML=h+`<span aria-hidden="true" class="tkdup">${h.replace(/ tabindex="0"/g,'')}</span>`;
 requestAnimationFrame(()=>{const w=run.scrollWidth/2,d=Math.max(12,w/TK_SPEED[set.sp]);run.style.animation='none';void run.offsetWidth;run.style.animation=`tkscroll ${d}s linear infinite`})}

function tkPanel(){let p=document.getElementById('tkset');if(p){p.remove();return}const s=tkSet();p=document.createElement('div');p.id='tkset';p.className='tkset';p.setAttribute('role','dialog');p.setAttribute('aria-label','News ticker settings');
 p.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center"><b>The ticker</b><button class="lnk" id="tkx" aria-label="Close">✕</button></div>
<div class="tkrow"><span>Speed</span>${Object.keys(TK_SPEED).map(k=>`<button class="chip ${s.sp===k?'on':''}" data-tksp="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
<div class="tkrow tkts"><span>Show</span>${TK_TOPICS.map(([k,n,d])=>`<label title="${esc(d)}"><input type="checkbox" data-tkt="${k}" ${s.t[k]?'checked':''}> ${n}</label>`).join('')}</div>
<div class="tkrow"><button class="alt" id="tkoff">Turn the ticker off</button></div><small class="mut">Hover or tap an item to pause it; ⓘ items have more behind them. Turn it back on with 📰 at the top.</small>`;
 document.body.appendChild(p);
 p.querySelector('#tkx').onclick=()=>p.remove();
 p.querySelectorAll('[data-tksp]').forEach(b=>b.onclick=()=>{const s=tkSet();s.sp=b.dataset.tksp;tkSave(s);p.querySelectorAll('[data-tksp]').forEach(x=>x.classList.toggle('on',x===b));tkRender(1)});
 p.querySelectorAll('[data-tkt]').forEach(c=>c.onchange=()=>{const s=tkSet();s.t[c.dataset.tkt]=c.checked?1:0;tkSave(s);tkRender(1)});
 p.querySelector('#tkoff').onclick=()=>{const s=tkSet();s.on=0;tkSave(s);p.remove();tkRender(1)}}
function tkOn(){const s=tkSet();s.on=1;tkSave(s);tkRender(1)}
function tkInit(){if(tkHeadless()||document.getElementById('tkbar'))return;/* the audits run in jsdom: a timer would keep them from ever finishing */const bar=document.createElement('div');bar.id='tkbar';bar.className='tkbar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','News ticker');
 bar.innerHTML='<span class="tklab" aria-hidden="true">Crier</span><div class="tkwin"><div class="tkrun"></div></div><button class="tkcog" id="tkcog" aria-label="Ticker settings"'+(noteTouch()?'':' title="Ticker: speed, topics, off"')+'>⚙</button>';document.body.appendChild(bar);
 bar.querySelector('#tkcog').onclick=tkPanel;{const b=document.getElementById('tkoffb');if(b)b.onclick=tkOn}
 setInterval(()=>{try{tkRender()}catch(e){}},1500)}
