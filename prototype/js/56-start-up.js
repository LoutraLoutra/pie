/* PIE game script: the card that remembers (Loutra, 25 Dec 2026, on the mock-up "A card that remembers": "This is great. Let's do it").
   A friend's start-up used to be an ordinary card, dealt fresh to every meeple. Now the same question goes round one family, and each time it knows a bit more.
   1. A friend who makes bags out of old sails asks for money. Five years or more later it has closed, got by or taken off. Then the eldest wants to know why the bag has a 4 on it.
   2. That child is grown up, and another friend asks. The card knows only what the child was told. If they weren't told, they can ring home, or look in the lining of the bag, so nothing is locked.
      Knowing opens one more answer: "what happens if it fails?". It never changes the odds, only how the bad news arrives.
   3. The grandchild mends the bag, wants to make them, and is now the one asking. Then somebody brings in the other half of the sail.
   F.su = {act: the life it began in, nm: the names, a0, a1: put in, r1: tax back, o1: 0 closed, 1 got by, 2 took off, p1: paid out, tell: 1 told, 0 "a present", tk: the child who asked, ta: how old they were,
           b0, a2, r2, o2, p2, rang, asked: the same in the second life, c0, a3: 'ask' | 'slow' | 'save', d: {scene: age it played}}.
   Money: the sum, the odds and the pay-outs are the game's own start-up offer (OFFERS, 02), and so is the tax relief. The stake waits in "Side bets" until the business ends one way or the other (suPay). Luck is drawn from the face, so playing the year again gives the same news.
   The bag stays in the home, and wears (onThings, 34). Players' families only: computer families and the audits keep the ordinary card (suOwn).
   Counts as a big scene. Functions and plain data only. Check: tools/start-up-check.js */
const SUA=5000,suO=()=>OFFERS.find(o=>o.id==='startup');
/* the story has this card, so the deck doesn't deal the plain one */
const suOwn=m=>{const F=FofM(m);return!!(F&&F.human&&!window.__audit)&&act()<=(F.su?F.su.act+2:2)};
const suLuck=(m,k)=>{const x=suO().res((nHash(m.fs,k)%1000)/1000);return x<1?0:x<5?1:2},suX=o=>suO().res([0,.6,.99][o]);
/* [name, the one to use if the family has it, face, colour, clothes] */
const SUWHO={teo:['Teo','Marlon',24152,'#2f6f8f','casual'],ines:['Ines','Carmel',39637,'#1f8a70','casual'],pri:['Priya','Sunita',77013,'#a8385f','shirt'],g:['Her','Her',5201,'#2f6f8f','casual']};
const suN=(G,k)=>G.nm[k];
const suP=(G,k,age,x,o={})=>hlP({n:G.nm[k]||'Her',fs:SUWHO[k][2],c:SUWHO[k][3]},age,x,{y:294,z:3,fit:SUWHO[k][4],...o});
/* tax back on what goes in, never more than the tax paid */
const suTax=(m,a)=>Math.round(Math.min(a*UK.eis,Math.max(0,incomeTax(onWork(FofM(m)||{},m)?wage(m):0))));
/* what to call the grandparent */
const suGr=m=>{const b=(m.anc||[])[1];return!b?'':m.mentee0||m.kinRel?b.name:fem(b)?'Gran':'Grandad'};

/* ---- the money ---- */
/* into the business: nothing is spent on anything else, and what tax gives back comes home at once */
function suPut(F,k,a){const m=F.m,G=F.su,r=a?suTax(m,a):0;G['a'+k]=a;G['r'+k]=r;G['o'+k]=suLuck(m,k===1?561:562);if(!a)return;const how=pay(F,a);addA(m,'scheme',a);if(r)addA(m,'cash',r);
  const n=k===1?G.nm.teo:G.nm.ines;log(F,`${C(a)} into ${n}'s business, ${how}.${r?` ${C(r)} came back as tax relief.`:''}`);F.cs.ev.push(`${m.name} put ${C(a)} into ${n}'s business, for a small share of it.`)}
/* out again, once: what the share came to in the end */
function suPay(F,k){const m=F.m,G=F.su,a=G['a'+k];if(!a||G['p'+k]!=null)return;const v=a*suX(G['o'+k]);G['p'+k]=v;take1(m,'scheme',a);addA(m,'cash',v);if(v<a/2)F.trig.push('basket');
  log(F,`${k===1?G.nm.teo:G.nm.ines}'s business: ${C(a)} became ${C(v)}.`)}
