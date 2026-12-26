/* PIE game script: past families (Loutra, 23 Dec). A family from an earlier game on this device can turn up in a new one, at most once a game:
   - pencil height marks under the wallpaper of a first home (a past family with children, from the album);
   - Hilda at number nine, who tells the story of the hardest life so far, when the same kind of card debt has started again.
   Neither changes the pie or hands out money. Hilda's story ends at the free debt table, which anyone can also reach without her (the "Behind the clock" card).
   The debt table is Breathing Space: 60 days with no card interest (UK.bsD, RULELAW.bs). m.brS=1 means it starts this year; year() uses it up, and every screen that shows the card's yearly interest reads the same flag through brCut().
   Hilda says only what happened to the family. The ledger of hard moments (pie-bones) is read, never changed.
   Kept in localStorage: pie-album (a score, a town and the hard moments for each life), pie-traces (the family that came last, so the same one never comes twice running).
   Functions and plain data only, like files 00-19. Check: tools/traces-check.js */

/* ---------- free debt advice ---------- */
const DEBTLINE=8000;/* above this the card charges its highest rate */
const brCut=m=>m.brS?1-UK.bsD/365:1;
/* the card has started to climb: over the line, and more than five years ago */
function owing(m){const F=FofM(m),p=F&&F.pcs,was=p&&p.fs0===m.fs?p.card0||0:0;return m.d.card>=DEBTLINE&&m.d.card>was&&m.age>=20&&!(m.bkUntil>m.age)}
const debtDue=m=>owing(m)&&!agNear(m)/* a friend's debt has only just come out (66-all-good.js) */&&!(m.brA&&m.age-m.brA<10)&&!(m.brNo&&m.age-m.brNo<10);
/* the plan the adviser helps with: whatever is spare goes to the card first. The player can change it on the plan screen */
function brStart(m,F){m.brS=1;m.brA=m.age;if(F.lad){F.cardR=true;F.lad=['card',...F.lad.filter(x=>x!=='card')]}return`Still owed: ${C(m.d.card)}. No interest is added for ${UK.bsD} days, while they work out a plan.${F.lad?' Spare money goes to the card first now.':''}`}
const brNo=m=>{m.brNo=m.age;return`Still owed: ${C(m.d.card)}. The interest carries on.`};
const BRTIP=`Free debt advice. An adviser can ask for ${UK.bsD} days in which lenders add no interest and don't chase you. You still owe the money and still make your payments. (= Breathing Space, in England and Wales)`;

/* the lenders can take everything soon: the debt card says so itself, so the red envelope pop-up steps aside for it (setupFam) */
const nearBk=m=>m.d.card>=.65*Math.max(25000,1.5*costs(m)),bkSay=m=>nearBk(m)?'<br><br>The debt is close to the point where the lenders can take everything.':'';
function oneEnvelope(F){if(F.moq&&(F.card==='clock'||F.card==='letterbox'))F.moq=F.moq.filter(o=>o.title!=='A red envelope on the doormat')}

