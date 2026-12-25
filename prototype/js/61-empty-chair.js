/* PIE game script: the empty chair (Loutra, 25 Dec 2026: "Yes, put empty chair in"; mock-up https://claude.ai/artifact/UQH5Tpz5Z7L7hwLrNJRrSX). A later life is offered a seat at the foundation the family started (57-the-table.js): an evening a week and one vote in three, never the money.
   Scenes:
     'ask'   a letter from one of the people who run the tin, once the founder has died. Taking the chair, passing it to somebody who has needed the tin, and saying no are all fair, and only the first costs anything. A yes then asks what comes off Tuesdays.
     'vote'  a year on. Something the founder said yes to has worn thin, and keeping it means turning a new letter down. The other two disagree, so the heir's vote decides it. Asking first opens one more answer, which isn't the best one either.
     'five'  what came of it, who was told no, what Tuesdays cost, and whether to keep the chair or hand it on.
     'pass'  for somebody who didn't take it: who did, and what they did with it. One short card.
   F.fnd.E = {fs: the heir's face, at, a: 'yes' | 'other' | 'no', P, J: the two at the table {n, fs, b: age at the time}, t: {k: 'kid' | 'quiz' | 'shift' | 'both', n, fs, b, w: pounds a week}, v: 'room' | 'bus' | 'key', va: age of the vote, y: what it costs a year, ask: 1 asked first, five: age, keep}. Once a family in a game.
   Money: the heir never touches the tin's. The vote is a promise out of the tin (fd.cm), so tbTick pays it. Giving up extra hours is a real yearly cost (m.tmp), at the meeple's own hourly pay less about 30% for tax. The prices of the room and the minibus are the game's own guesses.
   Purpose is for the evening, the same as the founder's (tbEve), whatever is in the tin. No card says which answer was best. No way out to the town here: the later zooms are concepts only.
   Players' families only, never in the audits; counts as a big scene. Functions and plain data only. Check: tools/empty-chair-check.js */

const ecMine=F=>{const E=F.fnd&&F.fnd.E;return E&&E.fs===F.m.fs?E:null};
/* whether the chair is held today */
const ecOn=F=>{const E=ecMine(F);return!!(E&&E.a==='yes'&&!E.off&&E.keep!==0)};
/* what the room or the minibus costs the tin in a year: a smaller tin pays a share, and the church the rest */
const ecCost=F=>Math.max(100,tbR(Math.min(3200*onG(),F.fnd.pot/8)));
const ecShare=(F,y)=>y<2400*onG();
/* Peg while she's young enough to climb the steps, and then her girl. The other chair is the next one down */
function ecCast(F,m,o){const T=o.fd.T,a=m.anc.find(x=>x.fs===T.fs),el=Math.max(8,a.age+m.age-a.at-T.a0),no=[m.name,T.peg,lbNames(m).friend,...(m.kids||[]).map(k=>k.name),m.pt&&m.pt.name,m.mentee&&m.mentee.name,...onPals(m).map(p=>p.n),...(m.sibs||[]).map(b=>b.name),...(m.anc||[]).map(x=>x.name),...(m.pets||[]).map(p=>p.name)].filter(Boolean),
  L=NAMES.filter(n=>n.length<8&&!no.some(x=>x.slice(0,2)===n.slice(0,2))),i=nHash(T.fs,6001)%L.length,g={n:L[i],fs:71281,b:24+el},p={n:T.peg,fs:66109,b:44+el};
  return p.b<=82?{P:p,J:g}:{P:g,J:{n:L[(i+7)%L.length],fs:51127,b:clamp(el-6,20,45)}}}
const ecW=o=>['Mum','Dad','Gran','Grandad'].includes(o.w)?'your '+o.w.toLowerCase():o.w;

