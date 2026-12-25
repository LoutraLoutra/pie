/* PIE game script: the baby's name, and supper with your coats on (Loutra, 24 Dec, on the mock-up: "these are great. go for it.").
   Two small things that get handed on. Neither moves money, a slice or a score, and nothing on screen ever calls the supper a tradition.
   The name: the first baby born in each life is named by the player: after somebody in the family tree, or after nobody. The game picks a name first (newKid in 04), so a game closed at the wrong moment still has one;
   ncName asks before "X is born" is shown, and puts the new name everywhere the old one had got to. A new name is never the lesser choice: it has its own scenes.
   k.nk = {k: 'gran' | 'grandad' | 'anc' | 'new', of, q: which question the child asks at about nine, t: what you told them, 'a' or 'b'}. The heir keeps it as m.nk and it comes back when their own baby arrives.
   The supper: the winter the boiler died, everybody ate in their coats. A year later Gran sits down to tea in hers. Fetching your own is the only way it ever becomes something this family does.
   F.nc = {coat: 1 they did, 0 they didn't, el: {g, d}: the first Gran and Grandad's names, r: how the first name was met, ks: every kind of name chosen, ring: {k, by}: the phone call, seen again from the other end in the next life, gone}.
   Players' families only. Nobody is asked in the audits. Functions and plain data only. Check: tools/names-coats-check.js */
const ncOf=F=>F.nc??={};
/* did they fetch their coat at twelve? null when it never came up */
function ncCoat(F){const G=ncOf(F),so=S.su&&S.su.so;if(G.coat==null&&S.lived&&act()===0&&so&&so.coat!=null)G.coat=so.coat;return G.coat??null}
const ncZ=f=>f%2?{s:'she',o:'her',p:'her',S:'She'}:{s:'he',o:'him',p:'his',S:'He'};
const ncGranFs=fs=>((fs*17+11)|1)>>>0,ncDadFs=fs=>((fs*13+4)&~1)>>>0;
/* Gran and Grandad get names the first time they're needed, unlike anybody else's in the story so far */
function ncEl(F,m){const G=ncOf(F);if(G.el||act()>0)return G.el||null;const no=[...nmUsed(m),...FMKID.flatMap(k=>k.n),'Hilda','Billy','Dex','Cass','Perry'].filter(Boolean),R=(REGN[m.reg||homeReg(m.fs)]||{}).g||[],P=[...R,...NAMES].filter(n=>n.length>2&&n.length<8&&!no.some(x=>x.slice(0,3)===n.slice(0,3))),f=P.filter(n=>FEMN.has(n)),a=f[nHash(m.fs,91)%f.length],h=P.filter(n=>MALE.has(n)&&n.slice(0,3)!==a.slice(0,3));
  return G.el={g:{n:a,fs:ncGranFs(m.fs)},d:{n:h[nHash(m.fs,92)%h.length],fs:ncDadFs(m.fs^4099)}}}
/* the older one who comes to see the baby: Gran in the first life, then the parent the player has just played. null once they've died */
function ncVis(F,m){const e=onGet(m,'elder');if(act()===0&&!(m.anc||[])[0])return ncOf(F).gone||e&&e.gone||m.age>44?null:{C:'Gran',fs:ncGranFs(m.fs),age:m.age+50};const E=onElder(m);return E?{C:E.c,fs:E.fs,age:E.age}:null}

