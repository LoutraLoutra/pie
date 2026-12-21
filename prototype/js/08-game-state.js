/* PIE game script: game-state. 
   All game files share one global scope. Files 00-19 hold only functions and plain data, so their order does not matter;
   99-boot.js holds every statement that runs while the page loads, in its original order, and must load last. */

function newGame(setup){const seed=setup&&setup.so?soSeed(setup.so):1+Math.floor(Math.random()*2147483000),o={rs:seed};
const su=setup||{humans:['You'],bots:['sam','hal','cass','sita'],gens:3,mode:'Balanced',secret:false,depth:'full',hard:false,same:true,diff:'normal'};
const fam=[...su.humans.map((n,i)=>family('h'+i,o,true,n||('Player '+(i+1)),HUMCOL[i])),...su.bots.map(id=>family(id,o,false))];
/* v71.56 setting off: the player's choices (the recipe card) make the meeple */if(su.so)fam.forEach(f=>{if(f.human)applySO(f.m,su.so)});if(su.same&&fam.length>1){const base=fam[0].m;fam.slice(1).forEach(f=>{f.m=JSON.parse(JSON.stringify(base))})}if(su.solo)fam.forEach(f=>{if(f.human)f.m.solo=su.solo==='on'});
su.diff=su.diff||(su.hard?'hard':'normal');su.hard=su.diff==='hard';fam.forEach(f=>{const m=f.m;if(su.diff==='easy'){addA(m,'cash',8000);m.d.card=0;m.d.student=0;m.lv.h=Math.min(90,m.lv.h+8);m.lv.r=Math.min(90,m.lv.r+8);m.start='A comfortable start: ◕8,000 of family savings'}else if(su.diff==='hard'){m.d.card+=3000;m.cost+=1500;m.lv.r=Math.max(15,m.lv.r-10);m.lv.h=Math.max(15,m.lv.h-6);m.scar=6;m.start='A hard start: grew up poor, ◕3,000 on a card, and sends money home'}});
const W0=genWorld(seed^0x5f3759);{const so={rs:seed^0x2a2a2a},P=DRIFT[su.pull||'real'].sh;W0.forEach((w,c)=>{const a=Math.min(2,Math.floor(c/CPA));w.sh=[];for(const k of['climate','unrest','wait','reform'])if(rn(so)<P[k][a])w.sh.push(k);w.shn=Math.floor(rn(so)*3)})}
return{v:3,seed,rs:o.rs,W:W0,ch:0,y:0,su,gens:su.gens,phase:'setup',mode:su.mode,secret:su.secret,depth:su.depth,fam,cur:0,q:[],log:[],seen:{},hand:null,fast:false,skip:false}}
const ME=()=>S.fam[S.cur];
const humans=()=>S.fam.filter(f=>f.human);
const many=()=>humans().length>1;
const stage=a=>a<28?'L':a<48?'B':a<58?'P':a<68?'S':'F';
const STN={L:'Launch',B:'Build',P:'Peak',S:'Shift',F:'Freedom'};
function log(F,t){if(!F.human)return;S.log.unshift({w:F.name,c:F.col,a:F.m.age,n:F.m.name,t});if(S.log.length>120)S.log.length=120}
/* ---------- computer players ---------- */
function autoPlan(F){const m=F.m,dt=m.d.card+m.d.car>0,ok=m.cash>=costs(m)*.5,old=m.age>=48;
const P={sita:{safeM:6,fun:20,debt:dt?35:0,skill:m.age<48?10:0,idx:40,bond:m.age>=58?15:0,shel:m.age<48?10:0,heir:old?8:0},
sam:{safeM:1,fun:65,debt:dt?10:0,skill:5,idx:10},
cass:{safeM:24,fun:15,safe:5,debt:dt?30:0,skill:10,bond:30,idx:5,heir:old?5:0},
hal:{safeM:0,fun:30,debt:dt?8:0,skill:5,idx:5,stock:25,hype:30}}[F.id];
F.plan={...BLANK,...P};const r=ratio(m);
F.work=m.age>=68?'stop':F.id==='sita'?(r>=1.25&&m.age>=38?'stop':'steady'):F.id==='cass'?(m.age>=58&&r>=1?'stop':'steady'):F.id==='hal'?(m.age<48?'hustle':'steady'):'steady';
const base={sita:{h:1,r:1,f:1,l:1},sam:{h:1,r:1,f:2,l:0},cass:{h:1,r:1,f:0,l:2},hal:{h:0,r:1,f:2,l:1}}[F.id],k=WM[F.work].pips/4;
F.pips={};for(const p in base)F.pips[p]=Math.round(base[p]*k);F.pen=F.id==='sita'||F.id==='cass';F.penX=F.pen?{match:1}:{};F.ssac=F.id==='cass'||F.id==='sita';F.gaid=1;F.ins={big:F.id==='sita'||F.id==='cass',gad:false,life:S.gens>1&&(F.id==='sita'||F.id==='cass')&&m.kids.length>0&&m.age<60,ip:(F.id==='cass'||F.id==='sita')&&m.age<60};{const b=budget(F),tight=b.In<b.Out*1.03||m.d.card>3000;if(F.id!=='sam'||m.d.card>10000){m.bud=tight?{food:-1,bills:-1,move:-1,small:-1}:F.id==='sam'?{food:1,bills:0,move:1,small:1}:{};if(tight){F.life='trim';if(F.id!=='sam')F.acts={}}else if(F.life==='trim')F.life='hold'}else m.bud={food:1,bills:0,move:1,small:1}}
const age=m.age,nk=m.kids.length,kp={sam:[24,27],sita:[26,31],cass:[30,34],hal:[]}[F.id],D={},last=act()>=S.gens-1;
if(nk<kp.length&&age>=kp[nk]&&age<45){const b=budget(F),pt=m.pt&&m.pt.on;if((pt&&(b.In-b.Out>3000||liquid(m)>25000))||(!nk&&age>=38))D.baby=1}
if(!m.pet&&((F.id==='sam'&&age>=28&&age<70)||(F.id==='cass'&&age>=48&&age<70)))D.pet=F.id==='sam'?'dog':'cat';
if(F.id==='cass'&&m.age>=68&&!m.ann&&m.shel>50000)D.ann=1;if((F.id==='cass'||F.id==='sita')&&!m.will&&m.age>=35)D.wills=1;if(F.id==='cass'&&m.home>0&&(m.boilAge||0)>=12)D.boil=1;if(age>=63&&age<68){if(F.id==='cass'&&!m.careIns&&m.lv.h>=40&&liquid(m)>carePrem(m)*3)D.care='ins';if(F.id==='sita'&&m.cf<1&&liquid(m)>careFee()*4)D.cf=Math.round(careFee()/1000)*1000}
if(!last&&heirOf(m)&&age>=58){const l=liquid(m);if(F.id==='sita'&&l>400000)D.gift=100000;if(F.id==='cass'&&l>300000)D.gift=50000}
if(F.id==='sita'&&m.grand&&m.gk<1&&liquid(m)>80000)D.gk=50000;{const gp=street(F)-(F.show||0);if(m.age>=22&&m.age<70&&((F.id==='sam'&&m.age%10<5&&(F.show||0)<6)||(gp>=.5&&((F.id==='hal'&&rn(m)<.5)||(F.id==='cass'&&rn(m)<.15)||(F.id==='sita'&&rn(m)<.1)))))D.show=1}/* v71.59 (Loutra 21 Dec): the family bots sometimes go to university, as about 4 in 10 school leavers do, each in character, so they meet student finance and the Kilnbury Plan choice too */if(m.age<=19&&!m.grad&&!m.studying&&!m.botUni&&F.work!=='stop'&&!(m.study>0)){m.botUni=1;const UO=uniO(F),ord=F.id==='sam'?['lo','mid','hi']:['hi','mid','lo'],g=ord.find(x=>UO[x]),p={sita:.55,cass:.5,hal:.4,sam:.25}[F.id]??.4;if(g&&rn(m)<p)D.study=g}if(canUp(F,m))D.job='up';if(!m.home&&(m.age>=28||m.depGift>1)&&m.age<60&&F.id!=='hal'){const fam=m.kids.length&&F.id!=='sam',v=hpr(m,fam?330000:200000);if(liquid(m)>=v*.13+costs(m)*.25&&v-Math.min(v*.95,liquid(m)-costs(m)*.25-v*.03)<=lendCap(m,F))D.home=fam?'family':'starter'}if(valveOn(m)&&!D.home){const cc=consCap(m,F);D.cons=cc>=m.d.card*.6?'mort':'sell'}F.dec=D;
if(!(m.pt&&m.pt.on)&&m.age>=24&&m.age<45&&F.id!=='hal')D.date=1;if(m.ptC&&!(m.pt&&m.pt.on))D.ptc='in';if(m.pt&&m.pt.on&&!m.pt.mar&&(F.id==='sita'||F.id==='cass')&&m.age-(m.pt.met||m.age)>=5&&m.pt.bond>=50)D.marry=1;F.life={sita:'hold',cass:'hold',sam:'grow',hal:'grow'}[F.id];F.acts={sita:{gym:1,host:1,frugal:1,vol:age>=58?1:0},sam:{travel:1,trips:1},cass:{cook:1,frugal:1},hal:{gig:age<48?1:0,travel:1}}[F.id];F.plan.heir=last?0:F.plan.heir}
/* v61 (Loutra 16 Dec): children have needs by age, up to five memories in their own words, and leanings that light up a values mode at the handover. School at 4 and 11, parenting moments, and money moments (tax traps, a raise, betting). */
const FofM=m=>S.fam&&S.fam.find(f=>f.m===m);
const KST=[[0,5,'time',['calm']],[6,12,'seen',['friends','passion']],[13,17,'room',['belong','fair','money']],[18,25,'start',['respect']]];
const KN={
time:{y:'Bathtime was ours. {P} did all the voices.',n:'I used to wait up for {p}. I usually fell asleep first.',rem:'the bathtimes',so:'all the late nights at work'},
calm:{y:'Ours was a quiet house. I didn\'t know that was rare.',n:'I learned to read faces when the post came.',rem:'the slow Sunday mornings',so:'the worried years'},
seen:{y:'{P} came to everything. I always looked for {p} first.',n:'I used to save things up to tell {p}. Then I stopped.',rem:'every match and every play',so:'the matches I missed'},
friends:{y:'I had the same best friend from seven to seventeen.',n:'I had to start again, in a new playground.',rem:'the noise of their friends in the kitchen',so:'taking them away from their friends'},
passion:{y:'{P} found the money for lessons. I never forgot that.',n:'I wanted lessons. I knew not to ask.',rem:'the first concert',so:'the lessons we never had'},
room:{y:'{P} let me get things wrong on my own.',n:'{P} always knew best. Maybe that was true.',rem:'the day they stopped needing me to check',so:'not trusting them sooner'},
belong:{y:'I always knew where I fitted.',n:'I never quite knew where I fitted.',rem:'how they fitted in, everywhere',so:'all the new starts'},
fair:{y:'We were treated fairly. I checked.',n:'It was never quite even between us. I noticed.',rem:'how they looked out for each other',so:'not sharing it out evenly'},
money:{y:'Money was something we talked about, not something we feared.',n:'Money was the thing nobody talked about.',rem:'the kitchen-table money talks',so:'the money worries they overheard'},
start:{y:'{P} helped me start. I hope I can do the same.',n:'I started from scratch. I was proud of that, mostly.',rem:'helping them start out',so:'not having more to give them'},
respect:{y:'{P} let me choose. That is why it worked.',n:'I did what {p} wanted, for a while.',rem:'the day they chose their own road',so:'pushing too hard'}};
const kTxt=(t,who)=>t.replace(/\{P\}/g,who).replace(/\{p\}/g,who==='You'?'you':who);
function kNeeds(m,k){const a=kidAge(m,k),st=KST.find(s=>a>=s[0]&&a<=s[1]);if(!st)return[];const alt=st[3];return[st[2],alt[nHash(k.fs>>>0,st[0])%alt.length]]}
function kMem(k,t,w,n,ok){seenF('kids');(k.mem??=[]).push({t,w:w||1,n,ok});while(k.mem.length>5){let j=0;k.mem.forEach((x,i)=>{if(x.w<k.mem[j].w)j=i});k.mem.splice(j,1)}}
const kMemTop=k=>(k.mem||[]).reduce((b,x)=>!b||x.w>=b.w?x:b,null);
function kTie(m,k,d,n,w){if(!k)return;const N=k.tieN||1,hit=n&&kNeeds(m,k).includes(n);k.tie=(k.tie??60*N)+d*(hit?1.6:1)*(w||1)*N}
const kLean=(k,s,v)=>{(k.lean??={})[s]=(k.lean[s]||0)+(v||1)};
function kMet(F,k,n){const m=F.m,p=F.pips||{},mv=k.mvAt!=null&&k.mvAt>=m.age-5&&!k.mvSoft,calm=m.d.card<Math.max(3000,costs(m)*.15)&&!(m.bkAge>=m.age-5)&&!m.relief;
switch(n){case'time':return F.work!=='hustle'&&(p.r||0)>=1;case'calm':case'money':return calm;case'seen':return(p.r||0)>=2||(k.proms||[]).some(x=>x.kept);case'friends':return!mv;case'passion':return!!k.tal||(p.f||0)>=2;case'room':case'respect':return!k.push;case'belong':return!mv&&!k.bul;case'fair':return!k.unfair;case'start':return!!k.help||kidHelp(m)>0}return true}
/* each turn: needs met (0-2) scale the closeness gain; leanings grow from what the child lives through; one memory per age stage */
function kTurn(F,k){const m=F.m,a=kidAge(m,k);if(a<0)return 1;const st=KST.find(s=>a>=s[0]&&a<=s[1]);if(!st)return 1;let hit=0;kNeeds(m,k).forEach(n=>{if(kMet(F,k,n))hit++});
if(a<13&&!kMet(F,k,'time'))kLean(k,'r');if(!kMet(F,k,'calm'))kLean(k,'w');if(k.push)kLean(k,'p',.5);if(((F.pips||{}).f||0)>=2&&F.work!=='hustle')kLean(k,'f');if(m.lv.h<35||(m.hd||0)>=4)kLean(k,'h');if(m.lv.p>=65&&F.work!=='stop'&&m.age<68)kLean(k,'p',.5);
(k.mst??={});if(!k.mst[st[0]]&&a>=Math.min(st[1],st[0]+3)){k.mst[st[0]]=1;const ok=kMet(F,k,st[2]);kMem(k,KN[st[2]][ok?'y':'n'],1,st[2],ok)}return hit}
const LEANW={w:'a calm money life',pi:'money that works while they sleep',h:'to look after their health',r:'people around them, always',p:'work that means something',f:'more joy than they had'};
function kLeanH(kid,h,row){if(!kid||!kid.lean)return;const e=Object.entries(kid.lean).sort((a,b)=>b[1]-a[1])[0];if(!e||e[1]<1.5)return;h.lean=e[0];if(h.lv&&h.lv[e[0]]!=null)h.lv[e[0]]+=3;row.leanL=`${kid.name} grew up wanting ${LEANW[e[0]]}.`;h.leanL=row.leanL;h.mem=kid.mem}
function kMemS(k,par){const x=kMemTop(k);return x?kTxt(x.t,par):''}
/* moves land on the children */
function kMoved(m,up){m.kmv=m.age;m.kids.forEach(k=>{const a=kidAge(m,k);if(a<0||a>16)return;if(a<5){if(up==='garden')kMem(k,'The day we got the garden. I ran round it twice.',1,'friends',true);return}if(up==='garden'&&(a<11||k.bul)){kMem(k,'The day we got the garden. I ran round it twice.',2,'friends',true);return}k.mvAt=m.age;k.mvSoft=0})}
const kOf=(m,lo,hi,f)=>m.kids.find(k=>{const a=kidAge(m,k);return a>=lo&&a<=hi&&(!f||!k[f])});
const kmvKid=m=>m.kmv!=null&&m.kmv>=m.age-5&&m.kmvSeen!==m.kmv?m.kids.find(k=>k.mvAt===m.kmv):null;
const SCHF=22000;
function schPriv(m,lv){const s0=lv===1?4:11;m.kids.forEach(k=>{const a=kidAge(m,k),y=7-Math.max(0,a-s0);if(a>=0&&y>0)m.tmp.push({a:SCHF,y,k:'school',d:Math.max(0,s0-a)})});m.school=1}
function catchMove(F){const m=F.m;let t;if(m.home>0){const ex=Math.round(m.home*.12/1000)*1000;m.home+=ex;m.d.mort+=ex;if(m.basis&&m.basis.home!=null)m.basis.home+=ex;const fee=Math.round((3000+ex*.05)/100)*100;t=`A smaller house in a better postcode: ◕${ex.toLocaleString('en-GB')} more on the mortgage, and ${pay(F,fee)} in moving costs.`}else{const ex=Math.round((m.rent||6000)*.12);m.rent=(m.rent||0)+ex;m.cost+=ex;t=`Rent ◕${ex.toLocaleString('en-GB')} a year higher, closer to the good school. Moving cost ${pay(F,2500)}.`}kMoved(m);return t}
const schC=(lv)=>[
 {l:'The local school',s:'Free. Friends from the street come too. Results depend most on the child and home.',tip:'UK studies: once family background is taken into account, most of the gap between schools disappears.',tag:'safe',f:(m)=>{m['sch'+lv]='local';seenF('school');return'An ordinary start, on foot.'}},
 {l:'Move near a top school',s:'Slightly better exam odds. Homes near the best schools cost about 12% more, plus moving costs',tip:'UK studies: homes near top-rated schools cost about 8 to 12% more; the school itself adds a little to results.',tag:'smart',f:(m,F)=>{m['sch'+lv]='catch';seenF('school');m.kids.forEach(k=>{k.gs=1});return catchMove(F)}},
 {l:'The faith school',s:'Free, but it wants years of Sundays first. People ▲, Fun ▼',tag:'family',f:(m,F)=>{m['sch'+lv]='faith';fx(F,'Sundays',{r:3,f:-3});seenF('school');return'Sunday mornings at the chapel, for the place.'}},
 {l:'Private',s:`Better exam odds and more doors open, at a high price: about ◕${SCHF.toLocaleString('en-GB')} a year per child`,tip:'UK studies: privately schooled pupils are more likely to go to university and a top course, and earn a few per cent more, even after family background.',tag:'fun',f:(m)=>{if(m.relief||(m.bkAge&&m.bkAge>=m.age-6)||liquid(m)+wage(m)*.6<SCHF){m['sch'+lv]='local';seenF('school');return'The bursar looked at the numbers, kindly, and suggested the local school.'}m['sch'+lv]='priv';schPriv(m,lv);m.kids.forEach(k=>{k.gs=1});seenF('school');return`Blazers, and a bill of ◕${SCHF.toLocaleString('en-GB')} a year for each child.`}}];
