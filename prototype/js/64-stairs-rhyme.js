/* PIE game script: mind your head (Loutra, 25 Dec 2026, on the mock-up https://claude.ai/artifact/V3apaaMSDyDq4LGwHRKw64 : "Love mind your head"; "Boat felt sadder, goat more playful, and I ended up with the version that both (which was sweet and felt very real)").
   A rhyme for going up to bed, said one stair at a time, one tap a stair. A word in it gets misheard, and the landing light stays on.
     soMomStairs  at five, in a new player's childhood: Gran says it. It takes the place of the Midwinter toast at nine (62), which still comes in later years
     'mis'        a first child of three to five hears "goat". The player says which it is, G.a: 'goat' (funny) or 'boat' (sad). A parent who skipped the childhood remembers Gran first
     'light'      the next life: somebody asks who keeps leaving the landing light on
     'arm'        the next life: the old parent goes up the stairs on the player's arm, and the other word comes out
     rhWake       one beat after that parent's funeral, in front of the jar (38)
     'end'        the third life says it to a child: goat, boat or both. Both words must always reach this card, whatever was answered and whichever scenes were missed. Protect that
   Keep the two routes different in tone. No card says what the light is for, whether he came back, or which word is right, and the boat is never drawn. No money, slice or score moves.
   It is one of the things a family hands on (41), so it claims F.hl.k = 'rhyme' and shares that one place with the tattoo, the wall, the boat and the hat. hlToss (41) picks the rhyme or the hat from the first meeple's face; a place already taken always wins.
   F.hl for the rhyme: {k, me, a0, a: 'goat' | 'boat', w: how the third life says it, ch: 1 if the second life is the first one's child, d: {scene + life: age}}.
   Players' families only, never in the audits. Counts as a big scene. Functions and plain data only. Check: tools/stairs-rhyme-check.js */

/* ---- the words ---- */
const RHV={
gran:()=>['“One for the boat that isn\'t in,','two for the light we leave for him,','three for the kettle, four for the cat,','and who left a boot on the stairs like that?','Up you go, and mind your head.','Somebody\'s late. You go to bed.”'],
home:a=>[`“One for the ${a} that isn't in,`,'two for the light we leave for him,','three for the kettle, four for the mat,','and who left a bike on the stairs like that?','Up you go, and mind your head.','It\'s ever so late. You go to bed.”'],
goat:()=>['“One for the goat that isn\'t in,','two for the light we leave for him,','three for the kettle, four for the cat,','and who left a shoe on the stairs like that?','Up you go, and mind your head.','He\'s always late. You go to bed.”'],
boat:()=>['“One for the boat that isn\'t in,','two for the light we leave for him,','three for the kettle, four for the cat,','and who left a shoe on the stairs like that?','Up you go, and mind your head.','We\'ll sit up for him. You go to bed.”'],
both:()=>['“One for the goat, who went off in the boat,','two for the light, and three for his coat,','four for the kettle, five for the cat,','and who left a shoe on the stairs like that?','Up you go, and mind your head.','We\'ll sit up for him. You go to bed.”']};
/* the lines so far: the ones already said are paler */
const rhSaid=(L,n)=>L.slice(0,n+1).map((x,i)=>`<span class="rhr${i<n?' was':''}">${x}</span>`),rhAll=L=>L.map(x=>`<span class="rhr">${x}</span>`);