/* ---- pictures ---- */
const ecFig=(m,E,k,x,o={})=>fmFig(E[k].fs,E[k].b+m.age-E.at,x,o.y||262,o.z||3,{name:'Guest',col:k==='P'?'#8a5fb0':'#e08a1c',mood:o.mood});
const ecNew=(x,o={})=>fmFig(45109,37,x,o.y||262,3,{name:'Guest',col:'#2e7d4f'}),ecOld=(x,o={})=>fmFig(66108,81,x,o.y||262,3,{name:'Guest',col:'#3f6fb0',mood:o.mood});
const ecSeat=x=>`<g transform="translate(${x} 262)" stroke="#8a4a1e" fill="none"><path d="M-28-108h56v64h-56z" stroke-width="9"/><path d="M-9-108v64M9-108v64" stroke-width="6"/><path d="M-26-34v64M26-34v64" stroke-width="9"/><path d="M-32-44h64v11h-64z" fill="#a9643b" stroke="none"/></g>`;
/* round the table. me: 0 for the empty chair, 'new' for whoever took it, or how the meeple looks */
function ecTable(F,m,E,n,h=240,me=''){return fmArt(`<rect width="390" height="300" fill="#9fc4bd"/><rect y="244" width="390" height="56" fill="#c48a58"/>${fmWin(m.reg||'bright',22,70,80,62)}${me===0?ecSeat(112):me==='new'?ecNew(112):kkMe(m,112,{y:262,mood:me})}${ecFig(m,E,'P',216)}${ecFig(m,E,'J',312)}<path d="M22 214h346v14H22z" fill="#7a4a2a"/><path d="M40 228h12v72H40zM338 228h12v72h-12z" fill="#643b20"/><g transform="translate(52 214)">${TBTIN}</g>${[...Array(n)].map((_,i)=>tbEnv(146+(i%5)*38,192-Math.floor(i/5)*9,(i*37)%22-11)).join('')}`,h,h<200?98:298-h)}
/* the hall's back room, with a heater and dominoes. off: no heating */
const ecRoom=(x,o={},h=240)=>fmArt(`<rect width="390" height="300" fill="${o.off?'#b3a79a':'#d8b483'}"/><rect y="236" width="390" height="64" fill="#8a5a3c"/><rect x="24" y="72" width="84" height="62" fill="#33406e" stroke="#fff8ee" stroke-width="6"/><rect x="292" y="152" width="84" height="60" rx="6" fill="${o.off?'#7d8792':'#c9793a'}"/><path d="M302 162v40M318 162v40M334 162v40M350 162v40M366 162v40" stroke="${o.off?'#5d6b78':'#8a4a1e'}" stroke-width="5"/>${x}<path d="M96 218h160v12H96z" fill="#7a4a2a"/><path d="M108 230h10v60h-10zM234 230h10v60h-10z" fill="#643b20"/>${[0,1,2,3].map(i=>`<g transform="translate(${126+i*26} ${209-(i%2)*2})"><rect width="22" height="9" rx="2" fill="#fffdf4" stroke="#8a7a92"/><path d="M11 0v9" stroke="#8a7a92"/></g>`).join('')}`,h,h<200?100:298-h);
/* the back door of the hall, in the evening */
const ecDoor=x=>kkArt(`<rect width="390" height="300" fill="#8d9bb0"/><rect y="250" width="390" height="50" fill="#5f5a68"/><rect x="176" y="40" width="200" height="212" fill="#a9705a"/><rect x="232" y="128" width="72" height="124" fill="#2f4a42"/><circle cx="245" cy="194" r="6" fill="#f2c23b"/><rect x="190" y="74" width="54" height="38" fill="#33406e"/><rect x="306" y="74" width="54" height="38" fill="#33406e"/>${x}`);
const ecHome=(m,o={},front='')=>kkKit(m,kkMe(m,112,{y:292,...o})+(o.kid?hlP({n:o.kid.n,fs:o.kid.fs,c:'#5b5bd6'},m.age-o.kid.b,262,{y:300,z:3}):''),{front});
const ECIC=()=>hlIc('<circle cx="42" cy="20" r="8" fill="#c98a5a"/><path d="M10 32l18-10 12 12" stroke="#c98a5a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 42q7-7 14 0t14 0 14 0 14 0M4 54q7-7 14 0t14 0 14 0 14 0" stroke="#19a7c9" stroke-width="6" fill="none" stroke-linecap="round"/>');
const ecTell=L=>`<dl class="tbd">${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

/* ---- the evening ---- */
/* a child who is the right age to be missed on a Tuesday */
const ecKid=m=>{const k=(m.kids||[]).find(k=>!k.dead&&!k.gone&&kidAge(m,k)>=5&&kidAge(m,k)<=12);return k?{k:'kid',n:k.name,fs:k.fs,b:k.born}:null};
/* three hours at their own pay, after tax */
const ecPay=(F,m)=>onWork(F,m)?Math.max(20,Math.round(3*wage(m)/1950*.7)):0;
function ecEve(F,E,yrs){const m=F.m,t=E.t;tbFree(m);m.tmp=m.tmp.filter(x=>x.k!=='tb');
  /* the hours given up were work, so no evening of their own goes, and the pay does */
  addCmt(m,{k:'tb',t:t.k==='shift'?0:.5,yrs,why:'the foundation'});m.cmt.at(-1).at=[5];if(t.k==='shift'&&ecPay(F,m))m.tmp.push({a:t.w*48,y:yrs,k:'tb'});
  const w=t.k==='kid'?'r':t.k==='quiz'?'f':'';if(w&&!E.cut&&F.wk&&F.wk[w]>0){F.wk[w]--;E.cut=1}fwTrim(F);fx(F,'Tuesdays at the foundation',{p:4,r:2})}
function ecOff(F){const m=F.m;tbFree(m);m.tmp=m.tmp.filter(x=>x.k!=='tb')}

const ECS={
ask(F,m){const o=ftOld(F),fd=o.fd,W=o.w,Z=o.z,E={fs:m.fs,at:m.age,...ecCast(F,m,o)},P=esc(E.P.n),J=esc(E.J.n),ago=m.age-m.anc.find(a=>a.fs===fd.T.fs).at,had=m.ft&&m.ft.a>0;
  const said=(a,p)=>()=>{fd.E=E;E.a=a;log(F,a==='yes'?`Took a chair at ${tbNm(fd)}: one vote in three.`:`Somebody else took the chair at ${tbNm(fd)}.`);return a==='yes'?give():[{h:'Number thirty',svg:ecTable(F,m,E,5,240,'new'),p:[p,`The tin paid her rent, the winter her baby came. She said she didn't know anything about money. “Nor did ${esc(fd.fdr)},” said ${P}.`]}]};
  const give=()=>{const k=ecKid(m),w=ecPay(F,m),kz=k?ncZ(k.fs):null,go=t=>()=>{E.t=t;ecEve(F,E,8);if(t.k==='both')fx(F,'Tuesdays on top of everything',{h:-4});F.cs.ev.push(`${m.name} took a chair at the foundation ${W} started. It's an evening a week, and one vote in three.`);
      return[{h:'My first Tuesday',svg:ecTable(F,m,E,7),p:[`“${soCap1(ecW(o))} would have said yes to that one,” said ${P}. She said it about the first letter, and then about the second.`,`I put my hand up both times. ${P}'s daughter ${J} sits in the other chair. She put hers up once.`]}]};
    return{before:[{h:'What do I give up on Tuesdays?',svg:ecHome(m,k?{kid:k}:{}),p:['I said yes. Then I looked at the week on the fridge, and Tuesday already had something in it.']}],st:w?'mh':'h',o:[
      k?kkO(ECIC,`Swimming with ${esc(k.n)}`,`${kz.S}'s ${onN(m.age-k.b)}. ${kz.S} says ${kz.s} doesn't mind.`,go(k)):kkO(KKIC.pen,'The quiz at the pub','We came fourth last week. They\'d have to find somebody else for the flags.',go({k:'quiz'})),
      ...(w?[kkO(TBIC.tin,`My extra hours: ${C(w)} a week`,'We\'d notice it by the end of the month.'.replace('We\'d',m.pt&&m.pt.on||m.kids.length?'We\'d':'I\'d'),go({k:'shift',w}))]:[]),
      kkO(TBIC.again,'Nothing. I\'ll do both','I\'d go straight from one to the other. I\'m tired enough by Tuesday as it is.',go({k:'both'}))]}};
  return{before:[{h:`A letter from ${P}`,svg:ecHome(m,{},ftPost),p:[`${ago<2?`${W} died last year.`:ago>14?`It's a long time since ${W} died.`:`${W}'s been dead ${onYrs(ago)}.`} ${Z.S}'d started a foundation once, for people in trouble. Everybody calls it the tin.${had?' It helped me, when I couldn\'t pay.':''}`,`Three people meet on Tuesdays. They read the letters that come, and vote on who gets the money. ${P}'s one of them, and she's written to me.`]},
    {h:'Do I take the empty chair?',svg:ecTable(F,m,E,5,150,0),p:[`“It was never ${ecW(o)}'s money, once it was in the tin,” ${P} wrote. “It wouldn't be yours. It's an evening a week, and one vote in three.”`]}],st:'t',o:[
    kkO(KKIC.hand,'Take the chair','Every Tuesday evening. It isn\'t paid, and I couldn\'t have any of the money.',said('yes')),
    kkO(KKIC.door,'Say it should be somebody else',had?'Somebody who hasn\'t got the family\'s name.':'Somebody who\'s needed the tin would know things I don\'t.',said('other',`I said it should be somebody ${had?'from outside the family':'who\'d needed it'}. ${P} rang back in ten minutes. She'd asked the woman at number thirty.`)),
    kkO(KKIC.no,'Say no, thank you',`I'd keep my Tuesdays. ${P} would find somebody.`,said('no',`I said no, and ${P} said that was all right. She asked the woman at number thirty instead.`))]}},

