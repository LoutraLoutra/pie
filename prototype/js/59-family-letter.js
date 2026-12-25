/* PIE game script: the family asks the tin (Loutra, 25 Dec 2026: a fund that mostly pays strangers, but is there for family in terrible trouble, so that the next lives can take more risks without everything being solved for them). It sits on the foundation in 57-the-table.js.
   It catches and never lifts: at most three months of rent or bills, once a life, and only when there's nothing else left. Somebody outside the family always waits because of it, and the card says who.
   Three scenes:
     'kin'   a cousin's letter turns up in the founder's pile. The founder has to leave the room (UK rule: a trustee takes no part when the money is for family), so the two chairs decide, and it takes both. Mr Lamb says no when the founder could easily pay it. Nobody at the table alone: two people have to be asked in first.
     'after' three years on. Being helped makes it likelier that the home is kept, and never certain (FTK).
     'ask'   a later life, behind with the rent or the bills, can write to the foundation the family started. What it pays comes off what they owe, straight out of the pot.
     'back'  the same meeple, years later and safe, can put it back. Keeping it is a fair answer: it was a gift.
   T.fam = {n, fs: the cousin, at, a: how much, how: 'tin' | 'me' | 'no', said: the chairs said no first, ok: the home was kept, s: age it was shown}. m.ft = {at, a, no: kept it to themselves, bk: age it came up again}.
   UK basis: a landlord can go to court at three months behind (Ground 8, from 1 May 2026) and a charity may relieve a relative's hardship if whoever is related takes no part (Charity Commission, CC29). The sums are the game's own.
   No slice moves, no card says which answer was best, and only players' families are asked. Counts as a big scene. Functions and plain data only. Check: tools/family-letter-check.js */

/* how often the home is kept: with the three months paid, and without */
const FTK={paid:.8,not:.4};
const ftNeed=()=>tbR(3300*onG());
/* about one in four of these kinds of name is taken already, so ask for one that isn't */
function ftCousin(F,m){const T=F.fnd.T,no=[m.name,lbNames(m).friend,T.peg,...Object.values(T.c||{}).filter(Boolean).map(x=>x.n),T.u&&T.u.n,...onPals(m).map(p=>p.n),...m.kids.map(k=>k.name),m.pt&&m.pt.name,m.mentee&&m.mentee.name,...(m.sibs||[]).map(b=>b.name),...(m.anc||[]).map(a=>a.name),...(m.pets||[]).map(p=>p.name)].filter(Boolean),
  L=NAMES.filter(n=>n.length<8&&!no.some(x=>x.slice(0,3)===n.slice(0,3))),n=L[nHash(m.fs,5801)%L.length];return{n,fs:sx(n,nHash(m.fs,5802))}}