/* ---- pictures ---- drawn for y 20 to 310. Every home has its own stairs: w wall, p stripe, s tread, r riser, c carpet */
const RHH=[{w:'#c98f6b',p:'#b97d58',s:'#8a5636',r:'#6f4329',c:'#a63d3d'},{w:'#8fa9c0',p:'#809bb3',s:'#a8794f',r:'#8a5f3a',c:''},{w:'#7fa79c',p:'#6f988d',s:'#c69a66',r:'#a97e4d',c:'#d7c49a'},{w:'#c7a14a',p:'#b8923c',s:'#efe6d6',r:'#d5c9b4',c:'#2f5f7a'}];
const rhX=i=>62+i*45,rhY=i=>291-i*18;
const rhArt=x=>`<svg viewBox="0 20 390 290" class="soart fmart lnm" aria-hidden="true"><defs><radialGradient id="rhg"><stop offset="0" stop-color="#fff3b8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>${x}</svg>`;
const rhWall=H=>`<rect width="390" height="310" fill="${H.w}"/>${[...Array(13)].map((_,i)=>`<path d="M${i*32+6} 0v310" stroke="${H.p}" stroke-width="7"/>`).join('')}`,rhNight=o=>`<rect width="390" height="310" fill="#141b38" opacity="${o}"/>`;
/* the landing light. It is in nearly every picture, and it is what this family really hands on */
const rhLamp=(x,y,off)=>`${off?'':`<circle cx="${x}" cy="${y+16}" r="150" fill="url(#rhg)"/>`}<path d="M${x} 0V${y}" stroke="#3a2f2a" stroke-width="2.500"/><path d="M${x-20} ${y+18}l9-18h22l9 18z" fill="${off?'#8d8268':'#ffd88a'}" stroke="#6b5232" stroke-width="1.500"/>${off?'':`<ellipse cx="${x}" cy="${y+19}" rx="13" ry="5" fill="#fffbe6"/>`}`;
const rhGoat='<g transform="translate(26 74)"><rect width="62" height="50" fill="#fffdf4" stroke="#7a5a3c" stroke-width="3"/><g fill="none" stroke="#3f4a7a" stroke-width="2.200" stroke-linecap="round"><path d="M16 27q12-5 24 0v8q-12 4-24 0zM19 36v8M25 37v8M32 37v8M38 36v8M40 27l5-8 7 3-5 6M45 19l-3-6M49 20l1-7M48 28l1 5M16 28l-4-4"/></g><circle cx="47.500" cy="22.500" r="1.300" fill="#3f4a7a"/><path d="M15 26q13-6 26 0l-1 7q-12 3-24 0z" fill="#d9572b" opacity=".65"/></g>';
const rhWelly=(x,y)=>`<path d="M${x-7} ${y-22}h12v13q9 1 10 9h-22z" fill="#3f6b4a" stroke="#294a33" stroke-width="1.500"/>`,rhShoe=(x,y)=>`<path d="M${x-9} ${y-9}q5 3 9 0q4 5 11 5v4h-20z" fill="#fff" stroke="#b3392f" stroke-width="2"/>`;
const rhBike=(x,y)=>`<g fill="none" stroke="#2b3038" stroke-width="2.500"><circle cx="${x-19}" cy="${y-15}" r="14"/><circle cx="${x+21}" cy="${y-15}" r="14"/><path d="M${x-19} ${y-15}l12-22h20l8 22M${x-7} ${y-37}l9 22h-21M${x+2} ${y-15}l11-22M${x+13} ${y-37}l-2-8h8M${x-7} ${y-37}l-2-6M${x-14} ${y-43}h10" stroke="#c8442a"/></g>`;
const rhCat=(x,y,c='#2f2b2b')=>`<path d="M${x-10} ${y}q-3-20 8-21l1-7 4 4h5l4-4 1 8q3 7-3 9q3 6 1 11zM${x-10} ${y-3}q-14 2-12-12" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x+4}" cy="${y-20}" r="1.300" fill="#ffd65c"/><circle cx="${x+9}" cy="${y-20}" r="1.300" fill="#ffd65c"/>`;
/* one person: p = {n, fs, age, c: the colour they always wear}. A child is drawn smaller */
const rhFig=(p,x,y,o={})=>fmFig(p.fs,p.age,x,y,o.z||(p.age<12?1.45:1.9),{name:p.n,mood:o.mood,col:p.c,fit:'casual'});
/* the stairs. L: [person, stair 0 to 6, {dx, mood, mv: slides up from the stair before}] */
function rhStairs(h,L,o={}){const H=RHH[h],st=[0,1,2,3,4,5,6].map(i=>{if(!i)return`<path d="M0 ${rhY(0)}h390v40H0z" fill="${H.s}"/>`;const x=17+i*45,w=i===6?80:51,c=i===6?60:32;return`<path d="M${x} ${rhY(i)}H400V320H${x}z" fill="${H.r}"/><path d="M${x-3} ${rhY(i)}h${w}v6h-${w}z" fill="${H.s}"/>${H.c?`<path d="M${x+8} ${rhY(i)}h${c}v6h-${c}z" fill="${H.c}"/>`:''}`}).join('');
  return rhArt(`${rhWall(H)}${o.back||''}${rhNight(.34)}${rhLamp(236,40)}<path d="M56 ${rhY(0)-66}L332 ${rhY(6)-66}H390" fill="none" stroke="#5f3d25" stroke-width="6" stroke-linecap="round"/>${st}${o.on||''}${L.map(([p,i,q={}])=>`<g${q.mv?' class="rhstep"':''}>${rhFig(p,rhX(i)+(q.dx||0),rhY(i)+1,q)}</g>`).join('')}`)}