vote(F,m){const o=ftOld(F),fd=o.fd,E=fd.E,W=o.w,Z=o.z,P=esc(E.P.n),J=esc(E.J.n),y=ecCost(F),first=fd.T.r[0]&&fd.T.r[0].k==='damp'&&fd.T.r[0].w.includes('again'),fl=first?'first':'last',sh=ecShare(F,y)?' The church pays most of it.':'',yr=`${C(y)} a year`,ask=()=>!!E.ask,
    man='Mr Farrow\'s one of the four. ';
  const put=(v,say)=>()=>{E.v=v;E.va=m.age;E.y=y;fd.cm={s:5*y,y:5};(m.cmt||[]).forEach(c=>{if(c.k==='tb'&&c.a1>m.age)c.a1=Math.max(c.a1,m.age+8)});m.tmp.forEach(x=>{if(x.k==='tb')x.y=Math.max(x.y,8)});
    F.cs.ev.push(`${m.name} had the deciding vote at the foundation: ${v==='room'?'the back room stays warm':v==='bus'?'the hospital\'s minibus runs, and the back room is locked':'the hospital\'s minibus runs, and the back room is left open without heating'}.`);log(F,`The foundation promised ${C(5*y)} over five years: ${v==='room'?'the warm room':'the minibus'}.`);return say()};
  const O=()=>[kkO(TBIC.now,`Keep the warm room: ${yr}`,'Four people, every night. The late shift walk home.',put('room',()=>[{h:'Dominoes',svg:ecRoom(ecOld(136)+kkMe(m,222,{y:262})),p:[`The room's still warm. ${ask()?'Mr Farrow':man+'He'} won on Thursday, and told me about it all the way down the street.`,`${J} didn't say much after the vote. She's got a friend on lates. It's a fifty-minute walk, and there isn't a pavement for some of it.`]}])),
    kkO(TBIC.again,`Run the minibus: ${yr}`,'Eleven people get home. We\'d lock the back room in April.',put('bus',()=>[{h:'The handle',svg:ecDoor(ecOld(112,{mood:'worried'})),p:['Eleven people got home on the first night. One of them sent us a photo of her own front door.',`${ask()?'Mr Farrow':man+'He'} came to the hall at six, as usual. Somebody had told him. He tried the handle anyway.`,`“${Z.S}'d have hated that,” said ${P}. Then she said, “${Z.S}'d have got over it.”`]}])),
    ask()?kkO(KKIC.key,`Minibus, and a key: ${yr}`,'Mr Farrow could open the back room, with no heating. They\'d have to keep their coats on.',put('key',()=>[{h:'Coats on',svg:ecRoom(ecOld(136)+ecFig(m,E,'P',222),{off:1}),p:['The minibus takes eleven people home. Mr Farrow opens up the back room every night at six. He wears the key round his neck.','Two of the four have stopped coming. It\'s cold in there. The other two play in their gloves.']}]))
      :kkO(KKIC.read,'Ask the four people first','We\'d vote next Tuesday. The late shift walk home for another week.',()=>{E.ask=1;return{before:[{h:'The back room',svg:ecRoom(ecOld(136)+kkMe(m,222,{y:262})),p:['I went on Thursday, and asked them what they\'d do without it. “It isn\'t the heating,” said Mr Farrow. “I\'ve got heating.”','He gave me seven dominoes and told me it was my go. I was there until they locked up.']},
        {h:'What do I vote for?',svg:ecTable(F,m,E,3,150,'worried'),p:[`${P} still wants to keep the warm room, and ${J} still wants the minibus. That's one each, so it's up to me.`]}],o:O()}})];
  return{before:[{h:'Two things, and money for one',svg:ecRoom(ecOld(136)+ecFig(m,E,'J',222),{},170),p:[`I've been going to the tin on Tuesdays for ${m.age-E.at<2?'a year':onYrs(m.age-E.at)}. The hall's back room is the ${fl} thing ${W} said yes to.`,`It's kept warm at night, for anybody who's cold at home.${sh} It used to be full. Now it's four people.`,'There\'s a letter from the hospital. The late shift finishes at ten, after the last bus. They\'ve got a minibus and a driver, and no money to run it.']},
    {h:'What do I vote for?',svg:ecTable(F,m,E,3,150,'worried'),p:[`“Keep the room. It was the ${fl} thing ${Z.s} ever said yes to,” said ${P}.`,`“It's four people, Mum,” said ${J}. “I counted.”`,'That\'s one each, so it\'s up to me.']}],o:O()}},