/* once a year: a life too full for the scene still gets its money and its news */
function suTick(F){const m=F.m,G=F.su;if(!G)return;const k=act()===G.act?1:act()===G.act+1?2:0;if(!k||G['a'+k]==null)return;const at=k===1?G.a0:G.b0,id=k===1?'five':'five2';
  if(G.d[id]||m.age-at<10)return;suPay(F,k);G.d[id]=m.age;const n=k===1?G.nm.teo:G.nm.ines,z=k===1?ncZ(0):ncZ(1);F.cs.ev.push([`${n}'s business closed.`,`${n}'s business is still going.`,`${n}'s business has taken off.`][G['o'+k]]+(G['a'+k]?` ${z.S} gave ${m.name} ${C(G['p'+k])} for a share that cost ${C(G['a'+k])}.`:''))}

/* ---- pictures ---- drawn for y 0 to 300, people standing at 294 */
/* the bag: how 0 new, 1 worn, 2 coming apart, 3 mended; n is the number off the sail */
const suBag=(x,y,s,how=0,n='4')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="${n==='7'?'M-13-24q-1-16 7-21M13-24q3 9 12 10':'M-13-24q0-24 13-24t13 24'}" fill="none" stroke="${how===3?'#c8442a':'#7a5a3c'}" stroke-width="4"/><path d="M-26-25h52l4 50q-30 6-60 0z" fill="${['#fbf4e2','#ece0c4','#e2d3b2','#ece0c4'][how]}" stroke="#b9a67f" stroke-width="1.5"/><path d="M-27.200-12h54.400" stroke="#2f6f8f" stroke-width="5" opacity="${how?.6:1}"/><g${how===2?' transform="rotate(9 0 10)"':''}>${nmTx(0,19,31,how?'#b9543f':'#c8442a',n)}</g>${how?'<path d="M12 14h13v10h-12z" fill="#7d9c86" stroke="#4e6b57" stroke-dasharray="2 2"/>':''}${how===3?'<path d="M-26-4l12 0 0 12-11 0z" fill="#e0b04a" stroke="#8c6717" stroke-dasharray="2 2"/>':''}${how===2?'<path d="M-24 20l-3 9M-18 23l1 8" stroke="#b9a67f" stroke-width="1.5"/>':''}</g>`;
/* in the home: the same bag, on its hook */
const suThing=how=>`<g transform="translate(24 40) scale(.9)"><circle cx="0" cy="-49" r="4" fill="#5a4028"/>${suBag(0,0,1,how)}</g>`;
const suCups='<path d="M140 226h112v10H140zM152 236v62M240 236v62" stroke="#6d4526" stroke-width="7" fill="#8a5a34"/>'+ptMugs([[172,224,'#b8285a'],[226,224,'#fff8ee']]);
const suTwo=(m,p,o={})=>kkArt(`<rect width="390" height="300" fill="${o.c||'#f0c987'}"/>${fmWin(m.reg||'bright',132,74,118,78)}<rect y="256" width="390" height="44" fill="${o.f||'#b9774a'}"/>${suCups}${o.bag==null?'':suBag(200,o.up?202:270,o.up?.6:.8,o.bag)}${kkMe(m,76,{mood:o.me})}${p}`,o.h);
/* low pictures for a question: what is on the table */
const suLow=(x,c='#f0c987')=>kkArt(`<rect width="390" height="300" fill="${c}"/><path d="M0 232h390v68H0z" fill="#b9774a"/><path d="M0 232h390v7H0z" fill="#945a35"/>${x}`,126);
const suCash=a=>`<g transform="rotate(-4 270 240)"><rect x="212" y="204" width="122" height="62" rx="4" fill="#fffdf4" stroke="#c7b79c" stroke-width="3"/>${nmTx(273,246,28,'#24375f',C(a)+'?')}</g>`;
const suShop=(G,o,x)=>kkArt(`<rect width="390" height="300" fill="#bcd9e2"/><rect y="252" width="390" height="48" fill="#a5a08f"/><path d="M96 92h206v162H96z" fill="#c9694a"/><rect x="108" y="102" width="182" height="34" fill="#fff8ee"/>${nmTx(199,126,20,'#1f5f7a',esc(G.nm.teo)+"'s bags")}${o?`<path d="M112 148h92v84h-92z" fill="#fff1c4"/><path d="M220 148h62v106h-62z" fill="#1f5f7a"/>${suBag(136,204,.68,0,'9')}${suBag(180,204,.68,0,'2')}`:'<path d="M112 148h92v84h-92zM220 148h62v106h-62z" fill="#5d4638"/><path d="M108 166h100M108 192h100M108 218h100M216 176h70M216 210h70" stroke="#b48a5e" stroke-width="12"/>'}${x}`);
const suWash=(o,x)=>kkArt(`<rect width="390" height="300" fill="${o?'#33405f':'#7d8794'}"/><rect y="250" width="390" height="50" fill="#59637a"/><rect x="112" y="74" width="170" height="82" rx="4" fill="${o?'#fdf6df':'#959da8'}"/>${o?'<path d="M114 132q38-9 83 0t83 0v22H114z" fill="#5fa3bd"/><path d="M184 130l22-34 12 34z" fill="#51606e"/>':'<path d="M112 74l170 82" stroke="#7d8794" stroke-width="3"/>'}${[122,172,222].map((q,i)=>`<rect x="${q}" y="176" width="48" height="76" rx="5" fill="#eef1f4"/><circle cx="${q+24}" cy="216" r="16" fill="${o?'#8ec6dc':'#5b6470'}" stroke="#aab4bf" stroke-width="5"/>${o?`<path d="M${q+12} 218q12-10 24 0q-4 10-12 10t-12-10z" fill="${['#c8442a','#e0b04a','#fff'][i]}"/>`:''}`).join('')}${x}`);
const suLoft=x=>kkArt(`<rect width="390" height="300" fill="#e7d3a6"/><rect y="252" width="390" height="48" fill="#a9784c"/><path d="M150 84h90v70h-90z" fill="#bfe0ec"/><path d="M150 84h90v70h-90zM195 84v70" fill="none" stroke="#fff8ee" stroke-width="6"/><rect x="132" y="222" width="130" height="9" rx="4" fill="#7a4d2c"/><path d="M146 231v66M248 231v66" stroke="#5f3b20" stroke-width="7"/><path d="M148 222v-9h50v9zM184 213v-22h-34v12h8v-3h14v13z" fill="#1d2b3a"/><circle cx="193" cy="198" r="7" fill="#c8442a"/>${x}`);
const suLetter=L=>suLow(suBag(96,262,1.1,1)+`<g transform="translate(266 236) rotate(-3) scale(1.2)"><rect x="-84" y="-34" width="168" height="${L.length*19+20}" rx="2" fill="#fffdf4" stroke="#c7b79c" stroke-width="2"/>${L.map((t,i)=>nmTx(0,-12+i*19,14,'#24375f',t)).join('')}</g>`,'#a9c9bd');
const SUC2={c:'#a9c9bd',f:'#9a7352'},SUC3={c:'#d8b9c9',f:'#8c6a58'};
const suIc=(how,n)=>()=>hlIc(`<g transform="translate(32 38) scale(.84)">${suBag(0,0,1,how,n)}</g>`);

/* ---- what the family knows ---- */
const suGot=(G,k)=>C(G['a'+k]*suX(G['o'+k]));
/* w: who did it, as the one telling it would say it; me: how they'd say "made ... " */
const suTold=(G,w,me)=>{const t=G.nm.teo,A=C(G.a1);return G.a1?[`${w} put ${A} into ${t}'s bags, and only ${suGot(G,1)} came back.`,`${w} put ${A} into ${t}'s bags, and got ${suGot(G,1)} back.`,`${w} put ${A} into ${t}'s bags, and it turned into ${suGot(G,1)}.`][G.o1]
  :[`${w} said no to ${t} and his bags. He closed a few years later.`,`${w} said no to ${t} and his bags. He did fine.`,`${w} said no to ${t} and his bags. It would have made ${me} ${C(SUA*suX(2))}.`][G.o1]};
