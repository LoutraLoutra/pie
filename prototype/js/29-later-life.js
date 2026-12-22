/* PIE game script: later-life care (round 1). Two cards and one engine:
   "What would you want?" (60 to 76): m.wish = 'bed' (my own bed), 'near' (close to family) or 'co' (company), m.wishW = who keeps the envelope, m.wishAt = age.
   "Where shall I live?" (the same turn as the fall that starts care): m.cp = {at:'home'|'fam'|'near'|'ch', from: age, yrs, full, pay, ...}.
   m.care=1 stays the one flag for "needs care" (Attendance Allowance reads it too). Saves from before this have m.care without m.cp and keep the bill they already had.
   careYear() charges each year of care through costs(), so the plan, the recap and the audit all read the same bill. careEnd() is round-the-clock care near the end,
   and the only place where a power of attorney decides who chooses. Rules: England's means test for care homes and for care at home (GOV.UK 2026/27). */

/* hours of paid help a week: when care starts, and round the clock near the end (four visits a day). Family does the rest */
const CARE_H={home:14,near:7,fam:0},CARE_END={home:28,near:14,fam:14};
const homeFee=h=>Math.round(UK.homeH*h*52*DR_('care')/1000)*1000;
const careBase=at=>at==='ch'?careFee():homeFee(CARE_H[at]||0),careTop=at=>at==='ch'?careFee():homeFee(CARE_END[at]||0);
const chOn=m=>!!(m.cp&&m.cp.at==='ch'),careG=()=>Math.pow(1.25,act()),copFee=()=>Math.round(UK.cop*careG());
/* in a care home the fee covers food, heat and rent, so what is left is a little spending money and the upkeep of a house still owned; a partner at home still needs about two thirds of what two spent */
const chLive=(m,L)=>{const up=m.home>0?Math.round(m.home*.006):0;return up+(m.pt&&m.pt.on?Math.max(UK.cPx*careG(),.67*(L-up)):Math.min(L,UK.cPx*careG()))};
const careKid=m=>m.kids.filter(k=>kidAge(m,k)>=25&&!k.dead&&!k.gone).sort((a,b)=>(b.tie??60)/(b.tieN||1)-(a.tie??60)/(a.tieN||1))[0]||null;
/* who keeps the envelope, and who speaks for the meeple when nobody is named in a power of attorney */
function careWho(m){const k=careKid(m);if(k)return{n:k.name,fs:k.fs,age:kidAge(m,k),rel:'kid',s:fem(k)?'She':'He'};const P=ptOn(m);if(P)return{n:P.name,fs:P.fs,age:m.age+(P.off||0),rel:'pt',s:fem(P)?'She':'He'};return{n:lbNames(m).friend,fs:(m.fs*7+1)>>>0,age:m.age,rel:'fr',s:'They'}}
function careBy(m){const W=lpaOK(m)&&m.lpaW;if(!W)return careWho(m);const k=W.who==='kid'&&m.kids.find(x=>x.name===W.name);if(k)return{n:k.name,fs:k.fs,age:kidAge(m,k),rel:'kid',s:fem(k)?'She':'He'};const P=ptOn(m);if(W.who==='pt'&&P)return{n:P.name,fs:P.fs,age:m.age+(P.off||0),rel:'pt',s:fem(P)?'She':'He'};return{n:W.name,fs:(m.fs*7+1)>>>0,age:m.age,rel:'fr',s:'They'}}
const WISH={bed:['My own bed, and the garden','At home, for as long as I can.'],near:["Near you, if you'll have me",'Being close matters more than the house.'],co:['Somewhere with company','A good care home, with a piano and a view.']};
/* does living at `at` honour the wish? "My own bed" is any home of the meeple's own, or a home shared with the one who cares */
const wishFits=(w,at)=>w==='bed'?at!=='ch':w==='near'?at==='near'||at==='fam':w==='co'?at==='ch':false;