/* ---------- remembering ---------- */
/* what the album keeps about a life besides its page: the town, and the hard moments as [kind, age, children at home] */
const trKeep=(F,m)=>({reg:m.reg||null,hd:(S.bones||[]).filter(b=>b.name===m.name&&b.fs===m.fs).map(b=>[b.k,b.age,b.ks||0])});
const trKey=a=>[a.date,a.fam,(a.lives[0]||{}).n,(a.lives[0]||{}).fs].join('|');
const trStore=()=>store.get('pie-traces',{});
/* names nobody in the present family shares, so two people are never confused */
function trNames(m){const F=FofM(m),L=[m.name,m.pt&&m.pt.name,m.friend,...m.kids.map(k=>k.name),...(m.pets||[]).map(p=>p.name),...(m.anc||[]).map(a=>a.name),...((F&&F.gens)||[]).map(g=>g.m)];return new Set(L.filter(Boolean))}
function trPast(){const A=store.get('pie-album',[]),last=trStore().last;return(Array.isArray(A)?A:[]).filter(a=>a&&Array.isArray(a.lives)&&a.lives.length&&trKey(a)!==last)}
/* the family behind the wallpaper: from this town if one is known, and the latest first */
function trDoor(m){const no=trNames(m);let best=null;trPast().forEach((a,i)=>a.lives.forEach(l=>{const kn=(l.kn||[]).filter(n=>n&&!no.has(n)).slice(0,4);if(!kn.length)return;const v=(l.reg===m.reg&&m.reg?2000:!l.reg?1000:0)+i;if(!best||v>best.v)best={v,key:trKey(a),n:l.n,mum:fem({fs:l.fs}),kn,pet:(l.pet||[]).find(p=>!no.has(p))||''}}));return best}
/* the hardest life: the lowest score among those that card debt sank */
function trHard(m){const no=trNames(m);let best=null;trPast().forEach(a=>a.lives.forEach(l=>{const hd=l.hd||[],c=hd.find(h=>h[0]==='bk')||hd.find(h=>h[0]==='sold');if(!c||l.sc==null||no.has(l.n))return;if(!best||l.sc<best.sc)best={sc:l.sc,key:trKey(a),n:l.n,she:fem({fs:l.fs}),ks:c[2],hd:hd.map(h=>h[0]),back:l.age-c[1]>=8}}));return best}
const trSeed=(m,k)=>nHash((S.seed||1)^(m.fs>>>0),k)%100;
/* once a turn, after the moments and before the card is drawn */
function traceTick(F){const m=F.m;if(!F.human)return;const T=trStore(),free=!S.fam.some(f=>f.trace),use=(k,d)=>{F.trace={k,a:m.age,n:m.name};store.set('pie-traces',{...T,last:d.key,[k]:(T[k]||0)+1})};
/* the first home someone chose for themselves. The first time ever it always happens; after that about every other game */
if(m.keysH&&!m.trK){m.trK=1;if(free&&m.home>0&&m.homeFrom!=='parents'&&m.age-(m.homeAge||0)<=YPC&&(!T.door||trSeed(m,31)<50)){const d=trDoor(m);if(d){use('door',d);m.trD={kn:d.kn,pet:d.pet,mum:d.mum,hNo:m.hNo||0};seenF('trdoor')}}}
if(!F.trace&&free&&debtDue(m)&&!trNames(m).has('Hilda')){const d=trHard(m);if(d){use('hilda',d);m.trH=d}}
if(debtDue(m))seenF('debtadv');
/* the letterbox, years later */
if(m.brA&&!m.brOut&&m.d.card<1){m.brOut=1;F.cs.ev.push(m.trH?`A card came through the door from number nine, with a cake on it. Hilda had heard. It was the right letterbox this time.`:`${m.name} went back to the debt table with a tin of biscuits, and nothing left to sort.`)}
trMark(F,T)}
/* a child of about four is measured on the door frame. With older marks there, they ask about them */
const AGEW=['nought','one','two','three','four','five','six','seven'];
function trMark(F,T){const m=F.m;if(F.trM||!(m.home>0)||m.homeFrom==='parents')return;const k=m.kids.find(k=>!k.dead&&!k.fost&&kidAge(m,k)>=3&&kidAge(m,k)<=7);if(!k)return;const a=kidAge(m,k),old=m.trD&&m.trD.c&&m.trD.hNo===(m.hNo||0)?m.trD:null;if(!old&&T.mark&&trSeed(m,37)>=40)return;F.trM=1;store.set('pie-traces',{...trStore(),mark:(T.mark||0)+1});
const she=fem(k),her=she?'her':'his',n=esc(k.name),o=old?esc(old.kn[old.kn.length-1]):'',st=`${n} is ${AGEW[a]}, and cheating with ${her} toes.`;
addMo(m,{k:'mon',pics:[doorSVG(old?old.c:'own',old,{n:k.name,a})],title:'Stand up straight',line:!old?`${st} I drew the line anyway, and wrote the name next to it.`:old.c==='keep'?`${st} ‘Who's ${o}?’ ${she?'she':'he'} said. ‘Somebody who was three here, once.’`:`${st} ${she?'She':'He'} ran a finger over the bumps in the paint. ‘${fem(m)?'Mum':'Dad'}, there's names under here.’`,sub:''})}