const suKnows=(G,m)=>G.rang||G.tell===1&&G.tk===m.fs;
/* 5,000, 1,000 or no, with what each one takes on */
function suOps(F,k,no,nod,go){const m=F.m,can=[SUA,SUA/5].filter(a=>liquid(m)>=a),tx=a=>{const r=suTax(m,a);return r?` ${C(r)} of it comes back off my tax.`:''};
  return[...can.map(a=>kkO(a===SUA?KKIC.send:LTIC.two,`Put in ${C(a)}`,(a===SUA?'I might never see it again.':'A smaller share. I could stand to lose it.')+tx(a),()=>{suPut(F,k,a);return go(a)})),kkO(KKIC.no,no,nod,()=>{suPut(F,k,0);return go(0)})]}
const suTip=m=>suTax(m,SUA)?` There's <span class="tipu" data-tip="Enterprise Investment Scheme (EIS): when you put money into a young company that qualifies, ${ukpc('eis')} of it comes off your income tax. You can't get back more than the tax you paid.">tax relief</span> on it, too.`:'';

/* ---- the scenes ---- */
const SUS={
ask(F,m){const G=F.su,T=G.nm.teo,A=C(SUA),t=o=>suP(G,'teo',m.age,306,o);
  return{before:[{h:`${T}'s bags`,svg:suTwo(m,t(),{bag:0}),p:[`${T} makes bags out of old sails. He's brought one round. He wants a proper workshop, so he's asking his friends for ${A} each.`,`“You'd own a bit of it,” he said.${suTip(m)}`]},
    {h:'Shall I put money in?',svg:suLow(suBag(110,262,1.15,0)+suCash(SUA)),p:['“Most of these don\'t work,” he said, quite fast. “I\'m supposed to tell you that.”']}],st:'m',o:suOps(F,1,`Say no to ${T}`,'He\'s sitting right there.',a=>[
    {h:a?`${T}'s got his workshop`:`${T} finished his tea`,svg:suTwo(m,t({mood:a?'thriving':'content'}),{bag:0}),p:[a===SUA?`“Really?” said ${T}. He shook my hand, and then he shook it again.`:a?'“That\'s brilliant,” he said. “Honestly. That\'s a whole sewing machine.”':'“No, that\'s fair,” he said. Then he asked how work was.',`He left me the bag${a?'':' anyway'}. “It was sail number 47,” he said. “You've got the 4.”`]}])}},

five(F,m){const G=F.su,T=G.nm.teo,o=G.o1,a=G.a1,y=onYrs(m.age-G.a0),V=C(SUA*suX(2));suPay(F,1);F.cs.ev.push(`${T}'s bag business ${['closed','is still going','has taken off'][o]}.${a?` ${m.name}'s ${C(a)} became ${suGot(G,1)}.`:''}`);
  const Y=y[0].toUpperCase()+y.slice(1);
  return{before:[{h:[`${T}'s workshop has closed`,`${T}'s workshop is still going`,`Everybody wants one of ${T}'s bags`][o],svg:suShop(G,o,kkMe(m,50,{mood:o||!a?'content':'worried'})+suBag(80,262,.55,1)+suP(G,'teo',m.age,340,{mood:o?'thriving':'worried'})),
    p:a?[[`${Y} on, he came round to tell me himself. There was ${suGot(G,1)} left of my ${C(a)}, and he'd put it in an envelope.`,'“Is that the bag?” he said. It was. I\'d just been to the shops with it.'],
      [`${Y} on, he bought my share back for ${suGot(G,1)}. I'd put in ${C(a)}.`,'“Told you,” he said. He hadn\'t. He\'d told me the opposite.'],
      [`A big shop had ordered four thousand. ${Y} on, my ${C(a)} had turned into ${suGot(G,1)}.`,'I read the letter standing up. Then I sat down and read it again.']][o]
     :[[`${Y} on, he told me at the bus stop. They were selling the sewing machines on Friday.`,'“You were right not to,” he said. I said I hadn\'t been right, I\'d been scared. It was a long wait for that bus.'],
      [`It's ${y} since I said no. Eleven people work there now, and he waves when I go past.`,'I wave back with the bag.'],
      [`A big shop had ordered four thousand. The ${C(SUA)} he asked me for, ${y} ago, would be ${V} now.`,'A man at the bus stop worked that out for me on the back of an envelope. I hadn\'t asked him to.']][o]}]}},

tell(F,m){const G=F.su,T=G.nm.teo,k=m.kids[0],n=esc(k.name),z=ncZ(k.fs),age=kidAge(m,k),a=G.a1,K=o=>suTwo(m,hlP(ltK(m,k),age,286,{y:294,z:age<11?2.4:age<14?2.7:3,...o}),{bag:1});G.tk=k.fs;G.ta=age;
  return{before:[{h:'Why has it only got a 4?',svg:K(),p:[`${n} takes ${T}'s old bag to school. “Why's it only got a 4?” ${z.s} said.`,`I told ${z.o} about the sail, and how ${T} started. “Did you give him some money, then?”`]},
    {h:`What do I tell ${n}?`,svg:suLow(suBag(195,262,1.25,1)),p:[a?`I put in ${C(a)}, and got ${suGot(G,1)} back.`:'He asked me to, and I said no.']}],st:'r',o:[
    kkO(KKIC.talk,'What happened',`${a?'Even how much.':'Even that I said no.'} ${z.S}'ll tell everybody at school.`,()=>{G.tell=1;fx(F,`Telling ${k.name} about ${T}`,{r:3});F.cs.ev.push(`${m.name} told ${k.name} about the money and ${T}'s bags.`);return[{h:`I told ${z.o}`,svg:K({mood:'thriving'}),p:a?[`I told ${z.o} how much I put in, and how much came back.`,[`${n} looked at the bag. “That's a really expensive bag,” ${z.s} said.`,`“And you got a bag?” said ${n}.`,`“Do it again,” said ${n}.`][G.o1]]:['“He asked me to,” I said, “and I said no.”',`“And he still gave you a bag?” said ${n}.`]}]}),
    kkO(suIc(1),'“It was a present”',`It was. It isn't what ${z.s} asked.`,()=>{G.tell=0;return[{h:'“It was a present”',svg:K(),p:[`“But did you?” said ${n}.`,`I asked ${z.o} if ${z.s}'d done ${z.p} homework.`]}]})]}},

ask2(F,m){const G=F.su,T=G.nm.teo,I=G.nm.ines,W=hlC(m),w=esc(W),P=m.anc[0],z=ncZ(P.fs),E=onElder(m),i=o=>suP(G,'ines',m.age,306,o),two=(o,b=1)=>suTwo(m,i(o),{...SUC2,bag:b}),A=C(SUA);
  const said=a=>[{h:a?`“You're in?” said ${I}`:`“Okay,” said ${I}`,svg:two({mood:a?'thriving':'content'}),p:a?['“You\'re actually in?”','She picked the first film there and then. It was the one with the shark.']:['“Okay. But you\'ll still come?”','I said I\'d bring my sheets.']}];
  const ops=()=>suOps(F,2,`Say no to ${I}`,G.asked?'She\'ll know why.':'I\'ll have to say it to her face.',said),low=()=>suLow(suBag(110,262,1.15,1)+suCash(SUA),'#a9c9bd');
  const fail=kkO(KKIC.talk,'Ask her what happens if it fails','It\'ll spoil the evening. She\'s brought a list of films.',()=>{G.asked=1;return{before:[{h:'If it fails',svg:two({mood:'worried'}),p:[`${I} put her list down. “If it fails, I've lost your money,” she said, “and I've still got to sit next to you at quiz night.”`,'We laughed, and then we stopped. We talked about it properly after that, until gone eleven.']},{h:'So, shall I put money in?',svg:low(),p:[`${I} wants ${A} for a small share.`]}],st:'m',o:ops()}});
  const q=()=>({h:'Shall I put money in?',svg:low(),p:['“Most of these don\'t work,” she said. “You do know that?”']});
  /* what the lining of the bag still holds, if nobody is there to ring */
  const lin=G.a1?[[`Sorry about the ${C(G.a1)}.`,`Here's the ${suGot(G,1)} left.`],['I told you it might',`not. Here's ${suGot(G,1)}.`],[`Here's your ${suGot(G,1)}.`,'I had to sit down.']][G.o1]:[['We close on Friday.','Please keep the bag.'],['Eleven of us now!','Please keep the bag.'],['Four thousand bags!','Please keep yours.']][G.o1];
  const find=E?kkO(KKIC.talk,`Ring ${w} about the bag`,`${I} will have to wait, and she's no good at that.`,()=>{G.rang=1;return{before:[{h:`I asked ${w} about the bag`,svg:ltRing(m,ltPar(m)||{n:E.n,fs:E.fs,age:E.age,c:'#b8285a'}),p:[G.tk===m.fs?`“You asked me that when you were ${onN(G.ta)},” said ${w}. Then ${z.s} told me.`:`“${T},” said ${w}. “I haven't thought about him for years.”`,`“${suTold(G,'I','me')}”`,`“I wanted to ask what we'd do if it went wrong,” ${z.s} said. “I didn't like to.”`]},q()],st:'m',o:[fail,...ops()]}})
   :kkO(suIc(1),'Look in the bag first','There\'s something in the lining. I\'ve felt it for years.',()=>{G.rang=1;return{before:[{h:'In the lining',svg:suLetter(lin),p:[`It was a letter to ${w}, from ${T}. ${suTold(G,W==='Mum'||W==='Dad'?W:z.S,z.o)}`,`${z.S}'d written on the back. “Ask what we do if it goes wrong.” It didn't say if ${z.s} had.`]},q()],st:'m',o:[fail,...ops()]}});
  const kn=suKnows(G,m);
  return{before:[{h:`${I}'s launderette`,svg:two(),p:[`${I} is a friend of mine. She wants to open a launderette that shows films.`,`She's asking her friends for ${A} each, for a small share.${suTip(m)}`]},
    {h:'The bag by the door',svg:suLow(suBag(195,258,1.3,1),'#a9c9bd'),p:kn?[`I've still got ${w}'s old bag. I know that story. ${suTold(G,W==='Mum'||W==='Dad'?W:z.S,z.o)}`,'I looked at it while she talked.']:[`I've still got ${w}'s old bag. There's some story about it, and a man called ${T}, and money.`,G.tell===0&&G.tk===m.fs?'I asked once. I was told it was a present.':'I never asked.']},q()],st:'m',o:[kn?fail:find,...ops()]}},

five2(F,m){const G=F.su,I=G.nm.ines,o=G.o2,a=G.a2,y=onYrs(m.age-G.b0),Y=y[0].toUpperCase()+y.slice(1),V=C(SUA*suX(2)),w=esc(hlC(m));suPay(F,2);F.cs.ev.push(`${I}'s launderette ${['closed','is still going','has nine branches now'][o]}.${a?` ${m.name}'s ${C(a)} became ${suGot(G,2)}.`:''}`);
  if(a&&!o)fx(F,G.asked?`Still friends with ${I}`:`Not talking to ${I}`,{r:G.asked?2:-4});
  return{before:[{h:[`${I}'s launderette has closed`,`${I}'s launderette is still going`,`${I} has nine launderettes now`][o],svg:suWash(o,kkMe(m,56,{mood:o||!a?'content':'worried'})+suBag(90,262,.55,2)+suP(G,'ines',m.age,336,{mood:o?'thriving':'worried'})),
    p:[...a?[G.asked?[`${Y} on, she rang me the same night. “Right,” she said. “It's that conversation.” I got ${suGot(G,2)} back of my ${C(a)}.`,'She still sits next to me at quiz night.']:[`I heard it at the bus stop. ${I} had been going the long way round, so she wouldn't have to pass my door.`,`I got ${suGot(G,2)} back of my ${C(a)}. It came in the post.`],
      [`${Y} on, she bought my share back for ${suGot(G,2)}. I'd put in ${C(a)}.`,'Tuesdays are towels and a murder.'],
      [`${Y} on, my ${C(a)} has turned into ${suGot(G,2)}.`,`“I only did it for the films,” I told her. “No you didn't,” said ${I}.`]][o]
     :[[`Four people came to the last film. I'd said no to the money, ${y} ago, but I was one of the four.`,`“You did warn me,” said ${I}. I hadn't. I'd only said no.`],
      ['Tuesdays are towels and a murder. I go most weeks.',`${I} has never mentioned that I said no to the money. Her mum has.`],
      [`The ${C(SUA)} she asked me for, ${y} ago, would be ${V} now.`,'I still have to pay for the dryer.']][o],`I brought my towels home in ${w}'s old bag. The 4 is coming off.`]}]}},

ask3(F,m){const G=F.su,Q=G.nm.pri,g=esc(suGr(m)),W=hlC(m),par=W==='Mum'||W==='Dad',w=esc(W),P=m.anc[0],z=ncZ(P.fs),E=onElder(m),pal=onPals(m)[0],I=G.nm.ines,A=C(SUA),lo=C(SUA/5),pr=(o,b=3)=>suTwo(m,suP(G,'pri',m.age,306,o),{...SUC3,bag:b,me:o&&o.me}),low=()=>suLow(suBag(110,262,1.15,3)+suCash(SUA),'#d8b9c9');
  const ev=t=>F.cs.ev.push(`${m.name} ${t}`),
   ask=()=>kkO(KKIC.send,`Ask ${Q} for ${A}`,'She\'ll say yes before I\'ve finished. That\'s what worries me.',()=>{G.a3='ask';G.c0=m.age;fx(F,'A workshop of my own',{p:5});ev(`asked ${Q} for ${A}, and started making bags out of old sails.`);return[{h:`I asked ${Q}`,svg:pr({mood:'thriving'}),p:['“Most of these don\'t work,” I said, quite fast. “I\'m supposed to tell you that.”',`“Yes,” said ${Q}. “Obviously, yes.” I don't think she heard me.`]}]}),
   slow=()=>kkO(KKIC.talk,'Tell her how it could fail, then ask','She might say no. She might say less.',()=>{G.a3='slow';G.c0=m.age;fx(F,'One table in the shed',{p:4,r:2});ev(`told ${Q} how it could fail before asking, and started making bags with ${lo} and one table.`);return[{h:`I told ${Q} first`,svg:pr({}),p:['“Most of these don\'t work,” I said. I said it slowly, and I waited.',`${Q} took a week. “I can lose ${lo},” she said. “I can't lose ${A}.” So I started with one table, in the shed.`]}]}),
   save=()=>kkO(LTIC.job,'Save up instead','Three years of extra evenings and Saturdays.',()=>{G.a3='save';G.c0=m.age;fx(F,'Evenings and Saturdays',{p:5,f:-5});ev(`took on extra evenings and Saturdays, to pay for a workshop without asking anybody.`);return[{h:'Evenings and Saturdays',svg:suLoft(kkMe(m,72)+suP(G,'pri',m.age,322)),p:[`I did it all in evenings and Saturdays, one machine at a time. ${Q} heard about it from somebody at the shop.`,'“You could have asked me,” she said. “I know,” I said. “That\'s why I didn\'t.”']}]});
  const who=E&&par?{n:w,s:z.s,svg:()=>suTwo(m,hlP({n:E.n,fs:E.fs,c:'#b8285a'},E.age,306,{y:294,z:3,fit:'cardigan'}),{...SUC3,bag:3})}:{n:esc(pal.n),s:ncZ(pal.fs).s,svg:()=>suTwo(m,hlP({n:pal.n,fs:pal.fs,c:'#e08a1c'},m.age,306,{y:294,z:3}),{...SUC3,bag:3})};
  const prac=kkO(LTIC.read,`Practise on ${who.n} first`,`${who.s==='she'?'She':'He'}'ll have something to say.`,()=>({before:[{h:`${who.n} is ${Q}`,svg:who.svg(),p:[`“Go on, then,” said ${who.n}. “I'm ${Q}.” So I did the whole speech.`,`“You've missed out what happens if it goes wrong,” ${who.s} said.${E&&par&&G.a2!=null?` “So did ${I}. And I never asked.”`:' “They always do.”'}`]},{h:'So, do I ask her?',svg:low(),p:[`I need ${A} to start.`]}],st:'mrpf',o:[ask(),slow(),save()]}));
  const past=G.a2==null?[suKnows(G,m)||G.tell===1?`A friend asked ${g||'somebody'} for money once, and that's where the bag came from.`:'There\'s some story about that bag. Nobody ever tells it the same way twice.']
   :G.asked?[`A friend called ${I} asked ${par?w:esc(P.name)} for money once. They talked about what they'd do if it failed, until gone eleven.`,`${z.S} still ${P.at<=m.age?'went on about it, years later':'goes on about it'}.`.replace(/still went/,'went')]
   :G.a2?[[`${par?w:esc(P.name)} put ${C(G.a2)} into ${I}'s launderette, and lost nearly all of it.`,'They didn\'t speak all winter.'],[`${par?w:esc(P.name)} put ${C(G.a2)} into ${I}'s launderette, and got a bit more back.`,'They never talked about what would have happened if it hadn\'t.'],[`${par?w:esc(P.name)} put ${C(G.a2)} into ${I}'s launderette, and it paid for our kitchen.`,'They never talked about what would have happened if it hadn\'t.']][G.o2]
   :[`A friend called ${I} asked ${par?w:esc(P.name)} for money once, and ${z.s} said no.`,'They could both tell you what they were wearing.'];
  return{before:[{h:g?`${g}'s bag`:'The old bag',svg:suLow(suBag(195,258,1.3,3),'#d8b9c9'),p:[`I mended ${g?`${g}'s`:'the'} old bag, and people kept asking me where I'd got it. So I want to make them.`,`I need ${A} to start. My friend ${Q}'s got it. I've known her since we were six.`]},
    {h:'The last time somebody asked',svg:pr({}),p:past},{h:`Do I ask ${Q} for the money?`,svg:low(),p:[`I've been to see her twice now, and talked about the weather.`]}],st:'mrpf',o:[ask(),G.asked?slow():prac,save()]}},

mend(F,m){const G=F.su,g=esc(suGr(m)),a=G.a3,v={ask:700,slow:400,save:900}[a],y=onYrs(m.age-G.c0),girl=o=>suP(G,'g',31,322,o);addA(m,'cash',v);log(F,`Bags made from old sails: ${C(v)} for the year, after the cloth and the rent. It went into the Safety jar.`);F.cs.ev.push(`A stranger brought ${m.name} the other half of sail 47 to mend.`);
  const Y=y[0].toUpperCase()+y.slice(1);
  return{before:[{h:'Is it working?',svg:suLoft(kkMe(m,72)),p:[`${Y} on, I still can't tell you if it's going to work. Some months it does.`,`Last year it made me ${C(v)}, after the cloth and the rent${a==='save'?'':` and ${G.nm.pri}'s share`}. I've still got my job.`]},
    {h:'A bag to mend',svg:suLoft(kkMe(m,72)+suBag(240,196,.85,1,'7')+girl()),p:['A woman came in with an old bag. The strap had gone. “My grandad used to make these,” she said.',`It had a 7 on it. I got ${g?`${g}'s`:'mine'} down off the hook.`],b:'Put them side by side'},
    {h:'Sail number 47',svg:kkArt(`<rect width="390" height="300" fill="#e7d3a6"/><rect y="232" width="390" height="68" fill="#7a4d2c"/>${suBag(130,196,1.95,3)}${suBag(256,196,1.95,1,'7')}`),p:['“He always said there was another one,” she said.']}]}}
};

/* ---- when ---- */
/* which scene is due. It lets everything with a deadline go first, and waits for the rest of the family's stories to leave it room */
function suDue(F){const m=F.m,a=m.age,A=act(),G=F.su;if(m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1||hOn(m)||m.homeless||m.study>0||m.crg||m.cp)return null;
  const big=[...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length;if(big>=3||m.sch2==null&&lnKid(m,10,10)&&lnDue(F)||ncNine(m)||hfReady(F)||enReady(F))return null;
  const room=late=>big<(late?3:2),purse=lo=>liquid(m)>=(a>=lo+7?SUA/5+500:SUA+1000)&&!(m.d.card>500);
  if(!G)return A<=2&&a>=24&&a<=45&&room()&&onWork(F,m)&&purse(24)&&(onGet(m,'trip')||a>=26)?'ask':null;
  if(A===G.act){if(G.a1==null)return null;const y=a-G.a0,k=m.kids[0];
    if(!G.d.five)return y>=5&&room(y>6)?'five':null;
    return!G.d.tell&&A<S.gens-1&&k&&!k.dead&&!k.gone&&!k.fost&&kidAge(m,k)>=7&&kidAge(m,k)<=16&&room(kidAge(m,k)>13)?'tell':null}
  if(!(m.anc||[])[0]||!hlC(m))return null;
  if(A===G.act+1){if(G.a2==null)return a>=24&&a<=50&&room(a>34)&&onWork(F,m)&&purse(24)?'ask2':null;const y=a-G.b0;return!G.d.five2&&y>=5&&room(y>6)?'five2':null}
  if(A===G.act+2){if(!G.a3)return a>=25&&a<=55&&room(a>34)&&onWork(F,m)?'ask3':null;const y=a-G.c0;return!G.d.mend&&y>=(G.a3==='save'?4:2)&&room(y>4)&&onWork(F,m)?'mend':null}
  return null}
/* called once a year from liveYears, after the three knocks */
function suYear(F){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;suTick(F);const id=suDue(F);if(!id)return null;
  if(id==='ask'){const used=nmUsed(m);F.su={act:act(),a0:m.age,nm:Object.fromEntries(Object.entries(SUWHO).map(([k,w])=>[k,used.includes(w[0])?w[1]:w[0]])),d:{}}}if(id==='ask2')F.su.b0=m.age;
  /* a name somebody in this life has since been given */
  const G=F.su,used=nmUsed(m),k={ask2:'ines',ask3:'pri'}[id];if(k&&used.includes(G.nm[k]))G.nm[k]=SUWHO[k][1];
  const q=SUS[id](F,m);G.d[id]=m.age;m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('startup');return hlPlay({age:m.age,...q})}
/* the bag at home: new, then worn, then mended by the one who makes them */
function suBagAt(m){const F=FofM(m),G=F&&F.human&&F.su;if(!G||G.a1==null)return null;const d=act()-G.act,W=['Mum','Dad'].includes(hlC(m))?hlC(m)+'\'s':'an',T=G.nm.teo;if(d<0||d>2)return null;
  return d===0?[G.d.five?'bag1':'bag0',`A bag ${T} made from an old sail. It says 4`]:d===1?[G.d.five2?'bag2':'bag1',`${W==='an'?'An':W} old bag, made from a sail`]:G.a3?['bag3','The old sail bag, mended']:['bag2','An old bag, made from a sail']}
/* start a family part-way through the story, for a bot or a check: the act it began in, then any of F.su's own answers */
function suStory(F,o={}){F.su={act:0,a0:28,nm:Object.fromEntries(Object.entries(SUWHO).map(([k,w])=>[k,w[0]])),d:{},...o};return F.su}