five(F,m){const o=ftOld(F),fd=o.fd,E=fd.E,W=o.w,v=E.v,t=E.t,P=esc(E.P.n),kz=t.fs!=null?ncZ(t.fs):null,n=m.age-E.at,Pa=E.P.b+n,pay=t.k==='shift'&&ecPay(F,m)>0,tue=46*n,one=12+nHash(m.fs,6002)%14,mine=m.tinG>1?C(m.tinG):'Nothing';E.five=m.age;
  const cost=t.k==='kid'?`${esc(t.n)} goes swimming with ${kz.p} friends now. I used to be faster than ${kz.o}. I don't know when that stopped.`:t.k==='quiz'?'They found somebody else for the flags at the quiz. They came second last month.':t.k==='shift'?`We've missed the extra hours. It was about a holiday a year. Nobody's said so, but there's a photo on the fridge from the last one.`.replace('We\'ve',m.pt&&m.pt.on||m.kids.length?'We\'ve':'I\'ve').replace('Nobody\'s said so, but there',m.pt&&m.pt.on||m.kids.length?'Nobody\'s said so, but there':'There'):`I've fallen asleep at the table twice. ${P} put a coat over me and they voted without me. It was one each, so they had to wake me up.`;
  const L=ecTell([['The back room',v==='room'?'Warm. Three people now':v==='bus'?'Locked. It\'s where the chairs go':'Cold, and open. Five people now'],['Getting home after ten',v==='room'?'They walk, or they\'ve changed jobs':'By minibus'],['We said no to',v==='room'?'The late shift':v==='bus'?'Mr Farrow and the other three':'Heating the back room']]);
  const end=ecTell([['Gone into the tin',C(fd.amt)],['What I put in',mine],['Tuesdays, about',tue],['Times it was one each, and up to me',one]]);
  const was={h:`${soCap1(onN(n))} years of Tuesdays`,svg:ecTable(F,m,E,11,120),p:[cost,`Nobody's told me what ${W} would have said since the second winter. Last week I said it myself.`],x:L};
  if(fd.pot<500){E.keep=0;ecOff(F);return{before:[was,{h:'The bottom of the tin',svg:ecTable(F,m,E,0),p:[`That was the last of it. ${P} washed the tin out, and gave it to me.`,'It\'s got teabags in it now.'],x:end}]}}
  return{before:[was,{h:'Do I keep the chair?',svg:ecTable(F,m,E,11,150),p:['A letter came from the woman at number thirty. She isn\'t asking for money. The tin paid her rent once, and she\'d like to help.']}],st:pay?'m':'t',o:[
    kkO(KKIC.pen,pay?`Keep my chair: ${C(t.w)} a week`:'Keep my chair',`I know how it works now. She could have the next one.${pay?' I\'d still be short of those hours.':''}`,()=>{E.keep=1;ecEve(F,E,10);return[{h:'The same chair',svg:ecTable(F,m,E,11,150),p:[`I wrote back and said not yet. ${P}'s ${onN(Pa)}. She says she isn't going anywhere, and she says it more than she used to.`],x:end}]}),
    kkO(KKIC.door,'Give her my chair','She\'s been on the other end of it. I\'d have my Tuesdays back.',()=>{E.keep=0;ecOff(F);fwTrim(F);return[{h:'Number thirty',svg:ecTable(F,m,E,11,150,'new'),p:['I gave her my pen, and told her about the heating. She\'d already said no to something by the time I\'d got my coat on.'],x:end}]})]}},

