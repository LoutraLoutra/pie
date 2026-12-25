/* PIE game script: whose turn is it? (Loutra, 25 Dec 2026: "Add family toast story", from the mock-up https://claude.ai/artifact/JhDbKVi61B9WE1Vq9tJe3X ).
   Every Midwinter, when the plates are empty, somebody in this family stands up and says “To the ones who tried.” Everybody else says “Whose turn is it?”, and then somebody does the washing-up.
     soMomToast  at nine, in a new player's childhood: a joke about who washes up
     'here'      the Midwinter after something this family tried didn't come off, while Gran or the parent who says it is still alive
     'gone'      the same supper once they have died: say it, or start clearing the plates and hear somebody else say it
     'ask'       in the last life (grandchildren have names only there), a grandchild asks “Tried what?”, and the answers are what this family really tried, in this life and the ones before
   With nothing to toast there is no supper (wtTried): a pot that stopped, the key to the hall that nobody else would take, a friend's business that closed after this family put money in. Something they chose not to try never counts.
   One supper and one question a life at most. No slice, score or money moves, every answer is a fair one, and no card says what the toast means.
   The uncle who washes up, his wrong words to the song, the paper star and the photographs stay with the family.
   F.wt = {un: the uncle's name, d: {scene + life: age}}. Players' families only, never in the audits. Counts as a big scene. Functions and plain data only. Check: tools/whose-turn-check.js */
const wtOf=F=>F.wt??={d:{}};
const wtName=no=>['Len','Stan','Cliff'].find(n=>!no.some(x=>x&&x.slice(0,3)===n.slice(0,3)))||'Len';
/* the uncle keeps the name he had in the childhood, when there was one */
const wtUn=(F,m)=>{const G=wtOf(F),so=S.lived&&S.su&&S.su.so;return G.un??=so&&so.un||wtName(nmUsed(m))};
const wtUnFs=fs=>((fs*19+6)&~1)>>>0;

/* what this family tried that didn't come off, latest first: k = what, act = whose life, a = that person's age when it ended */
function wtTried(F){const L=[],P=F.pot,H=F.hall,U=F.su;
  if(P&&P.a==='stop'&&P.nm)L.push({k:'pot',act:P.act,a:P.a0});
  if(H&&H.k==='take'&&H.d['after'+H.A])L.push({k:'hall',act:H.A,a:H.d['after'+H.A]});
  if(U&&U.a1>0&&U.o1===0&&U.d.five)L.push({k:'bags',act:U.act,a:U.d.five});
  if(U&&U.a2>0&&U.o2===0&&U.d.five2)L.push({k:'films',act:U.act+1,a:U.d.five2});
  return L.filter(t=>t.act<=act()).sort((x,y)=>y.act-x.act||y.a-x.a)}