/* what one year of care costs this meeple. res: care-home rules (the home counts, unless a partner lives there or in the first 12 weeks). At home the house never counts, and income is only asked for above a protected minimum */
function careSum(F,m,fee,res,y1){const g=careG(),UL=UK.cHi*g,LL=UK.cLo*g,liq=means(m),eq=res&&!(m.pt&&m.pt.on)?Math.max(0,m.home-m.d.mort):0,cap=liq+eq,dis=res&&y1&&eq>0&&liq<UL?fee*12/52:0,
 tar=Math.round(52*Math.max(0,Math.min(cap,UL)-LL)/250),c=Math.min(fee-dis,Math.max(0,cap-UL)+tar),I=spA(m)+dbNow(m,Math.max(m.age,68))+(m.ann||0),keep=res?UK.cPx*g:UK.mig*g+rentOf(m),
 inc=Math.min(Math.max(0,I-incomeTax(I)-keep),fee-dis-c),hs=eq>0?Math.min(eq,F.carePlan==='home'?c:Math.max(0,c-Math.max(0,liq-UL)-tar)):0;
 return{fee,dis,c,inc,hs,pay:c+inc,hearth:fee-c-inc}}
/* the bill sits in m.tmp like any other passing cost, marked cp:1 (and fee:1, so paying for care never counts as giving it) */
function careBill(m,a){let t=m.tmp.find(x=>x.cp);if(!t)m.tmp.push(t={a:0,y:99,k:'care',fee:1,cp:1});t.a=a;t.y=99}
const careFree=m=>!!(m.careIns||m.cp.ina);
function careGo(F,m,at){m.care=1;m.careDue=0;const c=m.cp={at,from:m.age,yrs:0,full:0,pay:0,inc:0,cf:0,sav:0,hs:0,hint:0,hearth:0,owed:0,ina:0},fee=careBase(at);
 /* an immediate needs annuity can only be bought now, when care starts */
 if(F.carePlan==='ina'&&!m.careIns&&fee>0){const p=careIna(m,fee,m.age);if(means(m)>p+UK.cHi*careG()){pay(F,p);c.ina=p;(F.cs.ev??=[]).push(`${m.name} paid ${C(p)} for a care annuity. It pays the carers for life.`)}}
 careBill(m,careFree(m)?0:(x=>x.pay-x.hs)(careSum(F,m,fee,at==='ch',true)));return c}
/* expected years left from this meeple's own life table */
const yrsLeft=(m,a)=>{let s=1,t=.5;for(let i=a;i<112;i++){s*=1-mq(m,i);t+=s}return t};
/* an immediate needs annuity: the fee for the years someone this age can expect, plus about a tenth for the insurer. The insurer carries the risk of a longer life */
const careIna=(m,fee,a)=>Math.round(fee*yrsLeft(m,a)*1.1/1000)*1000;
function careYear(F,m,cs){if(!m.care||!m.alive)return;if(m.careDue)careGo(F,m,'home');const c=m.cp;if(!c)return;const fee=careBase(c.at),res=c.at==='ch';
 if(careFree(m)){careBill(m,0);c.yrs++;c.full+=fee;c.hf=0;careTally(cs,{fee,free:1});return}
 const X=careSum(F,m,fee,res,!c.yrs);let own=X.pay-X.hs,cf=0,int=0;
 if(m.cf>0&&own>X.inc){cf=take1(m,'cf',Math.min(m.cf,own-X.inc));addA(m,'cash',cf)}
 if(X.hs>0||c.owed>0){/* deferred payment: the home owes it, with about 2% a year interest, and it is settled from the house in the end. Taken off the home's value now, so the estate is always right */const eq=Math.max(0,m.home-m.d.mort);int=Math.min(Math.max(0,eq-X.hs),c.owed*.02);const t=take1(m,'home',X.hs+int);c.owed+=t;cs.hair=(cs.hair||0)+t}
 careBill(m,own);c.yrs++;c.full+=fee;c.pay+=X.pay;c.inc+=X.inc;c.cf+=cf;c.sav+=own-X.inc-cf;c.hs+=X.hs;c.hint+=int;c.hearth+=X.hearth;
 /* Attendance Allowance stops once the Hearth pays most of a care home's fee (pipAmt reads this) */const hf=res&&X.hearth>fee*.5&&!!c.yrs;if(hf&&!c.hf&&cs.ev)cs.ev.push(`${m.name}'s savings had fallen to the line, so the Hearth began paying most of the care home.`);c.hf=hf?1:0;
 careTally(cs,{fee,inc:X.inc,sav:own-X.inc,hs:X.hs+int,hearth:X.hearth})}
