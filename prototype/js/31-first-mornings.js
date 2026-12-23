/* PIE game script: first mornings (Loutra, 23 Dec, after trying the mock-up: "I do like the way it felt human and warm. Let's try it.").
   A new player's childhood, told by the meeple: the birthday pie at seven, the first day at big school, the winter the boiler died,
   Mum's empty jar in the suitcase, and the first morning in a home of their own. Functions and plain data only.
   Nothing here changes a money rule. The pies here follow the game's own: six slices, and what is left is left alone.
   Record of the council session behind it: docs/council/records/2026-12-23-first-game-opening.md. Check: tools/first-mornings-check.js */

/* A whole meeple for a picture, dressed as at home. '' when the home scene isn't loaded (the audits). */
function fmFig(fs,age,x,y,z,o={}){if(!window.PIEHome||!PIEHome.figure)return'';
  const f=face(fs,'',{age,h:70,joy:70,w:0,mood:o.mood||'content'}).replace(/^<svg[^>]*><circle[^>]*>/,'').replace(/<\/svg>$/,'');
  return`<g transform="translate(${x} ${y}) scale(${o.flip?-z:z} ${z})">${PIEHome.figure({name:o.name||'Iona'},{face:f,fit:o.fit||'casual',col:o.col||'#f2a93b'})}</g>`}
/* Mum in gen 1: a woman's face (odd), the same one at the birthday table and in every scene */
const fmMum=fs=>((fs*31+7)|1)>>>0;
const fmArt=(inner,h,y)=>`<svg viewBox="0 ${y||0} 390 ${h||270}" class="soart fmart" aria-hidden="true">${inner}</svg>`;
/* the jar: f = how full, 0 to 1 */
function fmJar(x,y,z,f){const t=62-44*f;return`<g transform="translate(${x} ${y}) scale(${z})"><rect x="14" y="4" width="32" height="9" rx="3" fill="#b0703a"/><path d="M12 13h36q5 6 5 14v32q0 7-7 7h-32q-7 0-7-7v-32q0-8 5-14z" fill="#dff1f5" stroke="#8fb7c2" stroke-width="2"/>${f>0?`<path d="M9 ${t}h42v${62-t}q0 2-6 2h-30q-6 0-6-2z" fill="#f2b81c"/><path d="M12 ${t}q9-5 18 0t18 0" fill="#ffd75e"/>`:''}<rect x="17" y="34" width="26" height="13" rx="2" fill="#fff8ee"/><path d="M21 39h18M21 43h12" stroke="#a98" stroke-width="1.4"/></g>`}
const fmWin=(rg,x,y,w,h)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice">${winScene(rg)}</svg><path d="M${x} ${y}h${w}v${h}h-${w}zM${x+w/2} ${y}v${h}M${x} ${y+h/2}h${w}" fill="none" stroke="#fff8ee" stroke-width="7"/><rect x="${x-12}" y="${y+h}" width="${w+24}" height="11" rx="3" fill="#fff8ee"/>`;
const fmKitchen=(rg,inner)=>`<rect width="390" height="330" fill="#f3c98f"/><rect y="250" width="390" height="80" fill="#a9643b"/>${fmWin(rg,26,64,120,96)}<rect x="262" y="96" width="112" height="8" rx="3" fill="#8a4f2e"/><circle cx="286" cy="84" r="12" fill="#3f8f8a"/>${inner}`;
const fmRoom=(rg,inner,jar)=>`<rect width="390" height="330" fill="#9fc4bd"/><rect y="262" width="390" height="68" fill="#c48a58"/>${fmWin(rg,38,62,136,112)}${fmJar(56,128,.72,jar||0)}${inner}`;
const fmBoard=inner=>`<rect width="390" height="330" fill="#e8b98a"/><rect y="262" width="390" height="68" fill="#a9643b"/><rect x="16" y="50" width="358" height="142" rx="4" fill="#2f5a4e" stroke="#7a4a2a" stroke-width="8"/>${inner}`;
/* a pie as drawn by a child or by the teacher: v = six values, the same angles as drawPie */
function fmPie(x,y,w,v){let o=`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#f2b04d"/><circle cx="100" cy="100" r="93" fill="#fff8ee"/>`;
  SL.forEach(([k,,c],i)=>{const a=i/7*2*Math.PI-Math.PI/2,b=(i+1)/7*2*Math.PI-Math.PI/2,m=(a+b)/2,p=(r,q)=>`${(100+r*Math.cos(q)).toFixed(1)} ${(100+r*Math.sin(q)).toFixed(1)}`,wd=(r,f)=>`<path d="M100 100L${p(r,a)}A${r} ${r} 0 0 1 ${p(r,b)}Z" fill="${c}" ${f}/>`;
    o+=wd(92,'opacity=".16"')+wd(22+.7*v[k],'stroke="#fff8ee" stroke-width="2"')+`<g transform="translate(${p(76,m)})" fill="${c}" stroke="#fff8ee" stroke-width="3" paint-order="stroke">${PICO[k]}</g>`});
  return o+'<circle cx="100" cy="100" r="16" fill="#fff8ee"/></svg>'}