/* ---------- the door ---------- */
const TALL={3:95,4:102,5:109,6:115,7:122,8:128,10:139,12:150,16:167};/* cm */
/* which ages are pencilled, by how many children there were: never two lines on top of each other. The youngest is always there at three */
const MARKS=[[],[[3,5,7,10,16]],[[7,10,16],[3,12]],[[10,16],[5,12],[3,7]],[[10,16],[12],[7],[3,5]]];
function doorSVG(st,d,own){const over=st==='over',wall=st==='paper'||st==='bare'?'#e6dccb':'#f3cf6b',post=over?'#f3cf6b':'#f4eee0',pen=over?'#cfa94a':'#5d5a58',Y=c=>392-(c-36)*2.62;
const mark=(c,t,x,col,cls)=>`<g${cls?` class="${cls}"`:''}><path d="M78 ${Y(c)}l${x-84} ${c%2?-1:1}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/><text x="${x}" y="${Y(c)+5}" style="fill:${col};font-size:${Math.min(21,(306-x)/(t.length*.42)).toFixed(1)}px">${esc(t)}</text></g>`;
const L=[];if(d){const M=MARKS[d.kn.length];d.kn.forEach((n,i)=>M[i].forEach(a=>L.push([TALL[a],a===16&&n.length<15?`${n}, 16. Taller than ${d.mum?'Mum':'Dad'}!`:`${n}, ${a}`])));if(d.pet)L.push([45,`${d.pet}, sitting. Sort of.`]);L.sort((a,b)=>a[0]-b[0])}
const paper=(x,w,k)=>`<g class="strip ${k}"><rect x="${x}" y="-4" width="${w}" height="412" fill="#d9e3c8"/>${[...Array(9)].map((_,i)=>`<g transform="translate(${x+w/2+(i%2?9:-9)},${20+i*46})"><circle r="8" fill="#c96f5a"/><circle r="3" fill="#f2d29a"/><path d="M0 8q3 12 -5 18" stroke="#7d9a68" stroke-width="2.4" fill="none"/><ellipse cx="6" cy="17" rx="6" ry="3" fill="#7d9a68" transform="rotate(-28 6 17)"/></g>`).join('')}<path d="M${x+w-1} 0V408" stroke="#000" opacity=".12" stroke-width="2"/></g>`;
return`<svg class="trdoor${st==='bare'?' off':''}" viewBox="0 0 400 400" role="img" aria-label="${st==='paper'?'A kitchen door frame hidden under flowery wallpaper':over?'A painted kitchen door frame. Old pencil marks show faintly through the paint':'Pencil height marks on a kitchen door frame'}"><rect width="400" height="400" fill="${wall}"/><rect width="62" height="400" fill="#3f7f8c"/><rect x="10" y="22" width="40" height="150" rx="3" fill="#356d79"/><rect x="10" y="196" width="40" height="190" rx="3" fill="#356d79"/><circle cx="52" cy="216" r="6" fill="#f2c23b"/><circle cx="50" cy="214" r="2" fill="#fff" opacity=".7"/><rect x="62" width="10" height="400" fill="${over?'#d9b455':'#d8cfbd'}"/><rect x="72" width="246" height="400" fill="${post}"/><rect x="310" width="8" height="400" fill="${over?'#dcb858':'#d3c9b5'}"/><rect x="318" width="9" height="400" fill="#000" opacity=".1"/>${L.map(([c,t],i)=>mark(c,t,i%2?150:96,pen)).join('')}${own?`<g class="new"><path d="M312 ${Y(TALL[own.a])}l-44 1" stroke="#b8285a" stroke-width="2.2" stroke-linecap="round"/><text x="262" y="${Y(TALL[own.a])+6}" text-anchor="end" style="fill:#b8285a;font-size:${Math.min(22,96/((own.n.length+3)*.42)).toFixed(1)}px">${esc(own.n)}, ${own.a}</text></g>`:''}${st==='paper'||st==='bare'?paper(72,84,'s1')+paper(156,82,'s2')+paper(238,82,'s3'):''}</svg>`}