function careTally(cs,o){const T=(cs.careT??={n:0});T.n++;for(const k in o)T[k]=(T[k]||0)+o[k]}
function careLine(m,T){const p=[T.inc>1?`${C(T.inc)} from pensions`:'',T.sav>1?`${C(T.sav)} from savings`:'',T.hs>1?`${C(T.hs)} owed by the house, for later`:'',T.hearth>1?`${C(T.hearth)} from the Hearth`:''].filter(Boolean);return T.fee>1?`Care cost ${C(T.fee)} over ${T.n} year${T.n>1?'s':''}: ${T.free?`all of it paid by ${m.careIns?'the care insurance':'the care annuity'}`:p.join(', ')}.`:''}

/* care round the clock near the end of life. Returns what is still to pay from savings. Only those already living with care get here: nobody is told about care they never had */
function careEnd(F,m,a){const c=m.cp,cs=F.cs,g=careG();if(!m.care||m.end==='early'){m.eol={none:1,cf:m.cf};return 0}
 if(c&&c.at==='ch'){m.eol=c.yrs?{ch:1,at:'ch',yrs:c.yrs,full:c.full,ins:m.careIns?c.full:0,ina:c.ina,cf:c.cf,home:c.hs,hint:c.hint,inc:c.inc,sav:c.sav,hearth:c.hearth,shared:c.hearth>c.full*.5,pt:ptOn(m)?m.pt.name:'',less:c.cf+c.hs+c.hint+c.sav+c.ina,age:c.from}:{none:1,cf:m.cf};return 0}
 const at=c?c.at:'home',since=a-(c?c.from:a-4);if(since<1||rn(m)>=(m.lv.h<40?.8:.6)){m.eol={none:1,cf:m.cf};return 0}
 const yrs=Math.min(since,1+Math.floor(rn(m)*3)),lost=rn(m)<.5,named=lpaOK(m),w=m.wish,court=lost&&!named,
 /* the one named in the papers follows the envelope; with no papers the first half year is a room someone else chose */
 to=lost&&named&&w&&!wishFits(w,at)?(w==='co'?'ch':w==='near'?(careKid(m)?'fam':at):at):at,
 paid=c&&!m.careIns?careBase(at):0,up=p=>Math.max(0,careTop(p)-paid),x=court?.5*Math.max(0,careFee()-paid)+(yrs-.5)*up(at):yrs*up(to),
 UL=UK.cHi*g,LL=UK.cLo*g,liq=means(m),tar=52*Math.max(0,Math.min(liq,UL)-LL)/250*yrs,E={yrs,full:x,at:to,from:at,lost,court,named:named&&lost,ins:m.careIns?x:0,cf:0,sav:0,cop:0,hearth:0,age:a-yrs,w:w||null,kept:null};
 let own=m.careIns?0:Math.min(x,Math.max(0,liq-UL)+tar);E.hearth=m.careIns?0:x-own;E.cf=take1(m,'cf',Math.min(m.cf,own));own-=E.cf;E.sav=own;if(court)E.cop=copFee();
 E.less=E.cf+E.sav+E.cop;if(w)E.kept=court?false:wishFits(w,to)?true:null;const B=careBy(m);E.by={n:B.n,fs:B.fs,age:B.age+(a-m.age),rel:B.rel,s:B.s};
 /* the slices of this turn are already in the life's record, so a promise kept (or not) moves the last entry */const R=(m.hist||{}).r,d=E.kept?4:court?-4:0;if(d&&R&&R.length){R[R.length-1]=clamp(R[R.length-1]+d,0,100);m.lv.r=clamp(m.lv.r+d,0,100)}
 if(w&&E.kept!=null){const k=B.rel==='kid'?m.kids.find(x=>x.name===B.n):careKid(m);if(k){const n=k.tieN||1;k.tie=(k.tie??60*n)+(E.kept?6:-3)*n;k.wishK={w,kept:E.kept}}}
 m.eol=E;if(!F.human)cs.ev.push(`In the last ${yrs>1?yrs+' years':'year'}, ${m.name} needed care round the clock: ${C(x)} more than before.`);log(F,`Care round the clock near the end: ${C(x)} more.`);return E.sav+E.cop}