const ftFig=(c,m,x,o={})=>hlP({n:c.n,fs:c.fs,c:'#d98a10'},clamp(m.age-9,30,58),x,{y:294,z:3,...o});
/* the family's foundation in a later life, and what they call whoever started it. Only a tin: the older kind each had a cause of their own, such as the sea, and couldn't pay somebody's rent */
function ftOld(F){const fd=F.fnd,m=F.m;if(!fd||fd.ck!=='tin'||!fd.T||tbMine(F))return null;const i=(m.anc||[]).findIndex(a=>a.fs===fd.T.fs);if(i<0)return null;const a=m.anc[i],w=i?ncZ(a.fs).s==='she'?'Gran':'Grandad':hlC(m);return{fd,w:w||a.name,z:ncZ(a.fs)}}
const ftOwe=m=>Math.min(m.d.card,costs(m)/4);
/* the most it would pay: three months of rent or bills, what's owed, or what's there */
const ftCan=(F,o)=>tbR(Math.min(ftOwe(F.m),o.fd.pot));
/* two people the meeple has never met, across a table */
const ftTwo=(F,m,mood)=>fmArt(`<rect width="390" height="300" fill="#9fc4bd"/><rect y="244" width="390" height="56" fill="#c48a58"/>${fmWin(m.reg||'bright',150,70,80,62)}${kkMe(m,70,{y:262,mood})}${kkExtra(4,250,{y:262,z:2.9})}${kkExtra(3,334,{y:262,z:2.9})}<path d="M22 214h346v14H22z" fill="#7a4a2a"/><path d="M40 228h12v72H40zM338 228h12v72h-12z" fill="#643b20"/><g transform="translate(176 214)">${TBTIN}</g>`,192,106);
const ftHome=(m,o={},front='')=>kkKit(m,kkMe(m,116,{y:292,...o}),{front});
const ftPost=`${tbEnv(214,276,-8)}${tbEnv(240,284,9)}${tbEnv(196,292,4)}`,ftRed=ftPost.replace(/#fffdf4/g,'#d8404f').replace(/#c9b8a8/g,'#8f1f2e');

const FTS={
kin(F,m){const fd=F.fnd,T=fd.T,c=ftCousin(F,m),z=ncZ(c.fs),n=esc(c.n),a=ftNeed(),own=tbHave(m)>=a,solo=!T.ch.length,N=T.ch.map(h=>TBCH[h](T)),two=solo?`${T.peg} and Mr Lamb`:tbAnd(N);
  const set=(how,said)=>{const ok=nHash(m.fs,5803)%1000/1000<(how==='no'?FTK.not:FTK.paid)?1:0;T.fam={...c,at:m.age,a,how,...(said?{said:1}:{}),ok}};
  const mine=said=>()=>{set('me',said);tbPay(F,a);F.cs.ev.push(`${m.name} paid the three months' rent that a cousin, ${c.n}, owed.`);log(F,`${C(a)} to a cousin, ${c.n}, for three months' rent.`);return[{h:'Out of my own',svg:ftHome(m,{},ftPost),p:[`I paid it that night, straight to the landlord. ${n} rang, and we talked about the football. Neither of us likes football.`,'The tin paid for the woman with the baby.']}]};
  const no=said=>()=>{set('no',said);return[{h:'Dear '+c.n,svg:ftHome(m,{mood:'worried'},ftPost),p:[`I wrote that I was sorry, and I put in the number for the free debt table. It took me four goes.`,'The tin paid for the woman with the baby.']}]};
  const own2=[kkO(KKIC.send,`Pay it myself: ${C(a)}`,'My money, and nothing to do with the tin.',mine(1)),kkO(KKIC.pen,`Tell ${n} no`,`I'd send ${z.o} the number for the free debt table.`,no(1))];
  const ask=()=>{if(solo){T.ch=['peg','lamb'];fd.T=T}const lamb=T.ch.includes('lamb')&&liquid(m)>=a*10,yes=!lamb&&fd.pot>=a,wait={h:'The other side of the door',svg:ftHome(m,{mood:'worried'}),p:[`You don't stay in the room when it's your own family. I stood in the kitchen with the tap on, so that I couldn't hear.`,'It took eleven minutes. For family, they both have to say yes.']},who=T.ch.find(h=>h!=='lamb'),W=TBCH[who](T);
    if(yes){set('tin');fd.pot-=a;fd.out+=a;fd.last+=a;F.cs.ev.push(`The foundation paid three months' rent for a cousin, ${c.n}. ${m.name} had to leave the room.`);log(F,`The foundation paid ${C(a)} of rent for a cousin, ${c.n}.`);
      return[wait,{h:'They said yes',svg:tbTable(F,T,3,220),p:[`“${C(a)}, straight to the landlord,” said ${W}. “It's what we'd give anybody.”`,`${TBCH[T.ch.at(-1)](T)} wrote it in the book, and that I'd been in the kitchen. Then we wrote to the woman with the baby, to say not yet.`]}]}
    if(!own)return(()=>{set('no',1);return[wait,{h:'They said no',svg:tbTable(F,T,3,220,{me:'worried'}),p:[`“There isn't enough in it,” said ${W}. “Not for ${z.o} and her.”`,`The tin paid what it could for the woman with the baby. I sent ${n} the number for the free debt table.`]}]})();
    return{before:[wait,{h:`Do I pay ${n}'s rent myself?`,svg:tbTable(F,T,3,130,{me:'worried'}),p:lamb?[`They said no. ${W} had wanted to say yes.`,`“${soCap1(z.s)}'s got you,” said Mr Lamb. “The woman with the baby hasn't got anybody.”`]:[`They said no. “There isn't enough in it,” said ${W}. “Not for ${z.o} and the woman with the baby.”`]}],st:'m',o:own2}};
  return{before:[{h:'My cousin\'s letter',svg:tbTable(F,T,7,210,{me:'worried'}),p:[`There were nine letters for the foundation tonight, and I knew the handwriting on one. It's from my cousin ${n}.`,`${z.S}'s been off sick since the spring, and ${z.s}'s three months behind with the rent. The landlord wants ${z.o} and the children out.`]},
    {h:`Who helps ${n}?`,svg:fmArt(`<rect width="390" height="300" fill="#8fa3b5"/><rect y="250" width="390" height="50" fill="#5f5a68"/><rect x="150" y="96" width="112" height="156" fill="#b5806a"/><rect x="190" y="164" width="38" height="88" fill="#3f6fb0"/><rect x="198" y="176" width="22" height="26" fill="#fffdf4"/>${ftFig(c,m,92,{mood:'worried'})}${kkExtra(5,292,{z:2.5})}${kkExtra(6,342,{z:2.3})}`,own?112:150,own?128:134),p:[`${C(a)} would clear it. The tin has enough for one more letter this month.`,'The next one in the pile is from a woman with a baby. She\'s three months behind as well.']}],st:own?'m':'',o:[
    kkO(TBIC.two,`Ask ${two} to decide`,solo?'I can\'t say yes to my own family by myself. They\'d stay, and get a say in everything after this.':'I\'d have to leave the room. If they say yes, the woman with the baby waits.',ask),
    ...(own?[kkO(KKIC.send,`Pay it myself: ${C(a)}`,'My money. The tin can help the woman with the baby.',mine())]:[]),kkO(KKIC.pen,`Tell ${n} no`,`I'd send ${z.o} the number for the free debt table. The tin can help the woman with the baby.`,no())]}},

after(F,m){const T=F.fnd.T,f=T.fam,z=ncZ(f.fs),n=esc(f.n),y=soCap1(onYrs(m.age-f.at));f.s=m.age;
  const how=f.how==='tin'?`${y} ago, my cousin ${n} was three months behind with the rent. The tin paid it, and a woman with a baby had to wait.`:f.how==='me'?`${y} ago, my cousin ${n} was three months behind with the rent. I paid it myself, and the tin helped a woman with a baby.`:`${y} ago, my cousin ${n} was three months behind with the rent. I said no, and the tin helped a woman with a baby.`;
  const kept=kkArt(`<rect width="390" height="300" fill="#bcd3dc"/><rect y="250" width="390" height="50" fill="#5f5a68"/><rect x="238" y="70" width="126" height="182" fill="#b5806a"/><rect x="282" y="164" width="40" height="88" fill="#3f6fb0"/><rect x="254" y="92" width="34" height="42" fill="#ffd36b"/><rect x="314" y="92" width="34" height="42" fill="#ffd36b"/>${kkMe(m,84)}${ftFig(f,m,182)}`),lost=ftHome(m,{mood:'worried'},ftPost);
  const her=f.how==='tin'?'By the time we wrote to the woman with the baby, somebody else was living there. They sent the letter back.':'The woman with the baby is still in her flat. She sends us a card every year, with a hand on it in paint. The hand\'s getting bigger.';
  return{before:[{h:f.ok?`Round at ${n}'s`:`${n}'s new address`,svg:f.ok?kept:lost,p:[how,f.ok?f.how==='no'?`${z.S} took it all to the debt table, and the landlord agreed to a bit at a time. ${z.S}'s still there. I got a cup of tea, and ${z.s} didn't sit down.`:`${z.S}'s still there, and back at work four days a week. ${z.S} gave me a cup of tea, and told me all about the boiler.`
      :f.how==='no'?`They lost the flat, and had seven months in one room over a chip shop. The children changed schools. The Christmas card is signed with all their full names.`:`It got them one more winter. Then ${z.s} was ill again, and they lost the flat. They're at ${z.p} mum's, in the room with the ironing board.`]},{h:'The other letter',svg:tbTable(F,T,6,220),p:[her]}]}},

ask(F,m){const o=ftOld(F),fd=o.fd,a=ftCan(F,o),rent=!(m.home>0),Z=o.z;
  const no=()=>{m.ft={at:m.age,a:0,no:1};return[{h:'In the drawer',svg:ftHome(m,{mood:'worried'},ftRed),p:[`I wrote it, and I read it, and I put it in the drawer. It was a good letter.`,'I moved some things about, so that the red envelopes were at the back.']}]};
  const go=()=>{m.ft={at:m.age,a};fd.pot-=a;fd.out+=a;fd.last=(fd.last||0)+a;m.d.card=Math.max(0,m.d.card-a);F.cs.ev.push(`${soCap1(tbNm(fd))} paid ${C(a)} of what ${m.name} owed.`);log(F,`${C(a)} from ${tbNm(fd)}, for the ${rent?'rent':'bills'}.`);
    return[{h:'Across the table',svg:ftTwo(F,m,'worried'),p:['They asked what I\'d tried, and wrote it all down. They were nice about it. That was the hard part.',`“It's a yes,” said the woman. “It's what we'd give anybody. I'm only sorry about the man who was next.”`]},
      {h:C(a),svg:ftHome(m,{},ftPost),p:[`They paid it straight to ${rent?'the landlord':'the people I owed'}. ${m.d.card>=1?`I still owe ${C(m.d.card)}, and that's mine to sort out.`:'I don\'t owe anybody anything now.'}`,`There's a photo of ${o.w} in their hall. ${Z.S}'s laughing at somebody who isn't in it.`]}]};
  return{before:[{h:'Red envelopes',svg:ftHome(m,{mood:'worried'},ftRed),p:[`I'm behind with ${rent?'the rent':'the bills'}. I owe ${C(m.d.card)}, and there's nothing left to sell.`,`${o.w} started a foundation once, for people who can't pay for things like ${rent?'rent':'heating'}. Everybody calls it the tin. It's still going.`]},
    {h:'Do I write to the tin?',svg:fmArt(`<rect width="390" height="300" fill="#f3c98f"/>${kkMe(m,96,{y:292,mood:'worried'})}<path d="M0 238h390v62H0z" fill="#c98350"/><g transform="translate(284 262) scale(1.500)">${TBTIN}</g>${tbEnv(186,250,-6)}`,150,126),p:[`${fd.pot<ftOwe(m)?`There's only ${C(a)} left in it.`:`The most they'd pay is three months' ${rent?'rent and bills':'bills'}. For me that's ${C(a)}.`} It wouldn't be a loan.`,`Two strangers run it now. They won't say yes just because it's my family's name on the door.`]}],st:'m',o:[
    kkO(KKIC.pen,'Write to them',`They'd want to see everything I owe. If it's yes, somebody else waits.`,go),kkO(KKIC.no,'Don\'t write','I\'d have to pay it off by myself. Nobody would have to know.',no)]}},

back(F,m){const o=ftOld(F),f=m.ft,a=tbR(f.a),y=m.age-f.at;f.bk=m.age;
  const put=(v,t)=>()=>{const L=tbPut(F,v);f.put=v;F.cs.ev.push(`${m.name} put ${C(v)} back into ${tbNm(o.fd)}.`);return[{h:'Received, with thanks',svg:ftHome(m,{mood:'thriving'},ftPost),p:[`A card came. It said, “Received, with thanks,” and a number. I was number 212.${L.add>1?` The taxman had put in another ${C(L.add)}.`:''}`,t]}]};
  return{before:[{h:'Do I put it back?',svg:ftHome(m,{},`<g transform="translate(236 300) scale(1.300)">${TBTIN}</g>`),p:[`${soCap1(onYrs(y))} ago I couldn't pay what I owed, and ${o.w}'s foundation paid ${C(a)} of it. Somebody else had to wait.`,'I\'m all right now. Nobody\'s ever asked for it back.']}],st:'m',o:[
    kkO(TBIC.tin,`Put back what I had: ${C(a)}`,'It\'d be there for the next letter.',put(a,'I thought about the man who was next. I hope he was number 213.')),
    kkO(KKIC.us,`Put in twice as much: ${C(2*a)}`,'Mine, and the one who had to wait for me.',put(2*a,'I never found out who had to wait. I asked, and they said they don\'t tell people that.')),
    kkO(KKIC.no,'Keep it','It was a gift. They said so at the time.',()=>[{h:'What it was for',svg:ftHome(m),p:['I don\'t owe them anything. That was the whole idea.','I\'ve still got the letter that said yes. I read it when I\'m cross with people.']}])]}}};

/* ---- when ---- */
function ftDue(F){const m=F.m,a=m.age,fd=F.fnd;if(!fd||m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1||hOn(m)||m.homeless||m.cp)return null;
  const big=[...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length,T=tbMine(F);if(m.sch2==null&&lnKid(m,10,10)&&lnDue(F)||ncNine(m)||hfReady(F)||enReady(F))return null;
  if(T){const f=T.fam;if(f)return!f.s&&a-f.at>=3&&big<(a-f.at>5?4:3)?'after':null;if(T.at0==null||!T.r.length||T.end&&!T.keep||fd.pot<ftNeed()*1.5||big>2)return null;const r=T.r.at(-1).at;return a-r>=2&&a-r<=4?'kin':null}
  /* not in the first year or two of work: help comes once a life, and that would use it up */const o=a>=24&&a<=80&&!m.studying?ftOld(F):null;if(!o)return null;const f=m.ft;
  if(!f)return m.d.card>Math.max(3000*onG(),.25*costs(m))&&liquid(m)<1000*onG()&&ftCan(F,o)>=800*onG()&&big<4?'ask':null;
  return f.a>0&&!f.bk&&a-f.at>=6&&m.d.card<1&&tbHave(m)>=f.a*8&&big<3?'back':null}
/* called twice a year from liveYears: before the other scenes for somebody who can't pay the rent, because that can't wait its turn, and after the table for the rest */
function ftYear(F,only){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;const id=ftDue(F);if(!id||only&&id!==only)return null;return ftRun(F,id)}
function ftRun(F,id){const m=F.m,q=FTS[id](F,m);m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('table');return hlPlay({age:m.age,...q})}