/* the birthday pie on the table, one slice lifted out */
function fmPie3(x,y,k){let o=`<g transform="translate(${x} ${y}) scale(1 .42)"><circle r="78" fill="#d58f3c"/><circle r="70" cy="-14" fill="#b86f2a"/>`;SL.forEach(([q,,c],i)=>{const a=i/7*2*Math.PI-Math.PI/2,b=(i+1)/7*2*Math.PI-Math.PI/2,l=k===q?16:0,m=(a+b)/2;o+=`<path transform="translate(${(Math.cos(m)*l).toFixed(1)} ${(Math.sin(m)*l-20).toFixed(1)})" d="M0 0L${(74*Math.cos(a)).toFixed(1)} ${(74*Math.sin(a)).toFixed(1)}A74 74 0 0 1 ${(74*Math.cos(b)).toFixed(1)} ${(74*Math.sin(b)).toFixed(1)}Z" fill="${c}" stroke="#fbe3b0" stroke-width="4"/>`});return o+'</g>'}

/* A scene of several beats in one card: only the first beat fades in, later ones change in place.
   f(s) gives {age,h,svg,p:[lines],b:[{k,l,go,on}],row}; pick(k,s) moves s on and returns true when the scene is over. */
function fmScene(f,pick){return new Promise(res=>{const s={n:0},ov=document.createElement('div');ov.className='mo choose somo fmmo';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.innerHTML='<div class="mocard soc" aria-live="polite"></div>';const card=ov.firstChild;
  const draw=()=>{const v=f(s);card.innerHTML=`<div class="soage">Age ${v.age}</div><h2>${v.h}</h2><div class="soscn">${v.svg}</div><div class="fmp">${v.p.map(x=>`<p>${x}</p>`).join('')}</div><div class="fmb${v.row?' fmrow':''}">${v.b.map(x=>`<button class="${x.go?'go':'alt'}${x.on?' on':''}" data-so="${x.k}"${x.on!=null?` aria-pressed="${!!x.on}"`:''}>${x.l}</button>`).join('')}</div>`;
    card.scrollTop=0;card.querySelectorAll('[data-so]').forEach(b=>b.onclick=()=>{if(ov.classList.contains('swap'))return;if(pick(b.dataset.so,s))moShut(ov,()=>res(s));else draw()});const q=card.querySelector('.go')||card.querySelector('[data-so]');if(q)q.focus({preventScroll:true})};
  moNext(ov);draw();document.body.appendChild(ov);const q=card.querySelector('[data-so]');if(q)q.focus({preventScroll:true})})}
const fmSl=()=>SL.map(([k,n,c])=>({k,l:`<svg viewBox="-12 -12 24 24" width="20" height="20" fill="${c}" aria-hidden="true">${PICO[k]}</svg> ${n}`}));
/* what the birthday child took, as the setup words for "what counts as a good life" */
const fmCare=k=>k==='all'?'Balanced':k==='secret'?'secret':SLMODE[k],fmTook=so=>{const c=SOCARE[so.care];return Object.keys(SLMODE).find(k=>SLMODE[k]===c)||(c==='secret'?'secret':'all')};
const FMTOOK={s:'I took Security, and then I hid it behind the bread bin, in case.',h:'I took Health. I ate it standing up, so I could go back out sooner.',r:'I took Relationships. I gave half to Mum, and she pretended not to want it.',p:'I took Purpose. I wanted to know how she got the crust to stand up.',c:'I took Freedom, out of the back door and all the way down the lane.',f:'I took Fun. I ate it with my hands, and nobody stopped me.',all:'I had a little of each. It took ages, and nobody minded.',secret:'“You choose,” I said. Mum chose, and put a cloth over the plate, and wouldn\'t say.'};
const fmFs=so=>soFace(so,so.look),fmRg=so=>SOREG[so.reg];