/* the landing: a bedroom door, open on somebody in bed. L: [person, x, {mood}] */
function rhLanding(h,b,L,o={}){const H=RHH[h],bed=`<svg x="196" y="92" width="120" height="180" viewBox="0 0 120 180"><rect width="120" height="180" fill="#2a3358"/><path d="M12 16h44v40H12z" fill="#141b38"/><circle cx="42" cy="28" r="6" fill="#fff6d6"/><path d="M34 16v40M12 36h44" stroke="#54618f" stroke-width="3"/>${b?rhFig(b,76,139,{z:1.5,mood:o.bm}):'<ellipse cx="74" cy="112" rx="26" ry="11" fill="#dfe5f2"/>'}<path d="M22 122q46-16 98-4v44H22z" fill="#7f93c4"/><path d="M22 122q46-16 98-4v9q-52-12-98 4z" fill="#dfe5f2"/><path d="M18 100h6v74h-6z" fill="#6d4526"/></svg>`;
  return rhArt(`${rhWall(H)}${o.back||''}<rect y="272" width="390" height="38" fill="${H.s}"/>${H.c?`<path d="M30 280h330v20H30z" fill="${H.c}"/>`:''}${bed}<rect x="196" y="92" width="120" height="180" fill="none" stroke="#fffaf0" stroke-width="8"/>${rhNight(o.off?.62:.22)}${rhLamp(120,40,o.off)}${L.map(([p,x,q={}])=>rhFig(p,x,288,{z:p.age<12?1.65:2.1,...q})).join('')}`)}
const RHGT='<g transform="translate(-18 -20) scale(1.550)"><g fill="none" stroke="#3f4a7a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M16 27q12-5 24 0v8q-12 4-24 0zM19 36v8M25 37v8M32 37v8M38 36v8M40 27l5-8 7 3-5 6M45 19l-3-6M49 20l1-7M48 28l1 5M16 28l-4-4"/></g><path d="M15 26q13-6 26 0l-1 7q-12 3-24 0z" fill="#d9572b" opacity=".65"/></g>',RHIC={goat:()=>hlIc(RHGT),
  talk:()=>hlIc(ONIC.talk),lamp:off=>hlIc(`${off?'':'<circle cx="32" cy="38" r="26" fill="#ffe08a" opacity=".6"/>'}<path d="M32 2v18" stroke="#3a2f2a" stroke-width="4"/><path d="M8 42l12-22h24l12 22z" fill="${off?'#8d8268':'#ffd88a'}" stroke="#6b5232" stroke-width="3"/>${off?'':'<ellipse cx="32" cy="44" rx="13" ry="6" fill="#fffbe6" stroke="#6b5232" stroke-width="2"/>'}`),two:()=>hlIc(`<circle cx="32" cy="14" r="22" fill="#ffe08a" opacity=".6"/><path d="M32 0v6M20 18l6-12h12l6 12z" fill="#ffd88a" stroke="#6b5232" stroke-width="2.500"/><g transform="translate(9 21) scale(.68)">${RHGT}</g>`)};