const kO=(m,lo,hi,f)=>{const k=kOf(m,lo,hi,f);if(k)m._kc=k;return k||(m.kids.includes(m._kc)?m._kc:m.kids[0])};
function kPath(m,F,p,top){const k=kO(m,16,18,'path'),w=nHash(k.fs>>>0,17)%3===0?'appr':'uni';k.path=p;if(top)k.help=1;if(p!==w){k.push=1;kTie(m,k,-4,'respect');kMem(k,p==='uni'?'I did the course {P} wanted. I switched in the second year.':'{P} talked me out of university. I still wonder.',2,'respect',false)}else{kTie(m,k,3,'respect');kMem(k,KN.respect.y,2,'respect',true)}seenF('kuni');return top?'Paid '+pay(F,12000)+' towards living costs over three years.':p==='appr'?'An apprentice, earning from day one.':'Loans, and Saturday shifts at the bakery.'}
/* tax traps: salary sacrifice to stay under ◕60k (with children) or ◕100k */
const ssLine=(m,g,nyk)=>g>100000?100000:nyk>0&&g>60000?60000:0;
/* v70.49 (Loutra): when pay rises, Frugal, Normal and Comfortable hold their standard of living by default; Lavish lets it grow. Bots keep their own settings. */
function lifeDef(F){if(F.life)return F.life;if(!F.human)return'grow';const b=F.m.bud||{};return BUD.every(([k])=>(b[k]||0)>=2)?'grow':'hold'}