/* Seven: the birthday pie. The table's words are the game's own (tableHTML). */
async function soMomSeven(so){const fs=fmFs(so),rg=fmRg(so);
  await fmScene(s=>({age:7,h:'Seven',svg:fmArt(fmKitchen(rg,`${fmFig(fmMum(fs),38,292,250,3.7,{flip:1,col:'#5b5bd6',name:'Mum'})}${fmFig(fs,7,112,262,2.7,{mood:'thriving'})}<ellipse cx="195" cy="272" rx="176" ry="40" fill="#8a4f2e"/><ellipse cx="195" cy="266" rx="176" ry="38" fill="#c97d4b"/>${fmPie3(196,262,s.k)}<path d="M28 160h30l-9-14z" fill="#e6a94c" stroke="#a6702f" stroke-width="2"/>`),272,46),
    p:s.k?[FMTOOK[s.k]]:[`Mum brings in the ${RPIE[rg]||'apple pie'}, cuts it into six, and sets a seventh, smaller slice on the windowsill: “For people we'll never meet.”`,'<b>“Birthday child chooses first. Which slice do you want?”</b>'],
    row:!s.k,b:s.k?[{k:'go',go:1,l:'Grow up a bit'}]:[...fmSl(),{k:'all',l:'“Can I have a little of each?”'},{k:'secret',l:'“You choose for me”'}]}),
    (k,s)=>{if(k==='go')return true;s.k=k;so.care=Math.max(0,SOCARE.indexOf(fmCare(k)))})}

/* Eleven: the first day at big school. Nobody's pie is the right one. */
const FMKID=[{n:['Juno','Remy'],fs:47515,md:'thriving',v:{s:18,h:50,r:44,p:36,c:62,f:92},t:n=>`“We move house a lot,” says ${n}. “So mine's mostly Fun and Freedom. They fit in the van.”`},
{n:['Bea','Nia'],fs:174219,md:'content',v:{s:52,h:40,r:94,p:46,c:16,f:50},t:n=>`“There are nine of us,” says ${n}. “I have never once had a bath on my own. I wouldn't swap.”`},
{n:['Tam','Tam'],fs:7919,md:'content',v:{s:90,h:84,r:52,p:44,c:26,f:26},t:n=>`“Dad was ill for a year,” says ${n}. “So I start with Security and Health. Then I see what's left.”`}];
const fmPal=so=>FMKID[0].n[NAMES[so.name]===FMKID[0].n[0]?1:0];/* the friend for life never shares the meeple's name */
async function soMomBig(so){const fs=fmFs(so),t=fmTook(so),K=FMKID.map(k=>({...k,nm:k.n[k.n[0]===NAMES[so.name]?1:0]})),mine={s:46,h:46,r:46,p:46,c:46,f:46},me=(x,y,z,mood)=>fmFig(fs,11,x,y,z,{fit:'school',mood:mood||'content'}),miss=()=>fmFig(55433,44,318,290,3.8,{flip:1,fit:'cardigan',col:'#2e9e5b'}),kid=(k,x)=>fmFig(k.fs,11,x,318,2.55,{fit:'school',mood:k.md,name:k.nm});
  if(SLMODE[t])mine[t]=92;const own=SLMODE[t]?`${SLN[t]}, mostly. I went over the edge a bit.`:t==='all'?'A little of everything. I had to rub it out twice.':'I couldn\'t choose, so I drew them all the same.';
  await fmScene(s=>{
    if(s.n===0)return{age:11,h:'First day at big school',svg:fmArt(fmBoard(fmPie(150,58,126,{s:60,h:60,r:60,p:60,c:60,f:60})+miss()+me(84,306,3.1))),p:['My tie is longer than I am. Miss Adair draws a pie on the board.','“This is a life,” she says. “Draw me yours. Whatever matters most, make it biggest.”'],b:[{k:'go',go:1,l:'Look at everyone else\'s'}]};
    if(s.n===1)return{age:11,h:'Hold them up, says Miss Adair',svg:fmArt(fmBoard(K.map((k,i)=>fmPie(26+i*117,58,104,k.v)+kid(k,78+i*117)).join(''))),p:[s.kid==null?'Three pies, and not one the same. Who should I ask?':K[s.kid].t(K[s.kid].nm)],row:1,b:[...K.map((k,i)=>({k:'k'+i,l:k.nm,on:s.kid===i})),...(s.kid!=null?[{k:'go',go:1,l:'Hold up mine'}]:[])]};
    if(s.n===2){const v={...mine};if(s.g){v.s+=8;v.r-=22;v.f-=26;v.h-=12}const right=['r','f','h'].includes(s.g);return{age:11,h:s.g?'Saturdays':'And here\'s mine',svg:fmArt(fmBoard(fmPie(206,56,130,v)+me(110,306,3.4,s.g?'worried':'content'))),
      p:s.g?[`${right?'“Yes,” says Miss Adair.':'“Not that one,” says Miss Adair.'} “The money helps you feel safe. But friends, rest and fun all wanted your Saturdays too.”`,'I look at my pie. It had seemed so finished.']:[own,'“Now,” says Miss Adair. “You get a job, and you work every single Saturday. <b>Which slice shrinks?</b>”'],row:!s.g,b:s.g?[{k:'go',go:1,l:'Put my hand up'}]:fmSl()}}
    return{age:11,h:'First day at big school',svg:fmArt(fmBoard(fmPie(24,60,100,mine)+fmPie(136,60,100,K[0].v)+miss()+me(74,318,2.55)+kid(K[0],186))),p:[`“But which one's right?” says ${K[0].nm}.`,'“None of them,” says Miss Adair. “It only has to be yours.”',`Then the bell went. ${K[0].nm} sat with me at lunch.`],b:[{k:'go',go:1,l:'Go home'}]}},
    (k,s)=>{if(k==='go')return++s.n>3;if(k[0]==='k')s.kid=+k[1];else s.g=k})}