/* ---- who is who ---- */
const rhGranP=(fs,age)=>({n:'Gran',fs:ncGranFs(fs),age:age+50,c:'#7d4a8c'}),rhMe=m=>({n:m.name,fs:m.fs,age:m.age,c:WTME[act()%3]}),rhKid=(m,k)=>({n:k.name,fs:k.fs,age:kidAge(m,k),c:WTME[(act()+1)%3]});
/* did Gran say it on screen, in the childhood? */
const rhSaw=()=>!!(S.lived&&S.su&&S.su.so&&S.su.so.rh);

/* ---- five years old ---- */
const rhWho=(me,g)=>({h:'“Who\'s him?” I said',svg:rhLanding(0,me,[[g,120]]),p:['“Never you mind,” said Gran. “Lie down.”','She pulled the door nearly shut. She never turned the landing light off, not even when it was morning.']});
/* six stairs, a line each: whoever leads is one stair behind the child */
const rhClimb=(h,L,a,k,o)=>L.map((_,i)=>({h:o.h(i),svg:rhStairs(h,[[a,i,{dx:-6,mv:i}],[k,Math.min(6,i+1),{dx:i===5?14:4,mv:i,mood:i>=o.t?'thriving':'content'}]],{on:(i<4?o.on:'')+(o.cat||'')}),p:rhSaid(L,i),b:i<5?'Next stair':'Into bed'}));
/* so.rh: 1 when this family has the rhyme. The toss is the one the hat reads (41) */
const soMomStairs=so=>{const fs=fmFs(so),me={n:'',fs,age:5,c:WTME[0]},g=rhGranP(fs,5);so.rh=hlToss(fs)==='rhyme'?1:0;if(!so.rh)return null;
  return hlPlay({age:5,before:[...rhClimb(0,RHV.gran(),g,me,{h:i=>!i?'Gran puts me to bed':i<5?'Gran says it on the stairs':'“Somebody\'s late,” said Gran',on:rhWelly(rhX(5)-4,rhY(5)),cat:rhCat(26,rhY(0)),t:3}),rhWho(me,g)]})};