/* ---------- number nine ---------- */
/* Hilda and the meeple over the fence, with the house she is talking about across the road */
function streetSVG(m,env){const H=window.PIEHome;let who='';if(H&&H.figure){const hf=faceParts(8071271,{age:81,h:60,joy:48,w:0}),mf=faceParts(m.fs,{age:m.age,h:60,joy:30,w:0});who=H.figure({fs:8071271,name:'Hilda'},{x:128,y:214,sc:2,col:'#8c6bb1',fit:'cook',stick:1,face:hf.back+hf.head})+H.figure(m,{x:322,y:214,sc:2.1,face:mf.back+mf.head})}
return`<svg class="trstreet" viewBox="0 0 440 240" role="img" aria-label="Hilda, an elderly neighbour with a stick, and ${esc(m.name)} talk over a garden fence. A house stands across the road behind them."><defs><linearGradient id="trsk" x2="0" y2="1"><stop stop-color="#e9975a"/><stop offset="1" stop-color="#ffdca6"/></linearGradient></defs><rect width="440" height="240" fill="url(#trsk)"/><circle cx="392" cy="70" r="20" fill="#ffb35c"/><path d="M0 132Q110 92 220 126T440 118V240H0Z" fill="#a9b77e"/><rect x="178" y="66" width="92" height="92" fill="#e3cfb5"/><rect x="178" y="66" width="24" height="92" fill="#fff" opacity=".18"/><path d="M168 66L224 24L280 66Z" fill="#9a6b55"/><rect x="190" y="78" width="24" height="22" fill="#ffe3a0"/><rect x="234" y="78" width="24" height="22" fill="#9fb8c8"/><rect x="190" y="116" width="24" height="22" fill="#9fb8c8"/><rect x="236" y="116" width="19" height="42" fill="#5a6f7a"/><rect y="158" width="440" height="22" fill="#6d727c"/><path d="M10 169H440" stroke="#e8e4da" stroke-width="2.5" stroke-dasharray="22 20"/><rect y="180" width="440" height="60" fill="#7fae5a"/>${who}${[...Array(15)].map((_,i)=>`<path d="M${4+i*30} 240V194l9 -9l9 9V240Z" fill="#c99a66"/><path d="M${4+i*30} 240V194l9 -9V240Z" fill="#dcb280"/>`).join('')}<rect y="205" width="440" height="7" fill="#b58555"/>${env?`<g transform="translate(150,158) rotate(-8)">${ENVL}</g>`:''}</svg>`}
const ENVL='<rect width="38" height="25" rx="2" fill="#d6463a"/><path d="M0 1L19 15L38 1" stroke="#9c2a22" stroke-width="2" fill="none"/><rect x="7" y="16" width="15" height="4" fill="#fff" opacity=".85"/>';
/* a mantelpiece: the red envelope behind the clock */
const clockSVG=()=>`<svg class="trstreet" viewBox="0 0 440 200" role="img" aria-label="A clock on a mantelpiece, with red envelopes tucked behind it"><rect width="440" height="200" fill="#e9dcc6"/><path d="M0 30H440M0 78H440M0 126H440" stroke="#d9c8ab" stroke-width="2"/><g transform="translate(216,72) rotate(9) scale(2.5)">${ENVL}</g><g transform="translate(228,86) rotate(17) scale(2.3)">${ENVL}</g><path d="M150 152V92a52 52 0 0 1 104 0V152Z" fill="#8a5a36"/><path d="M160 152V92a42 42 0 0 1 84 0V152Z" fill="#a46c42"/><circle cx="202" cy="94" r="32" fill="#fffaf0" stroke="#e0b052" stroke-width="5"/><path d="M202 94V73M202 94L217 102" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/><circle cx="202" cy="94" r="3" fill="#3a2a1a"/><rect y="152" width="440" height="14" fill="#b58555"/><rect y="166" width="440" height="34" fill="#8f653f"/><path d="M62 152l5-34h26l5 34Z" fill="#5f8f9a"/><path d="M80 118V84M80 100q-14-4-15-18q14 2 15 18M80 94q13-4 14-18q-13 3-14 18" stroke="#6f8f57" stroke-width="3" fill="#8bb06c"/></svg>`;
const NUMK=['','a little one','two little ones','three little ones','four little ones'];
/* what happened to them, in Hilda's words: at most two, and never what the family did to anyone else */
function hildaSaid(d){const h=d.she?'She':'He',H=h.toLowerCase(),ks=d.ks>0,o=[];if(d.hd.includes('food'))o.push(ks?`${h} told the ${d.ks>1?'children':'child'} the food bank was a shop.`:`Some weeks ${H} went to the food bank, and called it the shop.`);
if(d.hd.includes('homeless'))o.push(`Then it was one room in a hostel.`);if(d.hd.includes('sold'))o.push(`When the house went, the photos came off the wall last.`);if(d.hd.includes('bk'))o.push(`In the end they took the lot. I watched the good sofa go down the path.`);return(o.length>2?[o[0],o[o.length-1]]:o).join(' ')}
const TRCARDS=[
{id:'trdoor',ty:'Home',st:'SF',max:1,t:'The kitchen wall',due:m=>!!m.trD&&!m.trD.c,ok:m=>!!m.trD&&!m.trD.c,pic:m=>doorSVG(m.trP?'bare':'paper',m.trD),
 x:m=>!m.trP?'First job: the wallpaper. Somebody has papered right over the door frame.':`Pencil. ${esc(m.pt&&m.pt.on?m.pt.name:m.name)} reads every name out loud, to an empty kitchen.`,c:[
 {l:'Pull it off',stay:1,ok:m=>!m.trP,f:m=>{m.trP=1;return''}},
 {l:'Paint round them',s:'It will look odd. Keep it anyway.',tag:'family',ok:m=>!!m.trP,f:m=>{m.trD={...m.trD,c:'keep'};return'The kitchen is yellow now, all but one strip by the door.'}},
 {l:'Paint over them',s:'A fresh start, and one clean wall.',tag:'smart',ok:m=>!!m.trP,f:m=>{m.trD={...m.trD,c:'over'};return`Two coats of yellow. When the sun is low, you can still find ${esc(m.trD.kn[0])}.`}}]},
{id:'letterbox',ty:'A quiet word',st:'SF',max:1,t:'The wrong letterbox',due:m=>!!m.trH&&debtDue(m),ok:m=>!!m.trH&&debtDue(m),pic:m=>streetSVG(m,1),
 x:m=>{const d=m.trH,h=d.she?'She':'He';if(!m.trS)return`${esc(m.name)}'s post has gone to number nine again. Hilda looks at the red envelope a moment too long.<br><br>“There was a family over the road. ${esc(d.n)}${d.ks?`, and ${NUMK[Math.min(4,d.ks)]}`:''}. ${h} used to carry my shopping in. Then ${h.toLowerCase()} started getting these.”`;
  if(m.trS===2)return d.back?`“They took a little flat over the bakery. ${h} got back on ${d.she?'her':'his'} feet, in the end. It took years.<br><br>I had a card every winter. Always a drawing in it.”`:`“They moved away that winter. I never asked where. I still think about that.”`;
  return`“${hildaSaid(d)}<br><br>I saw the envelopes, you know. I thought it was none of my business.”<br><br>She holds it out. “So I'm saying something to you.”${bkSay(m)}`},c:[
 {l:'Go on',stay:1,ok:m=>!m.trS,f:m=>{m.trS=1;return''}},
 {l:'Open it with her',s:()=>`Then the free debt table ${hdAt()}, on Tuesday.`,tip:BRTIP,tag:'smart',ok:m=>!!m.trS,f:(m,F)=>`There were ten more behind the clock. By four o'clock they were in piles. On Tuesday the woman at the debt table said she had seen worse. She says that to everyone. ${brStart(m,F)}`},
 {l:'Ask what happened to them',s:'She remembers.',stay:1,ok:m=>m.trS===1,f:m=>{m.trS=2;return''}},
 {l:'Thank her, and take it inside',s:'Deal with it alone. The interest carries on.',tag:'risky',ok:m=>!!m.trS,f:m=>`“Course,” said Hilda. “You know where I am.” It went behind the clock, with the others. ${brNo(m)}`}]},
{id:'clock',ty:'Hard choice',st:'SF',max:6,t:'Behind the clock',due:m=>debtDue(m)&&!(m.trH&&!m.brNo&&!m.brA),ok:m=>debtDue(m)&&!(m.trH&&!m.brNo&&!m.brA),pic:()=>clockSVG(),
 x:m=>`The clock on the shelf has started to lean. That's the red envelopes behind it: ${C(m.d.card)} on the card, and climbing.<br><br>There's a notice up at the library. “Free debt table. ${hdTown().L[1]?'Community hall':'Next town'}, Tuesdays. Bring the envelopes. Yes, all of them.”${bkSay(m)}`,c:[
 {l:'Take them on Tuesday',s:'It costs nothing. They help you make a plan.',tip:BRTIP,tag:'smart',f:(m,F)=>`The woman at the debt table opened every one, and made two piles. She said she had seen worse. She says that to everyone. ${brStart(m,F)}`},
 {l:'Straighten the clock',s:'Deal with it alone. The interest carries on.',tag:'risky',f:m=>`${esc(m.name)} moved the clock forward a bit, to make room. ${brNo(m)}`}]}];