/* That winter: what the jar is for, seen before anyone asks about it */
async function soMomWinter(so){const fs=fmFs(so),rg=fmRg(so),mum=fmMum(fs);
  await fmScene(s=>({age:11,h:'That winter',svg:fmArt(fmKitchen(rg,`<rect width="390" height="330" fill="#5d83b5" opacity="${s.n?.12:.42}"/>${fmFig(mum,41,236,262,3.8,{flip:1,col:'#5b5bd6',name:'Mum',mood:s.n?'content':'worried'})}${fmFig(fs,11,84,268,3.1,{mood:s.n?'content':'worried'})}<rect y="272" width="390" height="58" fill="#8a4f2e"/><rect y="266" width="390" height="14" fill="#c97d4b"/>${s.n===2?fmJar(328,46,.72,0):fmJar(130,204,1,s.n?.25:.8)}${s.n===1?[0,1,2,3,4,5].map(i=>`<ellipse cx="${196+i*13}" cy="${272-(i%2)*4}" rx="9" ry="4" fill="#f2b81c" stroke="#b8860b"/>`).join(''):''}`),270,46),
    p:[['It snowed all night, and the boiler died. We could see our breath in the kitchen.','Mum lifted the jar down from the shelf and counted it out on the table. By teatime the pipes were knocking again.','“That\'s what it\'s for,” she said, and put it back. Empty.'][s.n]],b:[{k:'go',go:1,l:'Go on'}]}),(k,s)=>++s.n>2)}

/* The first morning: the meeple says hello. It takes the place of "Meet your meeple" for a childhood just lived; everything else about them is one tap away. */
function fmMorning(H){const m=H.m,so=S.su.so,rg=m.reg||'bright',t=S.secret?'secret':Object.keys(SLMODE).find(k=>SLMODE[k]===S.mode)||'all',v=slicePts(m),i=S.fam.indexOf(H),dr=(m.dr||[]).filter(d=>DR[d.id]&&!DR[d.id].mg).slice(0,2).map(d=>DR[d.id].t);
  return`<div class="fmm"><div class="soscn">${fmArt(fmRoom(rg,fmPie(196,56,160,v)+fmFig(m.fs,18,128,302,3.6,{name:m.name})),270,46)}</div><h2>The first morning</h2>
<p>The kettle is new. The quiet is new. I can have toast whenever I like. I have to buy the bread.</p>
<p>I'm <input class="nmin" data-nm="${i}" value="${esc(m.name)}" maxlength="16" aria-label="Your meeple's name" title="Choose a name">. ${m.love&&LOVES[m.love]?LOVES[m.love].ll:''}${dr.length?` One day I want to ${dr[0]}${dr[1]?`, and ${dr[1]}`:''}. Not today, obviously.`:''}</p>
<p>On the wall is my pie: six slices, one for each part of a good life. ${SLN[t]&&SLMODE[t]?`${SLN[t]} is the one I took when I was seven. I still want it to be a big one.`:t==='secret'?'Mum chose for me when I was seven. She still won\'t say which.':'I had a little of each when I was seven. I still want them all.'}</p>
<button class="go" id="go">So, what now?</button>
<details class="grp fmore"><summary><h3>More about ${esc(m.name)}</h3></summary>${lookBackHTML(m)}<p><b>${soCap1(m.str)}.</b> ${soCap1(STR.find(s=>s[0]===m.str)[1])}</p><p><b>Start.</b> ${m.start}</p><p><b>Change a dream.</b></p>${m.dr.map((d,j)=>`<p>“I want to ${DR[d.id].t}.” <button class="lnk" data-ds="${i}:${j}" title="Think of a different dream">↻</button></p>`).join('')}${recipeHTML()}</details></div>`}
