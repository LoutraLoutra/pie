/* PIE game script: dream scenes (Loutra, 26 Dec 2026: "It's cool that meeple dreams (irrespective of whether they've been realised) have their own animated sequences. Makes them feel real rather than tickboxey.").
   A dream can have two short scenes of its own: one for when it comes true, one for when it never does. A dream without them keeps its card and its line in the letter.
     DSS.<dream>    it came true. The scene is the moment, so the dream is met there and then, and no card follows
     DSS.<dream>No  it never did, some years after the meeple let it go
     dsWhen         the same two names: when each may come
   To give another dream its scenes: add them to DSS and dsWhen, and put sc:1 on the dream in DR (99-boot.js). Scenes have no choice in them, and nobody mentions money.
   They don't count as a big scene, but nothing else comes in the same year. m.dsS = {scene: age}. Players' own families only, never in the audits.
   The first one is "Live in the country", from the mock-up "The bird that stood still" (https://claude.ai/artifact/NNr4joAdmUoEfKfbYBXcVW ). The move itself is at the end of this file: it costs what the game's own regions, homes and pay say it costs, and moving back is a fair ending.
   The line is from "The Windhover" by Gerard Manley Hopkins, who died in 1889. Functions and plain data only. Check: tools/dream-scenes-check.js */