pass(F,m){const E=F.fnd.E,P=esc(E.P.n),bus=nHash(m.fs,6003)%2;E.five=m.age;
  return{before:[{h:'The light in the hall',svg:ecDoor(kkMe(m,70,{y:270})+ecNew(140,{y:270})).replace(/#33406e/g,'#ffd36b'),p:[`${soCap1(onYrs(m.age-E.at))} ago, ${P} asked me to help run the tin, and I ${E.a==='no'?'said no':'said it should be somebody else'}. The woman at number thirty took the chair.`,
    bus?`I met her outside. They'd had to choose between the warm room and a minibus for the hospital. “I picked the bus,” she said. “I've done that walk.”`:`I met her outside. They'd had to choose between the warm room and a minibus for the hospital. “I kept the room,” she said. “I used to sit in it.”`,'I\'ve still got my Tuesdays. The light was on when I walked home, and somebody was arguing.']}]}}};

/* ---- when ---- */
function ecDue(F){const m=F.m,a=m.age,fd=F.fnd;if(!fd||m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1||hOn(m)||m.homeless||m.cp||m.crg&&m.crg.on)return null;
  const big=[...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length;if(m.sch2==null&&lnKid(m,10,10)&&lnDue(F)||ncNine(m)||hfReady(F)||enReady(F))return null;const o=ftOld(F);if(!o)return null;
  const E=fd.E;if(E){if(E.fs!==m.fs||E.five||E.off)return null;const y=a-(E.va??E.at),room=n=>big<(y>n?4:3);if(E.a!=='yes')return y>=5&&y<=12&&big<3?'pass':null;return E.v?y>=5&&room(6)?'five':null:y>=1&&room(2)?'vote':null}
  /* it can wait for a quieter year, so it's never the third big scene in five. Only a tin that will still be there in ten years' time, in the town they live in, and once whoever started it has died */
  if(a<28||a>66||big>1||m.studying||(regOf(m)!==fd.reg)||fd.pot<6400*onG()||fd.len!=='ever'&&TBLEN[fd.len]-fd.yr<14)return null;const g=m.anc.find(x=>x.fs===fd.T.fs);return g&&a>g.at?'ask':null}
/* called once a year from liveYears, after the family's own letters to the tin */
function ecYear(F){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;
  /* somebody who has moved away can't come on Tuesdays */if(ecOn(F)&&regOf(m)!==F.fnd.reg){const E=ecMine(F);E.off=m.age;ecOff(F);fwTrim(F);F.cs.ev.push(`${m.name} moved away, and gave up the chair at the foundation. The woman at number thirty has it now.`);return null}
  const id=ecDue(F);return id?ecRun(F,id):null}
function ecRun(F,id){const m=F.m,q=ECS[id](F,m);m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('table');return hlPlay({age:m.age,...q})}
