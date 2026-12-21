/* PIE game script: the Crier ticker (Max's idea, Loutra 20 Dec).
   A news ticker along the bottom of the screen: the player chooses whether to read it, how fast it runs and what it covers.
   Five kinds of item: your family (what happened last turn), Hearthmere (the state of the nation and world events as they happen),
   leaks and gossip (true leaks of rule changes coming for the next generation; market gossip that is pure noise),
   titbits (small, in-world hints about how the money works) and the lighter side.
   Old Stoker is felt (the street keeps upgrading, things get dearer) but never named.
   Files 00-19 rule: only functions and plain data here; tkInit() is called from 99-boot.js. */

const TK_TOPICS=[['you','Your family','What happened to your family last turn'],['world','Hearthmere','The state of the nation, and crashes, booms and price rises as they happen'],['rum','Leaks and gossip','Leaked plans for the next generation, and market gossip (which is often wrong)'],['tip','Titbits','Small stories with a useful idea inside'],['fun','Lighter side','Jokes and odd stories from around Hearthmere']];
const TK_SPEED={slow:38,normal:60,fast:95};
const TK_TAG={you:'Family',world:'Hearthmere',rum:'Leaked',gos:'Gossip',tip:'Titbit',fun:'And finally'};
const TK_PHASES=['plan','card','living','recap','pass','crash','free'];

function tkSet(){const d={on:1,sp:'normal',t:{you:1,world:1,rum:1,tip:1,fun:1}},s=store.get('pie-tk',null)||{};return{...d,...s,t:{...d.t,...(s.t||{})}}}
function tkSave(s){store.set('pie-tk',s)}