/* v61 tax traps: shown plainly, with one tickbox each to escape them */
function taxHTML(F){const m=F.m;if(m.age>=68||F.work==='stop')return'';const g0=cgPay(m,wage(m)*wkInc(F,m)*m.chMult),g=g0-g0*penRate(F,m),nyk=m.kids.filter(k=>kidAge(m,k)>=0&&kidAge(m,k)<18).length,u4=m.kids.filter(k=>{const a=kidAge(m,k);return a>=0&&a<4}).length,L=ssLine(m,g,nyk);if(!L&&!(F.ssac&&g>60000))return'';seenF('taxtrap');
const kr=Math.round(keepRate(m,g,nyk)*1000),sac=L?Math.min(g-L,60000):0,gS=F.ssac&&L?g-sac:g,kr2=Math.round(keepRate(m,gS,nyk)*1000),out=[];
if(L)out.push(`<p class="${kr<500?'neg':''}" data-tip="${esc(`**Where the Tithe bites**\nBetween ◕60,000 and ◕80,000, the Child Allowance is clawed back.\nBetween ◕100,000 and ◕125,140, the tax-free allowance is taken away, ◕1 for every ◕2.${u4?'\nFree childcare hours stop above ◕100,000.':''}\nPay swapped into your pension doesn't count.`)}">Of your next ◕1,000 of pay, you keep about ◕${(F.ssac?kr2:kr).toLocaleString('en-GB')}.</p>`);
if(L&&u4&&g>100000)out.push(`<p class="neg">Above ◕100,000, free childcare hours stop: about ◕7,000 a year for each child under 4.</p>`);
if(L||F.ssac)out.push(`<label class="row"><span><input type="checkbox" data-tk="ssac" ${F.ssac?'checked':''}> <b>Swap pay for pension</b>${L?`: about ◕${(Math.round(sac/100)*100).toLocaleString('en-GB')} of your ◕${(Math.round(g/100)*100).toLocaleString('en-GB')} pay a year (after your usual pension), to bring it under ◕${L.toLocaleString('en-GB')}`:''}</span></label>`);
/* v71.51: Giver's Lift moved to the giving row */
return`<div class="taxt">${out.join('')}</div>`}

function drawCard(F){const m=F.m,st=stage(m.age);{const du=CARDS.find(c=>c.due&&(F.seenC[c.id]||0)<(c.max||1)&&c.due(m));if(du){F.seenC[du.id]=(F.seenC[du.id]||0)+1;return du.id}}const pool=CARDS.filter(c=>c.st.includes(st)&&(!c.ok||c.ok(m))&&(F.seenC[c.id]||0)<(c.max||(c.ty==='Milestone'?1:2)));
if(!pool.length)return null;const wt=c=>(c.id==='partner'&&soloOf(m)?.5:1)*wt0(c),wt0=c=>c.ty==='Temptation'?(F.auto?.35:1)*(m.windfall?2:1):c.ty==='Opportunity'?(m.network?1.8:1):c.ty==='Disaster'?.4:c.ty==='Milestone'?1.6:c.ty==='Hard choice'?1.8:c.ty==='Family'?1.5:1;
let u=rn(m)*pool.reduce((a,c)=>a+wt(c),0);for(const c of pool){u-=wt(c);if(u<=0){F.seenC[c.id]=(F.seenC[c.id]||0)+1;return c.id}}return pool[0].id}
function autoChoose(F,id){const c=CARDS.find(x=>x.id===id),L=BOTS[F.id].likes;let ch=c.c[0];for(const t of L){const f=c.c.find(x=>x.tag===t&&(!x.ok||x.ok(F.m)));if(f){ch=f;break}}ch.f(F.m,F);for(const k in F.m.lv)F.m.lv[k]=clamp(F.m.lv[k],0,100);F.trig=[]}
/* ---------- the year ---------- */
function newCS(m){return{reg0:m.reg,job0:m.job,ptN0:m.pt&&m.pt.on?m.pt.name:'',kids0:m.kids.length,home0:m.home>0,life0:m.life||0,mort0:m.d.mort,age0:m.age,fs0:m.fs,mins:0,hr:0,j0:Object.fromEntries([...POTS.map(p=>[p[0],m[p[0]]]),...['card','car','student','mort'].map(k=>['d_'+k,m.d[k]])]),cost0:costs(m),drawn:0,sl:0,slOff:0,look0:look(m),ben:0,itax:0,wpen:0,relief:0,lost:0,bump:0,ev:[],cfx:[],gift:0,give:0,acts:0,lv0:{...m.lv},w0:nw(m),r0:ratio(m),e0:Math.max(0,engPay(m)/Math.max(1,costs(m))),sp0:slicePts(m),inc:0,cost:0,int:0,fun:0,inv:0,gain:0,tax:0,fees:0,infl:0,sold:0,crashSold:0,card:0,pen:0,prem:0,claim:0,skill:0,hustle:0,nw0:nw(m),wage0:wage(m),debt0:debtT(m),card0:m.d.card}}
function spMoment(F){const m=F.m;if(m.spGot||!F.human)return;const a=spA(m);{const[amt0,ag0]=DR_('sp');if(!(a>0)&&amt0!=='mt'&&ag0>m.age){if(!m.spWait&&m.age>=68){m.spWait=1;const o=(m.anc||[])[0];addMo(m,{k:'spen',pics:[moFace(m.fs,m.age)],title:'Not yet',line:`A letter from the Hearth: ${m.name}'s pension now starts at ${ag0}.`,sub:`${o?o.name:'Gran'} got theirs at 68. ${m.name} will need to live on savings until then.`})}return}}if(!(a>0)&&m.age>=spaOf(m)&&m.niQ!=null&&m.niQ<NIMIN&&DR_('sp')[0]!=='mt'){if(!m.niNone){m.niNone=1;addMo(m,{k:'spen',pics:[moFace(m.fs,m.age)],title:'No Hearth Pension',line:`A letter from the Hearth: ${m.name} has ${m.niQ} qualifying year${m.niQ===1?'':'s'}, and the Hearth Pension needs at least ${NIMIN}.`,sub:'Years of work over the lower limit count, and so do years on Relief, caring, or raising a young child. The rest are gaps.'})}return}if(!(a>0)&&!(m.age>=68&&DR_('sp')[0]==='mt'))return;if(m.age<68)return;m.spGot=m.age;const D0=(DRIFT[S.su.pull||'real']||DRIFT.real).sp[0],[amt,ag]=DR_('sp'),old=(m.anc||[])[0],g=old?old.name:'Gran',mt=amt==='mt',cv=Math.round(a/Math.max(1,costs(m))*100);
const then=act()>0?(mt?`${g} got theirs at ${D0[1]}, whatever they had saved.`:ag>D0[1]||amt<D0[0]?`${g} got theirs at ${D0[1]}${amt<D0[0]?', and more of it':''}.`:''):'';
addMo(m,{k:'spen',pics:[moFace(m.fs,m.age)],title:mt&&!(a>0)?'No Hearth Pension':'The first Hearth Pension',line:mt&&!(a>0)?`The letter says ${m.name} has too much saved to qualify. Not yet, anyway.`:`A letter from the Hearth: ${C(a)} a year, every year, for as long as ${m.name} lives.`,sub:[mt?'The Hearth Pension is means-tested now: it only goes to those with little saved.':`It covers about ${cv}% of ${m.name}'s living costs.`+(m.niQ!=null&&m.niQ<NIFULL?` It is ${m.niQ} 35ths of the full pension: ${m.name} had ${m.niQ} qualifying years, and the full amount needs ${NIFULL}.`:''),then].filter(Boolean).join(' ')})}