const RHS={
/* a first child hears it wrong. In the first life, or in the second when the first never got to it */
mis(F,m){const G=hlOf(F),k=hlKid(m,3,5),n=esc(k.name),z=ncZ(k.fs),A=act(),h=A?2:1,me=rhMe(m),K=rhKid(m,k),C=A?esc(hlC(m)):'Gran',cz=A?ncZ(m.anc[0].fs):null,small={n:'',fs:m.fs,age:5,c:me.c},g=rhGranP(m.fs,5),on=rhBike(rhX(5)-4,rhY(5)),st=(a,b,c,d,mv)=>rhStairs(h,[[me,a,{dx:a?-12:-40,mood:b,mv}],[K,c,{dx:a?2:4,mood:d,mv}]],{on});
  const keep=(a,t)=>{G.a=a;F.cs.ev.push(`${m.name} taught ${k.name} the rhyme for going up to bed. ${t}`)},
    night={h:'It\'s got a bike in it now',p:a=>[...rhAll(RHV.home(a)),`I leave the landing light on. I tell people it's so ${n} can find the bathroom.`]},last=a=>({h:night.h,svg:rhLanding(h,K,[[me,120]]),p:night.p(a)});
  return{before:[...(!A&&!rhSaw()?[{h:'When I was five',svg:rhStairs(0,[[g,1,{dx:-14}],[small,2]],{on:rhWelly(rhX(4)-6,rhY(4))+rhCat(26,rhY(0))}),p:['Gran used to put me to bed. She had a rhyme for it, and we said one line on every stair.',...rhAll(RHV.gran())]},rhWho(small,g)]:[]),
    {h:'“My legs have stopped working”',svg:st(0,'worried',0,'content'),p:[`${n} is ${onN(K.age)}, and it's bedtime. ${z.S} got to the bottom of the stairs, and that was that.`,A?`${C} used to say a rhyme for this, one line on every stair. ${cz.S} got it from ${cz.p} gran.`:'Gran used to say a rhyme for this, one line on every stair.'],b:`Try ${C}'s rhyme`},
    {h:'“One for the boat that isn\'t in,” I said',svg:st(1,'content',2,'thriving',1),p:[`“One for the <b>goat</b>,” said ${n}.`,`And up ${z.s} went.`]}],
   o:[{ic:RHIC.talk,t:'“It\'s a boat, love.”',d:`${z.S}'ll ask whose. I do know whose.`,go:()=>{keep('boat','It still has a boat in it.');return[{h:`${z.S} stopped on the stair`,svg:st(2,'content',3,'worried'),p:[`I told ${z.o} it was my ${A?'great-gran':'gran'}'s brother's boat. He went out one January, and she left the light on for him.`,`“Did he see it?” said ${n}. I said I didn't know. ${z.S} cried, and I carried ${z.o} the rest.`],b:`${z.S} asked for it again the next night`},last('boat')]}},
    {ic:RHIC.goat,t:'“That\'s right. The goat.”',d:'There are ten more stairs.',go:()=>{keep('goat','It has a goat in it now.');return[{h:`${n} wanted to know all about the goat`,svg:st(3,'thriving',4,'thriving',1),p:[`“Is he cold?” said ${n}. “No,” I said. “He's got a coat.”`,'“Where is he?” “Just out,” I said. We did the whole stairs, and then we did them again.'],b:'We say it every night now'},last('goat')]}}]}},
/* the next life. Whoever is there asks about the light: the partner, or a friend who has come to stay */
light(F,m){const G=hlOf(F),k=hlKid(m,3,5),n=esc(k.name),z=ncZ(k.fs),C=esc(hlC(m)),cz=ncZ(m.anc[0].fs),P=wtPt(m),W=P||wtPal(m),w=esc(W.n),wz=ncZ(W.fs),me=rhMe(m),K=rhKid(m,k),goat=G.a==='goat',back=goat?rhGoat:'',him=goat?'the goat':'the man in the boat',gets=`${n} is ${onN(K.age)}, so ${z.s} gets ${C}'s rhyme off me on the stairs.`;
  return{before:[{h:`“Who keeps leaving this on?” said ${w}`,svg:rhLanding(2,K,[[me,66],[W,158,{mood:'worried'}]],{back}),p:[`It's the landing light. ${P?'':`${w} has come to stay for the week. `}I'd never noticed I was doing it.`,`${C} always left ${cz.p==='her'?'hers':'his'} on.`]}],
   o:[{ic:()=>RHIC.lamp(1),t:'Turn it off',d:'It\'s on all night, and we\'re all asleep.',go:()=>[{h:`${n} came and got me at two o'clock`,svg:rhLanding(2,null,[[me,76,{mood:'worried'}],[K,150,{mood:'worried'}]],{back,off:1}),p:[gets,`“He won't be able to see,” ${z.s} said. “${soCap1(him)}.”`,'I put it back on. I stood there a bit, and then I went to bed.']}]},
    {ic:RHIC.lamp,t:'Leave it on',d:`I can't tell ${w} why.`,go:()=>[{h:P?`${w} bought a smaller bulb`:`${w} went home, and sent me a smaller bulb`,svg:rhLanding(2,K,[[me,66,{mood:'thriving'}],...(P?[[W,158,{mood:'thriving'}]]:[])],{back,bm:'thriving'}),p:[`${wz.S} says it hardly uses anything, that kind.`,gets,`${z.S} shouted through the door that ${him} says thank you.`]}]}]}},
/* the old parent on the stairs. The word that wasn't said thirty years ago comes out */
arm(F,m){const G=hlOf(F),E=onElder(m),C=esc(E.c),z=ncZ(E.fs),me=rhMe(m),O={n:E.n,fs:E.fs,age:E.age,c:WTME[0]},goat=G.a==='goat',back=goat?rhGoat:'',s=(i,a,b,mv)=>rhStairs(2,[[me,i-1,{dx:-6,mood:b,mv}],[O,i,{dx:2,mood:a,mv}]],{back}),bed=`It took us twenty minutes to get ${z.o} to bed.`;F.cs.ev.push(`${E.c} stayed with ${m.name} while a hip mended. The stairs took twenty minutes.`);
  return{before:[{h:`${C}'s staying here while ${z.p} hip mends`,svg:rhStairs(2,[[me,0,{dx:-42}],[O,0,{dx:2,mood:'worried'}]],{back}),p:[`${z.S}'s ${E.age}. ${z.S} does one stair, and then ${z.s} has a rest and looks at the next one.`],b:`Give ${z.o} my arm`},
    {h:`I said the rhyme, to make ${z.o} laugh`,svg:s(1,'thriving','content',1),p:[`${z.S} used to say it to me, when I was small and wouldn't go up.`,`“One for the ${G.a} that isn't in,” I said. ${z.S} went up one.`],b:'Next stair'},
    ...(goat?[{h:`“Boat,” said ${C}`,svg:s(1,'content','content'),p:['We both stopped.'],b:'“What?”'},
      {h:'“It was always a boat”',svg:s(1,'content','content'),p:[`“It was my gran's brother's,” said ${C}. “He took it out one January. She left the light on for him till the day they sold the house.”`],b:'“You never said.”'},
      {h:`“You liked the goat,” said ${C}`,svg:s(1,'thriving','worried'),p:[`${z.S} got hold of the rail again.`],b:'Next stair'},
      {h:`“Two for the light,” ${z.s} said`,svg:s(2,'thriving','content',1),p:[`I couldn't do the next line, so ${z.s} did it.`,bed]}]
    :[{h:`“Two for the light,” said ${C}`,svg:s(2,'thriving','thriving',1),p:[`${z.S} stopped there, and got ${z.p} breath.`,`“You cried,” ${z.s} said, “when I told you about him. I thought, I should've let you have the goat.”`],b:'“What goat?”'},
      {h:`${z.S} laughed so much ${z.s} had to hold the rail`,svg:s(2,'thriving','thriving'),p:[`“You were ${G.ka?onN(G.ka):'little'},” ${z.s} said. “I said boat, and you said goat, and up you went. You were ever so pleased.”`,'I don\'t remember it at all.'],b:'Next stair'},
      {h:`“One for the goat,” ${z.s} said`,svg:s(3,'thriving','thriving',1),p:['We started again from there.',bed]}])]}},
/* the third life. Both words are on this card however the family got here */
end(F,m){const G=hlOf(F),k=hlKid(m,3,5),n=esc(k.name),z=ncZ(k.fs),E=onElder(m),C=esc(E?E.c:hlC(m)),cz=ncZ((E||m.anc[0]).fs),g=G.me.fs%2?'Gran':'Grandad',me=rhMe(m),K=rhKid(m,k),goat=G.a==='goat',arm=!!G.d.arm1,on=rhShoe(rhX(4)-6,rhY(4))+rhCat(rhX(5)+14,rhY(5),'#c77f35');
  const src=arm?E?`${cz.S} says it's the goat. ${cz.S} also says it's the boat.`:`Some nights ${C} said it was the goat. Some nights ${cz.s} said it was the boat.`
    :goat?E?`${cz.S} says it's the goat. ${cz.S} says it was a boat, once, before ${g} let the goat in.`:`${C} always said the goat. ${g} told me once that it used to be a boat.`
    :E?`${cz.S} says it's the boat. ${cz.S} says there was a goat in it once, for about a minute.`:`${C} always said the boat. ${g} told me there was a goat in it once, for about a minute.`;
  const say=w=>()=>{G.w=w;F.cs.ev.push(`${m.name} said the rhyme on the stairs with ${k.name}. ${w==='both'?'It has a goat and a boat in it.':w==='goat'?'It has a goat in it.':'It has a boat in it.'}`);
    return[...rhClimb(3,RHV[w](),me,K,{h:i=>i<5?`I took ${z.p} hand`:`And that was ${z.o} upstairs`,on:rhShoe(rhX(5)-4,rhY(5)),t:2}),{h:`“Does he come back?” said ${n}`,svg:rhLanding(3,K,[[me,120]]),p:['“I\'ll let you know,” I said.','I pulled the door nearly shut. I\'d got my hand on the switch, and then I didn\'t.']}]};
  return{before:[{h:'How does it start?',svg:rhStairs(3,[[me,0,{dx:-40}],[K,0,{dx:4,mood:'worried'}]],{on}),p:[`${n} is ${onN(K.age)}, and won't go up to bed. ${E?`I rang ${C} about our rhyme for the stairs.`:`${C} had a rhyme for the stairs.`}`,src]}],
   o:[{ic:RHIC.goat,t:'“One for the goat”',d:goat?'It\'s how I heard it when I was little.':arm&&E?`${C} says it made ${g} laugh.`:`${n} would like a goat.`,go:say('goat')},{ic:RHIC.lamp,t:'“One for the boat”',d:goat?'It\'s how it started.':'It\'s how I heard it when I was little.',go:say('boat')},{ic:RHIC.two,t:'Both of them',d:'He might as well have company.',go:say('both')}]}}};
