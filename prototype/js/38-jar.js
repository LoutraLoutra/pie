/* PIE game script: the chipped jar (Loutra, 23 Dec: "I like this idea. Implement it", and ticks, not tally marks, "since most uses are about the jar fulfilling its intended function").
   Mum's empty jar goes into the suitcase at eighteen, stands in every home, and passes to the next in the family when its owner dies. Inside the lid is a tick for each time it did its job:
   a bill the Safety jar paid in full, or months without pay that it carried. The heir turns the lid over and finds out how often it looked after them.
   Functions and plain data only. It reads money and never changes it, and no tick changes a slice or a score. The jar is always handed on empty: the money goes where the will and the rules send it.
   m.jar = {t: own ticks, old: ticks from before, from: {n, C, at, bn, k}: who it comes from, when, how old they were when this meeple was born, how they were related, got: the age it arrived}.
   top: what was written on the TOP of this lid by the first owner who wrote there ({n, L}, from 39-enough.js). The chipped jar is the first life's own, so that number stays on it; later lives write theirs on the lid of their own jar.
   A tick = {k: what for, a: the owner's age, n: the owner's name, s: 1 for a smile, by: the child who drew it, fs: that child}. F.jr = the scenes already seen in this game: {lid, smile}.
   Players' families only. Check: tools/jar-check.js */

/* what each tick was for, as the family would say it */
const JRW={boilm:'the winter the boiler died',boiler:'the boiler',damp:'the damp',arrears:'the tenant who couldn\'t pay',movout:'the sudden move',fridge:'the fridge',carfix:'the car',teeth:'the dentist',vet:'the vet',burgle:'the burglary',family:'the family\'s bad month',taxbill:'the tax bill',flood:'the flood',roof:'the roof',ill:'the months off sick',work:'the months with no work'};
const jrW=t=>JRW[t.k]||'a bad day',jrSome=(L,n)=>{const W=[...new Set(L.map(jrW))];return W.length>n?W.slice(0,n).join(', ')+' and more':joinL(W)};
/* the jar's record. A save from before this build: the first meeple has Mum's jar already, and an heir has it from the day their parent died */
function jrOf(m){if(m.jar)return m.jar;const A=(m.anc||[])[0],mum={k:'boilm',a:35,n:'Mum'};if(!A)return m.jar={t:[],old:[mum],got:18};
  return m.jar={t:[],old:[],from:{n:A.name,C:A.rel==='mum'?'Mum':A.rel==='dad'?'Dad':A.name,at:A.at??18,k:'kid'},got:(A.at??18)<=m.age?m.age:null}}
const jrHas=m=>jrOf(m).got!=null,jrAll=m=>[...jrOf(m).old,...jrOf(m).t];
/* the Safety jar did its job */
function jrTick(F,k){const m=F.m;if(!F.human||!m)return;jrOf(m).t.push({k,a:m.age,n:m.name})}
/* a year with little or no pay, met wholly from the Safety jar. One tick for each bad patch, however long */
function jrDraw(F,need,had,gross){const m=F.m;if(!F.human||m.age>=66||m.forced||F.work==='stop'||need<500||had<need||hOn(m)||gross>.6*wage(m))return;const k=m.sickAt===m.age?'ill':'work',L=jrOf(m).t;if(L.some(t=>(t.k==='work'||t.k==='ill')&&m.age-t.a<=3))return;jrTick(F,k)}
/* the next in the family. Called from mkHeir, so starting a generation again gives the same jar. Lives overlap: when the late meeple never got the jar, because their own parent has outlived them, it comes straight from that grandparent, without the late meeple's ticks */
function jrPass(m,h,at,bn){const J=jrOf(m),old=J.old.map(t=>t.n==='Mum'?{...t,n:m.name+'\'s mum'}:{...t}),e=enOf(m),top=J.from?J.top:e&&e.w?{n:m.name,L:e.L.map(x=>[...x])}:null;h.jar=J.got==null&&J.from?{t:[],old,from:{n:J.from.n,C:J.from.n,at:Math.max(18,J.from.at-bn),k:J.from.k==='far'?'far':'gp'},got:null}
  :{t:[],old:[...old,...J.t.map(t=>({...t}))],from:{n:m.name,C:h.child?(fem(m)?'Mum':'Dad'):m.name,at,bn,k:h.child?'kid':h.orphan&&!h.mentee0?'far':'god'},got:null};if(top)h.jar.top=top}