/* who paid, in one or two lines, for the moment and for the page of the life */
function carePaid(m,E){if(E.ins)return['Care insurance paid every fee.'];if(E.ina)return[`A care annuity, bought for ${C(E.ina)}, paid every fee.`];return[E.inc>1?`Pensions paid ${C(E.inc)}.`:'',E.cf>1?`The care fund paid ${C(E.cf)}.`:'',E.sav>1?`Savings paid ${C(E.sav)}.`:'',E.home>1?`${C(E.home)} waited until the end and came from the house, with ${C(E.hint)} interest. Nobody had to sell in a hurry.`:'',E.hearth>1?`The Hearth paid ${C(E.hearth)}.`:'',E.ch&&E.pt?`The house was not counted while ${E.pt} lived there.`:''].filter(Boolean)}
/* the care moment, told before the death. Feeling first, money after */
function careEndMo(F,m,E){const B=E.by,nm=m.name,she=fem(m)?'she':'he',her=fem(m)?'her':'his',he=fem(m)?'her':'him',S=B.s,W=m.lpaW,pics=[moFace(m.fs,E.age),moFace(B.fs,B.age)],yr=E.yrs>1?`${E.yrs} years`:'year';seenF('care');seenF('later');
 const more=`<br><br>Care round the clock for the last ${yr} cost ${C(E.full)} more than before${E.sav>1&&E.sav>=E.full-1?', all of it from savings.':`. ${carePaid(m,E).join(' ')}`}`;
 if(E.court){seenF('lpa');const T=E.w==='bed'?`I kept telling them. ${fem(m)?'She':'He'} wants the garden.`:E.w==='near'?`I kept telling them. ${fem(m)?'She':'He'} wants to be near us.`:E.w==='co'?`I kept telling them. ${fem(m)?'She':'He'} wants the place with the piano.`:`Nobody had asked ${he}. So nobody knew what to say.`;
  return{k:'care',pics:[dFace(m.fs,E.age,15),dFace(B.fs,B.age,15)],title:'A room with a number',line:T,sub:`Then came a stroke, and ${nm} couldn't say what ${she} wanted. ${B.n} ${E.w?'knew, but ':''}had no papers. The bank froze the account, so nobody could pay carers. Someone else chose: the first care home with a free room, forty miles away.<br><br><b>The Wardens' Court:</b> about half a year, and ${C(E.cop)}, before ${B.n} could pay a bill or bring ${he} home. A power of attorney would have been ◕200 and an afternoon.${more}`}}
 if(E.named){seenF('lpa');const L={bed:['The bed by the window','You wanted the garden. So we moved the bed.'],near:['The room next to ours','You wanted to be near us. So we cleared the front room.'],co:['The room with the piano','You wanted company. So we found the piano.']}[E.kept?E.w:'']||['The bed by the window',"You never said. So I asked myself what you'd have told me."];
  return{k:'care',pics,title:L[0],line:L[1],sub:`Then came a stroke, and ${nm} couldn't say what ${she} wanted. ${B.n} could. ${S} had ${E.w?'the envelope, and ':''}the papers. The carers were paid from ${nm}'s own account that same week.${E.kept?'<br><br><b>A promise kept.</b>'+(B.rel==='kid'?` ${B.n} will tell this story at the funeral.`:''):''}<br><br>Power of attorney${W&&W.at?`, signed at ${W.at}`:''}: ◕200 and an afternoon.${more}`}}
 return{k:'care',pics,title:'Four visits a day',line:pick(m,["I know all the carers' names now, and their children's names.",'They ask what I want. Every morning, they ask.','The kettle goes on before they take their coats off.']),sub:`${nm} needed help day and night by then, but could still say what ${she} wanted, and people listened.${E.kept?` ${E.w==='bed'?`${nm} had asked for ${her} own bed, and had it.`:`${nm} had asked to be near family, and was.`}`:''}${more}`}}