/* ---- pictures ---- drawn for y 0 to 310, and 0 to 400 for the two quiet ones */
/* the kestrel, hanging in the wind: wings beating, tail fanned, head down */
const dsWing='<path d="M4-4C14-20 34-34 66-40C62-32 60-28 55-24C52-20 48-17 43-14C36-8 24-1 8 6Z" fill="#b9683a"/><path d="M34-28Q50-37 66-40C62-32 60-28 55-24C52-20 48-17 43-14Z" fill="#4a3a34"/><path d="M12-5l4 5M20-11l5 6M28-17l5 7" stroke="#6b3a22" stroke-width="2.2" stroke-linecap="round"/>';
const dsBird=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="dshv"><path d="M-3 12L-13 44Q0 50 13 44L3 12Z" fill="#8f9aa6"/><path d="M-13 44Q0 50 13 44L12 39Q0 45-12 39Z" fill="#2f3038"/><path d="M-12 45Q0 51 12 45" stroke="#fff" stroke-width="2" fill="none"/><g class="dswg">${dsWing}</g><g transform="scale(-1 1)"><g class="dswg">${dsWing}</g></g><path d="M0-14Q10-8 7 10Q4 20 0 22Q-4 20-7 10Q-10-8 0-14Z" fill="#e9c79a"/><path d="M-3-1v4M3-1v4M-3 7v4M3 7v4M0 3v4" stroke="#7a4a2c" stroke-width="1.8" stroke-linecap="round"/><circle cy="-13" r="7" fill="#9aa5b0"/><circle cx="-3" cy="-13" r="1.5" fill="#1d1d22"/><circle cx="3" cy="-13" r="1.5" fill="#1d1d22"/><path d="M-2.2-9.5L0-5L2.2-9.5Z" fill="#e6b23a"/><path d="M-4.5-10l-1 4M4.5-10l1 4" stroke="#4a3a34" stroke-width="1.6"/></g></g>`;
const dsDowns=(a,b,c)=>`<path d="M-200 190Q-40 118 90 160Q210 104 330 150Q440 120 600 170V330H-200Z" fill="${a}"/><path d="M-200 222Q0 158 160 206Q300 166 600 214V330H-200Z" fill="${b}"/><path d="M-200 262Q60 222 220 250Q350 230 600 262V330H-200Z" fill="${c}"/>`;
const dsSky=(id,a,b)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-200" y="-200" width="800" height="520" fill="url(#${id})"/>`;
const dsWall=(x0,x1,y)=>{let s='';const C=['#a7a294','#959083','#b4afa1'];for(let x=x0,i=0;x<x1;x+=17,i++)s+=`<rect x="${x}" y="${y-i%2*2}" width="16" height="10" rx="4" fill="${C[i%3]}"/><rect x="${x-8}" y="${y+10}" width="16" height="10" rx="4" fill="${C[(i+1)%3]}"/>`;return s};
const dsHut=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-48" y="-46" width="96" height="46" fill="#cfc7b4"/><path d="M-56-44L-36-76H36L56-44Z" fill="#5e6670"/><rect x="20" y="-92" width="13" height="26" fill="#a7a294"/><rect x="-8" y="-28" width="16" height="28" fill="#3f6b4a"/>${[-36,18].map(a=>`<rect x="${a}" y="-34" width="18" height="17" fill="#ffd977" stroke="#fffaf0" stroke-width="2.5"/>`).join('')}</g>`;
const dsBin=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-17-54h34l-4 54h-26z" fill="#4c6a52"/><rect x="-20" y="-61" width="40" height="9" rx="3" fill="#3a5340"/><circle cx="-10" cy="0" r="6" fill="#22282c"/></g>`;
const dsMe=(m,x,y,z,mood)=>fmFig(m.fs,m.age,x,y,z,{name:m.name,mood,col:'#d9572b'}),dsOther=(p,x,y,z,mood)=>fmFig(p.fs,p.age,x,y,z,{name:p.n,mood,col:'#3f6b8f'});
/* up the lane with the bins: p = who came to look */
const dsLane=(m,o={})=>{const x=o.p?246:178;return fmArt(dsSky('dsk1','#8fb8d0','#ffe3b8')+dsDowns('#a9b98a','#8aa672','#6f8f5a')+dsHut(64,236,.62)+'<path d="M96 310Q150 262 84 238L104 236Q190 256 210 310Z" fill="#b79a72"/>'+dsWall(212,400,250)+(o.p?dsBird(312,84,.32):'')+dsMe(m,x,302,2.2,o.mood)+dsBin(x+54,302,9)+(o.p?dsOther(o.p,146,302,2.2,'content'):''),274,36)};
/* the moment: only the hill, the wind and the bird. road = over the roundabout */
const dsGrass=(x0,d,y,c,w)=>[...Array(40)].map((_,j)=>j-7).map(k=>`<path class="dsgr" d="M${(x0+k*d).toFixed(1)} ${(y-(w?22-Math.pow((x0+k*d-195)/395,2)*49:0)).toFixed(1)}q3-${w?12:16} ${w?8:11}-${w?17:24}" stroke="${c}" stroke-width="2.5" fill="none"/>`).join('');
const dsHush=road=>fmArt(dsSky('dsk2',road?'#9fc3dc':'#7fb0cf',road?'#eaf3f2':'#ffdca6')+(road?'':'<circle cx="330" cy="196" r="60" fill="#fff3cf" opacity=".5"/><circle cx="330" cy="196" r="26" fill="#fff8e2"/>')+'<g class="dscl" fill="#fff" opacity=".55"><path d="M20 60q30-18 60 0q26-10 40 6h-110zM250 22q24-14 50 0q22-8 34 5h-92z"/></g>'+(road?
  `<g transform="translate(300 250)"><rect x="-46" y="-34" width="92" height="30" fill="#e8e4da"/><rect x="-46" y="-34" width="92" height="9" fill="#d9572b"/></g><path d="M-200 288Q195 190 590 288V420H-200Z" fill="#86a86e"/>${dsGrass(20,14.5,262,'#6b8f56',1)}<path d="M-200 322Q195 236 590 322V420H-200Z" fill="#6d727c"/><path d="M-200 348Q195 262 590 348" stroke="#f3efe2" stroke-width="4" stroke-dasharray="24 18" fill="none"/><g transform="translate(58 262)"><rect x="-3" y="-20" width="6" height="44" fill="#4a5560"/><circle cy="-32" r="19" fill="#2f6fd0"/>${[0,120,240].map(r=>`<path transform="translate(0 -32) rotate(${r})" d="M-9.5-5.5A11 11 0 0 1 7-8.500M8.500-13.500L8-6.500L1.500-6" stroke="#fff" stroke-width="3" fill="none"/>`).join('')}</g><rect x="-200" y="340" width="790" height="60" fill="#6d727c"/>`:
  `<g transform="translate(0 56)">${dsDowns('#b0bd8c','#8faa74','#6f8f5a')}</g><rect x="-200" y="340" width="790" height="60" fill="#5f8050"/>${dsGrass(4,15.5,346,'#56784a')}`)+dsBird(194,120,1.55),380,0);