/* the number somebody once wrote on the top of it */
const jrTop=J=>{const L=J.top&&J.top.L;return!L||!L.length?'':J.from.k==='kid'&&J.top.n===J.from.n?/* they read it as a child, waiting for their egg */L.length>1?` The numbers were still on the top, ${L.length===2?'both':'all '+onN(L.length)} of them.`:` The number was still on the top, ${C(L[0][0])}${L[0][1]==='v'?', and a tick':''}.`:L.length>1?` There were ${onN(L.length)} numbers written on the top.`:` There was a number written on the top, ${C(L[0][0])}${L[0][1]==='v'?', and a tick':''}.`}

/* ---- pictures ---- */
const JRC=['#8a4b2a','#2f6fb5','#b8285a','#2e7d4f','#6a4fb5','#b5651d'];
/* the inside of the lid: each owner's name, then their ticks, in their own pen. It shrinks to fit, however long the family has had it */
function jrLid(T,x,y,z){const G=[];T.forEach(t=>{const g=G.at(-1);if(g&&g.n===t.n)g.t.push(t);else G.push({n:t.n,t:[t]})});let rows,s;
  for(s=32;s>=5;s--){rows=[];G.forEach((g,i)=>{rows.push({i,n:g.n});for(let j=0;j<g.t.length;){const at=rows.length,cap=Math.max(1,Math.floor(jrWide(at,G,s)/s));rows.push({i,t:g.t.slice(j,j+cap)});j+=cap}});if(rows.reduce((a,r)=>a+(r.n?s*.8:s),0)<=150)break}
  const H=rows.reduce((a,r)=>a+(r.n?s*.8:s),0);let v=-H/2;
  return`<g transform="translate(${x} ${y}) scale(${z})" class="jrlidg"><circle r="104" fill="#7a4a2a"/><circle r="100" fill="#b0703a"/><circle r="90" fill="#f3e2bd" stroke="#8a5530" stroke-width="3"/><path d="M-70 -34q30 -30 78 -34M-52 58q40 22 92 4" stroke="#e2c990" stroke-width="3" fill="none"/>${rows.map(r=>{const h=r.n?s*.8:s,c=JRC[r.i%JRC.length];v+=h;return r.n?`<text x="0" y="${(v-s*.12).toFixed(1)}" text-anchor="middle" font-size="${Math.min(15,Math.max(6,s*.58)).toFixed(1)}" fill="${c}" style="stroke:none;font-family:Fredoka,Nunito,sans-serif;font-weight:500">${esc(r.n)}</text>`:r.t.map((t,j)=>{const cx=(j-(r.t.length-1)/2)*s,q=s/24;return`<g transform="translate(${cx.toFixed(1)} ${(v-s/2).toFixed(1)}) scale(${q.toFixed(3)}) rotate(${(j*37+r.i*11)%13-6})" stroke="${c}" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${t.s?'<circle cx="-8" cy="-7.5" r="3.6" stroke-width="2.2" fill="#f3e2bd"/><circle cx="8" cy="-7.5" r="3.6" stroke-width="2.2" fill="#f3e2bd"/><circle r="8.5" stroke-width="2.4" fill="#f3e2bd"/><path d="M-4 2q4 5 8 0" stroke-width="2.2"/><path d="M-3 -2.6v.1M3 -2.6v.1" stroke-width="2.8"/>':'<path d="M-7 1l5 6L8 -8"/>'}</g>`}).join('')}).join('')}</g>`}