/* where the meeple died, read from the same record as the money */
function carePlace(m,a){const E=m.eol,nm=m.name,c=m.cp;if(chOn(m))return`${nm} died at ${chName(m)} at ${a}, in a room with a window onto the garden.`;if(!E||!E.yrs)return'';
 if(E.at==='ch')return`${nm} died at ${chName(m)} at ${a}, with someone playing the piano down the hall.`;if(E.court)return`${nm} came home in the end, and died there at ${a}.`;if(E.at==='fam'&&E.from!=='fam'&&E.by)return`${nm} died at ${E.by.n}'s, in the front room, at ${a}.`;
 return`${nm} died at home at ${a}, in the bed by the window.`}
const chName=m=>CHN[(m.fs>>>0)%CHN.length];
/* the child's line at the funeral */
function wishSay(k,par,they){const x=k.wishK;if(!x)return'';if(x.kept)return{bed:`${par} once told me: my own bed, and the garden. So we moved the bed to the window. ${they} watched the robins every morning.`,near:`${par} once told me: near you, if you'll have me. So ${par} had our front room. The children did their homework on that bed.`,co:`${par} once told me: somewhere with company. ${they} learned three new songs in that place.`}[x.w];return`${par} told me what ${par} wanted. I had it on an envelope, and nobody was allowed to listen to me. I'm sorry it took so long to bring you home.`}

/* an heir is not asked to arrange care for a parent who already chose it */
const parCared=m=>{const a=(m.anc||[])[0];return!!(a&&['home','near','ch'].includes(a.care))};