/* the pictures run on past both edges, because a small phone shows them wider than they are tall */
/* driving home from the eye clinic, seen from the front, so the driver is on the left of the picture */
const dsCar=(m,p,o={})=>fmArt(`<rect x="-200" width="790" height="310" fill="#b9d3dd"/><path d="M-200 164Q195 104 590 164V310H-200Z" fill="#8fae78"/><rect x="34" y="112" width="78" height="30" fill="#e8e4da"/><rect x="34" y="112" width="78" height="8" fill="#d9572b"/>${o.bird?dsBird(196,46,.32):''}<path d="M30 206Q52 84 96 74H294Q338 84 360 206Z" fill="#3f6b8f"/><path d="M56 206Q74 100 106 92H284Q316 100 334 206Z" fill="#dcecf1"/><svg x="56" y="92" width="278" height="114" viewBox="56 92 278 114">${dsMe(m,136,276,2.2,o.bird?'thriving':'content')}${dsOther(p,254,276,2.2,o.bird?'thriving':'content')}<g fill="#1c1f26"><ellipse cx="245.5" cy="178" rx="8" ry="6.5"/><ellipse cx="262.5" cy="178" rx="8" ry="6.5"/><path d="M236 174h36v3h-36z"/></g></svg><path d="M12 236Q14 206 40 202H350Q376 206 378 236V282H12Z" fill="#4a7a9f"/><path d="M12 236h366" stroke="#3f6b8f" stroke-width="3"/><circle cx="58" cy="238" r="16" fill="#fff6d0"/><circle cx="332" cy="238" r="16" fill="#fff6d0"/><rect x="150" y="244" width="90" height="20" rx="3" fill="#fffdf4"/><rect x="28" y="278" width="44" height="26" rx="6" fill="#2b3038"/><rect x="318" y="278" width="44" height="26" rx="6" fill="#2b3038"/><path d="M106 209q30-24 60 0" stroke="#2b3038" stroke-width="7" fill="none"/>`,290,20);
/* a flask, two chairs, and the roundabout over the hedge */
const dsChairs=(m,p)=>fmArt(`<rect x="-200" width="790" height="310" fill="#bcdcea"/><path d="M-200 186Q195 110 590 186V310H-200Z" fill="#8fae78"/>${dsBird(212,74,.44)}<path d="M-200 226Q195 164 590 226V244Q195 182-200 244Z" fill="#6d727c"/><rect x="-200" y="226" width="790" height="84" fill="#a8adb3"/><path d="M40 310L70 236M330 310L304 236" stroke="#fffaf0" stroke-width="5"/>${[128,250].map(x=>`<path d="M${x-30} 222v66M${x+30} 222v66M${x-30} 268h60" stroke="#6b4426" stroke-width="5" stroke-linecap="round"/><rect x="${x-29}" y="212" width="58" height="54" rx="4" fill="#d9772b"/>`).join('')}${dsOther(p,128,284,2.1,'content')}${dsMe(m,250,284,2.1,'thriving')}<rect x="180" y="256" width="16" height="36" rx="4" fill="#3f6b4a"/><rect x="180" y="248" width="16" height="10" rx="2" fill="#d6dce0"/>`,290,20);

/* ---- the scenes ---- */
/* one quiet beat: the picture, a line of somebody's poem, and whose it is for anybody who taps */
const dsQuiet=(svg,line,who,b)=>({h:`<span class="dsln">${line}</span>`,svg,p:[],x:`<p class="dswho"><span class="tip" tabindex="0" data-tip="${esc(who)}">Whose line is this?</span></p>`,b});
const DSHOP=['My heart in hiding<br>Stirred for a bird','Gerard Manley Hopkins, from “The Windhover”, a poem about a kestrel.'];
const dsPt=m=>m.pt&&m.pt.on?{n:m.pt.name,fs:m.pt.fs,age:m.age+(m.pt.off||0)}:null,dsPal=m=>{const p=onPals(m)[0];return p?{n:p.n,fs:p.fs,age:m.age}:null};
/* where the dream began: their own, or one taken on from somebody's letter */
const dsWhy=(m,d,own)=>d.hd?`This was ${esc(handBy(d))}'s dream before it was mine. There was once a bird over a hill, stood still in the air, and somebody who never forgot it.`:own;
const DSS={
country(F,m){const d=m.dr.find(d=>d.id==='country'),P=dsPt(m),z=P&&ncZ(P.fs),fr=m.ctry.from==='hollow'?'town':VOICE[m.ctry.from],p=P||{n:'Mrs Pell',fs:5711,age:63};
  return{before:[{h:'It was my turn to do the bins',svg:dsLane(m),p:[dsWhy(m,d,'When I was nine, I saw a bird from the school coach. It was just stood there, in the air, over a hill. I said I\'d live out here one day.'),`Now it's February, and it's eight in the morning. The power's been off twice this week, and last night I was looking at flats in ${fr}.`],b:'Get the bin to the top'},
   dsQuiet(dsHush(),...DSHOP,'Stay there a bit'),
   {h:`“Did they take the glass?” said ${esc(p.n)}`,svg:dsLane(m,{p,mood:'thriving'}),p:[P?`${z.S}'d come to find me, in ${z.p} slippers. I'd been gone for twenty minutes.`:'She\'s from the farm. She\'d stopped her tractor right behind me, and I hadn\'t heard it.','“There was a bird,” I said.','I couldn\'t really do the rest of it.'],b:P?'Go in':'Go home'}]}},
countryNo(F,m){const d=m.dr.find(d=>d.id==='country'),P=dsPt(m),p=P||dsPal(m),z=ncZ(p.fs),n=esc(p.n);
  return{before:[{h:P?'We never did go':'I never did go',svg:dsCar(m,p),p:[dsWhy(m,d,'I was going to live in the country. I\'d said so since I was nine, when I saw a bird from the school coach, stood still in the air.'),`There was always a reason, and they were good reasons. Today it's ${n}'s eyes. They've put drops in, so ${z.s} can't see a thing, and I'm driving ${P?'us':z.o} home.`],b:'Go round the roundabout'},
   dsQuiet(dsHush(1),...DSHOP,'Go round again'),
   {h:`“That was our turning,” said ${n}`,svg:dsCar(m,p,{bird:1}),p:[`“I know,” I said. I went round four times. ${z.S} couldn't see it, so I told ${z.o} what it was doing.`,`“What's it doing now?” ${z.s} said.`,'“Nothing,” I said. “It\'s brilliant.”'],b:'The week after'},
   {h:'We go on Thursdays now',svg:dsChairs(m,p),p:['You can see it from the supermarket car park. We take chairs and a flask.','I\'d have liked the cottage. I\'d have liked this as well.'],b:'Pour the tea'}]}}};