/* ---- pictures ---- drawn for y 40 to 310 */
const WTWALL=['#e9b872','#8fb8ae','#e39a7d'],WTCUP=['#e8e2d4','#d05a48','#4f8fb0','#e5b445','#7fa67a'];
const wtCup=c=>`<path d="M-4.500-8h9l-1 9h-7z" fill="${c}" stroke="#00000030" stroke-width=".6"/><path d="M4.200-6q4 2.500-.8 5" fill="none" stroke="${c}" stroke-width="1.500"/>`;
const wtArt=x=>fmArt(x,270,40);
const wtWin=(x,y)=>`<rect x="${x}" y="${y}" width="92" height="84" fill="#26304f"/>${[[8,12],[30,40],[52,8],[70,52],[18,60],[44,66],[84,24],[62,30]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2" fill="#fff"/>`).join('')}<path d="M${x} ${y+74}q24-9 46-2t46-2v14h-92z" fill="#e6edf5"/><path d="M${x} ${y}h92v84h-92zM${x+46} ${y}v84" fill="none" stroke="#fffaf0" stroke-width="6"/>`;
const wtStar=(x,y,old)=>`<path d="M${x} ${y-44}V${y-16}" stroke="#6b5a48" stroke-width="1.500"/><path transform="translate(${x} ${y}) rotate(${old?9:0})" d="M0-18l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="${old?'#e9d9a8':'#ffd65c'}" stroke="#b98d2a" stroke-width="1.500"/>`;
const wtChain=C=>'<path d="M0 50q98 34 195 6t195-6" fill="none" stroke="#fff" stroke-width="1.500" opacity=".5"/>'+[...Array(20)].map((_,i)=>{const x=10+i*19.5,t=x<195?x/195:(x-195)/195,y=50+(x<195?68*t*(1-t)+6*t:6*(1-t)-34*t*(1-t));return`<ellipse cx="${x}" cy="${(y+3).toFixed(1)}" rx="9" ry="6" fill="none" stroke="${C[i%3]}" stroke-width="4"/>`}).join('');
const wtPhoto=(fs,age,x)=>`<svg x="${x}" y="84" width="40" height="44" viewBox="-17 -53 34 37"><rect x="-17" y="-53" width="34" height="37" fill="#f3e9d6"/>${fmFig(fs,age,0,0,1,{fit:'cardigan',col:'#7d4a8c'})}</svg><rect x="${x}" y="84" width="40" height="44" fill="none" stroke="#6d4526" stroke-width="4"/>`;
const wtFront=()=>{const pl=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="25" ry="6" fill="#fff" stroke="#cfd6dd" stroke-width="1.500"/><path d="M${x-9} ${y}q9 4 17-1" stroke="#b97a3a" stroke-width="2.500" fill="none"/>`,ca=x=>`<path d="M${x-3} 246v-20h6v20z" fill="#fff6df"/><path d="M${x} 214q6 7 0 11q-6-4 0-11z" fill="#ffb52e"/><circle cx="${x}" cy="221" r="17" fill="#ffd65c" opacity=".22"/>`;
  return`<path d="M0 236h390v74H0z" fill="#b3392f"/><path d="M0 236h390v13H0z" fill="#c9493d"/>${pl(44,243)}${pl(120,245)}${pl(270,245)}${pl(346,243)}<path d="M181 231q15 6 30-3l7-2q-3 19-14 19h-14q-9-2-9-14z" fill="#e8e2d4" stroke="#a99c88" stroke-width="1.500"/>${ca(158)}${ca(236)}`};
/* one person: {n, fs, age, c: the colour they always wear}. up = cup in the air */
const wtFig=(p,x,o={})=>{const kid=p.age<12,z=o.z||(kid?1.75:2.35),y=(o.y||(kid?272:292))-(o.st?(kid?28:20):0),k=o.c||0;
  return fmFig(p.fs,p.age,x,y,z,{name:p.n,mood:o.mood,col:p.c,fit:p.age>57?'cardigan':'casual'})+(o.up?`<g transform="translate(${x+15.5*z} ${y-34*z}) scale(${z})"><path d="M-1 2L1.500-13" stroke="${p.c}" stroke-width="7" stroke-linecap="round"/><circle cx="2" cy="-17" r="3.300" fill="${ncLook(p.fs)[0]}"/><g transform="translate(2 -18.500)">${wtCup(WTCUP[k%5])}</g></g>`:'')};
/* L: who is there, [person, options]; o: up = every cup in the air, pics: [[fs, age]] on the wall, i: which life's kitchen */
function wtSupper(L,o={}){const i=o.i??act()%3,X=L.length>4?[48,122,196,268,336]:L.length>3?[62,150,240,328]:L.length>2?[88,196,304]:[128,262];
  return wtArt(`<rect width="390" height="310" fill="${WTWALL[i]}"/>${wtChain(i===1?['#2c5c8a','#fff6df','#e5b445']:['#b3392f','#2e7d4f','#fff6df'])}${wtWin(20,82)}${wtStar(338,126,i)}${(o.pics||[]).slice(0,3).map(([f,a],j)=>wtPhoto(f,a,132+j*52)).join('')}${L.map(([p,q={}],j)=>wtFig(p,X[j],{up:o.up,mood:o.mood,...q,c:j})).join('')}${wtFront()}`)}
const wtTowel=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-15 0h30l3 44h-36z" fill="#fff6df" stroke="#cdbf9e" stroke-width="1.500"/><path d="M-16 11h32M-17 33h34" stroke="#b3392f" stroke-width="4"/></g>`;
/* the sink: one washes, and somebody can dry */
function wtSink(w,d,o={}){const i=o.i??act()%3;return wtArt(`<rect width="390" height="310" fill="${WTWALL[i]}"/><rect y="196" width="390" height="24" fill="#ffffff55"/>${wtWin(150,58)}<path d="M30 92h84v7H30zM276 92h84v7h-84z" fill="#7a5a3c"/>${[44,64,84].map((x,j)=>`<g transform="translate(${x} 92) scale(1.500)">${wtCup(WTCUP[j+1])}</g>`).join('')}${[296,316,336].map(x=>`<ellipse cx="${x}" cy="78" rx="6" ry="14" fill="#fff" stroke="#cfd6dd"/>`).join('')}${wtFig(w,196,{y:276,mood:o.mood})}${d?wtFig(d,86,{y:d.age<12?270:276,mood:o.mood2||'content'}):''}<path d="M0 238h390v72H0z" fill="#7b5a44"/><path d="M0 230h390v14H0z" fill="#d9d2c4"/><path d="M142 230h106l-7 42h-92z" fill="#f4f1ea" stroke="#c6beb0" stroke-width="2"/><g fill="#fff" stroke="#d5e3ea" stroke-width="1.500">${[[152,229,9],[168,224,12],[188,228,10],[206,223,13],[224,227,10],[239,230,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>${[0,1,2,3,4].map(j=>`<ellipse cx="312" cy="${228-j*6}" rx="33" ry="6" fill="#fff" stroke="#c4ccd4" stroke-width="1.500"/>`).join('')}${d&&!o.nt?wtTowel(96,232):''}`)}
const WTIC={cup:()=>hlIc(`<g transform="translate(29 50) scale(4.600)">${wtCup('#d05a48')}</g>`),plates:()=>hlIc([0,1,2,3].map(i=>`<ellipse cx="32" cy="${48-i*8}" rx="26" ry="8" fill="#fff" stroke="#8d97a3" stroke-width="2.500"/>`).join('')),towel:()=>hlIc(`<g transform="translate(32 8) scale(1.100)">${wtTowel(0,0)}</g>`),talk:()=>hlIc(ONIC.talk),tin:()=>PTIC.stop(),spoon:()=>HDIC.key(),bag:()=>hlIc(suBag(32,58,.5,1)),films:()=>hlIc('<rect x="6" y="18" width="38" height="30" rx="4" fill="#3a2838"/><path d="M44 28l14-9v28l-14-9z" fill="#3a2838"/><circle cx="17" cy="12" r="8" fill="#8d97a3"/><circle cx="35" cy="12" r="8" fill="#8d97a3"/>'),wall:()=>hlIc('<path d="M6 44h52v14H6z" fill="#a99c97"/><g fill="#d9b679" stroke="#a8713f" stroke-width="2"><rect x="8" y="32" width="22" height="12" rx="6"/><rect x="34" y="32" width="22" height="12" rx="6"/><rect x="21" y="20" width="22" height="12" rx="6"/></g>')};

/* ---- nine years old ---- the uncle's name goes on the suitcase (so.un), and from there to the family */
const soMomToast=so=>{const fs=fmFs(so),un=so.un=wtName([NAMES[so.name],...FMKID.flatMap(k=>k.n)]),me={n:'',fs,age:9,c:'#e0912a'},gran={n:'Gran',fs:ncGranFs(fs),age:59,c:'#7d4a8c'},U={n:un,fs:wtUnFs(fs),age:36,c:'#2e7d4f'},mum={n:'Mum',fs:fmMum(fs),age:39,c:'#b8285a'},dad={n:'Dad',fs:ncDadFs(fs),age:40,c:'#3f6fb0'},Un='Uncle '+un,i=0;
  return hlPlay({age:9,before:[
    {h:'Midwinter supper',svg:wtSupper([[dad],[me],[gran,{st:1,up:1}],[U],[mum]],{i,up:1,mood:'thriving'}),p:['Every Midwinter, when the plates are empty, Gran stands up with her cup. “To the ones who tried,” she says.',`“Whose turn is it?” says everybody else, and they all look at ${Un}.`],b:'What does he do?'},
    {h:'Tried what?',svg:wtSink(U,me,{i,nt:1,mood:'worried'}),p:['He does the washing-up. It\'s been his turn every year I can remember, and I\'m nine.','I did wonder what they\'d tried.']}],
   o:[{ic:WTIC.talk,t:'Ask Gran',d:'She\'s still sitting at the table.',go:()=>[{h:'I asked Gran',svg:wtSupper([[me],[gran]],{i}),p:[`“The sea wall, the first time,” said Gran. “Twelve of them, out all night with sandbags. My dad was one.”`,'“Did it work?” I said. “No,” said Gran. “Drink your squash.”']}]},
    {ic:WTIC.plates,t:`Ask ${Un}`,d:'He\'s got his sleeves rolled up.',go:()=>[{h:`I asked ${Un}`,svg:wtSink(U,me,{i,mood:'thriving'}),p:[`“I've tried hiding,” said ${Un}. “I've tried a bad back.” “No,” I said, “the ones in the toast.”`,'“Oh, them. That was the sea wall. Twelve of them, out all night with sandbags.” He looked for the big spoon. “It went anyway.”']}]},
    {ic:WTIC.towel,t:'Dry the plates and listen',d:'You hear more with a tea towel.',go:()=>[{h:'I dried the plates',svg:wtSink(U,me,{i,mood:'thriving'}),p:[`${Un} sang the whole time. He doesn't know the words. Behind us, Gran was telling Mum about the sea wall, and the twelve who'd stayed out all night with sandbags.`,'“It went anyway,” said Dad. “I know it went,” said Gran.']}]}]})};

/* ---- who is at the table ---- */
const WTME=['#e0912a','#1f8a94','#d9572b'];
const wtMe=m=>({n:m.name,fs:m.fs,age:m.age,c:WTME[act()%3]});
const wtKids=m=>m.kids.filter(k=>!k.dead&&!k.gone&&!k.brk&&kidAge(m,k)>=5).map(k=>({n:k.name,fs:k.fs,age:kidAge(m,k),c:WTME[(act()+1)%3]}));
const wtPt=m=>m.pt&&m.pt.on?{n:m.pt.name,fs:m.pt.fs,age:m.age+(m.pt.off||0),c:'#a8385f'}:null,wtPal=(m,i=0)=>{const p=onPals(m)[i];return p&&{n:p.n,fs:p.fs,age:m.age,c:['#6a4fa3','#3f6fb0'][i]}};
/* the uncle is about twenty-seven years older, so he washes up until he is eighty-five. After him it's whoever is there */
const wtUncle=(F,m)=>act()===0&&!(m.anc||[])[0]&&m.age<=58?{n:'Uncle '+wtUn(F,m),fs:wtUnFs(m.fs),age:m.age+27,c:'#2e7d4f',un:1}:null;
/* who does the washing-up, and who else could stand up and say it */
function wtCast(F,m){const K=wtKids(m),small=K.find(k=>k.age<=16),big=K.find(k=>k.age>=17),P=wtPt(m),W=wtUncle(F,m)||P||big||wtPal(m),T=[small,P,big,wtPal(m),wtPal(m,1)].find(x=>x&&x!==W&&x.n!==W.n);return{W,T,kid:small}}
/* those who used to say it, in photographs */
const wtPics=(F,m)=>{const A=(m.anc||[]).filter(a=>a.at<=m.age&&a.fs!=null).map(a=>[a.fs,70]);if(act()===0?ncOf(F).gone:ncOf(F).el)A.push([act()===0?ncGranFs(m.fs):ncOf(F).el.g.fs,68]);return A};
/* he sings with the wrong words, and later that's the way the family sings it */
const wtSong=(F,m,w)=>rhLit(F)?/* that family's misheard words are on the stairs (64), and once is enough */`${ncZ(w.fs).S} sang the whole time, and used every pan we've got as a drum.`:w.un?'He sang. He still doesn\'t know the words.':`${ncZ(w.fs).S} sang Uncle ${wtUn(F,m)}'s song, with all the wrong words. It's the only way any of us know it.`;

/* ---- what they tried ---- for each: what happened, for somebody who may have forgotten; the picture; and what a grandchild is told.
   y = how many years ago, me = it was the teller's own, w = whose it was if not, z = their pronouns */
const WTT={
pot:{ic:WTIC.tin,it:'the savings pot',
  was:(F,y)=>[`${y} ago, eight of us on this street put money in a tin every month. Then ${F.pot.nm.theo} couldn't pay, and we stopped.`,`${F.pot.nm.vi} keeps biscuits in it now.`],
  svg:(F,m)=>ptRoom(ptP(F.pot,'vi',104,{y:290,z:3.2,gap:m.age-F.pot.a0})+kkMe(m,296,{y:290,z:3.2}),ptTin(200,304,1.1,1)+ptBisc(262,304)),
  say:(F,g,z,me,w)=>[`“${me?'Eight of us':`${w} and seven neighbours`} kept a tin,” I said, “and took it in turns to have what was in it.” “Did it work?” “For a bit,” I said.`,`“What happened?” said ${g}. “Somebody couldn't put his in.” “Was he sorry?” “Every time ${me?'I':z.s} saw him,” I said.`]},
hall:{ic:WTIC.spoon,it:'the key to the hall',
  was:F=>{const n=F.hall.d['after'+F.hall.A]-F.hall.K;return[`I opened up the community hall by myself for ${onYrs(n)}. Then I got tired, and asked if anybody else would take a night.`,'Nobody did. I\'ve still got the key.']},
  svg:(F,m)=>hdIn(hdChairs(40,300,7)+hdMe(m,214)+hdSpoon(312,228,.62,20),{pegs:1,dim:1}),
  say:(F,g,z,me,w)=>[`“${me?'I':w} had the only key to the hall,” I said, “and asked if anybody else would have a turn.” “Did it work?” “No.”`,`“So what did ${me?'you':z.s} do?” said ${g}. “Opened up on the Thursday,” I said. “The table tennis people were waiting.”`]},
bags:{ic:WTIC.bag,it:'the bags',
  was:(F,y)=>[`My friend ${F.su.nm.teo} made bags out of old sails, and I put money in. ${y} ago, the workshop had to close.`,`${ncZ(SUWHO.teo[2]).S} still can't walk past a boat without feeling the sails.`],
  svg:(F,m)=>suShop(F.su,0,kkMe(m,50)+suBag(80,262,.55,1)+suP(F.su,'teo',m.age,340)),
  say:(F,g,z,me,w)=>[`“${me?'My friend':`${w} had a friend who`} made bags out of old sails,” I said. “${me?'I':soCap1(z.s)} put some money in.” “Did it work?” “No.”`,`“Were they bad bags?” said ${g}. “No,” I said. “We've still got one. You could keep a horse in it.”`]},
films:{ic:WTIC.films,it:'the launderette',
  was:(F,y)=>[`My friend ${F.su.nm.ines} showed films in a launderette, and I put money in. ${y} ago, it had to close.`,'I still don\'t know how the last one ended. Somebody\'s spin cycle came on.'],
  svg:(F,m)=>suWash(0,kkMe(m,56)+suP(F.su,'ines',m.age,336)),
  say:(F,g,z,me,w)=>[`“${me?'My friend':`${w} had a friend who`} showed films in a launderette,” I said. “${me?'I':soCap1(z.s)} put some money in.” “Did it work?” “No.”`,`“Were they good films?” said ${g}. “Nobody knows,” I said. “You couldn't hear them.”`]}};
const wtAgo=(m,t)=>soCap1(onYrs(m.age-t.a));

const WTS={
/* somebody older still says it */
here(F,m){const t=wtTried(F)[0],X=WTT[t.k],V=ncVis(F,m),E={n:V.C,fs:V.fs,age:V.age,c:'#7d4a8c'},C=esc(V.C),z=ncZ(V.fs),{W,T}=wtCast(F,m),I=wtMe(m),wn=esc(W.n),wz=ncZ(W.fs),L=(o,me)=>wtSupper([[W],[I,me],[E,o],...(T?[[T]]:[])],{pics:wtPics(F,m),up:o.all,mood:o.all?'thriving':'content'}),a0=act()===0;
  return{before:[{h:soCap1(X.it),svg:X.svg(F,m),p:X.was(F,wtAgo(m,t)),b:'Midwinter supper'},
   {h:`${C} always says it`,svg:L({st:a0,up:1},{}),p:[a0?`Every Midwinter, when the plates are empty, ${C} stands up with her cup.`:`${C} doesn't stand up for it. Every Midwinter, ${z.s} just waits until we've all stopped talking, which takes a while.`,`“To the ones who tried,” ${z.s} says. This year ${z.s} looked at me.`],b:'Hold up my cup'},
   {h:'Whose turn is it?',svg:L({all:1}),p:['Everybody says it. It\'s what comes next.',W.un?`Then they all looked at ${wn}, because it's always his turn to wash up.`:'Then they all looked at the plates.']}],
   o:[{ic:WTIC.plates,t:'“Mine,” I said',d:'I\'d get up and do the washing-up.',go:()=>[{h:'I washed',svg:wtSink(I,E),p:[`${C} dried. ${z.S} didn't say anything about ${X.it}.`,`${z.S} dried one plate for a very long time.`]}]},
    {ic:WTIC.cup,t:`Look at ${wn}`,d:`I'd stay where I am, next to ${C}.`,go:()=>[{h:`${wn} washed`,svg:wtSink(W,T||I,{mood:'thriving'}),p:[wtSong(F,m,W),`${C} didn't say anything about ${X.it}. ${z.S} gave me the last of the pudding, and I wasn't even near it.`]}]}]}},
/* nobody older is left to say it */
gone(F,m){const t=wtTried(F)[0],X=WTT[t.k],{W,T,kid}=wtCast(F,m),I=wtMe(m),wn=esc(W.n),wz=ncZ(W.fs),C=act()===0?'Gran':esc(hlC(m)),cz=act()===0?ncZ(1):ncZ(m.anc[0].fs),D=T,dn=esc(D.n),dz=ncZ(D.fs),pics=wtPics(F,m),L=(me={},th={},o={})=>wtSupper([[W],[I,me],[D,th]],{pics,mood:'worried',...o});
  const next=()=>[{h:'It went quiet',svg:L({},{},{up:1}),p:[`“Whose turn is it?” Only ${wn} said it. ${wz.S} said it to ${wz.p} cup.`,'I\'ve heard that every year of my life. It was the first time nobody looked at the sink.'],b:'After a bit'},
    {h:`${wn} did the washing-up`,svg:wtSink(W,kid||I),p:[wtSong(F,m,W),kid?`${esc(kid.n)} dried, and wanted to know what we'd tried.`:'I dried. We did all the pans as well, even the one that was going to soak.']}];
  return{before:[{h:soCap1(X.it),svg:X.svg(F,m),p:X.was(F,wtAgo(m,t)),b:'Midwinter supper'},
   {h:'Do I say it this year?',svg:L(),p:[`Every Midwinter, when the plates were empty, ${C} said, “To the ones who tried.” ${cz.S} isn't here to say it now.`,'The plates are empty, and nobody\'s moving. Everybody\'s very interested in the gravy.']}],
   o:[{ic:WTIC.cup,t:'Stand up and say it',d:'I might not get to the end.',go:()=>[{h:'I stood up',svg:L({st:1,up:1}),p:['“To the ones who tried,” I said.','My voice went a bit on the last word.'],b:'Hold up my cup'},...next()]},
    {ic:WTIC.plates,t:'Start clearing the plates',d:'We don\'t have to do it this year.',go:()=>[{h:'I picked up two plates',svg:L({},{st:1,up:1}),p:[D.age<12?`When I turned round, ${dn} was standing on a chair. ${dz.S}'s ${onN(D.age)}. ${dz.S} had ${dz.p} squash in both hands.`:`When I turned round, ${dn} had stood up, holding ${dz.p} cup.`,`“To the ones who tried,” said ${dn}.`],b:'Hold up my cup'},...next()]}]}},
/* the one who asks */
ask(F,m){const g=m.grand,G={n:g.name,fs:g.fs,age:m.age-g.born,c:WTME[(act()+2)%3]},n=esc(g.name),k=m.kids[0],R={n:k.name,fs:k.fs,age:kidAge(m,k),c:WTME[(act()+1)%3]},r=esc(k.name),rz=ncZ(k.fs),I=wtMe(m),P=wtPt(m),pics=wtPics(F,m),two=mood=>wtSupper([[G,{mood}],[I]],{pics}),A=m.anc||[];
  const rel=d=>d===1?{w:hlC(m)}:{w:fem(A[1])?'Gran':'Grandad'},T=wtTried(F).filter(t=>act()===t.act||A[act()-t.act-1]&&hlC(m)).slice(0,2);
  const end=[{h:`${n} dried`,svg:wtSink(R,G,{mood:'thriving',mood2:'thriving'}),p:[`${r} sang. ${n} joined in on the second go.`,rhLit(F)?'Neither of them stopped for the pans.':'I haven\'t told them those aren\'t the words.']}],
    tell=(ic,t,d,h,p,mood)=>({ic,t,d,go:()=>[{h,svg:two(mood),p},...end]});
  return{before:[{h:'It\'s me who says it now',svg:wtSupper([[R],[G],[I,{st:1,up:1}],...(P?[[P]]:[])],{pics}),p:['Every Midwinter, when the plates are empty, I stand up with my cup. It takes me a minute, so nobody can say they weren\'t warned.','“To the ones who tried,” I say.'],b:'Hold up my cup'},
   {h:'They all know the next bit',svg:wtSupper([[R],[G],[I],...(P?[[P]]:[])],{pics,up:1,mood:'thriving'}),p:['“Whose turn is it?”',`Then everybody looked at ${r}, because it's ${rz.p} turn to wash up. It's been ${rz.p} turn for years.`],b:`${rz.S}'s going`},
   {h:`“Tried what?” said ${n}`,svg:two(),p:[`${n} is my grandchild, and ${onN(G.age)}. Nobody had asked in years.`]}],
   o:[...T.map(t=>{const X=WTT[t.k],d=act()-t.act,q=d?rel(d):{},z=d?ncZ(A[d-1].fs):null,w=d?esc(q.w):'';return tell(X.ic,`Tell ${n} about ${X.it}`,d?`That was ${['Mum','Dad','Gran','Grandad'].includes(w)?`my ${w.toLowerCase()}`:w}.`:'That was me.',`I told ${n} about ${X.it}`,X.say(F,n,z,!d,['Mum','Dad','Gran','Grandad'].includes(w)?`My ${w.toLowerCase()}`:w))}),
    ...(T.length<2?[tell(WTIC.wall,`Tell ${n} about the sea wall`,'It\'s the oldest one we\'ve got.',`I told ${n} about the sea wall`,['“Twelve of them, out all night with sandbags,” I said. “Did it work?” “No.”',`“So why did they do it?” said ${n}. “Well,” I said, “it was coming in.”`])]:[]),
    tell(WTIC.towel,'“The washing-up, mostly”','It\'s been a long day.','“The washing-up, mostly,” I said',[`${n} looked at the sink, and then at me. “It isn't, though,” said ${n}.`,'“No,” I said. “Get your squash. It\'s quite long.”'],'worried')]}}};

/* which scene is due. One supper and one question a life, within the two big scenes in five years that all the stories share */
function wtDue(F){const m=F.m,a=m.age,A=act();if(A>2||m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1||hOn(m)||m.homeless||m.lv.h<15)return null;
  const g=m.grand,ga=g&&g.born!=null?a-g.born:0,big=[...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length;if(big>=(ga>=8&&ga<=10?3:2))return null;/* a grandchild of eight can't wait much longer to ask, so it may be the third */
  if(A&&!((m.anc||[])[0]&&hlC(m)))return null;/* nobody who said it ever sat at this table */
  if(m.sch2==null&&lnKid(m,10,10)&&lnDue(F)||ncNine(m)||hfReady(F)||enReady(F))return null;
  const L=wtTried(F),t=L[0],D=wtOf(F).d;if(!t)return null;
  if(big<2&&!D['sup'+A]&&t.act===A&&a-t.a>=1&&a-t.a<=8){if(ncVis(F,m))return'here';
    if((A?m.anc[0].at<=a:ncOf(F).gone||(onGet(m,'elder')||{}).gone)&&wtCast(F,m).T)return'gone'}
  return!D['ask'+A]&&a>=55&&ga>=5&&ga<=10&&m.kids[0]&&!m.kids[0].dead&&!m.kids[0].gone&&a-(D['sup'+A]||0)>=3?'ask':null}
/* called once a year from liveYears, after the family's letters and before the invitations */
function wtYear(F){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;const id=wtDue(F);if(!id)return null;const q=WTS[id](F,m);wtOf(F).d[(id==='ask'?'ask':'sup')+act()]=m.age;
  m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('toast');return hlPlay({age:m.age,...q})}
