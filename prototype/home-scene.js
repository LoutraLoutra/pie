/* PIE living home: the dollhouse scene.
   Two parts, kept apart on purpose:
   1. PIEHome.sceneState(m, ctx)  game state -> a small plain "scene" object (the contract)
   2. PIEHome.render(scene)       scene -> SVG string (the art; can be swapped later)
   Field names follow the prototype (m.age, m.lv, m.d.card, m.home, m.homeType, m.bud, m.kids, m.pet ...).
   ctx carries what lives outside m: act, Changing times setting, world type, this turn's shock, the event to glow. */
(function(){
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{t=cl(t);const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const ramp=(st,t)=>{for(let i=1;i<st.length;i++)if(t<=st[i][0]){const[a,ca]=st[i-1],[b,cb]=st[i];return mix(ca,cb,(t-a)/(b-a||1))}return st[st.length-1][1]};
const C=v=>'◕'+(Math.abs(v)>=1e6?(v/1e6).toFixed(1)+'m':Math.abs(v)>=1e3?Math.round(v/1e3)+'k':Math.round(v));
const lg=(v,lo,hi)=>v<=lo?0:cl(Math.log(v/lo)/Math.log(hi/lo));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const POTS=['cash','bond','idx','star','stock','hype','inh','fam'];

/* ---------------- 1. the contract ---------------- */
function sceneState(m,ctx={}){
  const age=m.age||18,act=ctx.act||1,lv=m.lv||{h:50,r:50,p:45,f:45},bud=m.bud||{},d=m.d||{};
  const s={age,act};
  // the sky: time of day AND season both follow the meeple's age (Loutra, 16 Dec)
  s.day=cl((age-18)/70);                         // dawn at 18, noon in the 40s, golden in the 60s, dusk at 88
  s.season=age<35?'spring':age<55?'summer':age<75?'autumn':'winter';
  s.seasonT=cl((age-18)/70);
  // the world: weather = this turn's luck and the economy; far world = Stoker's drift
  s.weather=ctx.shock==='flood'||ctx.shock==='storm'?'storm':ctx.world==='crash'?'rain':ctx.world==='boom'?'clear':'fair';
  s.flood=ctx.shock==='flood';s.floodLine=!!ctx.floodedBefore;
  const pull={gentle:.45,real:.8,harsh:1.2}[ctx.pull||'real'];
  s.drift=cl(((act-1)+(age-18)/70)*pull/2.4);    // 0 in a fresh Act 1, about 1 late in Act 3 on Harsh
  s.towers=Math.round(s.drift*7);s.chain=s.drift>.3;s.wall=s.drift>.5;s.tent=s.drift>.75;
  // the home
  const own=(m.home||0)>0;
  s.home=own?(m.homeType==='family'?'family':'starter'):(ctx.flat||(age<22&&!m.partner)?'flat':'rent');
  s.own=own;s.mortgage=own&&(d.mort||0)>0;s.mortLeft=d.mort||0;s.homeValue=m.home||0;
  s.homeName=ctx.homeName||'';
  s.wealth=ctx.wealth!=null?ctx.wealth/100:.5;
  s.cond=cl(s.wealth*.8+(own?.15:0)-(m.scar?.1:0));
  s.scar=!!m.scar;
  // money in the garden: the tree compounds up, the brambles compound up
  // v0.25 (Loutra): one plant per kind of money. Apple tree = shares and funds; old oak = pension (no picking until 58);
  // evergreen = bonds (steady, same in every season); water butt = cash savings for a rainy day
  const inv=['idx','star','stock','hype','inh','fam'].reduce((a,k)=>a+(m[k]||0),0)+(m.flat||0);
  s.cashV=m.cash||0;s.barrel=lg(s.cashV,300,1.5e5);s.bondV=m.bond||0;s.bondT=lg(s.bondV,1000,5e5);
  s.pensV=m.shel||0;s.oak=lg(s.pensV,1500,1.5e6);s.dbp=m.dbp||0;s.pensLock=age<58;
  s.name=m.name||'';s.ins=ctx.ins||[];s.fnd=ctx.fnd||null;s.late=ctx.late||null;s.lit1=ctx.lit1?1:0;s.wear=ctx.wear||null;s.trips=Math.min(8,ctx.trips||0);s.post=ctx.post||'';
  // v0.28 (Loutra): gifts to the next generations. A named sapling per child gifted to (grows with the value), a tiny walled bed for a grandchild's Walled Garden, a loaf on the gatepost for gifts to strangers
  {const G=ctx.gifts||{};s.sap=(G.kids||[]).slice(0,3).map(n=>({n,v:(G.heir||0)/Math.max(1,(G.kids||[]).length)})).filter(x=>x.v>500);s.sapT=lg(G.heir||0,1000,5e5);s.gkV=G.gk||0;s.gkN=G.gkName||'';s.given=G.given||0;s.loaf=lg(s.given,500,1e6)}
  s.invest=inv;s.tree=lg(inv,1500,1.2e6);
  s.income=ctx.passive!=null?ctx.passive:inv*.04;
  s.fruit=Math.round(lg(s.income,600,60000)*12);
  s.card=d.card||0;s.bram=lg(s.card,800,60000);s.cardRate=ctx.cardRate||.3;
  s.envel=s.card>0?Math.round(1+s.bram*7):0;
  s.cleared=!!ctx.cardCleared;
  // budget: -1 frugal, 0 normal, 1 comfortable, 2 lavish
  const B=k=>bud[k]??0;
  s.move=B('move');s.car=ctx.noCar||age>=84?'none':s.move<=-1?'bike':s.move===0?'old':s.move===1?'car':'nice';
  s.finance=(d.car||0)>0;s.carDebt=d.car||0;
  s.lit=B('bills')<=-1?1:B('bills')===0?2:B('bills')===1?3:5;s.jumper=B('bills')<=-1;
  s.veg=B('food')<=-1;s.takeaway=B('food')>=2;
  s.parcels=Math.max(0,B('small')+1);s.dish=B('small')>=2;
  s.tub=(m.shows||0)>=2&&own;
  // people and pets
  s.partner=!!m.partner;s.partnerGone=!!ctx.partnerGone;
  s.kids=(m.kids||[]).map(k=>{const ka=k.age??(k.b!=null?age-k.b:5);return{age:ka,name:k.name||'',fs:k.fs,prep:(ka<11?m.sch1:m.sch2)==='priv'}}).filter(k=>k.age>=0&&k.age<20);
  s.everKids=(m.kids||[]).length>0||!!ctx.marks;
  s.pet=m.pet?{k:(ctx.billy&&m.pet.k==='dog')?'billy':m.pet.k,name:m.pet.name||''}:null;s.petGrave=m.petGone?{k:m.petGone.k,name:m.petGone.name||''}:null;
  s.coats=1+(s.partner||s.partnerGone?1:0)+s.kids.length;
  s.people=(lv.r||50)/100;s.friends=s.people>.65?2:s.people>.45?1:0;s.post=Math.round(s.people*4);
  s.health=(lv.h||50)/100;
  s.purpose=(lv.p||45)/100;s.cert=!!ctx.qualified||s.purpose>.6;s.medal=!!ctx.publicService;
  s.fun=(lv.f||45)/100;s.souv=(m.dr||[]).filter(x=>x.met).length+(ctx.souvenirs||0);
  s.kite=s.fun>.55&&age<78;
  s.things=ctx.things||[]; // v72.39: what an invitation left behind: a photo, a postcard, a pebble, a pair of boots
  s.give=(m.give||0);s.cards=Math.min(4,Math.floor(s.give/2000));
  s.retired=!!(ctx.retired||m.retired);
  s.grey=age>=58;s.stick=age>=78;s.sad=s.health<.3||(s.partnerGone&&(!s.late||s.late.near))||s.bram>.6;
  s.neigh=cl(((m.shows||0)/3)*.5+s.drift*.6);
  s.bankrupt=m.bkAge!=null&&age-m.bkAge<4;
  // v71.82 (Loutra): the home stays bare for as long as the going-without years last, not just the turn it happens.
  // took = what the bailiffs carried out; moved = the home itself went, so there are boxes instead of pale marks.
  s.bare=s.bankrupt||m.bkUntil>age;s.took=s.bare?m.bkTook||[]:[];s.bareLate=s.bare&&!s.bankrupt;
  s.moved=s.bare&&m.bkH!=null&&m.bkH!==homeKey(m);
  s.dead=m.alive===false;
  s.heirlooms=ctx.heirlooms||[];s.ancestors=ctx.ancestors||0;
  s.skin=ctx.skin||'#c98e62';s.hair=ctx.hair||'#2b1d14';s.col=ctx.col||'#5b5bd6';
  s.life=ctx.life||null;s.seed=hsh(m.name||m.fs||'me');s.fit=ctx.fit||((m.job&&!m.noJob&&!s.retired&&age<68&&m.track)?fitOf(m.track,m.lvl||0):'casual');s.faceSVG=ctx.faceSVG||'';if(ctx.face){if(ctx.face.worry)s.sad=true;if(ctx.face.joy!=null&&ctx.face.joy<30)s.sad=true}
  if(s.life&&!(ctx.noCar||age>=84))s.car={frugal:'bike',normal:'old',comfortable:'car',lavish:'nice'}[s.life]||s.car;
  const P=ctx.people||[],mood=q=>!!q&&(q.worry||(q.joy!=null&&q.joy<30));
  s.pt=P.find(q=>q.role==='pt')||null;s.grand=ctx.grandkids??P.filter(q=>q.role==='grand').length;
  const pk=P.filter(q=>q.role==='kid');if(pk.length){const sh=pk.filter(q=>q.age==null||q.age<20);s.kids=s.kids.map((k,i)=>{const q=sh[i];return q?{...k,face:q.faceSVG||'',sad:mood(q),age:q.age??k.age}:k})}
  s.ptFit=s.pt?(s.pt.fit||(s.pt.track?fitOf(s.pt.track,s.pt.lvl||0):'casual')):'casual';s.ptFace=s.pt?s.pt.faceSVG||'':'';s.ptSad=mood(s.pt);s.ptBond=s.pt&&s.pt.bond!=null?s.pt.bond:null;s.ptTip=s.pt?s.pt.tip||'':'';
  if(pk.length){const sh=pk.filter(q=>q.age==null||q.age<20);s.kids=s.kids.map((k,i)=>sh[i]?{...k,bond:sh[i].bond??null,tip:sh[i].tip||''}:k)}
  s.slices=ctx.slices||null;s.homeFrom=m.homeFrom||'';s.hName=m.hName||'';s.th=ctx.th||null;s.quiet=!!ctx.quiet;  s.meTip=ctx.meTip||'';s.petTip=ctx.petTip||'';if(ctx.town)Object.assign(s,{rg:ctx.town.rg,town:ctx.town});
  s.ev=ctx.ev||null;s.mortFree=ctx.mortFree??null;
  // things in the house follow spending and Wealth (Loutra, 19 Dec): 0 plain .. 4 full; cutting back keeps it plain
  {const lv={frugal:0,normal:1,comfortable:2,lavish:3}[s.life]??1;if(s.bare&&s.car!=='none')s.car='bike';s.stuff=s.bare||lv===0?0:Math.min(4,lv+(s.wealth>=.6?1:0))}
  return s;
}

/* Billy, the family dog: same drawing as the prototype's billySide (reference/billy-side.js) */
function billyInner(o={}){const B='#1d1d23',E='#101014',L='#18181d',hurt=!!o.hurt,walk=!!o.walk,lead=!!o.lead&&!hurt,cls=o.cls?' class="leg"':'',cls2=o.cls?' class="leg l2"':'';
const tail=o.stick||(o.run&&!o.hurt)?`<path d="M18 25Q9 22.5 0.5 24" fill="none" stroke="${E}" stroke-width="5.4" stroke-linecap="round" class="ptail"/>`:hurt?`<path d="M18 27Q9 31 10.5 41" fill="none" stroke="${E}" stroke-width="5.2" stroke-linecap="round"/>`:`<path d="M18 26Q6 22 9.5 7" fill="none" stroke="${E}" stroke-width="5.4" stroke-linecap="round" class="ptail"/>`;
const leg=(x,c,r,band)=>`<g${c}${r?` transform="rotate(${r} ${x+2.5} 32)"`:''}><rect x="${x}" y="31" width="5.2" height="17" rx="2.6" fill="${L}"/><ellipse cx="${x+3.2}" cy="47.6" rx="3.6" ry="1.7" fill="${L}"/>${band?`<path d="M${x-.7} 38.5h6.6v8.2q0 2.4-3.3 2.4h-1q-2.3 0-2.3-2.4z" fill="#2f86d8"/><path d="M${x-.4} 41.2l6-1.2M${x-.4} 44.2l6-1.2" stroke="#6fb3ef" stroke-width=".7"/><rect x="${x-.7}" y="38" width="6.6" height="1.2" rx=".5" fill="#f3f1ea"/>`:''}</g>`;
const run=!!o.run&&!hurt;const legs=run?leg(21,cls,48)+leg(27,cls2,38)+leg(49,cls2,-44)+leg(55.5,cls,-56):hurt?leg(21,'',0)+leg(28,'',0)+leg(49,'',0)+`<g transform="rotate(-38 57 32)">${leg(55,'',0,1)}</g>`:walk?leg(21,cls,14)+leg(28,cls2,-12)+leg(49,cls2,-14)+leg(55.5,cls,12):leg(21,'',0)+leg(28,'',0)+leg(49,'',0)+leg(55.5,'',0);
const body=`<path d="M16 25Q17 18 29 18L52 17.5Q61 17.5 63 24Q64 32 57 35.5Q50 36.5 44 34.5L30 34.5Q17 34.5 16 25Z" fill="${B}"/><path d="M27 20q14-3.2 27-.4" stroke="#6f7686" stroke-width="1.4" fill="none" opacity=".4" stroke-linecap="round"/><path d="M58.6 33.2q1.2 1.6 2.6.2" stroke="#e9e6df" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/>`;
const head=`<g transform="${hurt?'rotate(14 62 22) translate(0 3) ':''}translate(60 24) scale(1.14) translate(-60 -24)"><path d="M54 21Q56 10 65 7.5L71 22Q63 29.5 56 31Z" fill="${B}"/><circle cx="66.5" cy="15.5" r="9.6" fill="${B}"/><path d="M65 11Q77 10.5 84 16.5Q87.5 21 84.5 25.5Q78 28.8 67.5 26.5Z" fill="${B}"/><ellipse cx="78" cy="23.5" rx="6.4" ry="3.6" fill="#25252c"/><ellipse cx="78.5" cy="27" rx="5" ry="1.2" fill="#8d8d93" opacity=".45"/><ellipse cx="85" cy="19.4" rx="2.8" ry="2.3" fill="#050507"/><circle cx="84.4" cy="18.6" r=".7" fill="#fff" opacity=".5"/><path d="M85.4 24Q80 27.2 72.5 25.6" stroke="#050507" stroke-width="1" fill="none" stroke-linecap="round"/>${run?`<path d="M85 24.6Q80 31.5 72.5 26.2Q79 27.6 85 24.6Z" fill="#3a1d22"/><path d="M75.6 27.6q-1.6 6.4 2.6 6.2q3.2-.4 1.6-5.8z" fill="#e8798a"/><path d="M77.4 29.2l.6 3" stroke="#c95a6b" stroke-width=".5"/><path d="M82 25.8l.8 1.2M79.6 26.8l.7 1.1" stroke="#f2efe8" stroke-width=".8" stroke-linecap="round"/>`:''}${hurt||o.ball||run?'':`<path d="M77.5 26.2q2.3 3.6 4.6.3z" fill="#e8798a"/>`}<path d="M61.5 9.6Q58.6 18 62.2 27.2" stroke="#5a3f2c" stroke-width="3.6" fill="none"/><path d="M61.5 9.6Q58.6 18 62.2 27.2" stroke="#d8c6a6" stroke-width=".35" stroke-dasharray=".9 .9" fill="none"/><rect x="58.2" y="19.5" width="3.6" height="5" rx="1" fill="#111"/><circle cx="60" cy="22" r=".9" fill="#d6463a"/><circle cx="62.3" cy="29.9" r="2.5" fill="#e8b33a" stroke="#9c6f16" stroke-width="0.40"/><path d="M61.35 28.45V31.35H62.20Q62.95 31.35 62.95 30.62Q62.95 29.90 62.20 29.90H61.35M61.97 29.90Q62.60 29.90 62.60 29.17Q62.60 28.45 61.97 28.45H61.35" fill="none" stroke="#5a3d0a" stroke-width="0.50" stroke-linejoin="round"/><path d="M64 6.6Q56.2 7 55.6 15.5Q55.4 23.5 59 26Q62.6 22.4 64.4 13Z" fill="${E}" class="ear"${run?' transform="rotate(100 62 9)"':''}/>${run?'<path d="M63.6 9.4Q60.4 5.4 56.6 4.4Q58.8 8.6 61.6 10.6Z" fill="#8a5a5e" opacity=".7" transform="rotate(100 62 9)"/>':''}<circle cx="71.4" cy="14.6" r="2.4" fill="#6b3a17"/><circle cx="71.4" cy="14.6" r="2" fill="#9a5a26"/><circle cx="71.8" cy="14.8" r="1" fill="#1a0d05"/><circle cx="72.4" cy="14" r=".55" fill="#fff"/>${hurt?`<path d="M68.3 11.2q2.6-.4 5.4 1.2" stroke="#3a3a44" stroke-width=".9" fill="none" stroke-linecap="round"/>`:`<path d="M68.6 11.4q2.6-1.6 5.2-.4" stroke="#3a3a44" stroke-width=".9" fill="none" stroke-linecap="round"/>`}${hurt?`<path d="M62 5L88 -1L88 39L62 31Z" fill="rgba(225,238,248,.32)" stroke="#a9c3d3" stroke-width=".7"/><path d="M66 8.5l3-.6M66 27.5l3 .7M75 2.6l2-.4" stroke="#fff" stroke-width=".9" opacity=".7" stroke-linecap="round"/><path d="M62 5L62 31" stroke="#a9c3d3" stroke-width="1.6"/><path d="M88 -1L88 39" stroke="#26262c" stroke-width="1.6" stroke-linecap="round"/>`:''}</g>`;
const ld=lead?`<path d="M61 24Q76 6 100 1" stroke="#c0392b" stroke-width="2" fill="none"/>`:'';
return`${tail}${body}${legs}${ld}${head}${o.stick?`<path d="M74 25.5L101 40" stroke="#8a6a48" stroke-width="3.2" stroke-linecap="round"/><path d="M77 27.6L99 39.2" stroke="#c9b08a" stroke-width=".9" stroke-linecap="round" opacity=".8"/><path d="M90 34.5l3-4" stroke="#8a6a48" stroke-width="1.6" stroke-linecap="round"/>`:''}${o.ball?`<circle cx="81.5" cy="27.6" r="4.5" fill="#f26a1f"/><path d="M77.4 25.6q4.2 3.4 8.2.4" stroke="#2b6fd6" stroke-width="1.4" fill="none"/><circle cx="80" cy="25.8" r="1.1" fill="#ffb27a" opacity=".8"/>`:''}${o.grass?`<path d="M6 50q3-4 5 0M70 50q3-4 5 0M88 50q2-3 4 0" stroke="#6a9a4a" stroke-width="1.4" fill="none"/>`:''}`}
function billyBellyInner(o={}){const B='#1d1d23',E='#101014',L='#18181d',w=o.w||132;
return`<ellipse cx="54" cy="46" rx="44" ry="3" fill="#000" opacity=".12"/><path d="M18 40Q7 42 3 36" stroke="${E}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M27 32Q22 20 29 12M35 31Q34 20 41 15" stroke="${L}" stroke-width="5.4" stroke-linecap="round" fill="none"/><ellipse cx="29.5" cy="11" rx="3.4" ry="2" fill="${L}" transform="rotate(-60 29.5 11)"/><ellipse cx="41.6" cy="14" rx="3.4" ry="2" fill="${L}" transform="rotate(-50 41.6 14)"/><path d="M14 38Q14 25 32 25.5L62 25Q74 26 76 35Q76 44 62 44L30 44.5Q14 44.5 14 38Z" fill="${B}"/><path d="M30 27.5q14 3 30 .5" stroke="#6b5a62" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/><path d="M42 28.8q4 .8 8 0" stroke="#b07a82" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><path d="M60 27Q62 14 58 6M68 29Q73 18 71 9" stroke="${L}" stroke-width="5.2" stroke-linecap="round" fill="none"/><path d="M55.8 7.2Q57 3 61 5" stroke="${L}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M68.6 9.6Q70 5 74 7.4" stroke="${L}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M64 26.4q2 1.8 4.4.4" stroke="#ece9e2" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M71 31.5L74 41" stroke="#3b3b42" stroke-width="3" fill="none"/><circle cx="83" cy="37" r="9" fill="${B}"/><path d="M84 32Q95 31 100.5 36.5Q102.5 41 98 42.6Q89 44 82.5 42Z" fill="${B}"/><ellipse cx="91" cy="37.8" rx="5.6" ry="2.6" fill="#25252c"/><ellipse cx="100.6" cy="39.2" rx="2.4" ry="2" fill="#050507"/><path d="M90.6 34.2q4 1.4 8 .4" stroke="#8d8d93" stroke-width="1" fill="none" opacity=".5"/><path d="M89 35.6q2.6 4.2 5.6 1.8q1.8 2.2 1 5q-3.2 1.6-5.4-1.4z" fill="#e8798a"/><path d="M78 44Q74 47.5 77 50Q82 49 84 45Z" fill="${E}"/><path d="M86.5 40.6q1.6 .9 3 0" stroke="#3a3a44" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M85.6 39.4q2.2-.8 4-.1" stroke="#9a5a26" stroke-width="1" fill="none" stroke-linecap="round"/>`}
function billySleepInner(o={}){const B='#1d1d23',E='#101014',L='#18181d',w=o.w||132;
return`<ellipse cx="54" cy="45.5" rx="46" ry="3" fill="#000" opacity=".12"/><path d="M17 37Q8 39 4 45" stroke="${E}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M28 38L52 45.5M24 40L44 46.5" stroke="${L}" stroke-width="5.4" stroke-linecap="round"/><ellipse cx="53" cy="45.6" rx="3.6" ry="1.7" fill="${L}"/><ellipse cx="45" cy="46.6" rx="3.6" ry="1.7" fill="${L}"/><path d="M15 33Q12 18 31 16.5L60 17Q71 18 73.5 25L75 35Q61 41.5 31 40.5Q15 40 15 33Z" fill="${B}"/><path d="M28 19q16-3.4 32-.6" stroke="#6f7686" stroke-width="1.5" fill="none" opacity=".4" stroke-linecap="round"/><path d="M20 30q2-9 13-11" stroke="#2a2a32" stroke-width="1.2" fill="none" opacity=".8"/><path d="M64 34L96 41M61 37L92 44.5" stroke="${L}" stroke-width="5.4" stroke-linecap="round"/><ellipse cx="97.5" cy="41.6" rx="3.4" ry="1.9" fill="${L}"/><ellipse cx="93.6" cy="45.2" rx="3.4" ry="1.9" fill="${L}"/><path d="M66.5 38.2q1.4 .9 2.8 0" stroke="#e9e6e0" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="80" cy="27.5" r="9.2" fill="${B}"/><path d="M78 24Q91.5 23 97.5 28.4Q99.6 32.6 95.5 34.6Q86 36.6 77.5 34.4Z" fill="${B}"/><ellipse cx="89" cy="31.6" rx="6" ry="3" fill="#25252c"/><ellipse cx="88" cy="34.9" rx="5" ry="1" fill="#8d8d93" opacity=".45"/><ellipse cx="98" cy="29.6" rx="2.5" ry="2.1" fill="#050507"/><circle cx="97.4" cy="28.9" r=".6" fill="#fff" opacity=".45"/><path d="M83.4 25.4q2.2 1.6 4.4 0" stroke="#050507" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M73.5 19.5Q74 28 73.8 34.8" stroke="#5a3f2c" stroke-width="3.6" fill="none"/><path d="M73.5 19.5Q74 28 73.8 34.8" stroke="#d8c6a6" stroke-width=".35" stroke-dasharray=".9 .9" fill="none"/><rect x="72" y="28" width="3.6" height="4.6" rx="1" fill="#111"/><circle cx="73.8" cy="30.3" r=".85" fill="#d6463a"/><circle cx="74.2" cy="37.2" r="2.4" fill="#e8b33a" stroke="#9c6f16" stroke-width="0.38"/><path d="M73.29 35.81V38.59H74.11Q74.83 38.59 74.83 37.90Q74.83 37.20 74.11 37.20H73.29M73.89 37.20Q74.49 37.20 74.49 36.50Q74.49 35.81 73.89 35.81H73.29" fill="none" stroke="#5a3d0a" stroke-width="0.48" stroke-linejoin="round"/><path d="M77.5 18.6Q70.6 18.8 71 25.6Q72.6 30.8 77 29.6Q80 24.4 79.2 19.6Z" fill="${E}"/>${o.zz===false?'':`<g class="pzz"><path d="M86 13h4l-4 5h4" stroke="#8b7fa3" stroke-width="1.10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M91.5 6.5h5.2l-5.2 6.5h5.2" stroke="#8b7fa3" stroke-width="1.43" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M97 1h6.0l-6.0 7.5h6.0" stroke="#8b7fa3" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`}`}

/* ---------------- 2. the art: soft toy box, light from the top left ---------------- */
const SLC=['#f2a93b','#2e9e5b','#ef7d3c','#5b5bd6','#b8409f','#19a7c9'];
const W=800,H=380,GY=318;           // banner proportions; ground line
const SEAS={spring:{g:'#8fcf6e',leaf:'#78c25a',bloom:'#f6b6c9'},summer:{g:'#79b957',leaf:'#3f9a4a',bloom:'#f2c23b'},autumn:{g:'#b8b05c',leaf:'#d98a2e',bloom:'#c0392b'},winter:{g:'#e8edf1',leaf:'#a6b0a6',bloom:'#ffffff'}};
function skyDefs(s,id){
  const d=s.day;
  /* v0.35: in-between colours, so dawn no longer passes through grey and sunset through brown */
  let top=ramp([[0,'#f3a58f'],[.05,'#a9b8ea'],[.1,'#86bfe9'],[.45,'#5fa8e4'],[.57,'#86a8dc'],[.63,'#b9a3cf'],[.68,'#e59a78'],[.78,'#b0608c'],[.86,'#4a3d74'],[1,'#20224a']],d),
      bot=ramp([[0,'#fde3c3'],[.06,'#ffe3cf'],[.13,'#d6edff'],[.45,'#cde8ff'],[.58,'#ffe6c4'],[.68,'#ffd49a'],[.78,'#ffb27e'],[.86,'#e2876a'],[1,'#5b4774']],d);
  if(s.weather==='storm'){top=mix(top,'#4f5b66',.75);bot=mix(bot,'#97a3ac',.75)}
  else if(s.weather==='rain'){top=mix(top,'#7d8a96',.5);bot=mix(bot,'#b6c0c8',.5)}
  return`<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
<radialGradient id="${id}e" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#ff6a2a" stop-opacity="${(s.drift*.5).toFixed(2)}"/><stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeaa8"/><stop offset="1" stop-color="#f6b94f"/></linearGradient>
<radialGradient id="${id}l" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient></defs>`;
}
function sky(s,id){
  let o=`<rect x="${s.rg?-600:0}" width="${s.rg?2000:W}" height="${H}" fill="url(#${id}s)"/>`;const d=s.day;
  if(s.weather!=='storm'){
    if(d>.85){o+=`<circle cx="690" cy="52" r="15" fill="#f4f1de"/><circle cx="697" cy="48" r="13" fill="${mix('#4a3d74','#20224a',(d-.86)*7)}"/>`+[...Array(16)].map((_,i)=>`<circle cx="${(i*137)%W}" cy="${12+(i*53)%110}" r="1.2" fill="#fff" opacity=".8"/>`).join('')}
    else{const x=lerp(730,70,d/.85),y=190-Math.sin(Math.PI*d/.85)*160;o+=`<circle cx="${x}" cy="${y}" r="32" fill="#fff6d6" opacity=".35"/><circle cx="${x}" cy="${y}" r="19" fill="${d>.6?'#ffb35c':'#fff1b8'}"/>`}
  }
  const n=s.rg?0:s.weather==='storm'?7:s.weather==='rain'?5:s.weather==='clear'?1:3,c=s.weather==='storm'?'#66727e':s.weather==='rain'?'#c9d0d6':'#ffffff';
  for(let i=0;i<n;i++){const y=26+(i*37)%80;o+=`<g class="ph-cloud" style="animation-delay:-${i*13}s"><g transform="translate(${(i*211)%W-W},${y})" opacity=".92"><ellipse rx="48" ry="15" fill="${c}"/><ellipse cx="22" cy="-9" rx="27" ry="15" fill="${c}"/><ellipse cx="-20" cy="-6" rx="20" ry="11" fill="${c}"/></g></g>`}
  if(s.weather==='storm'||s.weather==='rain')o+=`<g class="ph-rain">`+[...Array(s.weather==='storm'?60:34)].map((_,i)=>`<line x1="${(i*53)%W}" y1="${(i*37)%H-30}" x2="${(i*53)%W-4}" y2="${(i*37)%H-18}" stroke="#e3ebf1" stroke-width="1.4" opacity=".7"/>`).join('')+`</g>`;
  if(s.season==='winter'&&s.weather!=='storm')o+=`<g class="ph-snow">`+[...Array(28)].map((_,i)=>`<circle cx="${(i*71)%W}" cy="${(i*29)%H-40}" r="1.8" fill="#fff"/>`).join('')+`</g>`;
  if(s.season==='autumn'&&s.weather!=='storm')o+=`<g class="ph-snow">`+[...Array(10)].map((_,i)=>`<ellipse cx="${(i*97)%W}" cy="${(i*41)%H-40}" rx="3" ry="1.6" fill="#d98a2e"/>`).join('')+`</g>`;
  if(s.rg)o=o.replace(/<g class="ph-(rain|snow)">(.*?)<\/g>/gs,(q,c,x)=>`<g class="ph-${c}">${[-800,0,800].map(d=>`<g transform="translate(${d} 0)">${x}</g>`).join('')}</g>`);
  return o;
}
function farWorld(s,id){
  const hz=s.drift,gy=GY-6;let o=`<rect x="0" y="${gy-150}" width="${W}" height="150" fill="url(#${id}e)"/>`;
  o+=`<path d="M0 ${gy-44} Q 160 ${gy-100} 330 ${gy-56} T 800 ${gy-66} V ${gy} H 0Z" fill="${mix('#a3c9a0','#8b989c',hz*.8)}" opacity=".85"/>`;
  for(let i=0;i<s.towers;i++){const x=40+i*120+(i%2)*34,h=46+i*15+(i%3)*10;
    o+=`<g opacity="${(.5+hz*.35).toFixed(2)}"><rect x="${x}" y="${gy-44-h}" width="28" height="${h}" fill="#7e8a99"/><rect x="${x}" y="${gy-44-h}" width="9" height="${h}" fill="#99a5b3"/>${[...Array(Math.floor(h/13))].map((_,j)=>`<rect x="${x+14}" y="${gy-38-h+j*13}" width="8" height="5" fill="${s.day>.8?'#ffd98a':'#c6d0db'}"/>`).join('')}</g>`;
    if(i===s.towers-1)o+=`<g opacity=".7"><line x1="${x+44}" y1="${gy-44}" x2="${x+44}" y2="${gy-86-h}" stroke="#d9a23a" stroke-width="3"/><line x1="${x+12}" y1="${gy-82-h}" x2="${x+96}" y2="${gy-82-h}" stroke="#d9a23a" stroke-width="3"/></g>`}
  o+=`<path d="M0 ${gy-20} Q 240 ${gy-52} 480 ${gy-24} T 800 ${gy-30} V ${gy} H 0Z" fill="${mix('#86bb7c','#7c8a80',hz*.7)}"/>`;
  if(s.wall)o+=`<rect x="0" y="${gy-12}" width="${W}" height="8" fill="#9aa1a6"><title>Flood walls along the river</title></rect>`;
  if(hz>.25)o+=`<rect x="0" y="${gy-170}" width="${W}" height="170" fill="#b9a99a" opacity="${(hz*.25).toFixed(2)}"/>`;
  return o;
}
const FIT={retail:'shop',trade:'overalls',care:'scrubs',office:'suit',tech:'hoodie',food:'chef',land:'farm',style:'tunic',teach:'cardigan',civil:'suit',law:'suit',medic:'doctor',gig:'hivis',art:'artist',build:'builder',spark:'overalls',sea:'oilskin',drive:'driver',bake:'baker',watch:'watch',design:'hoodie',lab:'labcoat',social:'cardigan',gov:'suit',pub:'shirt',news:'shirt',acad:'tweed',eng:'overalls',sales:'suit',plumb:'overalls',pharm:'labcoat',para:'para',it:'hoodie'};
function fitOf(track,lvl){let f=FIT[track]||'casual';if(f==='suit'&&!lvl&&track!=='law')f='shirt';if(track==='care'&&lvl>=2)f='nurse';if(track==='medic'&&!lvl)f='scrubs';if(track==='eng'&&lvl>=2)f='shirt';return f}
const TORSO='M-9.8 -12 L-8 -22 L-15 -26 Q-17 -33 -10 -33 L-5 -32 Q-9 -44 0 -46 Q9 -44 5 -32 L10 -33 Q17 -33 15 -26 L8 -22 L9.8 -12Z';
const CASUAL=['tee','stripe','jumper','denim','dungarees','check','skirt','cardi'],ALT=['#2e4a6b','#7a3a4a','#3f6b4a','#6b5a8a','#8a6a3a'];
const hsh=t=>{let h=7;for(const c of String(t||''))h=(h*31+c.charCodeAt(0))>>>0;return h};
function casual(cs,col,h){const alt=ALT[h%ALT.length];
  switch(cs){
    case'stripe':return['#3b5a8a',col,`<path d="M-8.4 -25 h16.8 v2 h-16.8Z M-8.8 -20 h17.6 v2 h-17.6Z M-9.2 -15 h18.4 v2 h-18.4Z" fill="#fff" opacity=".8"/>`];
    case'jumper':return['#c8b08a',col,`<path d="M-9.6 -14.5 h19.2 v2.5 h-19.2Z" fill="#000" opacity=".18"/><path d="M-4 -32.5 q4 3 8 0" stroke="#000" stroke-opacity=".2" stroke-width="1.6" fill="none"/>`];
    case'denim':return['#2f3440','#4a6fa0',`<path d="M-3.5 -32.5 L0 -23 L3.5 -32.5Z" fill="${col}"/><path d="M-6 -26 h3.5 v3 h-3.5Z M2.5 -26 h3.5 v3 h-3.5Z" fill="#3a5a88"/>`];
    case'dungarees':return['#4a6fa0',col,`<path d="M-7 -26 h14 l1.6 14 h-17.2Z" fill="#4a6fa0"/><path d="M-6 -26 l-1.5 -6 M6 -26 l1.5 -6" stroke="#4a6fa0" stroke-width="2"/><circle cx="-5" cy="-25" r=".9" fill="#f2c23b"/><circle cx="5" cy="-25" r=".9" fill="#f2c23b"/>`];
    case'check':return['#3b5a8a',col,`<path d="M-5 -32 V-12 M0 -32 V-12 M5 -32 V-12 M-9 -27 H9 M-9.4 -21 H9.4 M-9.6 -16 H9.6" stroke="#000" stroke-opacity=".2" stroke-width="1.2"/>`];
    case'skirt':return['#3a3040',col,`<path d="M-10 -13 H10 L13 -4 H-13Z" fill="${alt}"/>`];
    case'cardi':return['#4a5262',col,`<path d="M-8 -22 L-4 -32 L-1 -12 H-9.8Z M8 -22 L4 -32 L1 -12 H9.8Z" fill="${alt}"/><circle cx="-2.5" cy="-24" r=".8" fill="#fff"/><circle cx="-2.5" cy="-19" r=".8" fill="#fff"/>`];
    default:return['#3b5a8a',col,''];
  }
}
function outfit(f,col,o={}){ // returns [trousers, top, extra-on-body, hat]
  if(f==='casual'||!f){const [l,t,e]=casual(o.cs,col,o.h||0);
    if(o.wint)return[l,'#6b3a2a',`<path d="M-9.8 -12 L-11 -5 H11 L9.8 -12Z" fill="#6b3a2a"/><path d="M0 -31 V-5" stroke="#4a2618" stroke-width=".9"/><circle cx="-1.6" cy="-24" r=".9" fill="#e9c27a"/><circle cx="-1.6" cy="-17" r=".9" fill="#e9c27a"/><path d="M-7 -33 q7 5 14 0 l1 4 q-8 5 -16 0Z M3 -31 l2 9 l3 -1 l-2 -8Z" fill="${col}"/>`,`<path d="M-9 -48 q9 -11 18 0Z" fill="${col}"/><rect x="-9.5" y="-49" width="19" height="3" rx="1.2" fill="#fff" opacity=".85"/><circle cx="0" cy="-59" r="3" fill="#fff"/>`];
    return[l,t,e,''];}
  const tie=c=>`<path d="M-3.2 -32.5 L0 -27 L3.2 -32.5Z" fill="#f4f4f0"/><path d="M-1 -29.5 h2 l1.2 9 l-2.2 2.4 l-2.2 -2.4Z" fill="${c}"/>`,
  stripes=(c='#cfd3d6')=>`<path d="M-9 -19 h18 v2 h-18Z M-9.4 -15 h18.8 v2 h-18.8Z" fill="${c}"/>`,
  lanyard=`<path d="M-3 -32 L0 -22 L3 -32" stroke="#19a7c9" stroke-width=".9" fill="none"/><rect x="-2" y="-22" width="4" height="5" rx=".8" fill="#fff"/>`;
  switch(f){
    case'suit':return['#2f3440','#343a4a',tie(col)+`<path d="M-3.2 -32.5 L-1 -22 M3.2 -32.5 L1 -22" stroke="#22262f" stroke-width="1"/>`,''];
    case'shirt':return['#4a5262','#dfe8f2',tie(col),''];
    case'hoodie':return['#3b4a6b',col,`<path d="M-6 -32.5 q6 4 12 0" stroke="#000" stroke-opacity=".25" stroke-width="1.6" fill="none"/><path d="M-1.5 -30 v6 M1.5 -30 v6" stroke="#fff" stroke-width=".7"/>`,''];
    case'shop':return['#2f3440','#b8285a',`<rect x="2" y="-27" width="5" height="3" rx=".6" fill="#fff"/>`,''];
    case'overalls':return['#2f5a9a',col,`<path d="M-7 -26 h14 l1.6 14 h-17.2Z" fill="#2f5a9a"/><path d="M-6 -26 l-1.5 -6 M6 -26 l1.5 -6" stroke="#2f5a9a" stroke-width="2"/><rect x="-2.5" y="-23" width="5" height="4" fill="#24487d"/>`,''];
    case'builder':return['#4a5262','#6b7a8c',`<path d="M-8.4 -30 L-8 -22 L-9.8 -12 H9.8 L8 -22 L8.4 -30 L4 -32 L0 -26 L-4 -32Z" fill="#f2a22a"/>`+stripes('#f4f4f0'),`<path d="M-10 -50 q10 -12 20 0Z" fill="#f2d22a"/><rect x="-11.5" y="-50.5" width="23" height="2.4" rx="1" fill="#e0b81a"/>`];
    case'farm':return['#4a5a3a',col,`<path d="M-11.5 -4 h7 v4 h-7Z M4.5 -4 h7 v4 h-7Z" fill="#2e6b3a"/><path d="M-6 -32 l1 14 M6 -32 l-1 14" stroke="#6b4a2a" stroke-width="1.6"/>`,`<path d="M-10 -49 q10 -7 20 0 l2 1.5 h-24Z" fill="#6b5a44"/>`];
    case'scrubs':return['#4aa3c7','#4aa3c7',`<path d="M-3.5 -32.5 L0 -27 L3.5 -32.5" stroke="#2f7fa0" stroke-width="1.2" fill="none"/>`,''];
    case'nurse':return['#2a3f8a','#2a3f8a',`<path d="M-3.5 -32.5 L0 -27 L3.5 -32.5" stroke="#f4f4f0" stroke-width="1.2" fill="none"/><rect x="3" y="-29" width="3.5" height="2" fill="#f4f4f0"/>`,''];
    case'doctor':return['#3b4a6b','#f4f4f0',`<path d="M-3.2 -32.5 L0 -27 L3.2 -32.5Z" fill="#4aa3c7"/><path d="M0 -31 V-12" stroke="#c9ccd0" stroke-width=".9"/><path d="M-4 -32 q-2 9 2 11 q3 1 3 -3" stroke="#2b2b2b" stroke-width=".9" fill="none"/><circle cx="1" cy="-24" r="1.3" fill="#9aa3ad"/>`,''];
    case'labcoat':return['#3b4a6b','#f4f4f0',`<path d="M-3.2 -32.5 L0 -27 L3.2 -32.5Z" fill="${col}"/><path d="M0 -31 V-12" stroke="#c9ccd0" stroke-width=".9"/><rect x="3" y="-27" width="3" height="4" fill="#cfd8e0"/>`,''];
    case'chef':return['#555b66','#f7f5ef',`<circle cx="-2" cy="-27" r=".8" fill="#bbb"/><circle cx="2" cy="-27" r=".8" fill="#bbb"/><circle cx="-2" cy="-23" r=".8" fill="#bbb"/><circle cx="2" cy="-23" r=".8" fill="#bbb"/>`,`<rect x="-6" y="-60" width="12" height="9" fill="#f7f5ef"/><circle cx="-4" cy="-60" r="4" fill="#f7f5ef"/><circle cx="1" cy="-62" r="4.5" fill="#f7f5ef"/><circle cx="5" cy="-60" r="3.5" fill="#f7f5ef"/>`];
    case'baker':return['#6b6f78','#f7f5ef',`<path d="M-7 -27 h14 l2 16 h-18Z" fill="#e9c27a"/><path d="M-6 -27 q6 -5 12 0" stroke="#e9c27a" stroke-width="1.4" fill="none"/><circle cx="-3" cy="-17" r="1.6" fill="#fff" opacity=".7"/>`,`<path d="M-8 -50 q8 -6 16 0 v2 h-16Z" fill="#f7f5ef"/>`];
    case'tunic':return['#2a2a2a','#2a2a2a',`<path d="M-1 -32 v20" stroke="#555" stroke-width=".8"/><circle cx="4" cy="-26" r="1" fill="#c9a23a"/>`,''];
    case'cardigan':return['#4a5262',col,`<path d="M-8 -22 L-4 -32 L-1 -12 H-9.8Z M8 -22 L4 -32 L1 -12 H9.8Z" fill="#7a5a3a"/>`+lanyard,''];
    case'tweed':return['#5a4a3a','#8a6a4a',`<path d="M-3.2 -32.5 L0 -27 L3.2 -32.5Z" fill="#f4f4f0"/><path d="M-1 -29.5 h2 l1 7 l-2 2 l-2 -2Z" fill="#7a2a2a"/>`,''];
    case'hivis':return['#2f3440','#2f3440',`<path d="M-8.4 -30 L-8 -22 L-9.8 -12 H9.8 L8 -22 L8.4 -30 L4 -32 L0 -26 L-4 -32Z" fill="#d8f03a"/>`+stripes(),`<path d="M-9 -50 q9 -10 18 0Z" fill="${col}"/>`];
    case'artist':return['#3b4a6b','#2a2a2a',`<path d="M-7 -33 q7 5 14 0 l1 4 q-8 5 -16 0Z M-5 -31 l-2 10 l3 -1 l1 -9Z" fill="${col}"/>`,`<ellipse cx="0" cy="-50" rx="10" ry="3.5" fill="#3a3a44"/><circle cx="0" cy="-53" r="1.2" fill="#3a3a44"/>`];
    case'oilskin':return['#f2c23b','#f2c23b',`<path d="M-11.5 -4 h7 v4 h-7Z M4.5 -4 h7 v4 h-7Z" fill="#2b2b2b"/><path d="M0 -32 V-12" stroke="#d9a820" stroke-width="1"/>`,`<path d="M-10 -49 q10 -9 20 0 l3 3 h-26Z" fill="#f2c23b"/>`];
    case'driver':return['#3b3f48','#2c4c7c',tie('#b8285a'),`<rect x="-7" y="-55" width="14" height="5" fill="#2c4c7c"/><rect x="-9" y="-51" width="18" height="2" fill="#1b2f50"/>`];
    case'watch':return['#1f2a4a','#1f2a4a',tie('#1a1a1a')+`<path d="M3 -29 l2 0 l0 3 l-1 1 l-1 -1Z" fill="#c9a23a"/>`,`<rect x="-7.5" y="-56" width="15" height="6" fill="#1f2a4a"/><rect x="-7.5" y="-52" width="15" height="1.6" fill="#f4f4f0"/><rect x="-9" y="-50.5" width="18" height="2" fill="#111"/>`];
    case'para':return['#2f7d4a','#2f7d4a',stripes('#d8f03a'),''];
    case'school':return['#3b3f48','#2a3f8a',`<path d="M-3.2 -32.5 L0 -28 L3.2 -32.5Z" fill="#f4f4f0"/>`,''];
    case'prep':return['#8a8f98','#5a1a32',`<path d="M-3.2 -32.5 L0 -26 L3.2 -32.5Z" fill="#f4f4f0"/><path d="M-1 -30 h2 l1 7 l-2 2 l-2 -2Z" fill="#c9a23a"/><path d="M-0.6 -28 l1.4 -.8 M-0.8 -25.5 l1.8 -.9" stroke="#5a1a32" stroke-width=".7"/><path d="M-3.2 -32.5 L-1.4 -21 M3.2 -32.5 L1.4 -21" stroke="#c9a23a" stroke-width=".7"/><path d="M3.6 -28 h3.4 v3 l-1.7 1.4 l-1.7 -1.4Z" fill="#c9a23a"/>`,''];
    default:return['#3b4a6b',col,'',''];
  }
}
function meeple(x,y,sc,o={}){
  const hair=o.grey?'#d6d0c8':(o.hair||'#2b1d14');
  const heart=o.bond==null?'':o.bond>=70?`<path d="M0 -58 c-4 -4 -9 -1 -6 3 l6 6 l6 -6 c3 -4 -2 -7 -6 -3Z" fill="#e0453a"/><circle cx="-3" cy="-57" r="1.2" fill="#fff" opacity=".5"/>`:o.bond>=40?`<path d="M0 -58 c-4 -4 -9 -1 -6 3 l6 6 l6 -6 c3 -4 -2 -7 -6 -3Z" fill="#f4a7a0" stroke="#e0453a" stroke-width=".8"/>`:`<path d="M0 -58 c-4 -4 -9 -1 -6 3 l6 6 l6 -6 c3 -4 -2 -7 -6 -3Z" fill="#9a9aa2"/><path d="M0 -57 l-1.5 3 l2 1.5 l-1 3" stroke="#fff" stroke-width=".9" fill="none"/>`;
  return`<g transform="translate(${x},${y}) scale(${sc})">${o.tip?`<title>${esc(o.tip)}</title>`:''}<ellipse cx="0" cy="1" rx="13" ry="3.2" fill="#000" opacity=".14"/>
${(()=>{const F=o.fit||'casual',[leg,top,ex]=outfit(F,o.col||'#5b5bd6',o);return`<path d="M-12 0 L-8 -22 L-15 -26 Q-17 -33 -10 -33 L-5 -32 Q-9 -44 0 -46 Q9 -44 5 -32 L10 -33 Q17 -33 15 -26 L8 -22 L12 0 L3 0 L0 -9 L-3 0Z" fill="${leg}"/><path d="${TORSO}" fill="${top}"/>${ex}`})()}
<path d="M-12 0 L-8 -22 L-15 -26 Q-17 -33 -10 -33 L-5 -32 L-3 -28 L-6 0Z" fill="#fff" opacity=".16"/>
${o.mug?`<rect x="13" y="-27" width="4.5" height="5" rx="1" fill="#f4f4f0" stroke="#b8285a" stroke-width=".6"/>`:''}
${o.fit&&o.fit!=='casual'&&o.fit!=='school'&&o.fit!=='prep'?'':o.life==='frugal'?`<path d="M5 -8 h5 v5 h-5Z" fill="#000" opacity=".18"/><path d="M-12 0 L-8 -22 L-3 -22 L-6 0Z" fill="#8a7a6a" opacity=".25"/>`:''}${(o.fit&&o.fit!=='casual')||o.wint?'':o.life==='comfortable'?`<path d="M-7 -33 q7 5 14 0 l1 4 q-8 5 -16 0Z M4 -31 l2 10 l3 -1 l-2 -9Z" fill="#b8285a"/>`:''}${(o.fit&&o.fit!=='casual')||o.wint?'':o.life==='lavish'?`<path d="M-12 0 L-9 -20 L-15 -26 Q-17 -33 -10 -33 L-5 -32 L0 -24 L5 -32 L10 -33 Q17 -33 15 -26 L9 -20 L12 0 L4 0 L0 -22 L-4 0Z" fill="#2a2f45"/><circle cx="-2" cy="-16" r="1.1" fill="#f2c23b"/><circle cx="-2" cy="-10" r="1.1" fill="#f2c23b"/>`:''}
${o.face?`<svg x="-14" y="-56" width="28" height="28" viewBox="0 0 48 48" overflow="visible">${o.face}</svg>`:`<circle cx="0" cy="-41" r="8" fill="${o.skin||'#c98e62'}"/><circle cx="-2.5" cy="-43.5" r="3" fill="#fff" opacity=".15"/><path d="M-8 -42 Q-7 -51 0 -50 Q8 -50 8 -42 Q4 -47 -8 -42Z" fill="${hair}"/>
<circle cx="-3" cy="-40" r="1" fill="#2b1d14"/><circle cx="3" cy="-40" r="1" fill="#2b1d14"/>
<path d="M-2.5 ${o.sad?-35.5:-36.5} Q0 ${o.sad?-37.5:-34.6} 2.5 ${o.sad?-35.5:-36.5}" stroke="#2b1d14" stroke-width="1" fill="none"/>
${o.sad?`<path d="M-5 -43.5 l3 1 M5 -43.5 l-3 1" stroke="#2b1d14" stroke-width=".8"/>`:''}`}${(()=>{const hat=outfit(o.fit||'casual',o.col,o)[3];return hat?`<g transform="translate(0 ${o.fit==='chef'?1:3})">${hat}</g>`:''})()}
${o.jumper&&(!o.fit||o.fit==='casual')?`<path d="M-9 -22 h18 l1 6 h-20Z" fill="#c0392b" opacity=".85"/>`:''}
${o.stick?`<line x1="14" y1="-20" x2="18" y2="1" stroke="#7a5a3a" stroke-width="2.5"/>`:''}${heart}</g>`;
}
function pet(k,name,x,y,sc=1){
  const t=`<title>${esc(name&&name.length>20?name:(name||'The pet')+', with a name tag on the collar')}</title>`;
  if(k==='billysleep')return`<g transform="translate(${x},${y}) scale(${sc})"><title>${esc(name&&name.length>20?name:(name||'Billy')+', fast asleep')}</title><ellipse cx="0" cy="0" rx="26" ry="2.6" fill="#000" opacity=".15"/><svg x="-30" y="-28" width="60" height="29.4" viewBox="0 -2 106 52" overflow="visible">${billySleepInner({zz:true})}</svg></g>`;
  if(k==='billy')return`<g transform="translate(${x},${y})"><title>${esc(name&&name.length>20?name:(name||'Billy')+', with a name tag on the collar')}</title><g class="ph-billy"><ellipse cx="0" cy="0" rx="24" ry="2.8" fill="#000" opacity=".15"/><g class="bs ph-bob"><svg x="-30" y="-31.5" width="60" height="33" viewBox="0 -4 102 56" overflow="visible">${billyInner({stick:sc===2,ball:sc===3,run:sc===4})}</svg></g><g class="bb"><svg x="-30" y="-28" width="60" height="29.4" viewBox="0 -2 106 52" overflow="visible">${billyBellyInner({})}</svg></g></g></g>`;
  if(k==='cat')return`<g transform="translate(${x},${y})">${t}<ellipse cx="0" cy="-6" rx="9" ry="6" fill="#5a5a5a"/><circle cx="7" cy="-12" r="5" fill="#5a5a5a"/><path d="M4 -16 l1 -5 l3 4Z M9 -16 l2 -5 l1 5Z" fill="#5a5a5a"/><path d="M-9 -6 q-8 -2 -6 -12" stroke="#5a5a5a" stroke-width="2.5" fill="none"/><path d="M3 -9 h7" stroke="#19a7c9" stroke-width="2"/><circle cx="6.5" cy="-7" r="1.6" fill="#f2c23b"/></g>`;
  if(k==='parrot')return`<g transform="translate(${x},${y})">${t}<line x1="-8" y1="0" x2="8" y2="0" stroke="#7a5233" stroke-width="2"/><ellipse cx="0" cy="-8" rx="5" ry="8" fill="#2e9e5b"/><circle cx="1" cy="-16" r="4" fill="#2e9e5b"/><path d="M4 -16 l3 2 l-3 1Z" fill="#f2c23b"/><path d="M-3 -2 l-3 8" stroke="#c0392b" stroke-width="3"/></g>`;
  if(k==='hens')return`<g transform="translate(${x},${y})">${t}${[0,16].map(dx=>`<g transform="translate(${dx},0)"><ellipse cx="0" cy="-6" rx="7" ry="6" fill="#c9763a"/><circle cx="5" cy="-11" r="3.5" fill="#c9763a"/><path d="M5 -15 l1 -3 l2 3Z" fill="#c0392b"/><path d="M8 -11 l3 1 l-3 1Z" fill="#f2c23b"/></g>`).join('')}</g>`;
  if(k==='pony')return`<g transform="translate(${x},${y}) scale(${sc})">${t}<ellipse cx="0" cy="1" rx="22" ry="3" fill="#000" opacity=".14"/>
<path d="M-17 -14 q-7 4 -6 14" stroke="#3a2416" stroke-width="4" fill="none" stroke-linecap="round"/>
${[-14,-8,8,14].map(dx=>`<rect x="${dx-1.8}" y="-14" width="3.6" height="14" rx="1.5" fill="#8a5232"/><rect x="${dx-2}" y="-3" width="4" height="3" fill="#2b1d14"/>`).join('')}
<ellipse cx="0" cy="-19" rx="19" ry="10" fill="#a8643a"/><ellipse cx="-3" cy="-23" rx="13" ry="4" fill="#fff" opacity=".14"/>
<path d="M12 -24 L19 -42 L27 -40 L22 -20Z" fill="#a8643a"/><path d="M15 -27 L20 -43 L16 -44 L11 -28Z" fill="#3a2416"/>
<path d="M19 -44 q8 -3 13 2 l2 9 q-2 4 -7 3 l-9 -6Z" fill="#a8643a"/><path d="M27 -44 l4 12 l-2 1 l-4 -12Z" fill="#fff" opacity=".85"/>
<path d="M21 -45 l1 -6 l3 5Z" fill="#8a5232"/><circle cx="26" cy="-40" r="1.3" fill="#1a1a1a"/><circle cx="31.5" cy="-33" r=".9" fill="#3a2416"/></g>`;
  return`<g transform="translate(${x},${y})"><g class="ph-bob">${t}<ellipse cx="0" cy="-9" rx="13" ry="7" fill="#c68a4a"/><circle cx="12" cy="-16" r="6" fill="#c68a4a"/><path d="M14 -21 l4 -5 l1 7Z" fill="#8a5a2a"/><rect x="-10" y="-5" width="3" height="5" fill="#8a5a2a"/><rect x="7" y="-5" width="3" height="5" fill="#8a5a2a"/><path d="M-13 -11 q-6 -6 -3 -10" stroke="#c68a4a" stroke-width="3" fill="none"/><path d="M8 -13 h6" stroke="#b8285a" stroke-width="2.4"/><circle cx="11" cy="-10.5" r="1.8" fill="#f2c23b"/><circle cx="14" cy="-17" r="1" fill="#222"/></g></g>`;
}
function oak(s,x,gy){
  if(s.oak<=0&&!s.dbp)return'';const g=Math.max(s.oak,s.dbp?.25:0),h=30+g*120,r=12+g*44,lf=s.season==='winter'?'#8a7a5a':s.season==='autumn'?'#a8862e':'#3f6b3a',sl=s.season==='winter'?.4:1;
  const t=`The old oak: the pension${s.pensV>1?`, a pot of ${C(s.pensV)}`:''}${s.dbp?`${s.pensV>1?', plus':','} a promise of ${C(s.dbp)} a year from the workplace scheme`:''}. Oaks grow slowly and live long.${s.pensLock?' The gate stays locked: none of it can be touched until 58.':' The gate is open now.'}`;
  let o=`<g><title>${t}</title><path d="M${x-6-g*7} ${gy} Q ${x-3} ${gy-h*.5} ${x-5} ${gy-h*.72} L ${x+5} ${gy-h*.72} Q ${x+3} ${gy-h*.5} ${x+7+g*7} ${gy}Z" fill="#5e4026"/>`;
  o+=`<g opacity="${sl}"><circle cx="${x}" cy="${gy-h*.8}" r="${r}" fill="${lf}"/><circle cx="${x-r*.62}" cy="${gy-h*.72}" r="${r*.72}" fill="${lf}"/><circle cx="${x+r*.6}" cy="${gy-h*.7}" r="${r*.7}" fill="${mix(lf,'#000000',.18)}"/></g>`;
  for(let i=0;i<Math.round(g*8);i++)o+=`<ellipse cx="${x+Math.cos(i*2.1)*r*.6}" cy="${gy-h*.78+Math.sin(i*2.1)*r*.5}" rx="2" ry="2.6" fill="#8a5a2a"/>`;
  if(s.pensLock)o+=`<g transform="translate(${x},${gy-h*.62})"><path d="M-7 -6 L0 0 L7 -6" stroke="#8a8a8a" stroke-width="1.2" fill="none"/><rect x="-4" y="0" width="8" height="7" rx="1.2" fill="#c9a23a" stroke="#8a6a1a" stroke-width=".6"/><path d="M-2.4 0 v-2 a2.4 2.4 0 0 1 4.8 0 v2" stroke="#8a6a1a" fill="none" stroke-width="1"/></g>`;
  return o+`</g>`;
}
function evergreen(s,x,gy){
  if(s.bondT<=0)return'';const g=s.bondT,h=18+g*80,w=8+g*22;
  return`<g><title>The evergreen: bonds, ${C(s.bondV)}. Slow and steady: it looks much the same in every season, and rarely loses its needles in a storm.</title><rect x="${x-2}" y="${gy-8}" width="4" height="8" fill="#5e4026"/>${[0,1,2].map(i=>`<path d="M${x-w*(1-i*.25)} ${gy-6-i*h*.28} L${x} ${gy-6-h*(.45+i*.25)} L${x+w*(1-i*.25)} ${gy-6-i*h*.28}Z" fill="${['#2f5a3a','#356a42','#3d7a4a'][i]}"/>`).join('')}</g>`;
}
function waterButt(s,x,gy){
  const f=s.barrel,hh=24;return`<g><title>The water butt: cash savings, ${C(s.cashV)}. Money kept for a rainy day${f>.7?'. Nearly full':f>.3?'':f>0?'. Running low':'. Empty'}.</title><rect x="${x}" y="${gy-hh}" width="16" height="${hh}" rx="3" fill="#4a6a3a"/><rect x="${x+2}" y="${gy-2-(hh-4)*f}" width="12" height="${(hh-4)*f}" fill="#7fb3d9" opacity=".85"/><rect x="${x-1}" y="${gy-hh-2}" width="18" height="3" rx="1" fill="#3a5a2a"/><line x1="${x+8}" y1="${gy-hh-2}" x2="${x+8}" y2="${gy-hh-40}" stroke="#7e8a99" stroke-width="2"/></g>`;
}
const INSW={big:'home and contents',life:'life cover',ip:'income protection',gad:'gadget cover',care:'a care plan'};
function umbrella(s,x,gy){
  if(!s.ins.length)return'';const L=s.ins.map(k=>INSW[k]||k);
  return`<g><title>An umbrella by the door: insured (${L.join(', ')}). Cover for the storms nobody plans for.</title><path d="M${x} ${gy} L${x+3} ${gy-26}" stroke="#333" stroke-width="1.6"/><path d="M${x-6} ${gy-22} Q ${x+3} ${gy-40} ${x+12} ${gy-22} Q ${x+3} ${gy-27} ${x-6} ${gy-22}Z" fill="#c0392b"/><path d="M${x} ${gy} q-3 0 -3 -3" stroke="#333" fill="none" stroke-width="1.4"/>${s.ins.includes('big')?`<rect x="${x+8}" y="${gy-9}" width="9" height="9" fill="#e9eef2" stroke="#7e8a99" stroke-width=".8"/><path d="M${x+9.5} ${gy-6} l3 3 l3 -5" stroke="#2f8a14" fill="none" stroke-width="1.3"/>`:''}</g>`;
}
function saplings(s,x,gy){if(!s.sap||!s.sap.length)return'';return s.sap.map((q,i)=>{const h=12+lg(q.v,500,3e5)*26,X=x+i*15;return`<g><title>${esc(q.n)}'s sapling: ${C(q.v)} given to ${esc(q.n)} while you're alive to see it help. It grows as the gift grows.</title><line x1="${X}" y1="${gy}" x2="${X}" y2="${gy-h}" stroke="#7a5233" stroke-width="2"/><ellipse cx="${X}" cy="${gy-h}" rx="${4+h*.18}" ry="${3+h*.15}" fill="#5fae4e"/><rect x="${X-5}" y="${gy-7}" width="10" height="5" rx="1" fill="#f4ecd8" stroke="#a08560" stroke-width=".5"/><text x="${X}" y="${gy-3.4}" text-anchor="middle" style="font:600 3.2px Nunito,sans-serif;stroke:none" fill="#5a4630">${esc(q.n.slice(0,7))}</text></g>`}).join('')}
function walledBed(s,x,gy){if(!(s.gkV>500))return'';const h=4+lg(s.gkV,500,1e5)*10;return`<g><title>${esc(s.gkN||'A grandchild')}'s JISA: ${C(s.gkV)}, growing until they start their own life.</title><path d="M${x} ${gy-2} q4 -${h} 1 -${h+3} M${x+8} ${gy-2} q-3 -${h*.8} 1 -${h*.8+3}" stroke="#3f9a4a" stroke-width="1.6" fill="none"/><circle cx="${x+1}" cy="${gy-h-4}" r="2" fill="#f2c23b"/><rect x="${x-6}" y="${gy-5}" width="20" height="5" fill="#b5553a"/>${[0,1,2,3].map(i=>`<line x1="${x-6+i*5}" y1="${gy-5}" x2="${x-6+i*5}" y2="${gy}" stroke="#7d3a26" stroke-width=".5"/>`).join('')}<line x1="${x-6}" y1="${gy-2.5}" x2="${x+14}" y2="${gy-2.5}" stroke="#7d3a26" stroke-width=".5"/></g>`}
function gateLoaf(s,x,y){if(!(s.given>500))return'';const r=5+s.loaf*5;return`<g><title>A loaf on the gatepost for whoever passes: ${C(s.given)} given to people you'll never meet. Return a slice to the table.</title><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.6}" fill="#d39a4e" stroke="#8a5a26" stroke-width=".7"/><path d="M${x-r*.5} ${y-r*.25}l${r*.25} -${r*.3}M${x} ${y-r*.3}l${r*.25} -${r*.3}" stroke="#f2d39a" stroke-width=".9"/></g>`}
function plaque(s,x,y){
  const F=s.fnd;if(!F)return'';const t=F.tier||1,who=`the ${esc(F.by)} ${esc(F.cf)} Foundation${(F.fdr||F.by)===s.name?', which you started':`, started by ${esc(F.fdr||F.by)}`}${F.fdr&&F.fdr!==F.by?`, named for ${esc(F.by)}`:''}`,tip=t>=3?`A stone arch over the gate: ${who}. With ${C(F.amt||0)} given over the years, it now has a hall in ${esc(F.reg)}.`:t===2?`A carved sign: ${who}. With ${C(F.amt||0)} given, it has staff and a youth club in ${esc(F.reg)}.`:`A brass plaque: ${who}. It still helps people in ${esc(F.reg)}.`;
  const brass=`<rect x="${x}" y="${y}" width="22" height="13" rx="1.5" fill="#c9a23a" stroke="#8a6a1a" stroke-width=".8"/><line x1="${x+4}" y1="${y+5}" x2="${x+18}" y2="${y+5}" stroke="#8a6a1a" stroke-width=".8"/><line x1="${x+6}" y1="${y+8.5}" x2="${x+16}" y2="${y+8.5}" stroke="#8a6a1a" stroke-width=".8"/>`;
  if(t===1)return`<g><title>${tip}</title>${brass}</g>`;
  if(t===2)return`<g><title>${tip}</title><rect x="${x-4}" y="${y-2}" width="40" height="15" rx="2" fill="#8a5a2b" stroke="#5a3a1a" stroke-width=".8"/><text x="${x+16}" y="${y+8.5}" text-anchor="middle" style="font:700 5.2px Georgia,serif;stroke:none" fill="#f4e2b8">${esc(F.by.slice(0,12))}</text><text x="${x+16}" y="${y+11.8}" text-anchor="middle" style="font:400 2.8px Georgia,serif;stroke:none" fill="#f4e2b8">FOUNDATION</text></g>`;
  const ax=x-14,ay=y-34;return`<g><title>${tip}</title><rect x="${ax}" y="${ay+10}" width="7" height="58" fill="#c8c0ae" stroke="#8f897a" stroke-width=".8"/><rect x="${ax+33}" y="${ay+10}" width="7" height="58" fill="#c8c0ae" stroke="#8f897a" stroke-width=".8"/><path d="M${ax-2} ${ay+12} Q${ax+20} ${ay-10} ${ax+42} ${ay+12} L${ax+42} ${ay+18} Q${ax+20} ${ay-2} ${ax-2} ${ay+18}Z" fill="#d8d0be" stroke="#8f897a" stroke-width=".8"/><text x="${ax+20}" y="${ay+11}" text-anchor="middle" style="font:700 4.4px Georgia,serif;stroke:none" fill="#5a5448">${esc(F.by.slice(0,12).toUpperCase())}</text>${brass}</g>`}
function tree(s,x,gy){
  const se=SEAS[s.season];
  if(s.tree<=0)return`<g><title>A pot with a seedling: nothing in shares or funds yet</title><path d="M${x-7} ${gy} l2 -10 h10 l2 10Z" fill="#b5653b"/><path d="M${x} ${gy-10} v-5" stroke="#6a8a4a" stroke-width="1.5"/></g>`;
  const g=s.tree,h=26+g*150,r=10+g*54,lf=se.leaf;
  let o=`<g><title>The apple tree: shares and funds, ${C(s.invest)}. ${s.income<0?'No fruit: the money is losing ground this year':`Fruit = what all the money earns on its own, about ${C(s.income)} a year`}</title>
<path d="M${x-4-g*5} ${gy} Q ${x-2} ${gy-h*.5} ${x-3} ${gy-h*.75} L ${x+3} ${gy-h*.75} Q ${x+2} ${gy-h*.5} ${x+5+g*5} ${gy}Z" fill="#7a5233"/><path d="M${x-4-g*5} ${gy} Q ${x-2} ${gy-h*.5} ${x-3} ${gy-h*.75} L ${x} ${gy-h*.75} L ${x-1} ${gy}Z" fill="#fff" opacity=".12"/>
<g class="ph-sway"><circle cx="${x}" cy="${gy-h*.82}" r="${r}" fill="${lf}"/><circle cx="${x-r*.5}" cy="${gy-h*.76}" r="${r*.7}" fill="${lf}"/><circle cx="${x+r*.52}" cy="${gy-h*.74}" r="${r*.66}" fill="${mix(lf,'#000000',.15)}"/><circle cx="${x-r*.28}" cy="${gy-h*.94}" r="${r*.45}" fill="#fff" opacity=".18"/>`;
  if(s.season==='spring'&&g>.15)for(let i=0;i<6;i++)o+=`<circle cx="${x+Math.cos(i*1.9)*r*.7}" cy="${gy-h*.82+Math.sin(i*1.9)*r*.6}" r="2.6" fill="${se.bloom}"/>`;
  for(let i=0;i<s.fruit;i++){const a=i*2.4,rr=r*.78*((i%3+1)/3);o+=`<circle cx="${x+Math.cos(a)*rr}" cy="${gy-h*.82+Math.sin(a)*rr*.8}" r="3.4" fill="#e0453a"/>`}
  o+=`</g>`;
  if(s.fruit>3)o+=`<g transform="translate(${x+r*.7},${gy})"><title>Fruit in the basket: passive income, about ${C(s.income)} a year</title><path d="M-11 0 L-13 -10 H13 L11 0Z" fill="#c08a4a"/>${[...Array(Math.min(s.fruit,7))].map((_,i)=>`<circle cx="${-9+i*3}" cy="-11.5" r="3" fill="#e0453a"/>`).join('')}</g>`;
  return o+`</g>`;
}
function brambles(s,x0,x1,gy){
  if(s.cleared)return`<g><title>The card is paid off. The brambles are cut back and burning.</title><rect x="${x0}" y="${gy-5}" width="${x1-x0}" height="5" fill="#6b4a2a" opacity=".5"/><path d="M${x1-34} ${gy} l9 -16 l9 16Z" fill="#e8742c"/><path d="M${x1-30} ${gy} l5 -9 l5 9Z" fill="#f2c23b"/><g class="ph-smoke"><circle cx="${x1-25}" cy="${gy-22}" r="7" fill="#ccc"/></g></g>`;
  if(!s.bram)return'';
  const h=10+s.bram*120;let o=`<g><title>Brambles: card debt ${C(s.card)}, growing about ${C(s.card*s.cardRate)} a year in interest</title>`;
  for(let x=x0;x<x1;x+=12){const hh=h*(.65+((x*7)%10)/28);o+=`<path d="M${x} ${gy} q 7 -${hh*.5} -2 -${hh} q 11 ${hh*.3} 9 ${hh}" stroke="#4d3a2a" stroke-width="2.2" fill="#3f5a2c"/>`;if(((x-x0)/12)%2<1)o+=`<circle cx="${x+3}" cy="${gy-hh*.7}" r="2.2" fill="#6a1f3a"/>`}
  return o+`</g>`;
}
function bikeLean(x,y,sc,col,tip){return`<g transform="translate(${x},${y}) rotate(-4) scale(${sc})"><title>${tip}</title><ellipse cx="0" cy="1" rx="16" ry="2" fill="#000" opacity=".12"/><circle cx="-8" cy="-6" r="6" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><circle cx="8" cy="-6" r="6" fill="none" stroke="#2b2b2b" stroke-width="1.6"/><path d="M-8 -6 L0 -6 L-3 -15 Z M0 -6 L6 -16 L-3 -15 M6 -16 L8 -6" stroke="${col}" stroke-width="1.8" fill="none" stroke-linejoin="round"/><path d="M6 -16 L5 -20 M1.5 -21 Q5 -23 9.5 -21" stroke="#3a3a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-6.5 -16 h6" stroke="#2b2b2b" stroke-width="2.4" stroke-linecap="round"/></g>`}
function car(s,x,y){
  if(s.car==='none')return'';
  if(s.car==='bike')return'';// v0.23: the bike leans against the house now (bikeLean), not in the road
  const col=s.car==='nice'?'#2a2f45':s.car==='car'?'#3f7fd9':'#8a9a6a',t=s.car==='old'?'An old car, paid for':s.car==='car'?'A decent car':'A nice car';
  return`<g transform="translate(${x},${y})"><title>${t}${s.finance?` on finance: ${C(s.carDebt)} still owed`:''}</title><ellipse rx="48" ry="5" fill="#000" opacity=".15"/>
<path d="M-46 -8 Q-46 -24 -30 -26 L-18 -40 H18 L32 -26 Q46 -24 46 -8Z" fill="${col}"/><path d="M-15 -37 H-2 V-27 H-26Z M2 -37 H15 L27 -27 H2Z" fill="#cfe6f2"/><path d="M-46 -8 Q-46 -24 -30 -26 L-18 -40 H0 L-6 -26 H-46Z" fill="#fff" opacity=".14"/>
<circle cx="-26" cy="-6" r="8" fill="#222"/><circle cx="26" cy="-6" r="8" fill="#222"/><circle cx="-26" cy="-6" r="3" fill="#bbb"/><circle cx="26" cy="-6" r="3" fill="#bbb"/>
${s.car==='old'?`<path d="M-40 -14 l7 2 M20 -20 l6 -1" stroke="#5a6a3a" stroke-width="2"/>`:`<rect x="36" y="-22" width="8" height="4" fill="#fff3a0"/>`}
${s.finance?`<g transform="translate(28,-42)"><rect width="22" height="11" rx="2" fill="#fff" stroke="#999"/><text x="11" y="8" style="font:600 7px Nunito,sans-serif" text-anchor="middle" fill="#b8285a" >OWED</text></g>`:''}</g>`;
}
function glow(x,y,r){return`<circle class="ph-glow" cx="${x}" cy="${y}" r="${r}" fill="#fff3a6" style="pointer-events:none"/>`}

/* the house: a dollhouse with its front wall lifted off */
function dollhouse(s,id){
  const own=s.own,cond=s.cond,bk=s.bankrupt,has=k=>!s.bare||(s.left||[]).includes(k),mark=k=>s.bare&&!has(k)&&!s.moved&&s.took.includes(k);let marks='';
  const L={flat:{x:150,w:200,fl:1},rent:{x:150,w:220,fl:2},starter:{x:140,w:250,fl:2},family:{x:120,w:310,fl:3}}[s.home];if(s.sx)L.x-=s.sx;
  const fh=s.home==='family'?70:84,hx=L.x,hw=L.w,by=GY,top=by-fh*L.fl;
  const PT=s.rg&&root.PIETown,shell=PT?PT.shell(s,mix('#8a7058','#a9835f',cond)):mix('#8a7058','#a9835f',cond),roof=PT?PT.roofC(s,mix('#6f6258','#b5523b',cond)):mix('#6f6258','#b5523b',cond),paper=mix('#cbbda6','#f6e3c4',cond);
  let o='';
  if(s.home==='flat'){ // a block of flats; one window is theirs, open, and they lean out of it
    const night=s.day>.72;o+=`<rect x="${hx-70}" y="${by-250}" width="${hw+140}" height="250" fill="#c9b9a6"/><rect x="${hx-70}" y="${by-250}" width="40" height="250" fill="#fff" opacity=".12"/><rect x="${hx-76}" y="${by-256}" width="${hw+152}" height="8" fill="#a8968a"/>`;
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){if(r===1&&(c===1||c===2))continue;const lit=night?((r*7+c*3)%4!==0):((r+c)%3===0);o+=`<rect x="${hx-52+c*86}" y="${by-236+r*58}" width="44" height="30" fill="${lit?'#eedca8':'#9fb8c8'}" stroke="#e8e0d4" stroke-width="2"/><rect x="${hx-55+c*86}" y="${by-205+r*58}" width="50" height="4" fill="#e8e0d4"/>`}
    const W={x:hx+40,y:by-182,w:hw-80,h:50};
    o+=`<g><title>Their own window: a rented room in a shared flat</title><rect x="${W.x-6}" y="${W.y-6}" width="${W.w+12}" height="${W.h+6}" fill="#e8e0d4"/>
<rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="${night?'#f6cf7a':'#e9dcc4'}"/>
<rect x="${W.x+W.w-34}" y="${W.y+14}" width="22" height="4" fill="#7a5233"/><rect x="${W.x+W.w-30}" y="${W.y+6}" width="6" height="8" fill="#c0392b"/><rect x="${W.x+W.w-22}" y="${W.y+7}" width="5" height="7" fill="${s.col}"/>
<path d="M${W.x+14} ${W.y} v10 M${W.x+8} ${W.y+18} h12 l-3 -8 h-6Z" stroke="#7a5233" stroke-width="1.2" fill="#ffe3a0"/>
<path d="M${W.x} ${W.y} l-16 6 v${W.h-4} l16 4Z" fill="#9fb8c8" stroke="#e8e0d4" stroke-width="2"/><path d="M${W.x+W.w} ${W.y} l16 6 v${W.h-4} l-16 4Z" fill="#b5cad6" stroke="#e8e0d4" stroke-width="2"/>
<path class="ph-curt" d="M${W.x+2} ${W.y+2} q10 18 2 ${W.h-6} h-4Z" fill="${s.col}" opacity=".8"/></g>`;
    o+=`<rect x="${hx-76}" y="${W.y+W.h}" width="0" height="0"/>`;
    o+=`<rect x="${hx+hw/2-14}" y="${by-40}" width="28" height="40" fill="#555"/><rect x="${hx+hw/2-20}" y="${by-44}" width="40" height="5" fill="#8a7a6e"/>`;
    return{o,hx:hx-70,hw:hw+140,by,top:by-250,rooms:{},win:W};
  }
  // roof and chimney
  o+=`<path d="M${hx-18} ${top} L${hx+hw/2} ${top-(s.home==='family'?78:96)} L${hx+hw+18} ${top}Z" fill="${roof}"/><path d="M${hx-18} ${top} L${hx+hw/2} ${top-(s.home==='family'?78:96)} L${hx+hw/2} ${top}Z" fill="#fff" opacity=".12"/>`;
  if(PT)o+=PT.roof(s,hx,hw,top,s.home==='family'?78:96);
  o+=`<rect x="${hx+hw*.72}" y="${top-(s.home==='family'?66:84)}" width="22" height="48" fill="#8a5a44"/>`+(s.lit>1||s.day>.7?`<g class="ph-smoke"><circle cx="${hx+hw*.72+11}" cy="${top-(s.home==='family'?72:90)}" r="7" fill="#ddd"/></g>`:'');
  // v0.30: letterbox for money on its way. v0.29: foundation grows (plaque, carved sign, stone arch). v0.28: saplings, walled bed and gatepost loaf for gifts. v0.27 (Loutra): a named home wears its name on a hand-painted wooden sign hung on the front gable
  if(s.homeName&&!bk&&s.home!=='flat'){const nm=s.homeName.length>24?s.homeName.slice(0,23)+'…':s.homeName,W=Math.max(46,nm.length*5+18),cx=hx+hw/2,sy=top-(s.home==='family'?30:36);o+=`<g><title>${esc(s.homeName)}: the name the family gave this home</title><line x1="${cx-W/2+8}" y1="${sy-9}" x2="${cx-W/2+8}" y2="${sy}" stroke="#4a3a2a" stroke-width="1"/><line x1="${cx+W/2-8}" y1="${sy-9}" x2="${cx+W/2-8}" y2="${sy}" stroke="#4a3a2a" stroke-width="1"/><circle cx="${cx-W/2+8}" cy="${sy-9}" r="1.4" fill="#4a3a2a"/><circle cx="${cx+W/2-8}" cy="${sy-9}" r="1.4" fill="#4a3a2a"/><rect x="${cx-W/2}" y="${sy}" width="${W}" height="15" rx="7" fill="#8a5a34" stroke="#5e3a1e" stroke-width="1.2"/><rect x="${cx-W/2+2}" y="${sy+2}" width="${W-4}" height="2" rx="1" fill="#fff" opacity=".15"/><text x="${cx}" y="${sy+10.6}" text-anchor="middle" style="font:italic 700 8.5px Georgia,serif;stroke:none;paint-order:normal;fill:#f6e3c4">${esc(nm)}</text><circle cx="${cx-W/2+5}" cy="${sy+7.5}" r="1.8" fill="#e8a0b4"/><circle cx="${cx+W/2-5}" cy="${sy+7.5}" r="1.8" fill="#e8a0b4"/></g>`}
  if(cond<.3)o+=`<rect x="${hx+hw*.28}" y="${top-36}" width="16" height="11" fill="#6b8aa0" transform="rotate(-14 ${hx+hw*.28} ${top-36})"><title>A tarp over the leaking roof</title></rect>`;
  if(s.home==='rent'&&!s.rg)o+=`<rect x="${hx-60}" y="${top}" width="52" height="${by-top}" fill="#c9b49a" opacity=".9"/><rect x="${hx+hw+8}" y="${top}" width="52" height="${by-top}" fill="#c9b49a" opacity=".9"/>`;
  // shell and rooms
  o+=`<rect x="${hx}" y="${top}" width="${hw}" height="${by-top}" fill="${shell}">${s.homeFrom==="parents"||s.hName?`<title>${esc([s.hName,s.homeFrom==="parents"?"The house they grew up in":""].filter(Boolean).join(". "))}</title>`:""}</rect>`;
  const rooms={};
  for(let f=0;f<L.fl;f++){const y=by-fh*(f+1)+6,h=fh-12;
    if(s.home==='family'&&f===2){rooms.attic={x:hx+8,y,w:hw-16,h};o+=`<rect x="${hx+8}" y="${y}" width="${hw-16}" height="${h}" fill="${mix(paper,'#d9c7a6',.3)}"/>`;continue}
    const split=hx+hw*.48;o+=`<rect x="${hx+8}" y="${y}" width="${split-hx-12}" height="${h}" fill="${paper}"/><rect x="${split+4}" y="${y}" width="${hx+hw-split-12}" height="${h}" fill="${paper}"/>`;
    if(f===0){rooms.hall={x:hx+8,y,w:split-hx-12,h};rooms.dine={x:split+4,y,w:hx+hw-split-12,h}}
    else{rooms.bed={x:hx+8,y,w:split-hx-12,h};rooms.kid={x:split+4,y,w:hx+hw-split-12,h}}
    o+=`<rect x="${hx+8}" y="${y+h-5}" width="${hw-16}" height="5" fill="${mix('#9a7a5a','#b98a5a',cond)}"/>`;
  }
  if(cond<.35)o+=`<path d="M${hx+14} ${by-fh*L.fl+12} q 20 10 12 38 q -16 6 -20 -16Z" fill="#7a7a5a" opacity=".35"><title>Damp in the corner: money is tight</title></path>`;
  if(s.scar)o+=`<path d="M${hx+hw-26} ${top+10} l6 12 l-5 8 l7 14" stroke="#6a5a4a" stroke-width="1.3" fill="none" opacity=".6"><title>An old crack, repaired. Hard years leave a mark.</title></path>`;
  // --- hall: coats, post, height marks, heirloom clock
  const R=rooms.hall;if(R){
    o+=`<g><title>Coats on the hooks: ${s.coats}${s.partnerGone?'. One belongs to someone who has died':''}</title><rect x="${R.x+8}" y="${R.y+8}" width="${Math.max(44,s.coats*12+8)}" height="4" fill="#7a5233"/>${[...Array(bk?1:s.coats)].map((_,i)=>`<path d="M${R.x+14+i*12} ${R.y+12} l-5 28 h12 l-3 -28Z" fill="${[s.col,'#2e9e5b','#f2a93b','#ef7d3c','#19a7c9'][i%5]}"/>`).join('')}</g>`;
    if(s.everKids)o+=`<g><title>Height marks: children grew up here</title><rect x="${R.x+R.w-12}" y="${R.y+4}" width="5" height="${R.h-8}" fill="#a07a52"/>${[0,1,2,3,4].map(i=>`<line x1="${R.x+R.w-17}" y1="${R.y+R.h-16-i*9}" x2="${R.x+R.w-7}" y2="${R.y+R.h-16-i*9}" stroke="#333" stroke-width="1.2"/>`).join('')}</g>`;
    if(s.heirlooms.includes('clock'))o+=`<g><title>Gran’s clock, inherited</title><rect x="${R.x+R.w-36}" y="${R.y+6}" width="14" height="${R.h-14}" fill="#7a5233"/><circle cx="${R.x+R.w-29}" cy="${R.y+16}" r="5" fill="#f4ecd8"/><line x1="${R.x+R.w-29}" y1="${R.y+16}" x2="${R.x+R.w-29}" y2="${R.y+12}" stroke="#333"/></g>`;
    // the sofa, or the pale shape it left (v71.82)
    {const sw=Math.min(38,R.w*.36),sx=R.x+3,sy=R.y+R.h-5;
      if(s.stuff>=1&&has('sofa'))o+=`<g><title>A good sofa: ${stuffWhy(s)}</title><rect x="${sx}" y="${sy-21}" width="${sw}" height="17" rx="4" fill="#b5654a"/><rect x="${sx+4}" y="${sy-12}" width="${sw-8}" height="8" rx="2" fill="#cf8263"/><rect x="${sx-1}" y="${sy-15}" width="6" height="12" rx="3" fill="#9c5139"/><rect x="${sx+sw-5}" y="${sy-15}" width="6" height="12" rx="3" fill="#9c5139"/><path d="M${sx+4} ${sy-3} v3 M${sx+sw-4} ${sy-3} v3" stroke="#5a3a22" stroke-width="2"/></g>`;
      else if(s.bareLate)marks+=`<g><title>A second-hand armchair: the first thing back since the bankruptcy</title><rect x="${sx+3}" y="${sy-19}" width="21" height="16" rx="4" fill="#8f9a78"/><rect x="${sx+7}" y="${sy-11}" width="13" height="7" rx="2" fill="#a9b391"/><rect x="${sx+12}" y="${sy-18}" width="7" height="6" fill="#d9b25a"/><path d="M${sx+6} ${sy-3} v3 M${sx+21} ${sy-3} v3" stroke="#5a3a22" stroke-width="2"/></g>`;
      else if(mark('sofa'))marks+=gone(`<rect x="${sx}" y="${sy-21}" width="${sw}" height="21" rx="4"`,'Where the good sofa stood, until the bailiffs carried it out');
      if(s.bare&&s.moved)marks+=`<g><title>Everything that was left fitted in a few boxes</title><rect x="${R.x+R.w-52}" y="${sy-16}" width="20" height="16" fill="#c9a26b" stroke="#8a6a3a"/><path d="M${R.x+R.w-42} ${sy-16} v16" stroke="#e6d3a8" stroke-width="3"/><rect x="${R.x+R.w-30}" y="${sy-12}" width="16" height="12" fill="#b98d55" stroke="#8a6a3a"/><rect x="${R.x+R.w-48}" y="${sy-27}" width="15" height="11" fill="#d3ae78" stroke="#8a6a3a"/></g>`}
    if(mark('telly')){const ux=R.x+R.w-(s.heirlooms.includes('clock')?74:54),uy=R.y+R.h-5;marks+=gone(`<rect x="${ux+1}" y="${uy-28}" width="30" height="17" rx="1.5"`,'Where the telly was, until the bailiffs carried it out')}
    if(s.stuff>=1&&has('telly')){const big=s.stuff>=3,tw=big?30:18,th=big?17:13,ux=R.x+R.w-(s.heirlooms.includes('clock')?74:54),uy=R.y+R.h-5;o+=`<g><title>${big?'A big flat-screen telly':'A small telly'}: ${stuffWhy(s)}</title><rect x="${ux}" y="${uy-9}" width="32" height="9" fill="#8a6a48"/><rect x="${ux+16-tw/2}" y="${uy-11-th}" width="${tw}" height="${th}" rx="1.5" fill="#2b2b33"/><rect x="${ux+17-tw/2}" y="${uy-10-th}" width="${tw-2}" height="${th-2}" fill="${s.day>.68?'#7fb3d9':'#46505e'}"/>${big?'':`<rect x="${ux+14}" y="${uy-11}" width="4" height="2" fill="#2b2b33"/>`}</g>`}
    if(s.envel)o+=`<g><title>Red letters on the mat</title>${[...Array(s.envel)].map((_,i)=>`<rect x="${R.x+14+(i%4)*9}" y="${R.y+R.h-10-Math.floor(i/4)*4}" width="10" height="5" fill="${i%2?'#c0392b':'#e9a0a0'}"/>`).join('')}</g>`;
    else if(s.post)o+=`<g><title>Cards and letters from friends: one for each bit of Relationships</title>${[...Array(s.post)].map((_,i)=>`<rect x="${R.x+14+i*9}" y="${R.y+R.h-10}" width="8" height="5" fill="#f4ecd8" stroke="#bbb" stroke-width=".5"/>`).join('')}</g>`;
    if(s.health>.6)o+=`<g><title>Running shoes by the door: fit and well</title><path d="M${R.x+44} ${R.y+R.h-5} h10 l2 -4 h-6Z M${R.x+56} ${R.y+R.h-5} h10 l2 -4 h-6Z" fill="#19a7c9"/></g>`;
  }
  // --- dining: table and chairs, photo wall, fruit or pills, the lamp
  const D=rooms.dine;if(D){
    const chairs=s.bare&&!s.left?Math.min(2,1+(s.partner?1:0)+s.kids.length):Math.max(2,1+(s.partner||s.partnerGone?1:0)+s.kids.length),photos=s.sold?0:bk?1:Math.min(10,Math.floor((s.age-18)/7)+(s.partner?1:0)+s.kids.length+s.ancestors);
    const tp=bk?0:s.trips;o+=`<g><title>The photo wall: ${photos} photos${s.ancestors?', ancestors among them':''}${tp?`. ${tp} from trips away, with the sea in them`:''}</title>${[...Array(Math.min(photos,3*Math.max(2,Math.min(5,Math.floor((D.w-84)/18)))))].map((_,i,_a,pc=Math.max(2,Math.min(5,Math.floor((D.w-84)/18))))=>`<rect x="${D.x+8+(i%pc)*18}" y="${D.y+6+Math.floor(i/pc)*15}" width="13" height="11" fill="${i<s.ancestors?'#c9b08a':'#e3d2b0'}" stroke="#7a5233"/>`).join('')}${[...Array(tp)].map((_,i)=>`<g transform="translate(${D.x+8+(i%4)*15},${D.y+D.h-38-Math.floor(i/4)*12})"><rect width="12" height="10" fill="#9fd6e8" stroke="#7a5233"/><rect y="6" width="12" height="4" fill="#3a8ab0"/><circle cx="9" cy="3" r="1.6" fill="#f2c23b"/></g>`).join('')}</g>`;
    const tx=D.x+D.w/2-34,ty=D.y+D.h-24;
    o+=`<g><title>The table: ${chairs} chairs${s.partnerGone||s.dead?'. One stays empty, pushed back a little':''}</title><rect x="${tx}" y="${ty}" width="68" height="5" fill="#7a5233"/><rect x="${tx+6}" y="${ty+5}" width="4" height="15" fill="#7a5233"/><rect x="${tx+58}" y="${ty+5}" width="4" height="15" fill="#7a5233"/>`;
    for(let i=0;i<Math.min(chairs,5);i++){const cx=tx-10+i*22,empty=(s.partnerGone||s.dead)&&i===1;o+=`<path d="M${cx} ${ty+20} v-28 h4 v16 h10 v12" stroke="${empty?'#a89a8a':'#5a3a22'}" stroke-width="2.6" fill="none" ${empty?`transform="rotate(-7 ${cx} ${ty+20})"`:''}/>`}
    o+=s.health<.35?`<g><title>Pill bottles on the table</title><rect x="${tx+40}" y="${ty-8}" width="5" height="8" fill="#f4ecd8"/><rect x="${tx+47}" y="${ty-7}" width="5" height="7" fill="#e9a0a0"/></g>`:`<g><title>Fresh fruit on the table: Health is holding up</title><path d="M${tx+20} ${ty} q8 6 16 0Z" fill="#c08a4a"/><circle cx="${tx+24}" cy="${ty-2}" r="2.5" fill="#e0453a"/><circle cx="${tx+30}" cy="${ty-2}" r="2.5" fill="#f2c23b"/></g>`;
    if(s.stuff>=2&&has('telly'))o+=`<g><title>A dishwasher: ${stuffWhy(s)}</title><rect x="${D.x+3}" y="${D.y+D.h-21}" width="12" height="16" fill="#eef1f4" stroke="#9aa3ad" stroke-width=".8"/><rect x="${D.x+5}" y="${D.y+D.h-19}" width="8" height="1.6" fill="#9aa3ad"/><circle cx="${D.x+13}" cy="${D.y+D.h-16}" r=".9" fill="#2e9e5b"/></g>`;
    if(s.mortFree!=null&&s.own&&!s.mortgage&&!bk){const fx=D.x+D.w-15,fy=D.y+D.h-38;o+=`<g><title>The last mortgage statement, balance ◕0, stuck on the fridge: the home was paid off at ${s.mortFree}</title><rect x="${fx}" y="${fy}" width="13" height="33" rx="1.5" fill="#f4f6f8" stroke="#9aa3ad" stroke-width=".8"/><line x1="${fx}" y1="${fy+12}" x2="${fx+13}" y2="${fy+12}" stroke="#9aa3ad" stroke-width=".8"/><rect x="${fx+2.5}" y="${fy+2}" width="8" height="9" fill="#fff" stroke="#c9b08a" stroke-width=".5" transform="rotate(-5 ${fx+6} ${fy+6})"/><text x="${fx+6.5}" y="${fy+9}" text-anchor="middle" style="font:700 5px Nunito,sans-serif" fill="#2e9e5b">0</text><circle cx="${fx+6.5}" cy="${fy+2.5}" r="1.4" fill="#e0453a"/></g>`}
    if(s.takeaway)o+=`<g><title>Takeaway again: food spending is high</title><rect x="${tx+50}" y="${ty-8}" width="10" height="8" fill="#fff" stroke="#c0392b"/></g>`;
    o+=`</g>`;
    if(s.day>.68)o+=`<g style="pointer-events:none"><circle cx="${D.x+D.w-22}" cy="${D.y+20}" r="44" fill="url(#${id}l)"/><path d="M${D.x+D.w-30} ${D.y+16} h16 l-4 -10 h-8Z" fill="#f2c23b"/><line x1="${D.x+D.w-22}" y1="${D.y+16}" x2="${D.x+D.w-22}" y2="${D.y+D.h-4}" stroke="#555" stroke-width="2"/></g>`;
    if(s.retired&&!s.dead)o+=`<g><title>Retired: the crossword at the table</title><rect x="${tx+4}" y="${ty-4}" width="10" height="4" fill="#fff"/></g>`;
    o+=`<g><title>A slice left out for strangers${s.cards?`. Thank-you cards: ${s.cards}`:''}</title><path d="M${D.x+D.w-48} ${D.y+D.h-9} l14 0 l-7 -7Z" fill="#e8b04a"/>${[...Array(s.cards)].map((_,i)=>`<rect x="${D.x+D.w-30+i*5}" y="${D.y+D.h-14}" width="4" height="7" fill="#fff" stroke="#ccc" stroke-width=".5"/>`).join('')}</g>`;
  }
  // --- bedroom
  const Bd=rooms.bed;if(Bd){
    o+=`<g>${s.partner?'<title>A shared bed: they live together</title>':''}<rect x="${Bd.x+10}" y="${Bd.y+Bd.h-26}" width="${Math.min(84,Bd.w-24)}" height="20" fill="#e9e1d4"/><rect x="${Bd.x+10}" y="${Bd.y+Bd.h-32}" width="18" height="9" rx="3" fill="#fff"/>${s.partner||s.partnerGone?`<rect x="${Bd.x+30}" y="${Bd.y+Bd.h-32}" width="18" height="9" rx="3" fill="#fff"/>`:''}<rect x="${Bd.x+28}" y="${Bd.y+Bd.h-26}" width="${Math.min(66,Bd.w-42)}" height="20" fill="${s.partner||s.partnerGone?'#2e9e5b':s.col}" opacity=".7"/></g>`;
    if(mark('art'))marks+=gone(`<rect x="${Bd.x+12}" y="${Bd.y+8}" width="24" height="17"`,'A pale patch where a picture hung');
    if(s.stuff>=2&&has('telly')){const art=(x,gold,i)=>`<rect x="${x}" y="${Bd.y+8}" width="24" height="17" fill="${gold?'#e2b13c':'#8a6a48'}"/><rect x="${x+2.5}" y="${Bd.y+10.5}" width="19" height="12" fill="${['#f4e3c1','#cfe6f2'][i]}"/><path d="M${x+3} ${Bd.y+22} l6 -6 l4 3 l4 -5 l5 8Z" fill="${['#2e9e5b','#b8285a'][i]}" opacity=".8"/><circle cx="${x+17}" cy="${Bd.y+14}" r="2" fill="#f2a93b"/>`;
      o+=`<g><title>${s.stuff>=4?'Art on the walls':'A painting'}: ${stuffWhy(s)}</title>${s.late&&Bd.w<108?'':art(Bd.x+12,false,0)}${s.stuff>=4&&!s.late?art(Bd.x+42,true,1):''}</g>`}
    o+=`<g><title>${s.health<.35?'Curtains drawn: not well':'The window'}</title><rect x="${Bd.x+Bd.w-38}" y="${Bd.y+8}" width="28" height="24" fill="${s.day>.82?'#2c2d58':'#cfe6f2'}" stroke="#fff" stroke-width="2"/>${s.health<.35?`<rect x="${Bd.x+Bd.w-38}" y="${Bd.y+8}" width="28" height="24" fill="#8a6a8a" opacity=".8"/>`:''}</g>`;
  }
  // v72.69 (Loutra's Gabe note 14): a partner who has died stays on the bedroom wall, also after somebody new moves in. A home with no bedroom keeps the photo in the hall
  if(s.late&&!s.sold){const Lr=Bd||rooms.hall;if(Lr){/* in a narrow room it takes the painting's place, clear of the window */const px=Bd?Bd.x+(Bd.w<108?12:42):Lr.x+Lr.w/2-6,py=Lr.y+(Bd?4:20);o+=`<g data-late><title>A photo of ${esc(s.late.name)}, who has died. It stays where it is.</title><rect x="${px}" y="${py}" width="24" height="25" rx="1.5" fill="#7a5233"/><rect x="${px+2}" y="${py+2}" width="20" height="21" fill="#f7eedb"/><svg x="${px+2}" y="${py+3}" width="20" height="20" viewBox="0 0 48 48" preserveAspectRatio="xMidYMid meet">${s.late.face||''}</svg></g>`}}
  // --- kids' room or spare room
  const K=rooms.kid;if(K){
    if(s.kids.length){o+=`<g>${s.kids.map((k,i)=>`<rect x="${K.x+10+i*42}" y="${K.y+K.h-20}" width="34" height="14" fill="#e9e1d4"/><rect x="${K.x+22+i*42}" y="${K.y+K.h-20}" width="22" height="14" fill="${['#f2a93b','#ef7d3c','#19a7c9'][i%3]}" opacity=".75"/>`).join('')}<rect x="${K.x+12}" y="${K.y+8}" width="16" height="12" fill="#fff"/><path d="M${K.x+14} ${K.y+18} l4 -6 l4 4 l4 -6" stroke="#ef7d3c" fill="none"/><rect x="${K.x+34}" y="${K.y+8}" width="14" height="14" fill="#fff"/><circle cx="${K.x+41}" cy="${K.y+15}" r="4" fill="#f2c23b"/></g>`}
    else if(s.everKids)o+=`<g><title>The kids’ room, kept as it was</title><rect x="${K.x+10}" y="${K.y+K.h-20}" width="34" height="14" fill="#e9e1d4"/><rect x="${K.x+12}" y="${K.y+8}" width="16" height="12" fill="#fff" opacity=".7"/></g>`;
    else o+=`<g>${s.purpose>.55?'<title>The study: a project on the go, so Purpose is strong</title>':''}<rect x="${K.x+12}" y="${K.y+K.h-30}" width="60" height="5" fill="#7a5233"/><rect x="${K.x+16}" y="${K.y+K.h-25}" width="4" height="19" fill="#7a5233"/><rect x="${K.x+64}" y="${K.y+K.h-25}" width="4" height="19" fill="#7a5233"/>${s.purpose>.55?`<rect x="${K.x+22}" y="${K.y+K.h-42}" width="20" height="12" fill="#5b5bd6"/>`:''}</g>`;
    if(s.souv)o+=`<g><title>Souvenirs from dreams met: ${s.souv}</title><rect x="${K.x+K.w-74}" y="${K.y+22}" width="66" height="3" fill="#7a5233"/>${[...Array(Math.min(s.souv,5))].map((_,i)=>`<rect x="${K.x+K.w-70+i*13}" y="${K.y+11}" width="9" height="11" rx="2" fill="${SLC[(i+3)%6]}"/>`).join('')}</g>`;
  }
  // --- attic: purpose
  const A=rooms.attic;if(A){
    const busy=s.purpose>.5;
    o+=`<g>${busy?'<title>The attic workshop: Purpose is growing</title>':''}<rect x="${A.x+24}" y="${A.y+A.h-26}" width="90" height="6" fill="#7a5233"/><rect x="${A.x+28}" y="${A.y+A.h-20}" width="5" height="16" fill="#7a5233"/><rect x="${A.x+105}" y="${A.y+A.h-20}" width="5" height="16" fill="#7a5233"/>
${busy?`<rect x="${A.x+34}" y="${A.y+A.h-40}" width="24" height="14" fill="#5b5bd6"/><rect x="${A.x+64}" y="${A.y+A.h-36}" width="18" height="10" fill="#fff"/><path d="M${A.x+88} ${A.y+A.h-28} l12 -14" stroke="#555" stroke-width="2.4"/>${s.day>.6?`<circle cx="${A.x+60}" cy="${A.y+A.h-40}" r="26" fill="url(#${id}l)"/>`:''}`:`<rect x="${A.x+24}" y="${A.y+A.h-30}" width="90" height="4" fill="#ccc" opacity=".6"/><path d="M${A.x+130} ${A.y+6} l20 20 M${A.x+150} ${A.y+6} l-20 20" stroke="#bbb" stroke-width=".6" opacity=".6"/>`}
${s.cert?`<rect x="${A.x+A.w-60}" y="${A.y+10}" width="24" height="17" fill="#fff" stroke="#c9a23a" stroke-width="2"><title>A certificate: a qualification earned, or Purpose running high</title></rect>`:''}${s.medal?`<circle cx="${A.x+A.w-20}" cy="${A.y+20}" r="6" fill="#f2c23b"><title>A medal for public service</title></circle>`:''}</g>`;
    if(s.dish)o+=`<path d="M${hx+hw*.2} ${top-14} q10 -12 18 0Z" fill="#ddd"><title>A satellite dish: spending on small treats</title></path>`;
  }
  // lights on: how many rooms are lit follows the energy budget
  if(!s.dead){const order=['dine','hall','bed','kid','attic'].filter(k=>rooms[k]).slice(0,bk?1:s.lit);order.forEach(k=>{const r=rooms[k];o+=`<g style="pointer-events:none"><line x1="${r.x+r.w*.62}" y1="${r.y}" x2="${r.x+r.w*.62}" y2="${r.y+10}" stroke="#555"/><path d="M${r.x+r.w*.62-6} ${r.y+16} h12 l-3 -6 h-6Z" fill="#f2c23b"/><circle cx="${r.x+r.w*.62}" cy="${r.y+20}" r="${Math.min(r.h,r.w)*.55}" fill="url(#${id}l)" opacity="${s.day>.6?1:.55}"/></g>`});
  }
  // bankruptcy: rooms emptied. The wash fades once the worst turn is over; the marks stay on top of it
  if(s.bare&&!s.left)o+=`<rect x="${hx+8}" y="${top+6}" width="${hw-16}" height="${by-top-12}" fill="${paper}" opacity="${bk?.45:.22}" style="pointer-events:none"/>`;
  o+=marks;
  // the dark: a little lamplight remains
  // front step and nameplate
  o+=`<rect x="${hx-6}" y="${by-3}" width="${hw+12}" height="6" fill="#7a6a5a"/>`;
  if(own)o+=`<g><title>${esc((s.homeName?s.homeName+'. ':'')+'They own this home')}</title><rect x="${hx-4}" y="${by-fh+14}" width="8" height="${fh-18}" fill="${PT?PT.doorC(s):'#b8285a'}"/><circle cx="${hx}" cy="${by-fh/2}" r="1.6" fill="#f2c23b"/></g>`;
  if(s.flood)o+=`<rect x="${PT?PT.X0:hx-60}" y="${by-22}" width="${PT?PT.WW:hw+240}" height="24" fill="#6a8aa0" opacity=".55"><title>Flood water</title></rect>`;
  else if(s.floodLine)o+=`<line x1="${hx}" y1="${by-20}" x2="${hx+hw}" y2="${by-20}" stroke="#6a5a4a" stroke-width="1.2" opacity=".45"><title>The flood line, still on the wall</title></line>`;
  return{o,hx,hw,by,top,rooms};
}
function neighbour(s,x,by){
  const n=s.neigh;let g=`<g>${n>.5?'<title>The neighbours keep building: the street is getting busier</title>':''}<rect x="${x}" y="${by-120}" width="96" height="120" fill="#e3cfb5"/><path d="M${x-8} ${by-120} L${x+48} ${by-168} L${x+104} ${by-120}Z" fill="#9a6b55"/><rect x="${x+14}" y="${by-104}" width="24" height="22" fill="#9fb8c8"/><rect x="${x+58}" y="${by-104}" width="24" height="22" fill="#9fb8c8"/><rect x="${x+38}" y="${by-44}" width="20" height="44" fill="#6b6b6b"/>`;
  if(n>.25)g+=`<rect x="${x-40}" y="${by-70}" width="40" height="70" fill="#efe2cf"/><rect x="${x-34}" y="${by-56}" width="26" height="24" fill="#cfe6f2"/>`;
  if(n>.45)g+=`<g transform="translate(${x+58},${by}) scale(.6)">${car({car:'nice'},0,0).replace(/<title>.*?<\/title>/,'')}</g>`;
  if(n>.65)g+=`<path d="M${x-4} ${by} V${by-128} M${x+100} ${by} V${by-128} M${x-4} ${by-64} H${x+100} M${x-4} ${by-124} H${x+100}" stroke="#d9a23a" stroke-width="2"/>`;
  return g+`</g>`;
}
/* v72.69 (Loutra's Gabe note 15): what the family foundation has built, on the hill behind the café. Five sizes, one for each step of money given (fSize in 11-money-moves.js), so it is still growing long after the arch over the gate */
const fndSay=F=>{const n=Math.max(1,Math.min(5,F.size||1)),what=['a hut with a kettle and two rooms','a house with rooms to meet in','a hall','a hall and a new wing','a hall, a new wing and a clock tower'][n-1];return`The ${esc(F.by)} ${esc(F.cf)} Foundation: ${what}${F.near?'':`, like the first one in ${esc(F.reg)}`}. ${C(F.amt||0)} given so far${n<5?'; it grows as more is given':''}.`};
function fndHall(s,cx,by){
  const F=s.fnd;if(!F)return'';const n=Math.max(1,Math.min(5,F.size||1)),w=[26,38,54,54,54][n-1],h=[14,20,24,28,30][n-1],x=cx-w/2,lit=s.day>.8?'#ffd98a':'#cfe0ea',wall='#e4cfa6',roof='#9c5a3c';
  const win=(a,b,k)=>`<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="4" height="${k||6}" fill="${lit}"/>`,row=(a,b,ww,c)=>[...Array(c)].map((_,i)=>win(a+(i+.5)*ww/c-2,b)).join('');
  let o=`<ellipse cx="${cx}" cy="${by+3}" rx="${w*.5+(n>3?34:16)}" ry="7" fill="#8fbf80"/>`;
  if(n>=4)o+=`<rect x="${x-24}" y="${by-18}" width="25" height="18" fill="#d8c096"/><path d="M${x-27} ${by-18} L${x-20} ${by-25} H${x+1} V${by-18}Z" fill="#8a4e34"/>${row(x-24,by-13,25,3)}`;
  if(n>=5){const tx=x+w-2;o+=`<rect x="${tx}" y="${by-48}" width="13" height="48" fill="#d8c096"/><path d="M${tx-2} ${by-48} L${tx+6.5} ${by-61} L${tx+15} ${by-48}Z" fill="${roof}"/><circle cx="${tx+6.5}" cy="${by-40}" r="4.2" fill="#fffaf0" stroke="#6b4a32" stroke-width="1"/><path d="M${tx+6.5} ${by-43} v3 l2 1.5" stroke="#6b4a32" stroke-width=".9" fill="none"/>${win(tx+4.5,by-28)}${win(tx+4.5,by-16)}`}
  o+=`<rect x="${x}" y="${by-h}" width="${w}" height="${h}" fill="${wall}"/><path d="M${x-3} ${by-h} L${cx} ${by-h-(n>2?13:9)} L${x+w+3} ${by-h}Z" fill="${roof}"/>`;
  o+=n>=3?row(x,by-h+5,w,5)+`<path d="M${cx-4} ${by} v-9 a4 4 0 0 1 8 0 v9Z" fill="#6b4a32"/>`:`<rect x="${cx-3}" y="${by-9}" width="6" height="9" fill="#6b4a32"/>${win(x+(n>1?5:3),by-h+4)}${win(x+w-(n>1?9:7),by-h+4)}`;
  return`<g data-fnd="${n}"><title>${fndSay(F)}</title>${o}</g>`;
}
function shop(s,x,by){
  return`<g><title>${s.chain?'The café is a chain now':'Mo’s café, on the corner since Gran’s day'}</title><rect x="${x}" y="${by-64}" width="96" height="64" fill="${s.chain?'#d8dde2':'#e9c89a'}"/><rect x="${x}" y="${by-64}" width="96" height="12" fill="${s.chain?'#2d3748':'#b8285a'}"/>${s.chain?`<text x="${x+48}" y="${by-55}" style="font:600 8px Nunito,sans-serif" text-anchor="middle" fill="#fff" >KWIKCUP</text>`:`<path d="M${x} ${by-52} h96 l-6 10 h-84Z" fill="#f4ecd8"/>${s.rg?`<text x="${x+48}" y="${by-54.5}" style="font:700 10px Fredoka,Nunito,sans-serif;stroke:none;fill:#fff3d0" text-anchor="middle">Mo’s café</text>`:''}`}<rect x="${x+10}" y="${by-36}" width="40" height="24" fill="#cfe6f2"/><rect x="${x+62}" y="${by-38}" width="20" height="38" fill="#6b4a3a"/>${s.tent?`<path d="M${x+100} ${by} l15 -20 l15 20Z" fill="#6a8a5a"><title>Someone sleeping rough</title></path>`:''}</g>`;
}

/* the same key as the game's hKey: which home this is */
const homeKey=m=>m.home>0?'o'+(m.hNo||0):'r'+(m.reg||'')+(m.rentNo||0);
/* a pale shape where something used to be */
const gone=(shape,t)=>`<g><title>${t}</title>${shape} fill="#fffaf0" fill-opacity=".6" stroke="#8a7a66" stroke-width="1.1" stroke-dasharray="3 2.4"/></g>`;
/* emptying(prev, took, {sold}) -> the home before the bailiffs, then with one thing fewer at a time (v71.82).
   Cropped to the house and the kerb; frames fade in on top of each other. */
function emptying(p,took,opt={}){
  const L={flat:[150,200,1],rent:[150,220,2],starter:[140,250,2],family:[120,310,3]}[p.home].map((v,i)=>i||!(p.rg&&root.PIETown)?v:v-100),top=GY-(p.home==='family'?70:84)*L[2]-44,vb=`${p.rg&&root.PIETown?-24:36} ${top} ${L[0]+L[1]+(p.rg&&root.PIETown?54:-26)} ${GY+56-top}`;
  const st=[];for(let i=0;i<=took.length;i++){const left=took.slice(i);st.push({...p,bare:p.bare||i>0,took:p.bare?p.took:took.slice(0,i),left:p.bare&&!took.length?undefined:left,moved:p.moved,ev:null,car:i&&!left.includes('car')&&took.includes('car')?'none':p.car,...(opt.sold&&i===took.length?{sold:true,mortgage:0}:{})})}
  return`<div class="bkroom" role="img" aria-label="${esc(opt.label||'The home, emptied')}">${st.map((s,i)=>`<div class="bkf" style="--i:${i}">${render(s,{id:'bk'+i}).replace(/viewBox="[^"]*"/,`viewBox="${vb}"`).replace(/ data-tip="[^"]*"/g,'').replace(/<title>[^<]*<\/title>/g,'')}</div>`).join('')}</div>`;
}
function stuffWhy(s){return({lavish:'spending lavishly',comfortable:'spending comfortably'}[s.life]||'everyday spending')+(s.wealth>=.6?', with Wealth to spare':'')}
/* small things that make a home look lived in; each one says why it is there */
function extrasBack(s,gx,gy,hs){let o='';const kids=s.kids,young=kids.filter(k=>k.age<11).length,R=Math.min(gx+215,672-(s.sx||0)),flat=s.home==='flat';
  if(s.dead||s.bankrupt)return'';
  if(s.season==='winter'&&!s.flood&&(s.grand>0||kids.length||s.fun>.5)){const x=Math.min(gx+140,630);o+=`<g><title>${s.grand>0?'The grandchildren built a snowman':kids.length?'The children built a snowman':'A snowman: still making time for fun'}</title><ellipse cx="${x}" cy="${gy-1}" rx="15" ry="3" fill="#000" opacity=".1"/><circle cx="${x}" cy="${gy-13}" r="14" fill="#fbfdff"/><circle cx="${x}" cy="${gy-35}" r="10" fill="#fbfdff"/><circle cx="${x}" cy="${gy-52}" r="7.5" fill="#fbfdff"/><circle cx="${x-4}" cy="${gy-56}" r="3" fill="#fff" opacity=".6"/><circle cx="${x-2.5}" cy="${gy-53}" r="1" fill="#2b2b2b"/><circle cx="${x+2.5}" cy="${gy-53}" r="1" fill="#2b2b2b"/><path d="M${x} ${gy-51} l7 1.5 l-7 1Z" fill="#ef7d3c"/><path d="M${x-8} ${gy-45} q8 4 16 0 l0 3 q-8 4 -16 0Z M${x+3} ${gy-43} l1 9 l3 -1 l-1 -8Z" fill="${s.col}"/><circle cx="${x}" cy="${gy-37}" r="1.1" fill="#2b2b2b"/><circle cx="${x}" cy="${gy-31}" r="1.1" fill="#2b2b2b"/><path d="M${x-9} ${gy-37} l-12 -8 M${x+9} ${gy-37} l12 -9" stroke="#6b4a2a" stroke-width="1.8"/><path d="M${x-7} ${gy-58} h14 v-3 h-11 v-8 h8 v8" fill="#2b2b2b"/></g>`}
  if(kids.length&&!flat&&s.season!=='winter'){const sw=kids.some(k=>k.age<13),x0=sw?gx+2:gx+105,x1=sw?gx+72:Math.min(gx+205,R),ly=gy-62;const cl=[...kids.slice(0,3).map((k,i)=>['#f2a93b','#ef7d3c','#19a7c9'][i%3]),s.col,'#2e9e5b'].slice(0,2+Math.min(kids.length,3));
    o+=`<g><title>Washing on the line: ${kids.length===1?'one child':kids.length+' children'} at home</title><line x1="${x0}" y1="${gy}" x2="${x0}" y2="${ly-4}" stroke="#7a5233" stroke-width="2.5"/><line x1="${x1}" y1="${gy}" x2="${x1}" y2="${ly-4}" stroke="#7a5233" stroke-width="2.5"/><path d="M${x0} ${ly} Q${(x0+x1)/2} ${ly+8} ${x1} ${ly}" stroke="#ddd" stroke-width="1" fill="none"/>${cl.map((c,i)=>{const x=x0+12+i*((x1-x0-24)/Math.max(1,cl.length-1)),y=ly+4+Math.sin(i/(cl.length-1||1)*Math.PI)*4,w=i<kids.length?8:12;return`<path d="M${x-w/2} ${y} h${w} l${i%2?2:1} ${w*1.1} h-${w+(i%2?4:2)}Z" fill="${c}"/>`}).join('')}</g>`}
  if(s.season==='summer'&&s.friends>=1&&s.people>.55&&!flat){const x=R-10;o+=`<g><title>A barbecue with friends: Relationships are strong</title><path d="M${x-12} ${gy-30} h24 l-4 9 h-16Z" fill="#2b2b2b"/><path d="M${x-6} ${gy-21} l-5 21 M${x+6} ${gy-21} l5 21" stroke="#2b2b2b" stroke-width="2"/><path d="M${x-8} ${gy-31} h16" stroke="#e8742c" stroke-width="2"/><g class="ph-smoke"><circle cx="${x}" cy="${gy-40}" r="5" fill="#ddd" opacity=".8"/><circle cx="${x+4}" cy="${gy-50}" r="4" fill="#e8e8e8" opacity=".6"/></g></g>`}
  if(s.retired&&!flat){const x=gx+60;o+=`<g><title>A bird feeder: time to watch the garden in retirement</title><line x1="${x}" y1="${gy}" x2="${x}" y2="${gy-58}" stroke="#7a5233" stroke-width="2.5"/><path d="M${x-9} ${gy-58} l9 -7 l9 7Z" fill="#b5523b"/><rect x="${x-6}" y="${gy-58}" width="12" height="7" fill="#e9c27a"/><path d="M${x+8} ${gy-62} q4 -4 8 0 l-2 1 l2 2 h-6Z" fill="#5b5bd6"/></g>`}
  return o}
function extrasFront(s,gx,gy,hs){let o='';const kids=s.kids;if(s.dead||s.bankrupt)return'';
  const flat=s.home==='flat',door=hs.hx+(flat?hs.hw/2-30:10);
  // v0.30 (Loutra): money on its way from family shows as a letter in the letterbox; tap it for the timeline
  if(s.post)o+=`<g class="hs-post" style="cursor:pointer"><title>A letter on the doormat: ${esc(s.post)} Tap to see everything on its way.</title><g transform="rotate(-10 ${door+40} ${GY-16})"><rect x="${door+33}" y="${GY-21}" width="14" height="9" fill="#fffaf0" stroke="#b8a888" stroke-width=".6"/><path d="M${door+33} ${GY-21} l7 5 l7 -5" fill="none" stroke="#b8a888" stroke-width=".6"/><circle cx="${door+40}" cy="${GY-16.5}" r="1.5" fill="#c0392b"/></g></g>`;
  if(s.season==='spring'&&!flat)o+=`<g><title>Daffodils: spring, the season of youth (18 to 34)</title>${[0,1,2,3,4,5].map(i=>{const x=gx-4+i*9,y=GY-6;return`<path d="M${x} ${y} v-9" stroke="#3f9a4a" stroke-width="1.2"/><circle cx="${x}" cy="${y-10}" r="2.6" fill="#f2c23b"/><circle cx="${x}" cy="${y-10}" r="1.1" fill="#ef7d3c"/>`}).join('')}</g>`;
  if(s.season==='autumn'&&!flat&&!s.flood)o+=`<g><title>${s.health>.45?'Raking up the leaves':'The leaves are piling up'}</title><path d="M${gx-6} ${GY-6} q16 -14 32 0Z" fill="#d98a2e"/><path d="M${gx} ${GY-9} q6 -6 12 -2 M${gx+12} ${GY-8} q6 -5 10 1" stroke="#b8651d" stroke-width="1.2" fill="none"/>${s.health>.45?`<path d="M${gx+30} ${GY-6} l12 -40" stroke="#7a5233" stroke-width="2"/><path d="M${gx+38} ${GY-48} h10 M${gx+39} ${GY-48} v4 M${gx+42} ${GY-48} v4 M${gx+45} ${GY-48} v4" stroke="#555" stroke-width="1.4"/>`:''}</g>`;
  if(s.season==='autumn'&&kids.some(k=>k.age<13))o+=`<g><title>A pumpkin on the step, carved by the children</title><ellipse cx="${door+30}" cy="${GY-12}" rx="8" ry="6.5" fill="#ef7d3c"/><path d="M${door+30} ${GY-18} v-3" stroke="#3f9a4a" stroke-width="2"/><path d="M${door+26} ${GY-14} l2 -2 l2 2Z M${door+31} ${GY-14} l2 -2 l2 2Z M${door+26} ${GY-10} q4 3 8 0" fill="#3a2416" stroke="#3a2416" stroke-width=".6"/></g>`;
  if(s.season==='winter'&&s.lit>=3&&!s.dead)o+=`<g><title>Lights along the house: the heating and lights are on</title>${[...Array(9)].map((_,i)=>`<circle cx="${hs.hx+8+i*(hs.hw-16)/8}" cy="${hs.top+4+(i%2)*3}" r="2.3" fill="${['#f2c23b','#e0453a','#2e9e5b','#19a7c9'][i%4]}"/>`).join('')}</g>`;
  if(!flat&&(s.life==='comfortable'||s.life==='lavish')&&s.season!=='winter')o+=`<g><title>Hanging baskets: spending comfortably</title>${[0,1].map(i=>{const x=hs.hx+(i?hs.hw-14:28);return`<path d="M${x} ${GY-74} v8" stroke="#555"/><path d="M${x-8} ${GY-66} q8 10 16 0Z" fill="#6b4a2a"/><circle cx="${x-4}" cy="${GY-67}" r="3" fill="${SEAS[s.season].bloom}"/><circle cx="${x+3}" cy="${GY-68}" r="3" fill="#e0453a"/><circle cx="${x}" cy="${GY-64}" r="2.5" fill="#3f9a4a"/>`}).join('')}</g>`;
  const bk=kids.find(k=>k.age>=6&&k.age<16);
  if(bk&&!s.dead)o+=bikeLean(hs.hx+hs.hw+15,GY,1,['#e0453a','#19a7c9','#f2a93b'][hsh(bk.name)%3],`${bk.name?esc(bk.name)+'’s':'A child’s'} bike, leaning against the wall`);
  return o}
function render(s,opt={}){
  const id=opt.id||('h'+Math.random().toString(36).slice(2,7));
  // v0.35: what stands around the home comes from js/54-around-home.js when the scene knows its region; older saved scenes keep the old street.
  // Worked on a copy, so nothing drawn here ends up in a save. sx: how far the home stands to the left, to leave room for the green
  const PT=s.rg&&root.PIETown,sx=PT?100:0;s={...s,rg:PT?s.rg:null,sx};if(PT)Object.assign(s,{uid:id,nt:s.day>.8,wn:s.season==='winter',fsz:s.fnd?Math.max(1,Math.min(5,s.fnd.size||1)):0,fndTip:s.fnd?fndSay(s.fnd):''});
  const X=PT?PT.X0:0,WW=PT?PT.WW:W;
  const se=SEAS[s.season];
  let o=skyDefs(s,id)+sky(s,id)+(PT?PT.skyLife(s)+PT.far(s,id):farWorld(s,id));
  o+=`<rect x="${X}" y="${GY-6}" width="${WW}" height="${H-GY+6}" fill="${s.flood?'#7f9a86':se.g}"/>`;
  o+=`<rect x="${X}" y="${GY+22}" width="${WW}" height="30" fill="#8b8f94"/><rect x="${X}" y="${GY+22}" width="${WW}" height="3" fill="#fff" opacity=".2"/>`+[...Array(PT?29:12)].map((_,i)=>`<rect x="${X+20+i*70}" y="${GY+36}" width="30" height="3" fill="#f2f2e6" opacity=".7"/>`).join('');
  o+=PT?PT.around(s):neighbour(s,12,GY-6)+fndHall(s,728,GY-74)+shop(s,696,GY-6);
  const hs=dollhouse(s,id);o+=hs.o;
  // garden
  const gx=Math.max(hs.hx+hs.hw+30,470-sx),gy=GY-6;
  const R=hs.rooms,ctr=r=>r?[r.x+r.w/2,r.y+r.h/2]:[hs.hx+hs.hw/2,hs.top+40];
  LAST={sky:[400,70],far:[170,190],street:PT?[640,GY-10]:[740,GY-40],shop:PT?[1106,GY-40]:[740,GY-40],fnd:PT?[752,225]:[728,225],hallT:[632,GY-34],lib:[668,GY-90],yth:[744,GY-34],house:[hs.hx+hs.hw/2,hs.top+30],door:[hs.hx+10,GY-40],hall:ctr(R.hall),dine:ctr(R.dine),bed:ctr(R.bed),kid:ctr(R.kid||R.attic),attic:ctr(R.attic||R.kid),tree:[gx+90,s.tree>0?gy-(26+s.tree*150)*.75:gy-8],garden:[gx+80,gy-20],bram:[gx+70,gy-40],car:[PT?hs.hx+Math.min(hs.hw-60,110):90,GY+(PT?0:10)],family:[Math.max(hs.hx+hs.hw+60,440-sx),GY-30],pie:[hs.hx-44,hs.top+62],neigh:PT?[-86,GY-60]:[60,GY-120]};
  if(s.pet&&s.pet.k==='pony')o+=pet('pony',s.petTip||s.pet.name,Math.min(gx+175,640-sx),gy-4,1.45);
  o+=oak(s,gx+30,gy)+evergreen(s,Math.min(gx+168,660-sx),gy);
  o+=`<rect x="${gx-10}" y="${gy-30}" width="${680-sx-gx}" height="4" fill="#a07a52"/>`+[...Array(Math.floor((680-sx-gx)/13))].map((_,i)=>`<rect x="${gx-8+i*13}" y="${gy-36}" width="6" height="36" fill="#c9a26b"/>`).join('');
  o+=extrasBack(s,gx,gy,hs);
  o+=tree(s,gx+90,gy);
  o+=brambles(s,gx-8,Math.min(gx+170,676-sx),gy);
  if(s.veg)o+=`<g><title>Veg patch: cooking from scratch</title>${[0,1,2,3].map(i=>`<path d="M${gx+i*14} ${gy} q4 -12 8 0" fill="#3f9a4a"/>`).join('')}</g>`;
  if(s.tub)o+=`<g><title>The hot tub: bought after a run of good years</title><ellipse cx="${gx+170}" cy="${gy-6}" rx="22" ry="8" fill="#7e8a99"/><ellipse cx="${gx+170}" cy="${gy-9}" rx="18" ry="5" fill="#9fd6e8"/></g>`;
  if(s.petGrave)o+=`<g><title>${esc(s.petGrave.name||'The pet')}’s spot under the tree</title><path d="M${gx+52} ${gy} V${gy-10} Q${gx+58} ${gy-16} ${gx+64} ${gy-10} V${gy}Z" fill="#b9b3a8"/><circle cx="${gx+50}" cy="${gy-1}" r="2" fill="#f2c23b"/></g>`;
  if(s.kids.some(k=>k.age<13))o+=`<g><title>The swing: children under 13 at home</title><path d="M${gx+140} ${gy} L${gx+148} ${gy-60} H${gx+172} L${gx+180} ${gy}" stroke="#7a5233" stroke-width="4" fill="none"/><line x1="${gx+154}" y1="${gy-60}" x2="${gx+154}" y2="${gy-20}" stroke="#555"/><line x1="${gx+166}" y1="${gy-60}" x2="${gx+166}" y2="${gy-20}" stroke="#555"/><rect x="${gx+151}" y="${gy-21}" width="18" height="4" fill="#ef7d3c"/></g>`;
  if(s.retired&&!s.dead)o+=`<g><title>Retired: time is their own</title><path d="M${gx+14} ${gy} L${gx+34} ${gy-24} M${gx+42} ${gy} L${gx+22} ${gy-18}" stroke="#7a5233" stroke-width="3"/><path d="M${gx+18} ${gy-6} L${gx+34} ${gy-24} L${gx+40} ${gy-20} L${gx+26} ${gy-2}Z" fill="#19a7c9" opacity=".85"/></g>`;
  if(s.sold){const bx=hs.hx-34;o+=`<g><line x1="${bx}" y1="${GY+4}" x2="${bx}" y2="${GY-52}" stroke="#7a5233" stroke-width="3"/><rect x="${bx-24}" y="${GY-68}" width="48" height="20" fill="#fff" stroke="#999"/><text x="${bx}" y="${GY-54}" style="font:600 11px Nunito,sans-serif" text-anchor="middle" fill="#c0392b">SOLD</text></g>`}
  if(s.bankrupt)o+=`<g transform="translate(560,${GY+40})"><title>The bailiffs’ van</title><rect x="-40" y="-36" width="64" height="30" fill="#7e8a99"/><rect x="24" y="-28" width="22" height="22" fill="#6a7482"/><circle cx="-24" cy="-6" r="7" fill="#222"/><circle cx="30" cy="-6" r="7" fill="#222"/></g>`;
  if(s.mortgage)o+=`<g><title>Mortgage: ${C(s.mortLeft)} still owed on a home worth ${C(s.homeValue)}</title><rect x="${hs.hx-44}" y="${GY-48}" width="28" height="16" fill="#e9eef2" stroke="#7e8a99"/><text x="${hs.hx-30}" y="${GY-37}" style="font:600 8px Nunito,sans-serif" text-anchor="middle" fill="#2d3748" >BANK</text><line x1="${hs.hx-30}" y1="${GY-32}" x2="${hs.hx-30}" y2="${GY-6}" stroke="#7e8a99" stroke-width="2"/></g>`;
  if(s.home==='rent')o+=`<g><title>Rented: the landlord’s board</title><line x1="${hs.hx-34}" y1="${GY-6}" x2="${hs.hx-34}" y2="${GY-52}" stroke="#7a5233" stroke-width="3"/><rect x="${hs.hx-52}" y="${GY-66}" width="36" height="16" fill="#fff" stroke="#999"/><text x="${hs.hx-34}" y="${GY-55}" style="font:600 8px Nunito,sans-serif" text-anchor="middle"  fill="#333">TO LET</text></g>`;
  if(s.parcels&&!s.bankrupt)o+=`<g><title>Parcels on the step: the more spent on small things, the more parcels</title>${[...Array(s.parcels)].map((_,i)=>`<rect x="${hs.hx+hs.hw-34+i*10}" y="${GY-14-(i%2)*6}" width="10" height="8" fill="#c9a26b" stroke="#8a6a3a" stroke-width=".6"/>`).join('')}</g>`;
  if(!s.dead&&s.home!=='flat')o+=waterButt(s,hs.hx+hs.hw-1,GY-6);
  if(!s.dead)o+=umbrella(s,hs.hx-8,GY-6);
  o+=plaque(s,gx-4,gy-34)+gateLoaf(s,gx-5,gy-38)+saplings(s,Math.min(gx+118,640-sx),gy)+walledBed(s,gx+66,gy);
  // v0.23: garden things at the back of the grass sit behind the people (they used to show through them)
  o+=extrasFront(s,gx,gy,hs);
  if(s.car==='bike'&&!s.dead)o+=bikeLean(s.bare&&s.took.includes('sofa')?hs.hx-30:hs.hx+34,GY+2,1.5,'#19a7c9','Walk, bike and bus: the bike leans by the door');
  // people: indoors in the evening of life, outside by day
  const fam=[];if(!s.dead){
    fam.push({c:s.col,sk:s.skin,hr:s.hair,g:s.grey,st:s.stick,sad:s.sad,j:s.jumper,sc:1,face:s.faceSVG,life:s.life,tip:s.meTip,fit:s.fit,cs:CASUAL[s.seed%8],h:s.seed});
    if(s.partner)fam.push({c:'#2e9e5b',sk:'#f1c9a5',hr:'#b5651d',g:s.grey,sc:.97,face:s.ptFace,sad:s.ptSad,life:s.life,bond:s.ptBond,tip:s.ptTip,fit:s.ptFit,cs:CASUAL[(s.seed>>3)%8],h:s.seed>>5});
    s.kids.forEach((k,i)=>fam.push({c:['#f2a93b','#ef7d3c','#19a7c9'][i%3],sk:['#d9a066','#a86b3c','#8d5524'][i%3],hr:['#b5651d','#1a1a1a','#2b1d14'][i%3],sc:.42+Math.min(k.age,18)*.03,face:k.face||'',sad:!!k.sad,bond:k.bond??null,tip:k.tip||'',fit:k.age>=5&&k.age<17?(k.prep?'prep':'school'):'casual',cs:CASUAL[hsh(k.name||i)%8],h:hsh(k.name||i)}));
  }
  const inside=s.day>.72&&hs.rooms.dine;
  if(inside){const D=hs.rooms.dine;fam.slice(0,2).forEach((p,i)=>o+=meeple(D.x+18+i*D.w*.55,D.y+D.h-5,.62,{fit:'casual',cs:p.cs,h:p.h,col:p.c,skin:p.sk,hair:p.hr,grey:p.g,stick:p.st,sad:p.sad,jumper:p.j,face:p.face,life:p.life,bond:p.bond,tip:p.tip}))}
  else if(hs.win){const W=hs.win,n=Math.min(fam.length,2);let mo='';fam.slice(0,n).forEach((p,i)=>{mo+=meeple(W.x+W.w/2+(n>1?(i?16:-16):0),W.y+W.h+14,1.1,{fit:p.fit,cs:p.cs,h:p.h,col:p.c,skin:p.sk,hair:p.hr,grey:p.g,stick:false,sad:p.sad,jumper:p.j,face:p.face,life:p.life,bond:p.bond,tip:p.tip})});
    o+=`<clipPath id="phwc${W.x}"><rect x="${W.x-20}" y="${W.y-70}" width="${W.w+40}" height="${W.h+70}"/></clipPath><g clip-path="url(#phwc${W.x})">${mo}</g><rect x="${W.x-10}" y="${W.y+W.h}" width="${W.w+20}" height="6" rx="2" fill="#f1ebe2"/><g><path d="M${W.x+W.w-6} ${W.y+W.h} h12 l-2 -9 h-8Z" fill="#c0643b"/><circle cx="${W.x+W.w}" cy="${W.y+W.h-13}" r="6" fill="#2e9e5b"/></g>`}
  else{let x=Math.max(hs.hx+hs.hw+28,410-sx);fam.forEach((p,i)=>{o+=meeple(x,GY+18,1.05*p.sc,{fit:p.fit,cs:p.cs,h:p.h,wint:s.season==='winter'&&(!p.fit||p.fit==='casual'),col:p.c,skin:p.sk,hair:p.hr,grey:p.g,stick:p.st,sad:p.sad,jumper:p.j,face:p.face,life:p.life,bond:p.bond,tip:p.tip});x+=30*p.sc+2})}
  if(s.pet&&s.pet.k!=='pony'){const pos=s.pet.k==='hens'?[gx+20,gy]:s.pet.k==='parrot'&&hs.rooms.dine?[hs.rooms.dine.x+hs.rooms.dine.w-14,hs.rooms.dine.y+30]:[inside?hs.rooms.hall.x+60:Math.max(hs.hx+hs.hw+28,410-sx)+fam.length*34+14,inside?hs.rooms.hall.y+hs.rooms.hall.h-5:GY+18];const nap=s.pet.k==='billy'&&(inside||s.retired||s.quiet);let pk=s.pet.k,pp=pos;if(pk==='billy'&&!nap){if(s.kids.some(k=>k.age<13))pp=[...pos,3];else if(s.fun>.6)pp=[...pos,s.age%10>=5&&s.health>.5?4:2]}if(nap){pk='billysleep';pp=inside&&hs.rooms.hall?[hs.rooms.hall.x+hs.rooms.hall.w*.55,hs.rooms.hall.y+hs.rooms.hall.h-5,.62]:[gx+64,gy+4]}o+=pet(pk,s.petTip||s.pet.name,...pp)}
  if(s.friends&&!s.dead&&!s.bankrupt&&!inside&&!hs.win){const x0=Math.max(hs.hx+hs.hw+28,410-sx)+fam.length*32+(s.pet&&s.pet.k!=='pony'&&s.pet.k!=='parrot'&&s.pet.k!=='hens'?62:14);const n=Math.min(s.friends,Math.max(0,Math.floor((700-sx-x0)/30)));
    if(n)o+=`<g><title>${s.age<30?'Friends round for the afternoon':s.age<60?'Old friends, round for a cup of tea':'Friends of fifty years, round for tea'}. Relationships are strong.</title>${[...Array(n)].map((_,i)=>meeple(x0+i*30,GY+18,1,{col:['#13846a','#d0732a'][i],skin:['#8d5524','#f9dcc4'][i],hair:['#1a1a1a','#e8c36a'][i],grey:s.grey,stick:s.stick&&i===1,fit:'casual',cs:CASUAL[(s.seed+3+i*5)%8],h:s.seed+i,wint:s.season==='winter',mug:1})).join('')}</g>`}
  if(s.kite)o+=`<g class="ph-sway"><title>Out flying a kite: Fun</title><line x1="${gx+40}" y1="96" x2="${gx-10}" y2="${GY-60}" stroke="#555" stroke-width=".8"/><path d="M${gx+40} 80 L${gx+51} 96 L${gx+40} 110 L${gx+29} 96Z" fill="#19a7c9"/><path d="M${gx+40} 80 L${gx+51} 96 L${gx+40} 96Z" fill="#fff" opacity=".3"/></g>`;
  // Loutra, 25 Dec: the car is parked beside the road, on its own bit of gravel, never standing in the traffic
  const cx=PT?hs.hx+Math.min(hs.hw-60,110):90;if(PT&&s.car!=='none'&&s.car!=='bike')o+=`<path d="M${cx-64} ${GY+22}Q${cx-60} ${GY+9} ${cx-44} ${GY+9}H${cx+44}Q${cx+60} ${GY+9} ${cx+64} ${GY+22}Z" fill="${s.season==='winter'?'#d5d6d4':'#c3b59b'}"/>`;
  o+=PT?`<g data-car="parked">${car(s,cx,GY+20)}</g>`:car(s,90,GY+44);if(PT)o+=PT.near(s,'road')+PT.near(s)+PT.welcome(s);
  // night falls over everything outside; the house lamp shines through
  if(s.day>.8){o+=`<rect x="${X}" width="${WW}" height="${H}" fill="#191736" opacity="${((s.day-.8)*1.7).toFixed(2)}" style="pointer-events:none"/>`;
    if(hs.rooms.dine)o+=`<circle cx="${hs.rooms.dine.x+hs.rooms.dine.w-22}" cy="${hs.rooms.dine.y+24}" r="52" fill="url(#${id}l)" style="pointer-events:none"/>`}
  if(PT&&s.day>.8)o+=PT.glow(s,id);
  // a home wears where somebody stood and walked (js/65-worn-kitchen.js): paint gone round the switch, pale boards on the way in and at the table. One family's own mark is on the kitchen wall, or in the floor where the piano was. It never says what it cost
  if(s.wear&&s.own&&!s.sold){const R=hs.rooms.hall,D=hs.rooms.dine,W=s.wear,w=W.w;if(R&&D){const fy=D.y+D.h-3,cx=D.x+D.w/2;o+=`<g data-wear="${W.k||'plain'}" style="pointer-events:none">${w>0?`<ellipse cx="${R.x+R.w-22}" cy="${R.y+R.h*.52}" rx="${2+w*5}" ry="${3+w*6}" fill="#fff6de" opacity="${w*.8}"/>`:''}<rect x="${R.x+R.w-24}" y="${R.y+R.h*.52-3}" width="4" height="6" rx=".8" fill="#fffdf4" stroke="#b9a988" stroke-width=".6"/>${w>0?`<path d="M${R.x+10} ${fy}H${R.x+R.w-6}M${cx-40} ${fy}h72" stroke="#ead9b4" stroke-width="2.6" stroke-linecap="round" opacity="${w*.75}"/>`:''}${W.k==='shift'&&W.p!=='over'?`${W.p==='keep'?`<rect x="${D.x+3}" y="${D.y+D.h*.5-6}" width="${D.w-6}" height="11" fill="#f0dca0" opacity=".7"/>`:''}<path d="M${D.x+5} ${D.y+D.h*.5}q${D.w*.15} -3 ${D.w*.3} 0t${D.w*.3} 0t${D.w*.3} 0" fill="none" stroke="#54381f" stroke-width="3.4" stroke-linecap="round" opacity="${.42*W.mk}"/>`:''}${W.k==='piano'?`${W.p?'':`<rect x="${D.x+4}" y="${D.y+D.h-31}" width="25" height="22" fill="#f6d06a" opacity=".75"/>`}<ellipse cx="${D.x+7}" cy="${fy}" rx="2" ry="1" fill="#3b2a1c"/><ellipse cx="${D.x+26}" cy="${fy}" rx="2" ry="1" fill="#3b2a1c"/>`:''}</g>`}}
  // a light somebody always leaves on (js/64-stairs-rhyme.js): in the hall, or in the window of a rented room. It never says why
  if(s.lit1&&!s.sold){const R=hs.rooms.hall,W=hs.win,x=R?R.x+R.w*.56:W?W.x+14:0,y=R?R.y:W?W.y+10:0;if(x)o+=`<g data-lit1><title>A light left on</title><circle cx="${x}" cy="${y+14}" r="${R?34:26}" fill="url(#${id}l)"/>${R?`<path d="M${x} ${y}v7" stroke="#5a4a3a" stroke-width="1.2"/><path d="M${x-7} ${y+14}l3 -7h8l3 7Z" fill="#ffd88a" stroke="#8a6a3a" stroke-width=".8"/><ellipse cx="${x}" cy="${y+14.500}" rx="4" ry="1.6" fill="#fffbe6"/>`:''}</g>`}
  if(s.dead&&hs.rooms.dine)o+=`<g><title>The lamp is lit. The chair is empty.</title><circle cx="${hs.rooms.dine.x+hs.rooms.dine.w/2}" cy="${hs.rooms.dine.y+hs.rooms.dine.h/2}" r="60" fill="url(#${id}l)"/></g>`;
  // the household's pie (v0.23, Loutra): cooling on the kitchen windowsill, drawn like the pie in the opening film (v0.33). v0.34, Loutra: just an ordinary pie at a pie's real size, about as wide as a head; the big pie tells the scores
  if(s.slices){const D=hs.rooms.dine,W=hs.win;
    let cx,cy,o2='';
    if(D){const ww=58,wh=34,wx=D.x+D.w-ww-10,wy=D.y+8;cx=wx+ww/2;cy=wy+wh-2;
      o2=`<g><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${s.day>.75?'#3a3f6a':'#bfe0f2'}" stroke="#f4ecd8" stroke-width="3"/><line x1="${wx+ww/2}" y1="${wy}" x2="${wx+ww/2}" y2="${wy+wh}" stroke="#f4ecd8" stroke-width="2"/><rect x="${wx-5}" y="${wy+wh}" width="${ww+10}" height="4" rx="1" fill="#f1ebe2"/></g>`}
    else if(W){cx=W.x+39;/* clear of the jar at the left end of the sill */cy=W.y+W.h-1}
    else{cx=hs.hx+hs.hw-30;cy=hs.top+40}
    const sc=W&&!D?.26:.23;
    o+=o2+`<g class="ph-sill" transform="translate(${cx} ${(cy+2-27*sc).toFixed(2)}) scale(${sc})">${sillPie()}</g>`}
  // v72.39: what an invitation left behind stays in the home: on the hall wall and floor, or on the sill of a rented room
  if(s.things&&s.things.length&&!s.bankrupt){const R=hs.rooms.hall,W=hs.win,bag=t=>/^bag/.test(t.k),at=t=>t.k==='hat'?R?[R.x+.5,R.y+6.5,.27]:[W.x+W.w+2,W.y+4,.6]:bag(t)?R?[R.x+30,R.y+10,.36]:[W.x-46,W.y+8,.56]:R?t.k==='boots'?[R.x+R.w-66,R.y+R.h-17,.42]:t.k==='pebble'?[R.x+R.w-58,R.y+34,.4]:t.k==='jar'?[R.x+R.w-26,R.y+11,.34]:[R.x+R.w-66,R.y+13,.42]:t.k==='boots'?[W.x-44,W.y+W.h-15,.5]:t.k==='pebble'?[W.x+W.w-54,W.y+W.h-10,.44]:t.k==='jar'?[W.x-1,W.y+W.h-26,.4]:[W.x+W.w-38,W.y+W.h-24,.46];
    if(R||W){if(R&&s.things.some(t=>t.k==='jar'))o+=`<rect x="${R.x+R.w-28}" y="${R.y+33}" width="24" height="3" fill="#7a5233"/>`;if(R&&s.things.some(t=>t.k!=='boots'&&t.k!=='jar'&&t.k!=='hat'&&!bag(t)))o+=`<rect x="${R.x+R.w-70}" y="${R.y+(s.things.some(t=>t.k==='pebble')?43:34)}" width="34" height="3" fill="#7a5233"/>`;s.things.forEach(t=>{const[x,y,z]=at(t);o+=`<g><title>${esc(t.t)}</title><g transform="translate(${x} ${y}) scale(${z})">${t.svg}</g></g>`})}}
  // one glow per turn
  if(s.ev){const D=hs.rooms.dine||{x:hs.hx,y:hs.top,w:hs.hw,h:60},Hl=hs.rooms.hall||D;const p={keys:[hs.hx+4,GY-40,34],cleared:[gx+140,gy-12,40],fruit:[gx+90,gy-110,56],flood:[hs.hx+hs.hw/2,GY-10,90],pet:[gx+58,gy-8,24],retire:[gx+28,gy-12,26],coat:[Hl.x+30,Hl.y+30,34],chair:s.dead?null:[D.x+D.w/2,D.y+D.h-14,40],mortgage:[hs.hx-30,GY-36,26],kid:[(hs.rooms.kid||D).x+40,(hs.rooms.kid||D).y+30,40],dawn:[hs.hx+hs.hw/2,hs.top+60,70],bankrupt:s.bankrupt?[556,GY+20,36]:null,dream:[(hs.rooms.kid||D).x+(hs.rooms.kid||D).w-40,(hs.rooms.kid||D).y+16,30]}[s.ev];if(p)o+=glow(...p)}
  o=o.replace(/<(g|rect|circle|line|path|ellipse)((?:\s[^>]*?)?)>\s*<title>([^<]*)<\/title>/g,(m,t,a,x)=>`<${t}${a} data-tip="${x.replace(/"/g,'&quot;')}" style="cursor:help"><title>${x}</title>`);
  return`<svg viewBox="0 0 ${W} ${H}"${PT?` data-wide="${X} ${WW}"`:''} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opt.label||'The meeple’s home')}">${o}</svg>`;
}
let LAST={};
const CSS=`@keyframes ph-swingk{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}.ph-swing{animation:ph-swingk 5s ease-in-out infinite;transform-box:view-box;transform-origin:0 0}@keyframes ph-drift{from{transform:translateX(-60px)}to{transform:translateX(860px)}}@keyframes ph-fall{from{transform:translateY(-10px)}to{transform:translateY(400px)}}@keyframes ph-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}@keyframes ph-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes ph-glow{0%,100%{opacity:.12}50%{opacity:.55}}@keyframes ph-smoke{0%{transform:translate(0,0) scale(.6);opacity:.6}100%{transform:translate(14px,-46px) scale(1.6);opacity:0}}
.ph-cloud{animation:ph-drift 80s linear infinite}.ph-rain{animation:ph-fall .7s linear infinite}.ph-snow{animation:ph-fall 7s linear infinite}.ph-sway{animation:ph-sway 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}.ph-bob{animation:ph-bob 2.4s ease-in-out infinite}.ph-glow{animation:ph-glow 1.6s ease-in-out infinite}@keyframes ph-zz{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}.pzz{animation:ph-zz 2.6s ease-in-out infinite}.ph-billy{cursor:pointer}.ph-spark{position:absolute;width:0;height:0;pointer-events:none;z-index:4}.ph-mark{position:absolute;width:18px;height:18px;min-width:0;min-height:0;margin:-9px 0 0 -9px;padding:0;border-radius:50%;border:2px solid rgba(255,236,150,.95);background:rgba(255,226,120,.35);box-shadow:0 0 8px rgba(255,214,90,.9);cursor:help;z-index:5;animation:ph-mpulse 2.4s ease-in-out infinite}.ph-mark:hover,.ph-mark:focus{background:rgba(255,226,120,.8);outline:none}@keyframes ph-mpulse{50%{transform:scale(1.18)}}@media (prefers-reduced-motion:reduce){.ph-mark{animation:none}}.ph-spark i{position:absolute;left:-56px;top:-56px;width:112px;height:112px;border-radius:50%;background:radial-gradient(rgba(255,255,235,1),rgba(255,236,140,.75) 35%,rgba(255,226,120,0) 70%);mix-blend-mode:screen;animation:ph-sglow 2.2s ease both}.ph-spark i::after{content:'';position:absolute;inset:30px;border-radius:50%;border:3px solid rgba(255,250,215,.95);animation:ph-sring 1.4s ease-out both}.ph-spark b{position:absolute;left:-7px;top:-7px;width:14px;height:14px;background:#fffbe0;filter:drop-shadow(0 0 3px #ffd75a);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:ph-sstar 1.6s ease-out both}.ph-spark b:nth-of-type(1){--dx:-46px;--dy:-30px}.ph-spark b:nth-of-type(2){--dx:40px;--dy:-40px;animation-delay:.12s}.ph-spark b:nth-of-type(3){--dx:50px;--dy:12px;animation-delay:.24s}.ph-spark b:nth-of-type(4){--dx:-42px;--dy:26px;animation-delay:.18s}.ph-spark b:nth-of-type(5){--dx:6px;--dy:-54px;animation-delay:.3s}.ph-spark b:nth-of-type(6){--dx:-8px;--dy:46px;animation-delay:.06s}@keyframes ph-sglow{0%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(1)}70%{opacity:.8}100%{opacity:0;transform:scale(1.2)}}@keyframes ph-sring{0%{opacity:0;transform:scale(.3)}30%{opacity:1}100%{opacity:0;transform:scale(1.6)}}@keyframes ph-sstar{0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.1) rotate(120deg)}}@media (prefers-reduced-motion:reduce){.ph-spark b{display:none}}.ph-cap{position:absolute;max-width:40%;padding:6px 12px;border-radius:14px;background:rgba(255,250,240,.94);color:#2a211b;font:600 15px/1.3 Nunito,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none;animation:ph-capin .35s ease both}.ph-cap.out{animation:ph-capout .4s ease both}@keyframes ph-capin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes ph-capout{to{opacity:0;transform:translateY(-6px)}}.ph-piebox{position:fixed;left:50%;top:46%;width:min(72vmin,440px);aspect-ratio:1;transform:translate(-50%,-50%);z-index:60;box-sizing:border-box;padding:4%;border:12px solid #f4ecd8;border-bottom-width:26px;border-radius:14px 14px 6px 6px;background:linear-gradient(180deg,#cfe8f6,#eef7fb 70%,#e9dcc6 70%,#e9dcc6);box-shadow:0 14px 40px rgba(40,30,20,.35),inset 0 0 0 3px rgba(255,255,255,.5);transform-origin:var(--ox,50%) var(--oy,100%);animation:ph-piein .5s ease both;pointer-events:none}.ph-piebox svg{width:100%;height:100%}.ph-piebox .ph-spkw{animation:ph-spkw 1.4s ease both}.ph-piebox .ph-star{animation:ph-star 1.1s ease both}@keyframes ph-spkw{0%{opacity:0}12%{opacity:1}35%{opacity:1}100%{opacity:0}}@keyframes ph-star{0%{opacity:0;transform:scale(.2)}25%{opacity:1;transform:scale(1.4)}100%{opacity:0;transform:scale(.6)}}.ph-piebox .ph-star{transform-box:fill-box;transform-origin:center}.ph-piebox.out{animation:ph-pieout .4s ease both}@keyframes ph-piein{from{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),calc(-50% + var(--dy,0px))) scale(.08)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}@keyframes ph-pieout{to{opacity:0;transform:translate(-50%,-50%) scale(.3)}}.ph-piecap{position:fixed;left:50%;top:calc(46% + min(36vmin,220px) + 8px);transform:translateX(-50%);z-index:61;width:max-content;max-width:min(90vw,480px);padding:8px 16px;border-radius:14px;background:rgba(42,33,27,.9);color:#fff;font:600 17px/1.3 Nunito,sans-serif;text-align:center;pointer-events:none}.ph-piecap:empty{display:none}.ph-reel{position:absolute;inset:0}.ph-reel svg{width:100%;height:100%;display:block}.ph-reelcap{position:absolute;left:3%;bottom:5%;z-index:5;display:flex;align-items:baseline;gap:10px;max-width:90%;padding:6px 14px;border-radius:14px;background:rgba(42,33,27,.82);color:#fff;font:600 15px/1.3 Nunito,sans-serif;pointer-events:none}.ph-reelcap:empty{display:none}.ph-reelcap b{font:600 26px/1 Fredoka,Nunito,sans-serif;color:#ffe3a0}.ph-night{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(14,18,40,.7),rgba(8,10,24,.95));animation:ph-nightin 2s ease both;pointer-events:none}.ph-night span{color:#f3e6c8;font:600 clamp(16px,3.4vw,28px) Fredoka,Nunito,sans-serif;animation:ph-nightin 1.2s .9s ease both}@keyframes ph-nightin{from{opacity:0}to{opacity:1}}.ph-billy .bb{display:none}.ph-billy.belly .bb{display:inline}.ph-billy.belly .bs{display:none}.ph-smoke{animation:ph-smoke 3.5s ease-out infinite;transform-box:fill-box}
@media (prefers-reduced-motion:reduce){.ph-cloud,.ph-rain,.ph-snow,.ph-sway,.ph-bob,.ph-glow,.ph-smoke{animation:none}}`;
const root=typeof window!=='undefined'?window:globalThis;
/* ---------- the home beat: what changed this turn, one thing at a time ---------- */
const PIEN={s:'Security',h:'Health',r:'Relationships',p:'Purpose',c:'Freedom',f:'Fun'};
/* diff: what changed between two scenes, one step per change, each with the reason in plain words (why),
   so nothing seems to change by itself. Season and time of day are not steps: they just follow age. */
function diff(a,b,extra=[]){
  const out=[],add=(keys,at,text,why)=>out.push({keys,at,text,why:why||text});
  if(!a)return extra.map(e=>({keys:[],at:e.at||'sky',text:e.text,why:e.why||e.text}));
  const sl=k=>b.slices&&b.slices[k]!=null?Math.round(b.slices[k]):null,LIFE={frugal:'cutting back',normal:'spending normally',comfortable:'spending comfortably',lavish:'spending lavishly'};
  if(a.weather!==b.weather&&b.weather!=='fair')add(['weather','flood'],'sky',b.weather==='storm'?'A storm over the house.':b.weather==='rain'?'Grey years.':'Clear skies.',b.flood?'A flood hit the street this turn.':b.weather==='storm'?'A storm hit this turn.':b.weather==='rain'?'Hard times in the economy.':'Good times in the economy.');
  if(a.home!==b.home||a.own!==b.own)add(['home','own','mortgage','mortLeft','homeValue','cond'],'house',b.own&&!a.own?'A home of their own.':b.home==='family'&&a.home!=='family'?'A bigger house.':b.home==='flat'?'Back to a single room.':'A new place to live.',b.own&&!a.own?(b.homeFrom==='parents'?'They moved into the house they grew up in.':`They bought a home${b.mortgage?' with a mortgage':''}.`):b.own?'They moved house.':'They moved to a new rented place.');
  if(a.mortgage&&!b.mortgage&&b.own)add(['mortgage','mortLeft','mortFree'],'door','The house is theirs. The bank’s sign is gone.','The mortgage is paid off.');
  if(b.partner&&!a.partner)add(['partner','coats','pt','ptFace','ptSad','ptBond','ptTip','ptFit'],'family','Someone moved in.','They moved in together.');
  if(a.partner&&!b.partner&&!b.partnerGone)add(['partner','coats','pt','ptFace','ptSad','ptBond','ptTip','ptFit'],'family','One coat fewer on the hooks.','They separated.');
  if(b.partnerGone&&!a.partnerGone)add(['partnerGone','partner','coats','late'],'hall','Their coat stays on its hook.','Their partner died.');
  if(b.kids.length>a.kids.length)add(['kids','everKids','coats'],'kid',b.kids.length-a.kids.length>1?'New little ones.':'A new little one.','A child joined the family.');
  if(b.kids.length<a.kids.length)add(['kids','coats'],'kid','A child has flown the nest.','A child grew up and left home.');
  if(JSON.stringify(a.pet)!==JSON.stringify(b.pet)||JSON.stringify(a.petGrave)!==JSON.stringify(b.petGrave)){const nw=b.pet&&(!a.pet||a.pet.name!==b.pet.name);add(['pet','petGrave'],'garden',nw?`${b.pet.name||'A new pet'} joins the family.`:b.petGrave&&!a.petGrave?'A little stone under the tree.':'',nw?`They took on ${b.pet.name||'a pet'}.`:`${(b.petGrave&&b.petGrave.name)||'The pet'} died.`)}
  if(b.tree>.08&&(b.tree-a.tree>.04||b.fruit>a.fruit))add(['tree','invest','income','fruit'],'tree',b.fruit>a.fruit&&a.fruit===0?'The tree’s first fruit.':'The tree grew.',`Investments: ${C(a.invest)} to ${C(b.invest)}, from money put in and growth on it.`+(b.fruit>a.fruit?` They now pay about ${C(b.income)} a year.`:''));
  if(a.tree-b.tree>.04)add(['tree','invest','income','fruit'],'tree','Branches cut back.',`Investments: ${C(a.invest)} to ${C(b.invest)}, from money taken out or a fall in the markets.`);
  if(b.bram-a.bram>.03)add(['bram','card','envel'],'bram','The brambles crept closer.',`Card debt: ${C(a.card)} to ${C(b.card)}. Interest is added every year it isn't paid.`);
  if((b.cleared&&!a.cleared)||(a.bram>0&&b.bram===0))add(['bram','card','envel','cleared'],'bram','The brambles are gone.','The card debt is paid off.');
  else if(a.bram-b.bram>.05)add(['bram','card','envel'],'bram','Brambles cut back.',`Card debt: ${C(a.card)} to ${C(b.card)}.`);
  // v71.82: the bailiffs, and the day the bare years end, are one change each, not a list of missing things
  const BK=['bare','bareLate','bankrupt','took','moved','stuff','car','finance','carDebt'],bkCh=b.bankrupt&&!a.bankrupt||!!a.bare!==!!b.bare;
  if(b.bankrupt&&!a.bankrupt)add(BK,'hall',a.bare?'The bailiffs came back.':'The rooms are empty.',a.bare?'Bankrupt again. There was little left to take.':'Bankrupt: what could be sold went to pay the card debt.');
  else if(a.bare&&!b.bare)add(BK,'hall','Things of their own again.','The years of going without are over.');
  else if(b.bareLate&&!a.bareLate&&a.bare)add(BK,'hall','A chair to sit in.','A second-hand armchair: the first thing back since the bankruptcy.');
  if(!bkCh&&(a.car!==b.car||a.finance!==b.finance))add(['car','finance','carDebt'],'car',b.car==='none'?'The car has gone.':b.car==='bike'?'Back on the bike.':'A different car.',b.car==='none'?'No more driving.':b.life&&a.life!==b.life?`Their budget changed: now ${LIFE[b.life]}.`:b.finance&&!a.finance?'A new car, on finance.':'They changed car.');
  if(b.fit!==a.fit)add(['fit'],'family',b.fit==='casual'?'Work clothes off.':'New work clothes.',b.fit==='casual'?(b.retired?'They retired.':'Between jobs.'):'A new job.');
  if(Math.abs(b.cond-a.cond)>.12)add(['cond','wealth'],'house',b.cond>a.cond?'Fresh paint.':'The house is looking tired.',`Net worth ${b.cond>a.cond?'rose':'fell'}, so ${b.cond>a.cond?'there is money for repairs':'repairs wait'}.`);
  if(!bkCh&&(b.stuff??0)!==(a.stuff??0))add(['stuff'],(b.stuff>=2)!==(a.stuff>=2)?'bed':'hall',b.stuff>a.stuff?'New things for the house.':'Fewer new things.',b.stuff>a.stuff?`Now ${stuffWhy(b)}.`:b.stuff===0?'They are cutting back.':`Now ${stuffWhy(b)}.`);
  if(b.retired&&!a.retired)add(['retired','fit'],'garden','The deckchair comes out.','They retired.');
  if(b.souv>a.souv)add(['souv'],'kid','A souvenir for the shelf.','A dream came true.');
  if((b.trips||0)>(a.trips||0))add(['trips'],'dine','New photos from a trip.','Trips and travel this turn.');
  if((b.oak||0)-(a.oak||0)>.04)add(['oak','pensV'],'garden','The old oak grew.',`Pension pot: ${C(a.pensV||0)} to ${C(b.pensV||0)}.`);
  if((b.bondT||0)-(a.bondT||0)>.05)add(['bondT','bondV'],'garden','The evergreen grew.',`Bonds: ${C(a.bondV||0)} to ${C(b.bondV||0)}.`);
  if(Math.abs((b.barrel||0)-(a.barrel||0))>.12)add(['barrel','cashV'],'house',b.barrel>a.barrel?'The water butt filled up.':'The water butt ran low.',`Cash savings: ${C(a.cashV||0)} to ${C(b.cashV||0)}.`);
  if((b.ins||[]).length&&!(a.ins||[]).length)add(['ins'],'door','An umbrella by the door.','Insurance taken out.');
  if(b.fnd&&!a.fnd)add(['fnd'],'garden','A brass plaque on the fence, and a hut by the green.','A foundation was started.');
  else if(b.fnd&&a.fnd&&(b.fnd.tier||1)>(a.fnd.tier||1))add(['fnd'],'garden',b.fnd.tier>=3?'A stone arch over the gate.':'A carved sign for the foundation.','More was given to the family foundation, and it grew.');
  else if(b.fnd&&a.fnd&&(b.fnd.size||1)>(a.fnd.size||1))add(['fnd'],'fnd',b.fnd.size>=5?'A clock tower by the green.':b.fnd.size===4?'A new wing by the green.':'A bigger building by the green.','More was given to the family foundation, and it built.');
  if((b.sap||[]).length>(a.sap||[]).length||(b.sapT||0)-(a.sapT||0)>.05)add(['sap','sapT'],'garden','A sapling grew.','A gift to the children, while you are alive to see it help.');
  if((b.gkV||0)>500&&!((a.gkV||0)>500))add(['gkV'],'garden','A tiny walled bed.',`A Junior Island Seed Account for ${b.gkN||'a grandchild'}.`);
  if((b.loaf||0)-(a.loaf||0)>.04)add(['loaf','given'],'garden','A loaf on the gatepost.','Money given to people you will never meet.');
  if(b.cert&&!a.cert)add(['cert','medal'],'attic','A certificate on the wall.',b.purpose>.6?`Purpose is strong${sl('p')!=null?` (${sl('p')})`:''}.`:'They qualified.');
  if(b.friends!==a.friends)add(['friends','people','post'],'street',b.friends>a.friends?'Friends round.':'Fewer friends call round.',`Relationships ${b.friends>a.friends?'rose':'fell'}${sl('r')!=null?` to ${sl('r')}`:''}: time given to friends and family${b.friends>a.friends?' shows':' was missed'}.`);
  if(Math.abs(b.health-a.health)>.15)add(['health','sad'],'bed',b.health>a.health?'Feeling stronger.':'The curtains stay drawn.',`Health ${b.health>a.health?'rose':'fell'}${sl('h')!=null?` to ${sl('h')}`:''}.`);
  if(b.towers>a.towers||b.chain!==a.chain||b.tent!==a.tent||b.wall!==a.wall)add(['drift','towers','chain','wall','tent'],b.chain!==a.chain?'shop':'far',b.chain&&!a.chain?'Mo’s café is a chain now.':b.tent&&!a.tent?'Someone sleeping in a doorway.':b.wall&&!a.wall?'Flood walls on the river.':'More towers on the skyline.','Changing times: the town changes for every family, not just this one.');
  if(b.town&&a.town){if(b.rg!==a.rg)add(['rg','town'],'street',`Welcome to ${b.town.name}.`,`They moved to ${b.town.name}.`);
    else{const hn=t=>t.hall.filter(Boolean).length,d=hn(b.town)-hn(a.town),P=[['lib','the library'],['yth','the youth club']].filter(([k])=>b.town[k]!==a.town[k]);if(d)add(['town'],'hallT',d>0?'Another light on at the hall.':'A light has gone out at the hall.',d>0?'Somebody opened up the hall for another night.':'Nobody had the key for one of the nights.');else if(P.length){const[k,n]=P[0],up=b.town[k]>a.town[k];add(['town'],k,up?`More people at ${n}.`:`A letter came loose at ${n}.`,up?'Money and time from people in town kept it going.':'The town has been cutting back, and fewer people had time to help.')}}}
  if(b.neigh-a.neigh>.2)add(['neigh'],'neigh','Next door built again.','The neighbours are spending big.');
  const ex=extra.map(e=>({keys:[],at:e.at||'sky',text:e.text,why:e.why||e.text}));
  return [...ex,...out].filter(c=>c.text).slice(0,7);
}

const pct=(svg,x,y)=>{const v=(svg&&svg.getAttribute('viewBox')||'0 0 800 380').split(' ').map(Number);return[Math.max(2,Math.min(98,(x-v[0])/v[2]*100)),Math.max(2,Math.min(98,(y-v[1])/v[3]*100))]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* play(el, prevScene, nextScene, {changes:[{text,at}], step:1400, zoom:1.35}) -> Promise. Renders prev, then applies each change in turn
   with a gentle camera push toward it and a short caption, ending on next. Reduced motion: no zoom, shorter holds. */
async function play(el,a,b,opt={}){
  const rm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps=diff(a,b,opt.changes||[]),cap=!!opt.captions,hold=opt.step||(cap?(rm?900:1500):(rm?600:950)),Z=rm||!opt.zoom?1:(opt.zoom===true?1.35:opt.zoom);
  el.classList.add('ph-stage');el.style.position=el.style.position||'relative';el.style.overflow='hidden';
  const draw=sc=>{[...el.children].forEach(n=>{if(n.tagName.toLowerCase()==='svg'||n.classList.contains('ph-cap'))n.remove()});el.insertAdjacentHTML('afterbegin',render(sc,{id:opt.id||'hb'}).replace('<svg ','<svg class="ph-root" '))};
  let cur=a?{...a}:{...b};
  // age moves the sky and the season quietly, before anything else
  ['age','day','season','seasonT','grey','stick','act','drift'].forEach(k=>{if(k in b)cur[k]=b[k]});
  el.querySelectorAll('.ph-mark').forEach(x=>x.remove());
  draw(cur);
  if(!steps.length&&!(a&&a.slices&&b.slices&&opt.pie!==false)){draw(b);return steps}
  const skip={v:false};const sk=()=>{skip.v=true};el.addEventListener('click',sk,{once:true});
  await sleep(rm?150:400);
  for(const c of steps){
    if(skip.v)break;
    c.keys.forEach(k=>cur[k]=b[k]);if(c.keys.includes('kids'))cur.kids=b.kids;
    draw(cur);const svg=el.querySelector('svg.ph-root');if(root.tsWide)root.tsWide();const [ax,ay]=pct(svg,...(LAST[c.at]||LAST.sky||[400,190])).map((v,i)=>i?v*3.8:v*8);
    const sp=document.createElement('div');sp.className='ph-spark';sp.style.left=(ax/8)+'%';sp.style.top=(ay/3.8)+'%';sp.title=c.why||c.text;sp.dataset.tip=c.why||c.text;
    sp.innerHTML='<i></i><b></b><b></b><b></b><b></b><b></b><b></b>';el.appendChild(sp);setTimeout(()=>sp.remove(),rm?1200:2400);{const mk=document.createElement('button');mk.type='button';mk.className='ph-mark';mk.style.left=sp.style.left;mk.style.top=sp.style.top;mk.dataset.tip=c.why||c.text;mk.title=c.why||c.text;mk.setAttribute('aria-label',c.why||c.text);el.appendChild(mk)}
    let cp=null;if(cap){cp=document.createElement('div');cp.className='ph-cap';cp.textContent=c.text;cp.style.left=Math.min(78,Math.max(4,ax/8-12))+'%';cp.style.top=Math.min(62,Math.max(3,ay/3.8-20))+'%';el.appendChild(cp)}
    if(Z>1){svg.style.transition='transform .7s ease';svg.style.transformOrigin=`${ax/8}% ${ay/3.8}%`;requestAnimationFrame(()=>{svg.style.transform=`scale(${Z})`})}
    await sleep(hold);
    if(Z>1)svg.style.transform='scale(1)';if(cp){cp.classList.add('out');await sleep(rm?50:450)}
  }
  if(!skip.v&&a&&a.slices&&b.slices&&opt.pie!==false)await pieBeat(el,a.slices,b.slices,rm,skip,{th:opt.th||(b.th?(k=>b.th[k]):null),caption:opt.caption,flk:opt.flk});
  draw(b);el.removeEventListener('click',sk);
  return steps;
}

/* the pie beat: the household pie comes forward, big, and each slice that moved changes one at a time.
   Dashed arcs mark each slice's own lines (opt.th); captions come from opt.caption or capDef. */
const PK=[['s','Security'],['h','Health'],['r','Relationships'],['p','Purpose'],['c','Freedom'],['f','Fun']];
const PICO={s:'<path d="M0-11L9-7V0C9 6 4 9 0 11C-4 9-9 6-9 0V-7Z"/>',
c:'<path d="M-12-3C-8-9-3-8 0-1C3-8 8-9 12-3C8-5 4-3 0 6C-4-3-8-5-12-3Z"/>',
w:'<ellipse cx="0" cy="5" rx="9" ry="3.5"/><ellipse cx="0" cy="0" rx="9" ry="3.5"/><ellipse cx="0" cy="-5" rx="9" ry="3.5"/>',
pi:'<path d="M-10-10V9H10" fill="none" stroke-width="2"/><path d="M-9 7C1 7 5 3 9-10" fill="none" stroke-width="3.2"/>',
h:'<path d="M-3-10h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/>',
r:'<path d="M0 9C-14 0-10-11-3-8c2 1 3 3 3 3s1-2 3-3c7-3 11 8-3 17z"/>',
p:'<path d="M0-11l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L0 5.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z"/>',
f:'<ellipse cx="0" cy="-4" rx="7" ry="8"/><path d="M-2 6h4l-2-2z"/><path d="M0 6q3 3 0 6" fill="none"/>'};
/* the pie on the windowsill, redrawn from the opening film's (design/intro-film/pies.json, 'gap'): golden crust, berry seams, teal dish.
   Seven equal places, as on every pie in the game: six slices clockwise, and the seventh place (upper left) always left empty.
   The foot of the dish is at y=27; it is about 95 wide. */
function sillPie(){const W=2*Math.PI/7,A0=-1.9,RX=43,RY=18,DOME=7,f=n=>n.toFixed(1),
  P=(t,a,up=1)=>`${f(Math.cos(a)*RX*t)} ${f(Math.sin(a)*RY*t-DOME*(1-t*t)*up)}`,               // a point on the domed top (up=0: on the floor of the dish)
  ray=a=>[.25,.5,.75,1].map(t=>'L'+P(t,a)).join(''),yar=a=>[.75,.5,.25,0].map(t=>'L'+P(t,a)).join(''),
  rim=(a,b,n)=>[...Array(n+1)].map((_,i)=>'L'+P(1,a+(b-a)*i/n)).join('');
  const end=A0+6*W;
  let o=`<ellipse cx="2" cy="26" rx="42" ry="5" fill="#32160a" opacity=".22"/><path d="M-47 0L-34 17C-32 30 32 30 34 17L47 0Z" fill="#3f979d"/><path d="M-41 8L-34 17C-32 24 -24 26 -14 26.6L-20 8Z" fill="#62b8bd"/><path d="M41 8L34 17C32 24 25 26 17 26.4L24 8Z" fill="#266a74"/><ellipse rx="47.5" ry="21.5" fill="#7cc8cd"/>`;
  o+=`<path d="M0 0${rim(end,end+W,6)}Z" fill="#f3dfba"/>`;                                    // the empty place: the floor of the dish, a few crumbs
  [[.5,.4],[.72,.3],[.8,.66]].forEach(([t,w])=>{const[x,y]=P(t,end+W*w,0).split(' ');o+=`<circle cx="${x}" cy="${y}" r="1.1" fill="#b52d42"/>`});
  o+=`<path d="M0 0L${P(1,A0,0)}${yar(A0)}Z" fill="#a82338"/>`;                                // the cut side, berry red
  const balls=[...Array(24)].map((_,i)=>A0+.06+(6*W-.12)*i/23).map((a,i)=>{const x=Math.cos(a)*RX,y=Math.sin(a)*RY;return{y,s:`<circle cx="${f(x)}" cy="${f(y+.9)}" r="4.5" fill="#a85c1c"/><circle cx="${f(x)}" cy="${f(y)}" r="4.3" fill="${i%2?'#d98f35':'#e6a346'}"/><circle cx="${f(x-.8)}" cy="${f(y-1.1)}" r="1.9" fill="#fbd68a"/>`}}).sort((p,q)=>p.y-q.y);
  o+=balls.filter(b=>b.y<0).map(b=>b.s).join('');
  o+=`<path d="M${P(0,0)}${ray(A0)}${rim(A0,end,36)}${yar(end)}Z" fill="#c97428"/><path d="M${P(0,0)}${[.4,.82].map(t=>'L'+P(t,A0)).join('')}${[...Array(31)].map((_,i)=>'L'+P(.82,A0+6*W*i/30)).join('')}L${P(.4,end)}Z" fill="#e09a3e"/><path d="M${P(0,0)}${[...Array(31)].map((_,i)=>'L'+P(.45,A0+6*W*i/30)).join('')}Z" fill="#eeb255"/>`;
  for(let i=0;i<6;i++){const a=A0+(i+.5)*W;o+=`<path d="M${P(.52,a)}L${P(.76,a)}" stroke="#8d1c30" stroke-width="3.2" stroke-linecap="round"/>`}
  for(let i=1;i<6;i++){const a=A0+i*W;o+=`<path d="M${P(0,0)}${ray(a)}" fill="none" stroke="#8d1c30" stroke-width="2" stroke-linejoin="round"/>`}
  o+=`<ellipse cx="0" cy="${-DOME}" rx="3.4" ry="2.5" fill="#8d1c30"/><circle cx="-.9" cy="${-DOME-.7}" r="1" fill="#f08a94"/>`;
  o+=balls.filter(b=>b.y>=0).map(b=>b.s).join('');
  return o}
/* seven equal places, as on the game's own pie: six slices clockwise from the top, and the seventh place (just left of the top) always left empty */
function pieSVG(v,hi,th,spk){th=th||(k=>TH0[k]||[]);const C=100,R=88,r0=8,W=2*Math.PI/7,P=(r,a)=>`${(C+Math.cos(a)*r).toFixed(1)} ${(C+Math.sin(a)*r).toFixed(1)}`;
  let o=`<circle cx="${C}" cy="${C}" r="${R+8}" fill="#e9c27a" stroke="#b97a3a" stroke-width="5"/>`;
  {const g0=-Math.PI/2-W+.03,g1=-Math.PI/2-.03;o+=`<path d="M${C} ${C} L${P(R+4,g0)} A${R+4} ${R+4} 0 0 1 ${P(R+4,g1)}Z" fill="${spk?'#141a3a':'#fff8ea'}" stroke="#b97a3a" stroke-width="1.2" stroke-dasharray="3 3" ${spk?'class="ph-spkw"':''}/>`;
    if(spk)[[.25,-.3],[.42,.25],[.6,-.15],[.76,.3],[.9,0]].forEach(([f,da],j)=>{const an=(g0+g1)/2+da*W/2,x=C+Math.cos(an)*R*f,y=C+Math.sin(an)*R*f;o+=`<circle class="ph-star" style="animation-delay:${j*90}ms" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${j%2?1.7:2.4}" fill="#fff6d0"/>`})}
  PK.forEach(([k],i)=>{const x=cl((v[k]??0)/100),r=r0+x*(R-r0),a0=-Math.PI/2+i*W+.03,a1=a0+W-.06,on=hi==null||hi===i,am=(a0+a1)/2;
    o+=`<path d="M${C} ${C} L${P(r,a0)} A${r} ${r} 0 0 1 ${P(r,a1)}Z" fill="${SLC[i]}" opacity="${on?1:.35}"/>`;
    th(k).forEach(t=>{const rr=r0+t/100*(R-r0);o+=`<path d="M${P(rr,a0)} A${rr} ${rr} 0 0 1 ${P(rr,a1)}" fill="none" stroke="#5a3a22" stroke-width="${hi===i?2.2:1.4}" stroke-dasharray="4 3" opacity="${on?1:.5}"/>`;
      if(hi===i)o+=`<text x="${(C+Math.cos(am)*rr).toFixed(1)}" y="${(C+Math.sin(am)*rr+4).toFixed(1)}" text-anchor="middle" style="font:700 11px Nunito,sans-serif;fill:#fff;stroke:#5a3a22;stroke-width:3px;paint-order:stroke">${t}</text>`});
    {const inside=r>=40,ir=inside?Math.max(28,r*.62):r+13,sc=inside?1:.8;o+=`<g transform="translate(${P(ir,am).replace(' ',' ')}) scale(${sc})" style="fill:${inside?'#fff':SLC[i]};stroke:${inside?'#fff':SLC[i]};opacity:${on?1:.45}">${PICO[k]}</g>`}
    o+=`<text x="${(C+Math.cos(am)*(R+24)).toFixed(1)}" y="${(C+Math.sin(am)*(R+24)+7).toFixed(1)}" text-anchor="middle" style="font:700 ${hi===i?26:21}px Fredoka,Nunito,sans-serif;fill:${SLC[i]};stroke:#fff8ea;stroke-width:4px;paint-order:stroke;opacity:${on?1:.55}">${Math.round(v[k]??0)}</text>`});
  return`<svg viewBox="-34 -34 268 268" class="ph-pie" aria-hidden="true">${o}</svg>`}
const TH0={s:[30,60],h:[30,60],r:[30,60],p:[30,60],c:[30,60],f:[30,60]};
const LIFT={s:['f','h'],c:['f','p'],h:['p','f'],r:['f','h'],p:['h','r'],f:['r','h']};
const PN={s:'Security',h:'Health',r:'Relationships',p:'Purpose',c:'Freedom',f:'Fun'};
function capDef(k,n,x0,x1){const T=TH0[k]||[],up=x1>x0,cr=T.filter(t=>(x0<t)!==(x1<t));
  const L=LIFT[k]?LIFT[k].map(j=>PN[j]).join(' and '):'',hi=T[T.length-1],lo=T[0];
  if(cr.length&&L){const t=up?Math.max(...cr):Math.min(...cr);
    if(t===hi)return up?`${n} passed ${hi}. Now it lifts ${L} every turn.`:`${n} slipped below ${hi}. It no longer lifts ${L}.`;
    return up?`${n} climbed past ${lo}. It has stopped dragging down ${L}.`:`${n} fell below ${lo}. Now it drags down ${L} every turn.`}
  return Math.round(x0)===Math.round(x1)?`${n} held at ${Math.round(x1)}.`:`${n} ${up?'grew':'shrank'}, ${Math.round(x0)} to ${Math.round(x1)}.`}
async function pieBeat(el,a,b,rm,skip,opt={}){
  const th=k=>{const v=opt.th?opt.th(k):null;return Array.isArray(v)?v:(TH0[k]||[])};
  const moved=PK.map(([k,n],i)=>({k,n,i,d:(b[k]??0)-(a[k]??0),x0:a[k]??0,x1:b[k]??0})).map(m=>({...m,x:th(m.k).some(t=>(m.x0<t)!==(m.x1<t))?100:0})).sort((p,q)=>(q.x+Math.abs(q.d))-(p.x+Math.abs(p.d)));
  const box=document.createElement('div');box.className='ph-piebox';{/* v0.23: the close-up grows out of the pie on the windowsill */const sp=el.querySelector('.ph-sill');if(sp&&sp.getBoundingClientRect){const r=sp.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;box.style.setProperty('--dx',Math.round(r.left+r.width/2-vw/2)+'px');box.style.setProperty('--dy',Math.round(r.top+r.height/2-vh*.46)+'px')}}el.appendChild(box);
  const cap=document.createElement('div');cap.className='ph-piecap';el.appendChild(cap);
  const cur={...a};box.innerHTML=pieSVG(cur,null,th);await sleep(rm?300:700);
  for(const m of moved){if(skip.v)break;
    const oc=opt.caption?opt.caption(m.k,m.x0,m.x1):null;cap.textContent=oc!=null?oc:capDef(m.k,m.n,m.x0,m.x1);
    const big=m.x||Math.abs(m.d)>=3,ns=rm?1:Math.abs(m.d)>=1?14:6;
        for(let j=1;j<=ns;j++){const t=j/ns;cur[m.k]=m.x0+(m.x1-m.x0)*(1-(1-t)*(1-t));box.innerHTML=pieSVG(cur,m.i,th);await sleep(rm?0:50)}
    await sleep(rm?(big?900:500):(m.x?1500:big?1100:600));}
  if(!skip.v&&opt.flk&&opt.flk()){cap.textContent='';box.innerHTML=pieSVG(b,null,th,1);box.classList.add('ph-spk');await sleep(rm?300:1400);box.classList.remove('ph-spk')}
  box.innerHTML=pieSVG(b,null,th);cap.textContent='';await sleep(rm?100:500);
  box.classList.add('out');await sleep(rm?50:400);box.remove();cap.remove();
}
function bind(el){if(!el||el._phb)return;el._phb=1;el.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.ph-billy');if(!g)return;g.classList.add('belly');clearTimeout(g._t);g._t=setTimeout(()=>g.classList.remove('belly'),2400)})}

/* life reel: at the end of a life, the home plays from 18 to the last turn, one frame per turn,
   cross-fading, with the age and one line each. It ends by fading to night, then resolves so the
   game can go on to the grave, funeral and letter. frames=[{scene, age, line?}] (line defaults to
   the biggest change since the previous frame). opt.title shows over the night, e.g. "Ama Oduya, 370 to 441 AC". */
async function lifeReel(el,frames,opt={}){
  if(!frames||!frames.length)return;
  const rm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n=frames.length,hold=opt.hold||(rm?1400:Math.max(900,Math.min(1600,16000/n))),fade=rm?0:600;
  el.classList.add('ph-stage');el.style.position=el.style.position||'relative';el.style.overflow='hidden';
  if(!el.style.aspectRatio)el.style.aspectRatio='800/380';
  [...el.children].forEach(c=>{if(c.tagName.toLowerCase()==='svg'||/ph-(cap|reel|night)/.test(c.className))c.remove()});
  const skip={v:false};const sk=()=>{skip.v=true};el.addEventListener('click',sk,{once:true});
  const cap=document.createElement('div');cap.className='ph-reelcap';el.appendChild(cap);
  let prev=null,layer=null;
  for(let i=0;i<n;i++){
    // The game can redraw the scene while the reel plays (a click moves on): then the reel just stops.
    if(skip.v||cap.parentNode!==el)break;
    const f=frames[i],L=document.createElement('div');L.className='ph-reel';
    L.innerHTML=render(f.scene,{id:'lr'+i}).replace('<svg ','<svg class="ph-root" ');
    L.style.opacity=i?0:1;L.style.transition=`opacity ${fade}ms ease`;el.insertBefore(L,cap);
    L.getBoundingClientRect();setTimeout(()=>{L.style.opacity=1},20);
    let line=f.line;if(line==null&&prev){const d=diff(prev,f.scene),g=d.find(x=>x.at!=='sky')||d[0];line=g?g.text:''}
    cap.innerHTML=`<b>${f.age}</b>${line?`<span>${line}</span>`:''}`;
    await sleep(fade);if(layer)layer.remove();layer=L;prev=f.scene;
    await sleep(hold);
  }
  if(skip.v&&layer==null){}
  if(cap.parentNode!==el)return;
  if(skip.v){[...el.querySelectorAll('.ph-reel')].forEach(x=>x.remove());const L=document.createElement('div');L.className='ph-reel';L.innerHTML=render(frames[n-1].scene,{id:'lrz'}).replace('<svg ','<svg class="ph-root" ');el.insertBefore(L,cap)}
  cap.innerHTML='';
  const nt=document.createElement('div');nt.className='ph-night';nt.innerHTML=opt.title?`<span>${opt.title}</span>`:'';el.appendChild(nt);
  await sleep(rm?800:2600);el.removeEventListener('click',sk);
}
/* v0.25 the whole meeple, dressed as in the home scene, for small scenes elsewhere (the dog walk) */
const figure=(m,o={})=>{const h=hsh(m.name||m.fs||'me');return meeple(o.x||0,o.y||0,o.sc||1,{face:o.face||'',fit:o.fit||'casual',cs:CASUAL[h%8],h,col:o.col,grey:o.grey,stick:o.stick})};
root.PIEHome={_meeple:meeple,pie:sillPie,_car:car,_shop:shop,sceneState,render,bind,diff,play,lifeReel,CSS,fitOf,figure,emptying,version:'0.35'};
})();