/* a small seeded shuffle, so the order holds steady within a turn */
function tkRng(n){let a=(n*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function tkShuffle(L,r){for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}
const tkStrip=s=>String(s).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();

/* Titbits: in-world stories with a lesson folded inside; the tooltip says it plainly, with the real-world name.
   ok(m,F) says when a titbit is worth showing. */
const TK_TIPS=[
 {id:'match',ok:m=>m.age<45&&!!m.job,h:'Bakehouse apprentice, 19, pays 5% of her wages into her pension “because the boss puts in the same”. Workmates call it the only free bread in Kilnbury.',tip:'**Employer match**\nMany employers add to your pension when you do. Not taking it is turning down part of your pay. (In the real world: workplace pension employer contributions.)'},
 {id:'early',ok:m=>m.age<35,h:'Gildhaven great-grandmother, 101, explains her fortune: “I started at eighteen and then I forgot about it.”',tip:'**Starting early**\nMoney invested young has decades to grow on its own growth. A small start at 18 can beat a big start at 40.'},
 {id:'basket',ok:m=>m.age>=18,h:'Tithe Office reminder: this year\'s Hearth Basket allowance does not carry over. Use it or lose it, say the clerks, every single year.',tip:'**Hearth Basket**\nGrowth inside it is never taxed, but the yearly allowance resets. (In the real world: an ISA, £20,000 a year.)'},
 {id:'jar',ok:m=>(m.cash||0)<costs(m)/4,h:'Survey: households with three months of bills in a jar report sleeping “noticeably better”. The rest were too tired to answer.',tip:'**Safety jar**\nA few months of costs in cash means a bad year doesn\'t force you onto the card or into selling investments at a bad time.'},
 {id:'card',ok:m=>(m.d&&m.d.card||0)>500,h:'Crier reader asks: is paying off a store card “really an investment”? Our money desk: it is the best one in Hearthmere, at 20% a year guaranteed.',tip:'**Card debt**\nPaying off debt that charges 20% earns you 20%, with no risk. Few investments come close.'},
 {id:'panic',ok:m=>m.age>=25,h:'Brightwater man who sold everything in the last crash says he is “waiting for the right moment” to get back in. It has been eleven years.',tip:'**Selling in a crash**\nSelling after a fall turns a dip on paper into a real loss, and the recovery often comes before anyone feels ready.'},
 {id:'ip',ok:(m,F)=>m.age>=25&&m.age<60&&!(F.ins&&F.ins.ip),h:'Saltmarsh fishermen\'s union: “Hearth sick pay runs out sooner than anyone thinks. Ask the lads who found out.”',tip:'**Income protection**\nThe Hearth\'s sick pay is low and short. Cover that pays part of your wage while you can\'t work is cheap when you\'re young and well. (In the real world: Statutory Sick Pay, then ESA.)'},
 {id:'will',ok:m=>m.age>=40,h:'Will-writing week at the Bakehouse. Clerks remind readers that without one, the Hearth\'s rules decide who gets the last slice.',tip:'**A will**\nWithout a will the law decides who inherits, and it may not be who you would choose. (In the real world: the rules of intestacy.)'},
 {id:'bucket',ok:m=>m.age>=55,h:'Retired baker keeps two years of bread money in a jar “so I never have to sell in a storm”. Her neighbours call her old-fashioned. She calls it sleeping.',tip:'**A cash bucket in retirement**\nLiving off cash in a bad year leaves your investments alone to recover. (In the real world: guarding against sequence-of-returns risk.)'},
 {id:'relief',ok:m=>m.age>=22&&m.age<68,h:'Tithe Office confirms: coins paid into a pension come back with the tithe on them. “We hand it back,” said a clerk, “and almost nobody says thank you.”',tip:'**Pension tax relief**\nMoney paid into a pension is taxed less, so a coin in the pension costs you less than a coin. Higher-rate payers get more back.'},
 {id:'gaid',ok:m=>m.age>=30,h:'Long Table carvers note a quirk of the rules: give a coin to a good cause and the Hearth quietly adds a quarter more.',tip:'**Gift Aid**\nWhen a taxpayer gives to a registered charity, the government adds 25%. (In the real world: Gift Aid.)'},
 {id:'people',ok:m=>m.age>=35,h:'Hundred-year study of Longfield villagers finds the happiest old folk had good friends, not big houses. Researchers “a bit embarrassed it took a hundred years”.',tip:'**People slice**\nTime with friends and family pays back for the rest of a life. Money is a means; people are much of the point.'},
 {id:'fees',ok:m=>m.age>=25,h:'Counting Rows fund manager charging 2% a year admits his fund “did about what the index did, before my fee”.',tip:'**Fees**\nA small yearly fee compounds too. Over a lifetime, 2% a year can eat a third of what you would have had.'},
 {id:'insure',ok:m=>m.age>=22&&m.age<70,h:'Kilnbury household that skipped home cover “just this once” finds out what a burst pipe costs in January.',tip:'**Insurance**\nCover is for the big losses you couldn\'t pay for yourself. Small ones you can cover from your safety jar.'}];

/* Lighter side: warmth and the world, with no lesson */
const TK_FUN=['Brightwater gull steals third pasty this week from the same tourist. “He knows me now,” says the tourist.','Kilnbury Bake-Off final ends in a tie. Judges blame the oven; the oven declined to comment.','Loaf found in a Sparkwright bakery bearing a strong likeness to the Speaker of the Commons. The Speaker “can\'t see it”.','Ember Isles ferry runs on time for a whole week. Islanders suspect a mistake.','Hollow Downs brass band plays the old miners\' song for the 400th year. Nobody remembers the second verse; everybody sings it anyway.','Saltmarsh lighthouse keeper, 88, retires. Her cat has refused to.','Longfield sheep escape, visit the library, return. Librarian: “Quieter than most readers.”','Gildhaven sandcastle contest won by a nine-year-old with a model of the Counting Rows. It collapsed by teatime, which judges called “accurate”.','Kilnbury pigeon learns to ride the tram. Pays no fare. Inspectors “looking into it”.','Record crowds at the Long Table as the Compact Day loaf is broken. Crumbs, as ever, go to the ducks.','Sparkwright inventor unveils a toaster that tells you your future. It says “toast”.','Bakehouse Bank’s new coin design shows a pie with a slice missing. Officials say it “just looked nicer”.'];

/* Felt, never named: the pull to keep up with the street, and things quietly getting dearer */
const TK_STREET=['New cars on Baker\'s Row: three this month. “Everyone\'s upgrading,” says a neighbour, who then upgraded.','Ember Isles bookings up again. “If you haven\'t been, you haven\'t lived,” says the advert.','Kitchen islands now in “nearly every home worth visiting”, claims a Gildhaven showroom.','Birthday parties for six-year-olds now average a pony, a magician and a bouncy castle, survey finds.','“The bigger house was a stretch, but you only live once,” says Sparkwright couple, both now working Saturdays.','Price of a loaf up again. Bakers blame flour; millers blame the weather; the weather is unavailable.'];

/* Market gossip: honest noise. It is a coin toss whatever happens next, and the tooltip says so. */
const TK_GOSSIP=[['Man in a very nice hat at the Counting Rows: “A crash is coming. Sell everything.”',0],['Sparkwright tipster: “Hype coins only go one way.” He would not say which.',1],['Brightwater barber says shares are “definitely about to soar”. Third time this year.',1],['Gildhaven newsletter, ◕99 a month, predicts “the big one” any day now. It has said so for nine years.',0],['Your cousin\'s friend\'s colleague has a “sure thing” on a single company. Ask your cousin.',1]];
const TK_GOSSIP_TIP='**Market gossip**\nNobody knows what markets will do next. Tips like these turn out right about as often as a coin toss. Steady investors stay spread out and don\'t trade on them.';

/* Leaks: rule changes that really are coming for the next generation (read from Stoker's drift, so they always come true) */
function tkLeaks(a){if(!S.gens||a+1>=S.gens)return[];const P=pull(),n=x=>DRX(P[x],a,x),f=x=>DRX(P[x],a+1,x),L=[],o=nation(a),q=nation(a+1);
 const[s0,g0]=n('sp'),[s1,g1]=f('sp');
 if(g1>g0)L.push({id:'spAge',h:`Commons papers seen by the Crier: the Hearth Pension age will rise to ${g1} for the next generation.`,tip:`**Hearth Pension age**\nYour heirs will wait longer for the Hearth Pension than you do (${g0} now, ${g1} for them). Their own savings will need to cover the gap. (In the real world: the State Pension age is rising, to 67 and then 68.)`});
 if(s1==='mt'&&s0!=='mt')L.push({id:'spMt',h:'Leaked Treasury note: the Hearth Pension may go only to those with little saved, within a generation.',tip:'**Means-tested pension**\nIf the Hearth Pension is only for those with little saved, a family\'s own pensions matter far more.'});
 else if(typeof s1==='number'&&typeof s0==='number'&&s1<s0)L.push({id:'spAmt',h:`Leaked Treasury note: the Hearth Pension is set to shrink to ${C(s1)} a year for the next generation.`,tip:'**A smaller Hearth Pension**\nYour heirs will get less from the Hearth in old age, so what they save themselves counts for more.'});
 if(f('rel')<n('rel')-.01)L.push({id:'rel',h:`Cabinet papers left on a Kilnbury tram: Hearth Relief to be trimmed by about ${Math.round((1-f('rel')/n('rel'))*100)}% over the coming years.`,tip:'**Thinner safety nets**\nWhen relief shrinks, a family\'s own safety jar and insurance have to do more of the work. (In the real world: Universal Credit and other benefits.)'});
 if(f('bnd')<n('bnd')-.01)L.push({id:'bnd',h:'Tithe Office insider: the tax bands will stay frozen “for the foreseeable future”. More workers will pay the higher rate as pay rises.',tip:'**Frozen tax bands**\nWhen bands are frozen and pay rises, more of each pay rise is taxed at the higher rate. Pension contributions get relief at that higher rate. (In the real world: frozen income tax thresholds, sometimes called fiscal drag.)'});
 if(q.rent>o.rent)L.push({id:'rent',h:`Lettings agents expect rents to take ${q.rent}% of pay within a generation, up from ${o.rent}% now.`,tip:'**Rising rents**\nIf rents keep climbing faster than pay, a home of your own (or a family deposit) is worth more to the next generation.'});
 if(q.yrs>o.yrs+.3)L.push({id:'hp',h:`Estate agents\' forecast: a starter home will cost about ${q.yrs} years\' pay by the time your heirs are buying, up from ${o.yrs}.`,tip:'**House prices**\nForecasts are guesses, but this one follows a long trend: homes have grown dearer than pay for decades.'});
 if(f('care')>n('care')+.01)L.push({id:'care',h:'Care home owners warn of fees “rising faster than anyone\'s pension” over the next generation.',tip:'**Care costs**\nLater-life care can cost a lot, and the Hearth only helps once savings are low. Planning for it protects what passes on.'});
 if(f('jobW')>n('jobW')+.01)L.push({id:'jobs',h:'Sparkwright report: thinking machines could take a third of clerks\' and call-centre jobs within twenty years.',tip:'**Changing jobs**\nSkills that machines find hard (care, trades, judgement, people) are safer bets for the next generation.'});
 if(f('mt')<n('mt')-.001)L.push({id:'mt',h:`Employers\' guild memo: the Baker\'s Half (pension matching) to be cut to ${Math.round(f('mt')*100)}% for new starters.`,tip:'**Employer match shrinking**\nWhile the match lasts, it is the best return going. Take it in full.'});
 return L}

/* The state of the nation, as the Crier's front page shows it, in one line each */
function tkNation(a){const n=nation(a),one=p=>`1 in ${Math.max(2,Math.round(100/Math.max(1,p)))}`;return[
 {id:'n-home',h:`Starter homes now cost ${n.yrs} years of typical pay (${C(n.home)}).`},
 {id:'n-rent',h:`Rent takes ${n.rent}% of a typical pay packet.`},
 {id:'n-relief',h:`${one(n.relief)} families now get some Hearth Relief.`},
 {id:'n-wait',h:`Typical hospital wait: ${n.wait} weeks.`},
 {id:'n-storm',h:`${n.storms} storm and flood warnings this year.`},
 {id:'n-trust',h:`Trust in the Hearth Council: ${n.trust}%.`},
 {id:'n-reg',h:'Estate agents\' league table: homes in Saltmarsh and Longfield cost about two-thirds of the average; Kilnbury, about one and a half times. Kilnbury pay runs a fifth higher.',tip:'**Where you live**\nPay and house prices both vary by region, and not by the same amount. (In the real world: London pay is about 20% above average, homes about twice the average.)'}]}

/* World events as they happen this turn (never before the years they fall in) */
const TK_WEV={crash:['Markets fall a third at the Counting Rows. Old hands: “Stay calm. Stay spread out.”','Second day of panic selling at the Counting Rows.'],slump:['Firms cut jobs as Hearthmere\'s economy shrinks. Index fund slides.'],boom:['Boom times: Hype coins soar, and everyone\'s cousin is suddenly an expert.'],infl:['Prices up 8% this year. Coins in the jar buy less every month.'],rates:['Bakehouse Bank raises rates. Loans cost more; savers and bonds earn more.'],flat:['Markets go nowhere for another year. “Boring,” say traders. “Normal,” say their grandparents.'],calm:['Quiet year at the Counting Rows. Steady growth, no headlines.']};
function tkWorld(){const w=S.W&&(S.W[S.ch+(S.epi||0)]||S.W[S.ch]);if(!w)return[];const live=['living','crash','recap','free'].includes(S.phase);if(!live)return[];
 const cy=w.cy??0,past=S.phase==='recap'?YPC:S.y;if(past<=cy)return[];const L=TK_WEV[w.type]||[];return L.slice(0,w.type==='crash'&&w.slide?2:1).map((h,i)=>({id:'w-'+w.type+i,t:'world',h,hot:['crash','slump','infl','rates'].includes(w.type)}))}

/* What happened to the family last turn: the recap's events, already seen, now as headlines */
function tkFamily(){const F=ME();if(!F||!F.human)return[];const ev=['plan','card','pass'].includes(S.phase)?(F.pcs&&F.pcs.ev)||[]:S.phase==='recap'?(F.cs&&F.cs.ev)||[]:[];return ev.slice(-4).map((e,i)=>({id:'f'+S.ch+'-'+i,t:'you',h:tkStrip(e)})).filter(x=>x.h.length>8&&x.h.length<260)}

function tkItems(){if(!S||!S.fam||!TK_PHASES.includes(S.phase))return[];const F=ME();if(!F)return[];const m=F.m,a=act(),r=tkRng(S.ch*131+a*7+(S.epi||0)),set=tkSet(),out=[];
 const fam=tkFamily(),world=tkWorld();
 const nat=tkShuffle(tkNation(a).map(x=>({...x,t:'world'})),r).slice(0,3);
 const street=tkShuffle(TK_STREET.slice(),r).slice(0,1+(a>0?1:0)).map((h,i)=>({id:'st'+i,t:'world',h}));
 const leaks=(S.ch%CPA>=3?tkShuffle(tkLeaks(a),r).slice(0,2):[]).map(x=>({...x,t:'rum'}));
 const gos=tkShuffle(TK_GOSSIP.slice(),r).slice(0,1).map(([h])=>({id:'g-'+h.slice(0,12),t:'rum',tag:'gos',h,tip:TK_GOSSIP_TIP}));
 const tips=tkShuffle(TK_TIPS.filter(x=>{try{return x.ok(m,F)}catch(e){return false}}),r).slice(0,2).map(x=>({...x,t:'tip'}));
 const fun=tkShuffle(TK_FUN.slice(),r).slice(0,2).map((h,i)=>({id:'fun'+i,t:'fun',h}));
 /* fresh news first, then the rest woven together so no kind bunches up */
 out.push(...world,...fam);const rest=[nat,leaks,tips,street,gos,fun];let more=true;for(let i=0;more;i++){more=false;for(const L of rest)if(L[i]){out.push(L[i]);more=true}}
 return out.filter(x=>set.t[x.t])}

function tkItemHTML(x){const tag=TK_TAG[x.tag||x.t];return`<span class="tki tk-${x.tag||x.t}${x.hot?' hot':''}"${x.tip?` data-tip="${esc(x.tip)}" tabindex="0"`:''}><b>${tag}</b>${esc(x.h)}${x.tip?' <i class="tkq" aria-hidden="true">ⓘ</i>':''}</span>`}

let tkKey='',tkStepI=0,tkStepT=0;
function tkRender(force){const bar=document.getElementById('tkbar');if(!bar)return;const set=tkSet(),show=set.on&&!window.__audit&&!!(S&&S.fam)&&TK_PHASES.includes(S.phase);
 document.body.classList.toggle('tk-on',show);bar.hidden=!show;{const b=document.getElementById('tkoffb');if(b)b.hidden=!(!set.on&&S&&S.fam&&TK_PHASES.includes(S.phase))}
 if(!show){tkKey='';return}
 const L=tkItems(),key=set.sp+'|'+(RM?'s':'m')+'|'+L.map(x=>x.id).join(',');if(key===tkKey&&!force)return;tkKey=key;
 const run=bar.querySelector('.tkrun');if(!L.length){run.innerHTML='<span class="tki mut">No news is good news.</span>';run.style.animation='none';return}
 if(RM){clearInterval(tkStepT);tkStepI=0;const step=()=>{run.innerHTML=tkItemHTML(L[tkStepI%L.length]);tkStepI++};step();tkStepT=setInterval(()=>{if(!bar.matches(':hover,:focus-within'))step()},9000);run.style.animation='none';return}
 const h=L.map(tkItemHTML).join('<span class="tksep" aria-hidden="true">◆</span>')+'<span class="tksep" aria-hidden="true">◆</span>';run.innerHTML=h+`<span aria-hidden="true" class="tkdup">${h.replace(/ tabindex="0"/g,'')}</span>`;
 requestAnimationFrame(()=>{const w=run.scrollWidth/2,d=Math.max(12,w/(TK_SPEED[set.sp]||60));run.style.animation='none';void run.offsetWidth;run.style.animation=`tkscroll ${d}s linear infinite`})}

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
function tkInit(){if(document.getElementById('tkbar'))return;const bar=document.createElement('div');bar.id='tkbar';bar.className='tkbar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','News ticker');
 bar.innerHTML='<span class="tklab" aria-hidden="true">Crier</span><div class="tkwin"><div class="tkrun"></div></div><button class="tkcog" id="tkcog" aria-label="Ticker settings" title="Ticker: speed, topics, off">⚙</button>';document.body.appendChild(bar);
 bar.querySelector('#tkcog').onclick=tkPanel;{const b=document.getElementById('tkoffb');if(b)b.onclick=tkOn}
 setInterval(()=>{try{tkRender()}catch(e){}},1500)}
