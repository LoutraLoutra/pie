// Later-life care check (29-later-life.js). Fails when:
//  - a fall is not followed by "Where shall I live?" in the same turn, or a card or moment breaks (undefined, NaN, over 120 words of prose);
//  - an option costs something other than what it says, the house is counted for care at home, or a year of care doesn't add up;
//  - the wrong ending shows: "The bed by the window" without a power of attorney, "A room with a number" with one;
//  - a story line says the meeple asked for something they never said, or tells of care they never had;
//  - too few or too many lives need care (about 1 in 3 who reach 75).
// Usage (repo root): node tools/care-check.js   (HTML= for another build)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let errs=0,done=0,N=0;const bad=new Map(),flag=(k,ex)=>{const b=bad.get(k)||{n:0,ex};b.n++;bad.set(k,b)};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(7);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const T=(name,body)=>{N++;try{const out=JSON.parse(dom.window.eval(`(()=>{const out=[],no=(k,x)=>out.push([k,String(x)]);
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent},near=(a,b)=>Math.abs(a-b)<=2;
 const said=(k,h)=>{const t=txt(h),n=t.split(/\\s+/).filter(Boolean).length;if(/undefined|NaN|null|\\[object/.test(t))no('a broken line',k+': '+t);if(n>120)no('over 120 words',k+': '+n+' words: '+t);return t};
 const WHERE=CARDS.find(c=>c.id==='where'),WISHC=CARDS.find(c=>c.id==='wish');
 const life=o=>{S=newGame({...S.su,gens:3});const F=S.fam.find(f=>f.human),m=F.m;S.cur=S.fam.indexOf(F);S.ch=11;for(const[k]of POTS)m[k]=0;for(const k in m.d)m.d[k]=0;
  Object.assign(m,{age:o.age||79,fs:o.fs||3,name:'Bartholomew',pend:[],cash:3e5,home:3e5,tmp:[],life:0,bud:null,pt:null,pet:null,pets:[],lpa:0,lpaW:null,rent:0,cost:9000,hist:{h:[50],r:[50],p:[50],f:[50]},friend:null},o.m||{});if(o.kid!==0){m.kids=[{name:'Christopher',fs:o.kfs||8,born:30,tie:60,tieN:1}]}else m.kids=[];
  if(o.pt)m.pt={on:true,name:'Alexandrina',fs:21,off:-1,bond:70,w:0,retd:1,pen:0};F.moq=[];F.work='stop';F.carePlan=null;F.ins={};F.cs=newCS(m);window.__auditLog=[];return[F,m]};
 const yr=F=>year(F,{cash:.0,idx:.0045,bond:0,infl:.02,debt:0,hy:1},null);
 ${body}
 return JSON.stringify(out)})()`));out.forEach(([k,x])=>flag(k,name+': '+x));done++}catch(e){errs++;console.log('EXC',name,e.stack.split('\n').slice(0,4).join(' | '))}};

T('the card follows the fall',`const[F,m]=life({});F.seenC={};BUMPS.find(b=>b&&b.id==='care').f(m,F);const id=drawCard(F);if(id!=='where')no('the fall is not followed by the card',id);
 WHERE.c[0].f(m,F);if(WHERE.due(m))no('the card comes twice','');F.seenC={};m.age=64;m.care=0;m.wish=null;if(drawCard(F)!=='wish')no('nobody asks what they would want','at 64');WISHC.c[3].f(m,F);if(WISHC.due(m))no('another day comes the same day','');m.age=69;if(!WISHC.due(m))no('another day never comes','')`);
T('every version of the cards reads well',`for(const kid of[0,1])for(const pt of[0,1])for(const own of[0,3e5])for(const w of[null,'bed','near','co'])for(const fs of[3,4]){const[F,m]=life({kid,pt,fs,m:{home:own}});if(w){m.wish=w;m.wishAt=64;m.wishW={n:'x'}}m.careDue=1;m.care=1;
 const show=(c,k)=>{const L=c.c.filter(o=>!o.ok||o.ok(m));if(L.length<2)no('a card with no choice',k);const t=said(k,c.x(m)+L.map(o=>' '+o.l+' '+(o.s||'')+' '+'').join(' '));c.c.forEach((o,i)=>{if(!o.ok||o.ok(m))if(/undefined|NaN/.test(cardPreview(F,c,i)))no('a broken preview',o.l)});return t};const t=show(WHERE,'where');
 if(!!w!==/On the envelope/.test(t)||(!w&&/asked for/.test(t)))no('the envelope says something nobody said',t);if(!kid&&/Move near/.test(t))no('moves near a child who does not exist',t);m.wish=null;show(WISHC,'wish');}`);
T('the bill is what the card says',`const L0=(()=>{const[F,m]=life({});return costs(m)})();
 for(const[i,fee]of[[0,homeFee(14)],[1,0],[2,homeFee(7)],[3,careFee()]]){const[F,m]=life({});const o=WHERE.c[i],s=o.s,h0=m.home;if(fee&&!s.includes(C(fee)))no('the card shows another price',s+' / '+C(fee));o.f(m,F);const base=costs(m)-m.tmp.reduce((a,t)=>a+t.a,0),bill=m.tmp.reduce((a,t)=>a+t.a,0);if(i<2&&!near(bill,fee))no('the bill is not the price on the card',C(bill)+' / '+C(fee));
  const n=nw(m),inc0=0;for(let y=0;y<4;y++)yr(F);const c=m.cp;if(c.yrs!==4||!near(c.full,4*fee))no('a year of care goes missing',c.yrs+' '+C(c.full));if(!near(c.pay+c.hearth,c.full))no('who paid does not add up',JSON.stringify(c));if(!near(c.inc+c.cf+c.sav+c.hs,c.pay))no('what the meeple paid does not add up',JSON.stringify(c));
  if(i<3&&(c.hs>0||c.owed>0))no('the house is counted for care at home',C(c.hs));if((window.__auditLog||[]).length)no('the year does not add up',JSON.stringify(window.__auditLog[0]));
  if(i===3&&!(costs(m)-bill<L0*.6))no('a care home resident still pays for food and rent',C(costs(m)-bill));if(cgCare(m))no('paying for care counts as giving it','')}`);
T('the means test',`const run=(o,at,set)=>{const[F,m]=life(o);if(set)set(F,m);careGo(F,m,at);for(let y=0;y<3;y++)yr(F);if((window.__auditLog||[]).length)no('the year does not add up',at+' '+JSON.stringify(window.__auditLog[0]));return[F,m,m.cp]};let F,m,c;
 [F,m,c]=run({m:{cash:5000}},'home');if(c.sav>1||c.hs>1)no('a poor meeple pays from savings or the house at home',JSON.stringify(c));if(!(c.hearth>c.full*.6))no('the Hearth does not help a poor meeple',JSON.stringify(c));
 [F,m,c]=run({m:{cash:5000}},'ch');if(!(c.hs>0)||m.home>=3e5)no('the house does not pay for the care home',JSON.stringify(c));if(!near(c.owed,c.hs+c.hint))no('the debt on the house is wrong',JSON.stringify(c));
 [F,m,c]=run({pt:1,m:{cash:5000}},'ch');if(c.hs>0)no('the house is counted while a partner lives there',C(c.hs));
 [F,m,c]=run({m:{cash:5000,home:0}},'ch');if(rentOf(m)>0)no('rent is still paid from a care home','');if(!c.hf||pipAmt(m,m.age,false)>0)no('Attendance Allowance is still paid when the Hearth pays the home','');if(m.d.card>1)no('Hearth-funded care leads to card debt',C(m.d.card));
 [F,m,c]=run({},'home');if(!(pipAmt(m,m.age,false)>0))no('no Attendance Allowance at home','');
 [F,m,c]=run({m:{cf:60000}},'home');if(!(c.cf>0))no('the care fund is never used','');[F,m,c]=run({m:{careIns:1}},'ch');if(c.pay>0||m.tmp.some(t=>t.a>0))no('insured care still costs','');
 [F,m,c]=run({m:{cash:2e6}},'home',F=>F.carePlan='ina');if(!(c.ina>0)||c.pay>0)no('the care annuity does not pay','');
 {const[F,m]=life({m:{care:1}});m.tmp=[{a:25000,y:2,k:'care'}];yr(F);yr(F);if(m.tmp.length||m.cp)no('an older save pays for care twice',JSON.stringify(m.tmp));careMo(F,m)}`);
T('both endings',`const seen={};for(let i=1;i<1500;i++){const w=[null,'bed','near','co'][i%4],lpa=(i>>2)%2,kid=(i>>3)%3?1:0,pt=(i>>4)%2,at=['home','near','fam','ch'][(i>>5)%4];if((at==='near'||at==='fam')&&!kid)continue;const[F,m]=life({age:84,fs:3+i%2,kid,pt,m:{rs:i*7919}});if(w){m.wish=w;m.wishAt=64}
 if(lpa){m.lpa=1;m.lpaW={who:kid?'kid':pt?'pt':'fr',name:kid?'Christopher':pt?'Alexandrina':lbNames(m).friend,at:66}}careGo(F,m,at);m.cp.from=79;m.cp.yrs=5;m.cp.full=5*careBase(at);const c0=means(m),r0=m.hist.r[0];m.dAge=84;const due=careEnd(F,m,84),E=m.eol,mo=careMo(F,m);if(at==='ch'){if(!mo||!E.ch)no('no care home moment','')}
 const all=[mo?said('moment '+(mo&&mo.title),mo.title+' '+mo.line+' '+mo.sub):'',said('death',selfDeathMo(m).sub||JSON.stringify(selfDeathMo(m))),said('page',careHTML(m,F)),m.kids[0]?said('funeral',wishSay(m.kids[0],'Mum','She')||'-'):''].join(' ');
 if(!w&&/envelope|once told me|Bartholomew had asked|wish was kept|promise kept/i.test(all))no('a wish nobody made',all);if(!mo)continue;seen[mo.title]=(seen[mo.title]||0)+1;
 if(!lpa&&/The bed by the window|The room next|the piano$/.test(mo.title))no('the good ending without a power of attorney',mo.title);if(lpa&&mo.title==='A room with a number')no('the court ending with a power of attorney','');
 if(mo.title==='A room with a number'&&(!near(E.cop,copFee())||!mo.sub.includes(C(copFee()))))no('the court cost on screen is not what is paid',C(E.cop));if(E.kept===true&&m.hist.r[0]!==r0+4)no('a promise kept changes nothing',m.hist.r[0]);
 if(!E.ch){if(!near(E.cf+E.sav+E.hearth+E.ins,E.full))no('the last years do not add up',JSON.stringify(E));if(!near(due,E.sav+E.cop))no('the bill at the end is wrong',C(due))}}
 for(const t of['A room with a number','The bed by the window','The room next to ours','The room with the piano','Four visits a day'])if(!seen[t])no('an ending never shows',t);
 {const[F,m]=life({age:84});m.dAge=84;careEnd(F,m,84);if(careMo(F,m)||!m.eol.none)no('care that was never there','')}`);
T('the diary knows about the care',`const all=(care,age)=>{const out=new Set();for(let i=0;i<3;i++)for(let n=0;n<40;n++){const[F,m]=life({age,m:{care}});F.rdU=[...out].map(t=>'h'+i+':'+t.slice(0,32));out.add(rdPick(F,m,RDP.h[i],'h'+i))}return[...out]};const c=all(1,88),h=all(0,88);if(c.some(t=>/Ran for the bus|Walked to|Fitter|up the hill|the walks/.test(t)))no('a meeple with carers writes about running or walking',c.join(' | '));if(c.length<6)no('too few diary lines left with care',c.length);if(!h.some(t=>/Ran for the bus/.test(t)))no('the check never sees the line it looks for',h.join(' | '))`);
T('how many need care',`const B=BUMPS.find(b=>b&&b.id==='care'),n=4000;let k=0;for(let i=0;i<n;i++)for(const a of[78,83])if(Math.random()<1-Math.pow(1-BYR.care({age:a}),5)){k++;break}const s=k/n;if(s<.27||s>.42)no('the share of lives that need care is off',Math.round(s*100)+'%')`);
for(const[k,b]of bad)console.log(`${b.n} x bad care: ${k} | e.g. ${b.ex}`);
console.log('games',done,'/',N,'errors',errs);process.exitCode=done===N&&!errs&&!bad.size?0:1;