/* ---- pictures ---- everybody keeps one coat colour for life: gold, blue and red take turns down the generations */
const NCC={gran:'#3f7d4e',mum:'#7a5bb0',dad:'#8a5236',pt:'#6d7a34'},ncMine=a=>['#e0a526','#2f8fb0','#c9584f'][((a%3)+3)%3];
const ncCoatSvg=c=>HFCOAT.replace(/#e0a526|#c78d17/g,c).replace(/#8a5f0c/g,'#0005').replace(/#5a3a10/g,'#fff3d6'),ncCoatAt=(c,x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})">${ncCoatSvg(c)}</g>`;
/* one person: w = who they are for the coat colour, on = wearing it */
const ncP=(fs,age,x,o={})=>{const z=o.z||3.3,y=o.y||280;return fmFig(fs,age,x,y,z,{name:o.n,mood:o.mood,col:o.col||'#5b5bd6',fit:o.fit})+(o.on?ncCoatAt(o.on,x,y,z):'')};
const ncBowl=x=>`<g transform="translate(${x} 262)"><ellipse rx="22" ry="7" fill="#fff8ee"/><ellipse rx="17" ry="4.5" fill="#d9703a"/><path d="M-22 0q3 17 22 17t22-17z" fill="#fff8ee"/><path d="M-7-10q-5-7 0-13t0-13M7-10q-5-7 0-13t0-13" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/></g>`;
const ncHooks=(L,x=214,y=94)=>`<rect x="${x-8}" y="${y-5}" width="${L.length*42+6}" height="10" rx="3" fill="#7a4a2a"/>${L.map((c,i)=>c?ncCoatAt(c,x+16+i*42,y+58,1.75):`<circle cx="${x+16+i*42}" cy="${y+8}" r="4" fill="#c9a26b"/>`).join('')}`;
const ncSky=(rg,o)=>o.night||o.snow?`<rect x="30" y="64" width="118" height="96" fill="${o.night?'#2b3766':'#cfe0ea'}"/><path d="M30 130q36-22 60-8t58-10v48H30z" fill="${o.night?'#1f2a50':'#fff'}"/>${o.night?'<circle cx="122" cy="86" r="9" fill="#fdf1c8"/>':''}${o.snow?[[44,80],[66,102],[84,76],[104,98],[126,82],[136,112],[56,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join(''):''}<path d="M30 64h118v96H30zM89 64v96M30 112h118" fill="none" stroke="#fff8ee" stroke-width="7"/><rect x="18" y="160" width="142" height="11" rx="3" fill="#fff8ee"/>`:fmWin(rg,30,64,118,96);
/* the kitchen, with everybody behind the table */
const ncKit=(rg,ppl,o={})=>onArt(`<rect width="390" height="330" fill="${o.cold?'#8fb0c4':o.sad?'#d9b99a':'#f3c98f'}"/>${ncSky(rg,o)}${o.hooks?ncHooks(o.hooks):''}<rect y="256" width="390" height="74" fill="#a9643b"/>${ppl}<path d="M0 262q195-26 390 0v68H0z" fill="${o.cold?'#8a6a5a':'#c98350'}"/><path d="M0 262q195-26 390 0" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/>${(o.bowls||[]).map(ncBowl).join('')}`);
/* the baby, wrapped up. Before there is a name, all you can see is hair (the face can still change with the name) */
const ncLook=fs=>{const P=faceParts(fs,{age:1,h:70,joy:70,w:0});return[P.skin,(P.head.replace(/^<circle[^>]*>/,'').match(/#[0-9a-f]{6}/i)||['#2b1d14'])[0]]};
const ncPod=(fs,x,y,z,hid)=>{const[sk,hr]=ncLook(fs);return`<g transform="translate(${x} ${y}) scale(${z})"><path d="M-13 12q-4-20 13-24 17 4 13 24-13 9-26 0z" fill="#fff8ee"/>${hid?`<circle cx="-7.400" cy="-4" r="1.700" fill="${sk}"/><circle cx="7.400" cy="-4" r="1.700" fill="${sk}"/><circle cx="0" cy="-6" r="7.600" fill="${hr}"/><path d="M0-13q-4-4 0-6 4-1 3 2" stroke="${hr}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M-1-7q3-2 3 1t-4 2-3-5 6-3" stroke="#fff" opacity=".25" stroke-width=".9" fill="none"/>`:`<svg x="-11.5" y="-19" width="23" height="23" viewBox="0 0 48 48" overflow="visible">${face(fs,'',{age:1,h:70,joy:70,w:0}).replace(/^<svg[^>]*><circle[^>]*>/,'').replace(/<\/svg>$/,'')}</svg>`}<path d="M-12.500 5q12 9 25 0l.5 7q-13 9-26 0z" fill="#fff8ee"/><path d="M-12 6q12 8 24 0" stroke="#e7a9b5" stroke-width="2" fill="none"/></g>`};
/* the same baby, skin and hair, with the face that goes with the name */
const ncTurn=(fs,odd)=>{const L=ncLook(fs)+'';let f=fs-fs%2+odd;if(f===fs)return fs;for(let i=0;i<600;i++){const g=f+i*2*7919;if(ncLook(g)+''===L)return g}return f};
const ncWard=(rg,x)=>onArt(`<rect width="390" height="330" fill="#bfe0da"/><rect y="256" width="390" height="74" fill="#8fb8b0"/>${fmWin(rg,30,64,118,96)}<path d="M196 60h170v130" stroke="#fff8ee" stroke-width="5" fill="none"/><path d="M308 60h58v150q-14-56-58-150z" fill="#f2a7a0" opacity=".75"/>${x}`);
/* two kitchens at two ends of a phone call: l = left, r = right */
const ncPhone=(l,r)=>onArt(`<rect width="390" height="330" fill="#3b4470"/><rect y="256" width="390" height="74" fill="#2b2f52"/><rect width="192" height="330" fill="#f3c98f"/><rect y="256" width="192" height="74" fill="#a9643b"/>${l}${r}<path d="M195 0v330" stroke="#fff8ee" stroke-width="6"/>`);
const ncFaceIc=(fs,age)=>face(fs,'',{age,h:70,joy:70,w:0}).replace(/<svg /,'<svg width="44" height="44" aria-hidden="true" '),ncIc=x=>`<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">${x}</svg>`;
const ncCoatIc=c=>ncIc(`<g transform="translate(32 64) scale(1.7)">${ncCoatSvg(c)}</g>`),NCSTAR='<path d="M32 7l7 17 18 1-14 12 5 18-16-10-16 10 5-18L7 25l18-1z" fill="#f2b81c" stroke="#b8860b" stroke-width="2" stroke-linejoin="round"/>';

/* ---- the player ---- q = {age, before: [beats], o: [{ic, t, d, go: () => the beats that follow}]} */
function ncPlay(q){let B=q.before,n=0,left=!!q.o;return fmScene(()=>{const b=B[n],ask=left&&n===B.length-1;return{age:q.age,h:b.h,svg:typeof b.svg==='function'?b.svg():b.svg,p:b.p,b:ask?q.o.map((o,i)=>({k:'o'+i,cl:'fmdl',l:`${o.ic}<span>${o.t}<small>${o.d}</small></span>`})):[{k:'go',go:1,l:b.b||'Go on'}]}},
  k=>{if(k==='go')return++n>=B.length;left=false;B=q.o[+k.slice(1)].go();n=0;return false})}

/* ---- the supper ---- */
const ncFour=(fs,age,rg,on,o)=>ncKit(rg,ncP(ncDadFs(fs),age+31,58,{on:on&&NCC.dad,col:'#b8409f',fit:'shirt',n:'Dad',mood:'content'})+ncP(fs,age,148,{on:on&&ncMine(0),col:'#f2a93b',mood:'thriving'})+ncP(fmMum(fs),age+30,236,{on:on&&NCC.mum,n:'Mum',mood:'thriving'})+ncP(ncGranFs(fs),age+50,328,{on:on&&NCC.gran,col:'#2e9e5b',n:'Gran',mood:'thriving'}),{bowls:[58,148,236,328],...o});
/* what happens when you answer her: the same at twelve and years later */
const ncAns=(fs,age,rg,set,h='A year today')=>[
  {ic:ncCoatIc(ncMine(0)),t:'Go and get my coat',d:'It\'s far too hot for it.',go:()=>{set(1);return[{h,svg:ncFour(fs,age,rg,1),p:['Then Dad went and got his. Then Mum. Nobody said why.','We all went bright red, and nobody would be the first to take theirs off.']}]}},
  {ic:ncIc(ONIC.smile),t:'Tell her she\'s daft',d:'She is, a bit.',go:()=>{set(0);return[{h,svg:ncKit(rg,ncP(fs,age,120,{y:290,col:'#f2a93b'})+ncP(ncGranFs(fs),age+50,250,{y:290,col:'#2e9e5b',n:'Gran'}),{hooks:[0,0,0,NCC.gran],bowls:[120,250]}),p:['“I suppose I am,” said Gran, and she hung it back on the hook.','It was tomato soup. It was nice.']}]}}];
const ncTea=(fs,age,rg)=>ncKit(rg,ncP(fs,age,110,{col:'#f2a93b'})+ncP(ncGranFs(fs),age+50,282,{on:NCC.gran,n:'Gran'}),{bowls:[110,282]});
/* twelve, in a new player's childhood (31-first-mornings.js) */
const soMomCoat=so=>{const fs=fmFs(so),rg=fmRg(so);return ncPlay({age:12,before:[{h:'A year today',svg:ncTea(fs,12,rg),p:['There\'s a new boiler, and it\'s lovely and warm. Gran has sat down to tea in her big green coat.','“A year today since we ate in our coats,” she says, and picks up her spoon.']}],o:ncAns(fs,12,rg,v=>{so.coat=v})})};

/* ---- the name ---- */
/* who the baby could be named after: up to two people, and somebody new */
function ncWho(F,m,k){const V=ncVis(F,m),G=ncOf(F),E=ncEl(F,m),A=m.anc||[],used=nmUsed(m).filter(n=>n!==k.name&&!A.some(a=>a.name===n)),O=[],free=n=>n&&n!==m.name&&!used.includes(n)&&!O.some(o=>o.n===n),bus=C=>V?`After ${C}, who's on the first bus by now.`:`After ${C}. ${C==='Gran'||A[0]&&fem(A[0])?'She':'He'}'d have pretended to mind.`;
  if(!A[0]){if(E){if(free(E.g.n))O.push({k:'gran',n:E.g.n,fs:E.g.fs,age:Math.min(84,m.age+50),self:1,q:'G',d:bus('Gran')});if(free(E.d.n))O.push({k:'grandad',n:E.d.n,fs:E.d.fs,age:70,q:'D',d:`After Grandad ${E.d.n}. He died before I was born.`})}}
  else{const a=A[0],g=A[1],C=h=>fem(h)?'Gran':'Grandad',known=!m.orphan||m.mentee0,c=a.name&&known?(m.mentee0||m.kinRel?a.name:fem(a)?'Mum':'Dad'):'',Q=(G.qs||[]).includes('Q')&&!(G.qs||[]).includes('G')?'G':'Q';
    if(c&&free(a.name))O.push({k:'anc',n:a.name,fs:a.fs,age:Math.min(78,(a.age||80)-Math.max(0,a.at-m.age)),self:1,q:Q,d:bus(c)});
    if(g&&g.name&&m.child&&free(g.name))O.push({k:'anc',n:g.name,fs:g.fs,age:74,q:Q,d:`After ${C(g)}, ${g.at<=m.age?'who\'s been gone a while.':`who'll say ${fem(g)?'she':'he'} isn't crying.`}`});
    else if(E&&m.child&&free(E.g.n))O.push({k:'gran',n:E.g.n,fs:E.g.fs,age:80,um:act()>1,q:'G',d:act()>1?'After somebody a long way back. Nobody living ever met her.':ncCoat(F)?'After my great-gran. I only know about her coat.':'After my great-gran. All I know is that it was two buses.'});
    else if(E&&m.child&&free(E.d.n))O.push({k:'grandad',n:E.d.n,fs:E.d.fs,age:70,um:1,q:'D',d:'After somebody a long way back. Nobody living ever met him.'})}
  const olds=[...A.map(a=>a.name),E&&E.g.n,E&&E.d.n],L=NAMES.filter(n=>n!==m.name&&!used.includes(n)&&!olds.includes(n)),nn=olds.includes(k.name)?L[nHash(k.fs,93)%L.length]:k.name;
  return[...O.slice(0,2),{k:'new',n:nn,q:'N',d:'After nobody. It\'s a new one.'}]}
/* put a new name wherever the first one had got to this turn */
function ncRe(F,k,o,to){const from=k.name;if(from===to)return;const re=new RegExp('(?<!\\p{L})'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?!\\p{L})','gu'),fix=x=>{if(!x||typeof x!=='object')return;for(const q in x){if(typeof x[q]==='string')x[q]=x[q].replace(re,()=>to);else fix(x[q])}};
  [o,F.moq,F.cs&&F.cs.ev,F.cs&&F.cs.cfx,F.cs&&F.cs.fxs].forEach(fix);S.log.slice(0,14).forEach(l=>{if(l.w===F.name)l.t=l.t.replace(re,()=>to)});k.name=to}
/* what the child was told at nine, coming out again when their own baby arrives. b = the baby */
function ncEcho(m,b,isNew){const n=m.nk,z=ncZ(b.fs);if(!n||!n.t)return null;const run='“It runs in the family.”';return{
  Ga:['When everybody had gone to find some tea, I got out the queen of hearts.',`“I keep it up my sleeve,” I told ${z.o}. ${run}`],
  Gb:['We were home an hour before they\'d told us to be.',`“We're early,” I told ${z.o}. ${run}`],
  Da:[`${z.S} started to cry, so I sang to ${z.o}.`,`It was terrible. ${z.S} went straight to sleep.`],
  Db:[`${z.p==='her'?'Her':'His'} hands were cold, so I lent ${z.o} my scarf.`,'I won\'t be seeing that again.'],
  Qa:[`I told ${z.o} a joke. I'd started laughing before I got to the end of it.`,`${z.S} waited. “It runs in the family,” I said.`],
  Qb:['They cut the little name band off at the door. I put it in my shoebox.','There isn\'t much room left in there.'],
  Na:isNew?[`“You're the first one,” I told ${z.o}.`,'“So was I. It\'s not as hard as it looks.”']:[`“You're the second one,” I told ${z.o}.`,'“I was a first. This is meant to be easier.”'],
  Nb:[`${z.S} cried at everything I said that night, except ${z.p} name.`,`“So you chose it,” I told ${z.o}. ${run}`]}[n.q+n.t]||null}
async function ncName(F,o){const m=F.m,k=m.kids.find(x=>x.fs===o.nm);if(!k||k.nk||window.__audit)return;const G=ncOf(F),V=ncVis(F,m),W=ncWho(F,m,k),P=m.pt&&m.pt.on?m.pt:null,rg=m.reg||'bright',age=k.born,me=(x,z,mood)=>ncP(m.fs,m.age,x,{y:302,z,col:'#3f8f8a',n:m.name,mood});if(W.length<2)return;
  const N=()=>k.name,vis=()=>V?ncP(V.fs,V.age,196,{y:302,z:3.4,n:V.C,col:'#2e9e5b',mood:'thriving'}):'',vz=V&&ncZ(V.fs);
  const choose=w=>{const p=w.k==='new'?null:w.fs%2;if(p!=null)k.fs=ncTurn(k.fs,p);ncRe(F,k,o,w.n);if(w.k==='new')k.fs=ncTurn(k.fs,sx(k.name,k.fs)%2);k.nk={k:w.k,of:w.k==='new'?'':w.n,fs:w.fs,q:w.q};(G.ks??=[]).push(w.k==='new'?'new':'after');(G.qs??=[]).push(w.q);const kind=w.k==='new'?'new':w.self?'self':'past';G.r??=kind;o.nm=0;if(o.pics&&o.pics[1])o.pics[1]=moFace(k.fs,1,'baby');
    const z=ncZ(k.fs),y=ncZ(w.fs||0),C=V&&V.C,old=act()>0,p2=V?{
      self:[`“${N()},” I said. ${C} looked at ${z.o} for a long time.`,`“Poor kid,” said ${C}. Then ${vz.s} wouldn't give ${z.o} back.`],
      past:w.um?[`“${N()},” said ${C}. “I never met ${y.o}.”`,`“Gran said ${y.s}'d have been unbearable.”`]:[`“${N()},” said ${C}, and went and looked out of the window. “Well. ${y.S}'d have been unbearable.”`,`${C} hardly ever says that name. ${vz.S} said it four times that afternoon.`],
      new:[`“${N()} after who?” said ${C}. “After nobody,” I said.`,old&&m.nk&&m.nk.k==='new'?`“Good,” said ${C}. “That's what I did. It seems to have worked.”`:`“Good,” said ${C}. “Nobody to live up to. I'd have liked that.”`]}[kind]:{
      self:[`“${N()},” I said, to hear it in a room again.`,'I got a yawn. It was a very familiar yawn.'],past:[`“${N()},” I said, to hear it in a room again.`,'I got a yawn. I\'m told that runs in the family.'],new:[`“${N()},” I said. Nobody in this family had ever been called that before.`,'It seemed to fit. I said it again, to be sure.']}[kind],E=ncEcho(m,k,kind==='new');
    return[{h:V?'Two o\'clock':'A name',svg:ncWard(rg,me(V?308:250,3.4,'thriving')+vis()+ncPod(k.fs,V?134:166,232,2.3)),p:p2},...(E?[{h:'Later on',svg:ncWard(rg,me(232,3.8,'thriving')+ncPod(k.fs,150,230,2.5)),p:E}]:[])]};
  m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('ncname');
  await ncPlay({age,before:[{h:'Somebody new',svg:ncWard(rg,(P?ncP(P.fs,m.age+(P.off||0),324,{y:302,z:3.3,n:P.name,col:'#b8285a'}):'')+me(P?232:250,3.6,'thriving')+ncPod(k.fs,P?150:166,228,2.5,1)),p:[`Born at ten past four this morning. A lot of hair, and no name. ${P?`${esc(P.name)} says it's my turn to decide something.`:'They keep asking me what to write.'}`,V?`${V.C}'s coming at two. ${vz.S}'s ${V.age}, and it's two buses.`:'There isn\'t any hurry. I\'ve said that four times.']}],
    o:W.map(w=>({ic:w.k==='new'?ncIc(NCSTAR):ncFaceIc(w.fs,w.age),t:esc(w.n),d:w.d,go:()=>choose(w)}))})}
/* in the last life the grandchild's name is up to your child. A family that has ever named a baby after somebody does it again, and it is somebody the player has been */
function ncGrand(m){const F=FofM(m);if(!F||!F.human||window.__audit||!m.kids[0])return null;const G=ncOf(F),g=m.grand,k=m.kids[0];if(!G.ks||!G.r)return null;const A=m.anc||[],used=nmUsed(m).filter(n=>n!==g.name&&!A.some(a=>a.name===n)),kids=m.kids.map(x=>x.name),E=G.el;
  const w=G.ks.includes('after')?[A[1]&&m.child?{n:A[1].name,fs:A[1].fs,r:fem(A[1])?'gran':'grandad'}:null,A[0]&&!m.orphan?{n:A[0].name,fs:A[0].fs,r:m.mentee0||m.kinRel?'':fem(A[0])?'mum':'dad'}:null,!A[0]&&E?{n:E.g.n,fs:E.g.fs,r:'gran'}:null].find(x=>x&&x.n&&x.n!==m.name&&!used.includes(x.n)&&!kids.includes(x.n)):null;
  if(w){g.name=w.n;g.fs=g.fs-g.fs%2+w.fs%2;g.nk={k:'anc',of:w.n,fs:w.fs,q:'Q'}}else g.nk={k:'new',of:'',q:'N'};const z=ncZ(g.fs),y=ncZ(w?w.fs:0);
  return w?`“This is ${g.name},” said ${k.name}.${w.r?` “After your ${w.r}.”`:''} ${G.r==='past'?`I went and looked out of the window. “Well,” I said. “${y.S}'d have been unbearable.”`:`I looked at ${z.o} for a long time. “Poor kid,” I said. Then I wouldn't give ${z.o} back.`}`
    :`“${g.name} after who?” I said. “After nobody,” said ${k.name}. “Good,” I said. “Nobody to live up to.”`}

/* ---- the scenes that come round by themselves ---- */
const NCQ={
G:(z,on)=>on?[`“What's ${z.s} like?” asks NAME. “When I'm not there.”`,[`“${z.S} cheats at cards.”`,`${z.S} does. For money.`],[`“${z.S} always turns up.”`,'Two buses, every time.']]:[`“What was ${z.s} like?” asks NAME. “The other one.”`,[`“${z.S} cheated at cards.”`,`${z.S} did. For money.`],[`“${z.S} always turned up.”`,'Two buses, every time.']],
D:()=>['“What was he like?” asks NAME. “The other one.”',['“He sang in the bath.”','I never met him. I was told.'],['“He\'d lend anybody anything.”','I never met him. I was told.']],
Q:(z,on)=>on?[`“What's ${z.s} like?” asks NAME. “When I'm not there.”`,[`“${z.S} laughs at ${z.p} own jokes.”`,'Before the end of them, usually.'],[`“${z.S} never throws anything away.”`,`${z.S} still has the string from my school shoes.`]]:[`“What was ${z.s} like?” asks NAME. “The other one.”`,[`“${z.S} laughed at ${z.p} own jokes.”`,'Before the end of them, usually.'],[`“${z.S} never threw anything away.”`,'I\'ve still got the string.']],
N:()=>['“Who am I named after?” asks NAME.',['“Nobody. You\'re the first.”','It\'s true.'],['“It\'s the only one you didn\'t cry at.”','It\'s nearly true.']]};
/* one small sign that they were listening */
const ncHeard=(q,z,n,on)=>({Ga:[`“${on?'Does':'Did'} ${z.w} win?” “Every time.”`,`${n} thinks about this. ${z.S} looks pleased, and it worries me a bit.`],Gb:[on?`“Even in the snow?” “${z.W}'s early, in the snow.”`:`“Even in the snow?” “${z.W} was early, in the snow.”`,`${n} writes that down, in the middle of ${z.p} spellings.`],
  Da:['That night there was singing from the bathroom.','It was terrible. It went on until the water got cold.'],Db:['“Even his bike?” “Especially his bike.”',`On Monday ${z.s} came home without ${z.p} gloves. ${z.S}'d lent them to somebody.`],
  Qa:[`At supper ${n} told us one about a duck.`,`${z.S} was laughing before the duck had come in.`],Qb:[`${n} asked if I had a spare shoebox.`,`It's under ${z.p} bed now. I'm not allowed to know what's in it.`],
  Na:[`“The <b>first</b> one,” says ${n}.`,`${z.S} wrote it on ${z.p} bedroom door, in pen.`],Nb:[`“So I chose it,” says ${n}.`,`${z.S} has told everybody at school. ${z.S} tells them ${z.s} was very young at the time.`]})[q];
/* invitations wait for a child who hasn't asked yet: in whole games the question was crowded out of half the first lives */
const ncSoon=m=>m.kids.some(k=>k.nk&&!k.nk.t&&!k.dead&&!k.gone&&kidAge(m,k)>=6&&kidAge(m,k)<=12);
const ncNine=m=>m.kids.find(k=>k.nk&&!k.nk.t&&!k.dead&&!k.gone&&kidAge(m,k)>=7&&kidAge(m,k)<=12),ncGrown=m=>m.kids.find(k=>!k.dead&&!k.gone&&!k.adopt&&kidAge(m,k)>=23&&kidAge(m,k)<=36);
const NCS={
/* for a player who skipped the childhood scenes: the same supper, remembered, and the same question */
first(F,m){const rg=m.reg||'bright';return{before:[{h:'Tea at Mum\'s',svg:ncFour(m.fs,11,rg,1,{cold:1,snow:1}),p:['When I was eleven the boiler died, in the snow. Mum said, “Right. Coats on. We\'re eating.”','Dad asked if there was a table further from the North Pole. I laughed so much that my soup came out of my nose.']},{h:'Tea at Mum\'s',svg:ncTea(m.fs,m.age,rg),p:[`It's lovely and warm in here now. Gran has sat down to tea in her big green coat.`,`“${soCap1(onYrs(m.age-11))} today,” she says, and picks up her spoon.`]}],o:ncAns(m.fs,m.age,rg,v=>{ncOf(F).coat=v},'Tea at Mum\'s')}},
/* Gran dies without the walk to the lighthouse ever having come up. When it has, ONS.gone tells it, and adds ncGone */
gran(F,m){return{before:[{h:'February',svg:onArt(onAt(m,onMe(m,262,3.6,'worried'))),p:['Gran died in February, in her own bed, with the radio on.','I\'d been going to ring her on the Sunday.']},...ncGone(F,m)]}},
ask(F,m){const k=ncNine(m),V=ncVis(F,m),on=k.nk.k!=='new'&&V&&V.fs===k.nk.fs?1:0,y=ncZ(k.nk.fs||0),z={...ncZ(k.fs),w:y.s,W:y.S},[l,a,b]=NCQ[k.nk.q](y,on),rg=m.reg||'bright',svg=md=>ncKit(rg,ncP(m.fs,m.age,250,{y:288,z:3.5,col:'#3f8f8a',n:m.name})+ncP(k.fs,kidAge(m,k),130,{y:288,z:3.5,col:'#19a7c9',n:k.name,mood:md})),n=esc(k.name),
  go=t=>()=>{k.nk.t=t;return[{h:'Spellings',svg:svg('thriving'),p:ncHeard(k.nk.q+t,z,n,on)}]},ic=ncIc(ONIC.talk);return{before:[{h:'Spellings',svg:svg('content'),p:[`${n} is ${onN(kidAge(m,k))}. We're meant to be doing spellings.`,l.replace('NAME',n)]}],o:[{ic,t:a[0],d:a[1],go:go('a')},{ic,t:b[0],d:b[1],go:go('b')}]}},
/* a grown child has a bad week. The coats are something to say when there is nothing to say */
ring(F,m){const k=ncGrown(m),c=ncCoat(F),z=ncZ(k.fs),n=esc(k.name),C=fem(m)?'Mum':'Dad',A=kidAge(m,k),L=(md,on)=>ncP(m.fs,m.age,98,{y:290,z:3.4,mood:md,on:on&&ncMine(act()),n:m.name,col:'#5b5bd6'}),R=(md,on)=>ncP(k.fs,A,294,{y:290,z:3.4,mood:md,on:on&&ncMine(act()+1),n:k.name,col:'#19a7c9'});ncOf(F).ring={k:A,by:m.name};
  const a={h:'Eight o\'clock',svg:ncPhone(L('worried'),R('worried',c)+ncBowl(294)),p:[`${n} rings at eight. It's been a bad week, ${z.s} says, and ${z.s}'s got the heating off, to be on the safe side.`,'“Have you eaten?” I say. “I\'m having soup.”'],b:c?'“Have you got your coat on?”':'“Put the heating on, love”'};
  return{before:[a,c?{h:'Eight o\'clock',svg:ncPhone(L('content',1)+ncBowl(98),R('thriving',1)+ncBowl(294)),p:[`“Course I have,” ${z.s} says. “What do you take me for?”`,'So I put mine on. I stood the phone against the salt, and we had our tea.']}:{h:'Eight o\'clock',svg:ncPhone(L('worried'),R('worried')+ncBowl(294)),p:[`“It's fine, ${C}.” “I'll pay for it.” “It's <b>fine</b>.”`,'Neither of us could think what to say next. Neither of us hung up.']}]}},
/* the next life: the same call, from the other end */
rung(F,m){const E=onElder(m),c=ncCoat(F),z=ncZ(E.fs),L=(md,on)=>ncP(E.fs,E.age,98,{y:290,z:3.4,mood:md,on:on&&ncMine(act()-1),n:E.n,col:'#5b5bd6'}),R=(md,on)=>ncP(m.fs,m.age,294,{y:290,z:3.4,mood:md,on:on&&ncMine(act()),n:m.name,col:'#19a7c9'});m.rung=1;
  const a={h:'Eight o\'clock',svg:ncPhone(L('worried'),R('worried',c)+ncBowl(294)),p:[`It's been a bad week. I've got the heating off${c?', my coat on,':''} and some soup, and I've rung ${E.c}.`,`I said it had been a bit of a week. ${z.S} asked if I'd eaten.`],b:'“I\'m having soup”'};
  return{before:[a,c?{h:'Eight o\'clock',svg:ncPhone(L('content',1)+ncBowl(98),R('thriving',1)+ncBowl(294)),p:['“Have you got your coat on?” “Course I have. What do you take me for?”',`Then it went quiet, and I heard ${E.c} go down the hall and come back. I knew what for.`]}:{h:'Eight o\'clock',svg:ncPhone(L('worried'),R('worried')+ncBowl(294)),p:[`${E.c} said to put the heating on. I said it was fine. ${z.S} said ${z.s}'d pay. I said it was <b>fine</b>.`,`It went quiet. I could hear ${z.p} kitchen clock. I didn't want to be the one to hang up.`]}]}}};
/* the same supper on the worst day. If it never became a thing they do, nothing happens, and that is all */
function ncGone(F,m){if(!F.human||window.__audit)return[];const c=ncCoat(F);ncOf(F).gone=1;if(c==null||act()>0)return[];const rg=m.reg||'bright',D=(x,on)=>ncP(ncDadFs(m.fs),m.age+31,x,{on:on&&NCC.dad,col:'#b8409f',fit:'shirt',n:'Dad',mood:'worried'}),I=(x,on)=>ncP(m.fs,m.age,x,{on:on&&ncMine(0),col:'#b8285a',n:m.name,mood:'worried'}),M=(x,on)=>ncP(fmMum(m.fs),m.age+30,x,{on:on&&NCC.mum,n:'Mum',mood:'worried'});
  return c?[{h:'Mum\'s kitchen',svg:ncKit(rg,D(58,1)+I(146,1)+M(234,1)+`<path d="M304 182h52v90h-52zM304 208h52M304 234h52" fill="none" stroke="#7a4a2a" stroke-width="6"/>${ncCoatAt(NCC.gran,330,292,3.1)}`,{sad:1,night:1,bowls:[58,146,234,330]}),p:['We all ended up in Mum\'s kitchen, and nobody knew what to say. Then Mum got up, put her coat on, and started laying the table.','We had soup. We put Gran\'s coat on her chair, and Dad gave it a bowl.']}]
    :[{h:'Mum\'s kitchen',svg:ncKit(rg,D(60)+I(156)+M(252),{sad:1,night:1,hooks:[0,0,0,NCC.gran]}),p:['We all ended up in Mum\'s kitchen, and nobody knew what to say. So we talked about the traffic.','Gran\'s green coat was still on its hook.']}]}
/* after the funeral of the parent the player has just been: one beat in front of the jar (38-jar.js) */
function ncWake(F,m,f){if(window.__audit)return[];const c=ncCoat(F);if(c==null||f.k!=='kid'||act()>1&&!c)return[];const rg=m.reg||'bright',P=m.pt&&m.pt.on?m.pt:null,k=m.kids.find(x=>!x.dead&&!x.gone&&kidAge(m,x)>=5),fr=onPals(m)[0],y=c?280:292,
    who=[P?[P.fs,m.age+(P.off||0),NCC.pt,P.name,'#6d7a34']:fr?[fr.fs,m.age,NCC.pt,fr.n,'#6d7a34']:0,[m.fs,m.age,ncMine(act()),m.name,'#19a7c9'],k?[k.fs,kidAge(m,k),ncMine(act()+1),k.name,'#d9645a']:0,c&&act()>1?[90211,4,'#e0a526','Pip','#f2a93b']:0].filter(Boolean),gap=c?92:84,x0=c?195-gap*(who.length-1)/2:62;
  const all=who.map(([fs,age,co,n,col],i)=>ncP(fs,age,x0+i*gap,{z:age<12?2.5:3.3,y,on:c&&co,n,col,mood:age>5?'worried':'content'})).join('');
  return[{h:`After ${esc(f.C)}'s funeral`,svg:c?ncKit(rg,all):ncKit(rg,all,{hooks:[0,0,ncMine(act()),ncMine(act()-1)]}),
    p:c?act()>1?['Everyone came back to mine. A very small cousin asked why we were all indoors with our coats on.','We looked at each other. Nobody knew.']:['Everyone came back to mine. I\'d had the heating on since breakfast.','Nobody took their coat off.']
      :['Everyone came back to mine. They hung their coats up, and somebody asked where I kept the cups.',`I'd brought ${esc(f.C)}'s coat home with me. I didn't know where else to put it.`]}]}
/* which scene is due. They count towards two big scenes in five years, like the invitations, and a child of ten who needs a school goes first */
function ncDue(F){const m=F.m,a=m.age,G=ncOf(F),c=ncCoat(F),e=onGet(m,'elder');if(m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1)return null;
  if(m.sch2==null&&lnKid(m,10,10)&&lnDue(F))return null;if([...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length>=((ncNine(m)&&kidAge(m,ncNine(m))>=9)?3:2))return null;/* the question about the name may be the third: it is two short cards, and by thirteen nobody asks */
  const first=act()===0&&!(m.anc||[])[0];
  if(!first&&!m.rung&&G.ring&&m.child&&m.anc[0].name===G.ring.by&&a>=G.ring.k&&a<=G.ring.k+4){const E=onElder(m);if(E)return'rung'}
  if(first&&c==null&&!G.gone&&!(e&&e.gone)&&a>=19&&a<=30&&!hOn(m))return'first';
  if(first&&!e&&!G.gone&&a>=42&&(c!=null||m.kids.some(k=>k.nk)))return'gran';
  if(ncNine(m))return'ask';
  if(hfReady(F)||enReady(F))return null;
  if(first&&!G.ring&&c!=null&&ncGrown(m))return'ring';
  return null}
/* called once a year from liveYears, after the jar */
function ncYear(F){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;const id=ncDue(F);if(!id)return null;const q=NCS[id](F,m);m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('ncoat');return ncPlay({age:m.age,...q})}