/* how wide a row can be: rows in the middle of the circle hold more */
const jrWide=(i,G,s)=>{const n=G.length*2,y=Math.min(74,Math.abs(i-n/2+.5)*s);return 2*Math.sqrt(Math.max(400,86*86-y*y))-10};
/* the jar at home: as full as the Safety jar is, against six months of costs */
const jrFull=m=>clamp((m.cash||0)/Math.max(1,costs(m)*.5),0,1);
const jrWhose=m=>{const f=jrOf(m).from;return(f?f.C:'Mum')+'\'s jar'};
function jrAtHome(m){if(!isHum(m)||!jrHas(m))return[];const n=jrAll(m).length;return[{k:'jar',t:`${jrWhose(m)}. It holds the Safety jar. Inside the lid: ${onN(n)} tick${n===1?'':'s'}, one for each time it got the family through.`,svg:`<g transform="translate(-6 -4)">${fmJar(0,0,1,jrFull(m),1)}</g>`}]}
/* the small lid under the Safety jar on the money table, once the player has looked inside it for the first time */
const jrOn=m=>isHum(m)&&jrHas(m)&&(!!((FofM(m)||{}).jr||{}).lid||!!jrOf(m).from);
const jrBtn=m=>jrOn(m)?`<button class="jrb" aria-label="Look inside the lid of ${esc(jrWhose(m))}" data-tip="${esc('**'+jrWhose(m)+'**\nTap to look inside the lid.')}"><svg viewBox="-106 -106 212 212" width="34" height="34" aria-hidden="true">${jrLid([],0,0,1)}<path d="M-46 4l32 38L50 -44" stroke="#2f6fb5" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:'';

/* ---- the scenes ---- a beat is {h, svg, p, b} */
const jrShow=(T,m)=>onArt(`<rect width="390" height="330" fill="#a9643b"/><path d="M0 128h390M0 206h390M0 284h390" stroke="#8f5230" stroke-width="3"/>${jrLid(T,195,200,1.06)}`);
const jrTable=(m,f,x,on)=>onArt(fmKitchen(m.reg||'bright',`${onMe(m,258,2.9,'content',272)}${x||''}<rect y="272" width="390" height="58" fill="#8a4f2e"/><rect y="266" width="390" height="14" fill="#c97d4b"/>${fmJar(104,204,1,f,1)}${on||''}`));
const JRS={
/* the first time it does its job, in the first life: Mum's tick is there already */
lid(F,m){const T=jrAll(m),t=jrOf(m).t.at(-1),n=T.length;return[
  {h:'What it\'s for',svg:jrTable(m,jrFull(m)*.8,'',[0,1,2,3,4].map(i=>`<ellipse cx="${176+i*12}" cy="${274-(i%2)*4}" rx="9" ry="4" fill="#f2b81c" stroke="#b8860b"/>`).join('')),p:[`The jar paid for ${jrW(t)}. I counted it out on the table, the way Mum used to.`,'When I put the lid back, I saw there was something inside it.'],b:'Turn it over'},
  {h:'Inside the lid',svg:jrShow(jrOf(m).old,m),p:['It was a tick. Mum must have put it there, the winter the boiler died.','I found a pen.'],b:n-1>1?'Add mine':'Add a tick'},
  {h:'Inside the lid',svg:jrShow(T,m),p:[n===2?'Two.':`${soCap1(onN(n))}, with the ones I'd missed.`],b:'Put the lid back'}]},
/* a small child wants to know what the ticks are */
smile(F,m,k){const T=jrAll(m),t=jrOf(m).t.at(-1);return[
  {h:'What are those for?',svg:jrTable(m,jrFull(m),`${fmFig(k.fs,kidAge(m,k),332,272,2.5,{name:k.name,mood:'content',flip:1,col:'#3f8f8a'})}`),p:[`${k.name} wanted to know what the ticks were. I said there was one for every time the jar had looked after us.`,`I was about to add one for ${jrW(t)}. ${k.name} asked for the pen.`],b:'Hand it over',next:()=>{Object.assign(t,{s:1,by:k.name,fs:k.fs})}},
  {h:'Inside the lid',svg:()=>jrShow(T,m),p:['It\'s got ears. None of the others have ears.'],b:'Put the lid back'}]},