/* the night of the funeral, between the guests going home and the jar (38-jar.js) */
function rhWake(F,m,f){const G=F.hl;if(window.__audit||!F.human||f.k!=='kid'||act()!==1||!m.child||!G||G.k!=='rhyme'||!G.d.mis0)return[];const P=wtPt(m),me=rhMe(m),z=P&&ncZ(P.fs);
  return[{h:'That night',svg:rhLanding(2,null,[[me,P?66:120,{mood:'worried'}],...(P?[[P,158,{mood:'worried'}]]:[])],{back:G.a==='goat'?rhGoat:''}),p:[`Everybody had gone home. ${P?esc(P.n):'I'} went round the house, turning things off.`,`${P?z.S:'I'} got to the landing, and looked at the light, and ${P?'came':'went'} to bed.`]}]}

/* does this family leave a light on? For the home scene, which never says why */
const rhLit=F=>!!(F&&F.human&&F.hl&&F.hl.k==='rhyme');
/* the family takes the rhyme the moment it exists, if Gran really said it, so that nothing else can take the place first */
function rhClaim(F){const G=hlOf(F);if(!G.k&&act()===0&&!(F.m.anc||[])[0]&&rhSaw())hlStart(F,'rhyme',{})}
/* which scene is due. The child is only small for three years and an old parent isn't here for long, so the last chance may be the third big scene in five years */
function rhDue(F){const m=F.m,a=m.age,A=act(),G=hlOf(F);if(A>2||m.alive===false||m.eol||m.onLast===a||(m.nmN||[]).at(-1)===a||S.y>=YPC-1||hOn(m)||m.homeless)return null;
  const k=hlKid(m,3,5),mine=G.k==='rhyme',did=id=>hlDid(G,id);let id=null,now=k&&kidAge(m,k)===5;
  if(A===0)id=k&&!(m.anc||[])[0]&&!did('mis')&&(mine||!G.k&&hlToss(m.fs)==='rhyme')?'mis':null;
  else if(!mine||!m.child||m.orphan||!hlC(m))return null;
  else if(A===1){if(k&&!G.d.mis0)id=did('mis')?null:'mis';else if(k&&!did('light')&&(wtPt(m)||wtPal(m)))id='light';
    if(!id&&G.d.mis0&&!did('arm')&&a>=36){const E=onElder(m);if(E&&E.age>=74&&E.left>=1&&!E.ch){id='arm';now=E.left<=3}}}
  else id=k&&G.a&&(G.ch||G.d.mis1)&&!did('end')?'end':null;
  if(!id)return null;if([...(m.nmN||[]),...(m.onN||[])].filter(x=>x>a-YPC).length>=(now?3:2))return null;
  if(!now&&(m.sch2==null&&lnKid(m,10,10)&&lnDue(F)||ncNine(m)||hfReady(F)||enReady(F)))return null;
  return id}
/* called once a year from liveYears, before the other things a family hands on, so that the claim comes first */
function rhYear(F){const m=F.m;if(!F.human||m.alive===false||window.__audit)return null;rhClaim(F);const G=hlOf(F);if(act()===1&&G.k==='rhyme')G.ch=m.child?1:0;const id=rhDue(F);if(!id)return null;
  if(!G.k)hlStart(F,'rhyme',{});if(id==='mis')G.ka=kidAge(m,m.kids[0]);const q=RHS[id](F,m);G.d[id+act()]=m.age;m.onLast=m.age;(m.onN??=[]).push(m.age);seenF('rhyme');return hlPlay({age:m.age,...q})}