/* the two cards. The late neighbour never shares a name with anyone in the family */
function wishLate(m){if(!m.wishL){const N=lbNames(m),used=[m.name,N.friend,m.pt&&m.pt.name,...m.kids.map(k=>k.name),...(m.anc||[]).map(a=>a.name),...(m.sibs||[]).map(b=>b.name),m.grand&&m.grand.name,m.mentee&&m.mentee.name,...(m.pets||[]).map(p=>p.name)],ok=NAMES.filter(n=>!used.includes(n)&&n.slice(0,3)!==m.name.slice(0,3));m.wishL=ok[nHash(m.fs>>>0,83)%ok.length]}return m.wishL}
const wishDue=m=>m.age>=60&&m.age<=76&&!m.wish&&!m.care&&(m.wishNo==null||m.age>=m.wishNo+5);
function wishSet(m,w){const W=careWho(m);m.wish=w;m.wishW={n:W.n,rel:W.rel};m.wishAt=m.age;m.lv.r+=2;m.lv.p+=1;seenF('later');const k=W.rel==='kid'&&careKid(m);if(k)kMem(k,'The drive home, and what was said in the car.',1);return`${W.n} wrote it on an envelope, and kept it.`}
const envHTML=m=>m.wish?`<span class="envl"><small>On the envelope, from ${m.age-m.wishAt} years ago</small>${WISH[m.wish][0]}</span>`:'';
/* the tag goes on one option only, the plainest match */
const asked=(m,at)=>m.wish&&wishFits(m.wish,at)&&(m.wish!=='bed'||at==='home')?` <b>What ${m.name} asked for.</b>`:'';
function careMatch(m,at){if(m.wish&&wishFits(m.wish,at))m.lv.p+=3}
const LCARDS=[
{id:'where',ty:'Hard choice',st:'SF',max:1,t:'Where shall I live?',due:m=>!!m.careDue,ok:m=>!!m.careDue,pic:m=>{const W=careWho(m);return dFace(m.fs,m.age)+dFace(W.fs,W.age)},
 x:m=>`Only a small fall. But ${m.name} can't manage the stairs now, or the nights, and the hospital wants to know where home is.${envHTML(m)}`,c:[
 {l:'Stay home, with carers calling',get s(){const m=ME().m;return`Two hours a day: ${C(homeFee(CARE_H.home))} a year${m.careIns?', and your care insurance pays':''}. The house is never counted.${asked(m,'home')}`},tip:'**Care at home**\nCarers cost about ◕'+ukn('homeH')+' an hour. If savings are above the line, you pay it all; below it, the Hearth pays most.\n(= council-funded home care, means-tested on savings and income, never on the home you live in)',tag:'safe',f:(m,F)=>{careGo(F,m,'home');m.lv.r-=2;m.lv.p+=4;careMatch(m,'home');return'The first carer rang the bell at eight, and knew how to make a proper cup of tea.'}},
 {get l(){const W=careWho(ME().m);return`Let ${W.n} care for me at home`},ok:m=>careWho(m).rel!=='fr',get s(){const m=ME().m,W=careWho(m);return(W.rel==='kid'?`${W.n} gives up most of ${W.s==='She'?'her':'his'} pay, and can claim ◕${ukn('ca')} a year. Closer, and tired.`:`No bill. ${W.n} does the stairs, the pills and the nights. Closer, and more tired.`)},tip:'**A family carer**\n35 hours a week or more. The help is Carer\'s Allowance, and it stops if the carer earns over the limit.',tag:'family',f:(m,F)=>{const W=careWho(m),k=W.rel==='kid'&&careKid(m),P=ptOn(m);careGo(F,m,'fam');m.lv.r+=6;m.lv.f-=2;careMatch(m,'fam');if(k){kTie(m,k,5);kMem(k,'The years I looked after you. I was so tired. I would do it again.',3)}else if(P)P.bond=clamp((P.bond||60)-5,0,98);return`${W.n} put a chair by the bed, and stayed.`}},
 {get l(){const k=careKid(ME().m);return`Move near ${k?k.name:'the family'}`},ok:m=>!!careKid(m)&&(!(m.home>0)||dnCalc(m).freed>0),get s(){const m=ME().m,k=careKid(m)||{name:''};return`${m.home>0?`Sell the house for a flat two streets away`:`Rent a ground-floor flat two streets away`}. Some paid help, ${C(homeFee(CARE_H.near))} a year, and Sunday lunch.${asked(m,'near')}`},tag:'smart',f:(m,F)=>{const k=careKid(m),t=m.home>0?dnSize(m,F):'';careGo(F,m,'near');m.lv.r+=6;m.lv.f+=1;careMatch(m,'near');if(k)kTie(m,k,3);return`${k?k.name:'The family'} carried the boxes. ${t||''}`.trim()}},
 {l:'A care home',get s(){const m=ME().m,P=ptOn(m);return`${C(careFee())} a year${m.careIns?', and your care insurance pays':''}. ${m.home>0?(P?`Savings count. The house doesn't while ${P.name} lives there.`:'Savings and the house both count. The house can pay later, with no rushed sale.'):'Savings pay first, then the Hearth.'}${asked(m,'ch')}`},tip:'**Paying later**\nThe Hearth pays now, and the house pays it back in the end, with about 2% interest a year.\n(= a deferred payment agreement)',tag:'fun',f:(m,F)=>{careGo(F,m,'ch');m.lv.h+=5;m.lv.f-=3;m.lv.r+=1;careMatch(m,'ch');return`${chName(m)} had a free room, with a window. The photos went up first.`}}]},
{id:'wish',ty:'A quiet word',st:'SF',max:2,t:'What would you want?',due:wishDue,ok:wishDue,pic:m=>{const W=careWho(m);return dFace(m.fs,m.age)+dFace(W.fs,W.age)},
 x:m=>{const W=careWho(m),J=wishLate(m);return`${J}'s funeral was lovely. But in the kitchen afterwards, nobody could agree where ${J} had wanted to be at the end. Nobody had ever asked.<br><br>On the way home, ${W.n} ${W.s==='They'?'went':'goes'} quiet. “${W.rel==='kid'?(fem(m)?'Mum. ':'Dad. '):''}What if it was you?”`},c:[
 {l:WISH.bed[0],s:WISH.bed[1],tag:'safe',f:m=>wishSet(m,'bed')},
 {l:WISH.near[0],s:WISH.near[1],ok:m=>!!careKid(m),tag:'family',f:m=>wishSet(m,'near')},
 {l:WISH.co[0],s:WISH.co[1],tag:'fun',f:m=>wishSet(m,'co')},
 {l:'Ask me another day',s:'It may come up again.',tag:'risky',f:m=>{m.wishNo=m.age;return'You talked about the sandwiches instead.'}}]}];