const dsWhen={
country:(F,m)=>ctIn(m)&&m.age>m.ctry.at&&m.lv.h>=20&&!hardTurn(F),
countryNo:(F,m,d)=>!!d.gone&&!m.ctry&&m.age>=71&&m.age<=84&&m.lv.h>=30&&!m.crg&&!!(dsPt(m)||dsPal(m))};

/* which scene is due, if any: [scene, the dream] */
function dsDue(F){const m=F.m;if(!m.dr||m.alive===false||m.eol||m.homeless||m.onLast===m.age||(m.nmN||[]).at(-1)===m.age)return null;
  for(const d of m.dr)for(const id of d.at?[]:[d.id,d.id+'No'])if(DSS[id]&&!(m.dsS||{})[id]&&dsWhen[id](F,m,d))return[id,d];return null}
/* called once a year from liveYears, before the other stories, so that nothing else takes the year a dream comes true */
function dsYear(F){const m=F.m;if(!F.human||window.__audit)return null;const D=dsDue(F);if(!D)return null;const[id,d]=D,q=DSS[id](F,m);(m.dsS??={})[id]=m.age;m.onLast=m.age;if(id===d.id)drTrue(F,d);return hlPlay({age:m.age,...q})}

/* ==== Live in the country: the move ==== m.ctry = {at, from: the region they left, left: the age they moved away again} */
const ctIn=m=>!!(m.ctry&&!m.ctry.left);
/* a tenant pays the movers and the new rent (moveTo). An owner sells here and buys the same kind of home there: agent, lawyers, stamp duty, and the bank's charge if the mortgage has to shrink in the middle of a fix.
   The mortgage moves with them, up to 75% of the new home. Money short at the end is borrowed if a bank would lend it, then taken from savings; own is 0 when neither is enough, and then they sell up and rent */
function ctSums(m,F,k){const R=REG[k],inc=()=>(m.age<68&&F.work!=='stop'?wage(m):0)+ptGross(m,m.age),
  there=f=>{const o=m.reg,P=m.pt,pw=P&&P.w;try{if(P&&P.w)P.w*=R.p/regP(m);m.reg=k;return f()}finally{m.reg=o;if(P)P.w=pw}},o={k,w0:inc(),w1:there(inc)};if(!(m.home>0))return Object.assign(o,{rent:there(()=>Math.round(rent0(m)*RP(m)))});
  const old=m.home,v=Math.round((m.homeType==='starter'?200000:330000)*R.h*hpPath(m)/1000)*1000,sc=sellCost(old),sd=sdlt(v,false),bf=buyFees(),cut=Math.max(0,m.d.mort-v*.75),fe=cut>0?moSplit(m,cut,Infinity)[1]:0,left=old-v-sc-sd-bf-cut-fe;
  const bad=(m.bkAge&&m.age-m.bkAge<6)||(m.miss&&m.age-m.miss<6),lend=left<0&&m.age<66&&!bad?Math.max(0,Math.min(v*.75,there(()=>lendCap(m,F)))-(m.d.mort-cut)):0,bor=Math.min(-Math.min(0,left),lend);
  return Object.assign(o,{old,v,sc,sd,bf,cut,fe,bor,fee:sc+sd+bf+fe,left:left+bor,mort:m.d.mort-cut+bor,own:left+bor>=0||availW(m)>=-(left+bor)+costs(m)/4?1:0})}