/* after the funeral: the heir turns the lid over */
come(F,m){const J=jrOf(m),f=J.from,C=f.C,L=J.old.slice(J.old.findLastIndex(t=>t.n!==f.n)+1),far=f.k==='far',home=f.k==='kid'&&f.bn!=null?L.filter(t=>t.a>=f.bn+3&&t.a<f.bn+18):[],mine=L.find(t=>t.s&&t.fs===m.fs),sm=mine||L.find(t=>t.s),n=J.old.length,was=J.t.length,shelf=(enOf(m)||{}).w?'Put it next to mine':'Put it on the shelf',
  smile=mine?'One of them is a smile with ears. That one\'s mine.':sm?`One of them is a smile with ears. ${sm.by} did that one.`:'';
  const p=!L.length?[`I turned the lid over. ${n===1?'There was one tick':`There were ${onN(n)} ticks`}, from before ${C}'s time.`,`${C} hadn't added any, but had kept it all the same.`]
    :[L.length===1?`I turned the lid over. There was one tick under ${C}'s name, for a time the jar had got ${far?'somebody':'us'} through.`:`I turned the lid over. There were ${onN(L.length)} ticks under ${C}'s name, one for each time the jar had got ${far?'somebody':'us'} through.`,
      home.length?`${soCap1(jrSome(home,3))}. I was living there, and I never knew.`:`${soCap1(jrSome(L.slice(-3),3))}. ${far?'I\'d have liked to hear about it.':`${C} never said.`}`,smile];
  return[...ncWake(F,m,f),...rhWake(F,m,f),
  {h:far?'A parcel':'What I asked for',svg:onArt(fmRoom(m.reg||'bright',`${onMe(m,250,3.4,'worried',306)}${fmJar(292,212,1.05,0,1)}`,null)),p:far?[`A parcel came with the letter about ${C}'s will. It was a jar, wrapped in newspaper.`,`I never met ${C}. The jar had a chip in it, and it was empty.${jrTop(J)}`]:[`They asked if there was anything I wanted from ${C}'s kitchen. I said the jar.`,`It had been washed, and it was empty.${jrTop(J)}`],b:'Look inside the lid'},
  {h:'Inside the lid',svg:jrShow(J.old,m),p:p.filter(Boolean),b:was?'Find a pen':shelf},
  ...(was?[{h:'Inside the lid',svg:jrShow([...J.old,...J.t],m),p:[`I'd had ${onN(was)} of my own by then. I put ${was===1?'it':'them'} underneath.`],b:shelf}]:[])]}};
/* which scene is due. They count towards two big scenes in five years, like the invitations, and they wait for a year with nothing else in it */
function jrDue(F){const m=F.m,a=m.age,J=jrOf(m),G=F.jr??={};if(m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a)return null;
  if(S.y<YPC-1&&m.sch2==null&&lnKid(m,10,10)&&lnDue(F))return null;
  if([...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length>=2)return null;
  if(J.got==null)return J.from&&a>J.from.at?'come':null;
  if(hfReady(F)||enReady(F))return null;const t=J.t.at(-1);if(!t||t.s||a-t.a>3)return null;
  if(!J.from&&!G.lid)return'lid';
  return !G.smile&&(G.lid||J.from)&&jrKid(m)?'smile':null}
const jrKid=m=>m.kids.find(k=>!k.dead&&kidAge(m,k)>=4&&kidAge(m,k)<=8);
/* called once a year from liveYears, before the other scenes: it happens once or twice in a game, and in whole games it was crowded out until the late fifties */
function jrYear(F){const m=F.m;if(!F.human||m.alive===false)return null;const id=jrDue(F);if(!id)return null;const B=JRS[id](F,m,id==='smile'?jrKid(m):null),done=()=>{if(id==='come')jrOf(m).got=m.age;else F.jr[id]=1};
  m.onLast=m.age;(m.onN??=[]).push(m.age);if(window.__audit){B.forEach(b=>b.next&&b.next());done();return null}
  seenF('jar');return jrPlay(m,B).then(done)}
const jrPlay=(m,B)=>{let n=0;return fmScene(()=>{const b=B[n];return{age:m.age,h:b.h,svg:typeof b.svg==='function'?b.svg():b.svg,p:b.p,b:[{k:'go',go:1,l:b.b||'Go on'}]}},()=>{const b=B[n];if(b.next)b.next();return++n>=B.length})};
/* tapping the lid on the money table: who, and what for */
function jrLook(m){const T=jrAll(m),G=[];T.forEach(t=>{const g=G.at(-1);/* not find: a grandchild can have the first owner's name */if(g&&g.n===t.n)g.t.push(t);else G.push({n:t.n,t:[t]})});
  return jrPlay(m,[{h:jrWhose(m),svg:jrShow(T,m),p:G.slice(-4).map(g=>`<b>${esc(g.n)}:</b> ${esc(jrSome(g.t,4))}.`),b:'Put the lid back'}])}
/* the farewell letter: one line, and only if there is somebody to leave it to */
function jrLetter(m){const k=m.kids.find(k=>kidAge(m,k)>=0&&!k.dead);if(!isHum(m)||!k||!jrHas(m)||!jrOf(m).t.length||(onGet(m,'trip')||{}).ans==='cant')return[];return[`The jar with the chip in it is for you, ${esc(k.name)}. It'll be empty. It was empty when I got it. Look inside the lid.`]}