/* a partner's pay is at the local rate too, as it was when they met. Call it before the region changes */
function ctPay(m,k){const P=m.pt;if(P&&P.on&&P.w)P.w*=REG[k].p/regP(m)}
function ctGo(F,k,src){const m=F.m,X=ctSums(m,F,k),fr=regOf(m);if(!(m.home>0)){moveTo(F,k,src);return}
  ctLeft(F);ctPay(m,k);m.reg=k;
  if(X.own){take1(m,'home',X.old);if(X.cut>0)moCut(F,X.cut,X.fe);const net=X.old-X.v-X.cut+X.bor-X.fee;F.cs.hair=(F.cs.hair||0)+X.sc+X.sd+X.bf;addA(m,'home',X.v);if(X.bor>0){if(m.d.mort<1)m.mortEnd=Math.min(m.age+25,78);m.d.mort+=X.bor}if(net>=0)addA(m,'cash',net);else payFrom(F,-net,src);m.hNo=(m.hNo||0)+1;m.hName=null}
  else sellUp(F);
  fx(F,'Moving away',{r:-4});kMoved(m);log(F,X.own?`Sold up in ${VOICE[fr]} for ${C(X.old)} and bought a ${k==='hollow'?'cottage':'home'} in ${VOICE[k]} for ${C(X.v)}. Fees came to ${C(X.fee)}.`:`Sold up in ${VOICE[fr]} and rented in ${VOICE[k]}.`)}
/* leaving again, by any road: the plan, or a partner's cottage by the sea. It's no failure */
function ctLeft(F){const m=F.m;if(!ctIn(m))return;m.ctry.left=m.age;F.cs.ev.push((m.dsS||{}).country?`${m.name} moved back. It was the right thing. You can't live on a bird. But some mornings, on the bus, ${m.name} still thought about it.`:`${m.name} moved back, and was glad of the street lights.`)}
/* the plan's answer: 'go', or 'back' to where they came from */
function ctApply(F,D){const m=F.m,v=D.ctry;D.ctry=0;D.mv=0;if(!ctOffer(m).includes(v))return;D.home=D.homec=0;
  if(v==='back'){ctGo(F,ctHome(m),D.src);return}
  const fr=regOf(m);ctGo(F,'hollow',D.src);m.ctry={at:m.age,from:fr};F.cs.ev.push(`The van got stuck in the lane. Mrs Pell from the farm pulled it out with her tractor. She didn't say anything about it. She just looked at ${m.name}'s shoes.`)}
const ctHome=m=>m.ctry.from==='hollow'?'bright':m.ctry.from;
const ctOffer=m=>{const d=(m.dr||[]).find(d=>d.id==='country');if(m.age<20||chOn(m)||m.homeless||m.studying)return[];return ctIn(m)?['back']:d&&!d.at&&!d.gone?['go']:[]};
/* for the plan's "Where they live" */
function ctOpt(F,m){return ctOffer(m).map(v=>{const go=v==='go',k=go?'hollow':ctHome(m),X=ctSums(m,F,k),same=k===regOf(m),
  pay=X.w0<1?'':same?' Pay stays the same.':` Pay ${m.pt&&m.pt.on?'between you, ':''}before tax: ${dif(X.w0,X.w1)}.`;
  const home=!(m.home>0)?`Rent ${C(X.rent)} a year: ${dif(m.rent||rentOf(m),X.rent)}. Moving costs about ◕2,500.`:
   X.own?`You'd sell here for ${C(X.old)} and buy there for ${C(X.v)}. Fees and stamp duty: ${C(X.fee)}. ${X.left>=0?`About ${C(X.left)} is left over for your savings.`:`About ${C(-X.left)} comes out of your savings.`}${m.d.mort>1||X.mort>1?` Your mortgage goes from ${C(m.d.mort)} to ${C(X.mort)}.`:''}`:
   `You'd sell here for ${C(X.old)}, but a home there costs ${C(X.v)}, and that's more than you could borrow. You'd rent.`;
  return['ctry',v,go?'★ Move to a cottage in the Hollow Downs':`Move back to ${VOICE[k]}`,`${home}${pay} ${go?`${m.name}'s friends would be further away, and it gets dark early.`:'You can be glad you went, and still go back.'}`]})}
