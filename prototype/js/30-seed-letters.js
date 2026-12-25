/* PIE game script, part 30: seed money letters (Loutra, 22 Dec). Functions only, so it can load before 99-boot.js.
   A grandparent sets money aside for a grandchild who may never come. In their child's own life a letter offers it, in the year it was set aside, or when the
   first child arrives if that is sooner, and only while the grandparent is alive. The child puts it in a Walled Garden, keeps it, or says no, thank you.
   Words used below: Gran = the late meeple whose life was played first; m.seedL = what Gran set aside [{a, ga}] (ga = Gran's age);
   m.slet = {E, L} in the next life: E = Gran's estate before any seed money, L = the letters {a, ga, ka, oa, v, o, at, st, s}
     a = coins set aside, ka = the reader's age that year, oa = the first plan at or after it, v = what the money would be worth at Gran's death if she kept it,
     o = the age the letter came, at = the age it was answered, st = 'y' taken, 'no' declined, 'w' never answered (left in the will), s = the share offered (below 1 only when it comes early and Gran can't spare it all)
   Tax: a gift is free of the Table Tithe if the giver lives seven more years (RULELAW.pet). Gran's estate is worked out at the handover, before the next life is
   played, so it assumes each gift is made at oa; seedFix() then puts the Tithe and the inheritance right when the answer, or its date, turns out differently. */

/* one entry a turn; ga is the last year money went in, so a letter never comes before the money */
function seedSet(m,a,age){const L=(m.seedL??=[]),t=Math.floor((age-18)/YPC),x=L.find(l=>Math.floor((l.ga-18)/YPC)===t);if(x){x.a+=a;x.ga=Math.max(x.ga,age)}else L.push({a,ga:age})}
/* how the index grew in Gran's own years, from one of her ages to another */
const seedG=(E,x)=>E.gr[clamp(Math.round(x)-E.g0,0,E.gr.length-1)]||1,seedGiven=(E,l)=>l.st==='y'||(!l.st&&l.oa<E.inhAge),seedAt=(E,l)=>(l.at??l.oa)+E.b,seedCost=(E,l)=>l.v*(l.s??1)*seedG(E,l.ga)/seedG(E,seedAt(E,l));
/* a letter for a few coins is no letter: anything under 1,000 joins the one before it (or the next, if it is the first), in the later year of the two */
function seedFold(L){const o=[];L.filter(l=>l.a>=1).sort((x,y)=>x.ga-y.ga).forEach(l=>{const p=o[o.length-1];if(p&&(l.a<1000||p.a<1000)){p.a+=l.a;p.ga=l.ga}else o.push({...l})});return o}
/* called at the handover, before the estate is worked out. est0 = everything else Gran owned */
function seedHand(m,est0,gi,life){const kid=m.kids[0],P=m.seed||0,S0=seedFold(m.seedL||[]);if(!kid||!(P>=1)||!S0.length)return null;
 const dA=DA(m),b=kid.born,inhAge=Math.max(18,dA-b),g0=18,gr=[1];for(let a=18;a<dA;a++){const w=S.W[gi*CPA+Math.floor((a-18)/YPC)],y=w&&w.yrs[(a-18)%YPC];gr.push(gr[gr.length-1]*(1+(y?y.idx-.0045:0)))}
 const two=m.pt&&m.pt.mar&&(m.pt.on||m.pt.end==='death')?2:1,E={est0,own:nw(m),U:UK.nrb*two*BND(),R:m.home>0?UK.rnrb*two*BND():0,T:UK.rnrT*BND(),g7:(m.g7||[]).map(g=>({a:g.a,age:g.age})),dA,leg:m.legacy&&m.will?1:0,will:m.will?1:0,life,N:m.kids.length,b,inhAge,g0,gr:gr.map(x=>Math.round(x*1e6)/1e6),from:m.name};
 const wt=S0.map(l=>l.a*gr[dA-18]/(gr[Math.min(dA,l.ga)-18]||1)),W=wt.reduce((a,x)=>a+x,0),L=S0.map((l,i)=>{const ka=Math.max(18,l.ga-b);return{a:l.a,ga:l.ga,ka,oa:18+YPC*Math.ceil((ka-18)/YPC),v:P*wt[i]/W}});
 /* if markets fell before the letter could come, Gran makes the promise good from her other money; with none, she offers what is there */
 L.forEach(l=>{if(!seedGiven(E,l))return;const c=seedCost(E,l),r=l.v+Math.max(0,E.own)/L.length;if(c>r)l.s=Math.floor(l.a*r/c/100)*100/l.a});return{E,L}}
/* Gran's estate with these letters: the same sums the handover uses. wl = seed money still left in the will, ts = the Tithe on seed gifts (paid by whoever got them), to = on her other gifts */
function seedEst(E,L){let est=E.own,wl=0;const G=E.g7.slice();L.forEach(l=>{est+=l.v;if(seedGiven(E,l)){est-=seedCost(E,l);G.push({a:l.a*(l.s??1),age:seedAt(E,l),sd:1})}else if(l.st!=='no')wl+=l.v});est=Math.max(0,est);
 const band=E.U+Math.max(0,E.R-Math.max(0,est-E.T)/2),g=gift7Calc(G,E.dA,band),X=legCalc(E.leg,est,g.band),net=est-X.leg-X.tax-(E.will?0:.02*Math.max(0,est-X.leg-X.tax))+E.life;wl=Math.min(wl,Math.max(0,net));
 const to=g.t;return{est,band,tax:X.tax,leg:X.leg,net,wl,share:Math.max(0,net-wl)/E.N,ts:g.ts,to,ref:-to/E.N}}
/* the heir starts with the assumed answers; later answers move the inheritance by the difference */
function seedStart(h,row){if(!row.slet)return;h.slet=JSON.parse(JSON.stringify(row.slet));const n=seedEst(h.slet.E,h.slet.L);h.slet.now={sh:n.share+n.ref,wl:n.wl,leg:n.leg}}
function seedFix(F,m){const q=m.slet,n=seedEst(q.E,q.L),d=n.share+n.ref-q.now.sh,w=n.wl-q.now.wl,g=n.leg-q.now.leg,P=(m.pend??=[]),A=(m.anc||[])[0],put=(k,x)=>{if(Math.abs(x)<.005)return;let p=P.find(p=>p.k===k&&!p.up&&p.from===q.E.from);if(!p&&x>=1)P.push(p={a:0,age:q.E.inhAge,k,from:q.E.from,dA:q.E.dA});if(p)p.a=Math.max(0,p.a+x);if(p&&k==='seed'&&p.a<1)P.splice(P.indexOf(p),1)};
 put('inh',d);put('seed',w);if(m.recv&&A)m.recv.share=Math.max(0,(m.recv.share||0)+d);if(F&&F.fnd&&Math.abs(g)>1)tbAdd(F.fnd,Math.max(-tbPot(F.fnd).pot,g));q.now={sh:n.share+n.ref,wl:n.wl,leg:n.leg};return n}
const seedAmt=l=>l.a*(l.s??1),seedOpen=m=>m.slet&&!m.slet.done&&gpOf(m)?m.slet.L.filter(l=>l.o!=null&&!l.st):[];
/* each turn, before the plan: which letters have come? The first child brings the next one forward, once; later ones keep their own year */
function seedPost(m){const q=m.slet;if(!q||q.done||!gpOf(m))return;q.L.forEach(l=>{if(!l.st&&l.o==null&&l.oa<=m.age)l.o=m.age});if(q.bf||!kidsU18(m).length)return;q.bf=1;if(seedOpen(m).length)return;const l=q.L.filter(l=>!l.st&&l.o==null).sort((x,y)=>x.ka-y.ka)[0];if(!l)return;
 /* an early gift costs Gran the growth she would have had; she offers no more than the rest of her estate can bear */
 const E=q.E,t={...l,s:1,st:'y',at:m.age},room=seedEst(E,q.L.map(x=>x===l?{...l,st:'no'}:x)).est,c=seedCost(E,t),s=c>room?Math.floor(l.a*room/c/100)*100/l.a:1;if(l.a*s<500)return;l.s=s;l.o=m.age;l.bf=1}
/* the answer: 'no', 'keep', or the child it is for (their fs) */
function seedAns(F,l,v){const m=F.m,G=gpOf(m);if(!l||l.st||l.o==null||!G)return;const a=seedAmt(l),k=kidsU18(m).find(k=>String(k.fs)===String(v)),ev=F.cs.ev;l.at=m.age;
 if(v==='no'){l.st='no';delete l.at;seedFix(F,m);ev.push(`${m.name} thanked ${G.name} for the ${C(a)}, and asked ${G.name} to hold on to it.`);if(F.human)log(F,`Said no, thank you to ${C(a)} of seed money from ${G.name}.`);return}
 l.st='y';seedFix(F,m);const cs=F.cs;
 if(k){addA(m,'seedW',a);const w0=m.seedW-a;(m.seedQ??=[]).push({k:k.fs,a,from:G.name});ev.push(`${G.name} gave ${C(a)} for ${k.name}, and wrote the date on the back of the envelope.`);fx(F,`${G.name}'s gift for ${k.name}`,{r:1});seedMove(F);(cs.famIn??={}).seedW=(cs.famIn.seedW||0)+Math.max(0,m.seedW-w0)}
 else{addA(m,'idx',a);(cs.famIn??={}).idx=(cs.famIn.idx||0)+a;ev.push(`${G.name} gave ${m.name} ${C(a)}, put by for a grandchild. It joins the index fund.`)}
 if(F.human)log(F,`${C(a)} of seed money from ${G.name}, ${k?'for '+k.name:'now your own, in the index fund'}.`)}
/* into each child's Walled Garden, up to the yearly limit; what is over waits for the next turn. If the child turns 18 first, the rest is the parent's own */
function seedMove(F){const m=F.m,Q=m.seedQ||[],ev=F.cs.ev;if(!Q.length)return;Q.forEach(q=>{const k=kidsU18(m).find(k=>k.fs===q.k);if(!k){const a=take1(m,'seedW',q.a);if(a>0)addA(m,'idx',a);q.a=0;return}
  const u=k.wgIn&&k.wgIn.ch===S.ch?k.wgIn.a:0,a=Math.min(q.a,m.seedW||0,Math.max(0,GKL*YPC-u));if(a>0){take1(m,'seedW',a);k.wg=(k.wg||0)+a;k.wgIn={ch:S.ch,a:u+a};q.a-=a;ev.push(`${C(a)} of ${q.from}'s seed money went into ${k.name}'s Junior Island Seed Account${q.a>1?`. ${C(q.a)} waits, as only ${C(GKL)} a year can go in`:''}.`);seenF('jisa')}if(!((m.seedW||0)>1))q.a=0});
 m.seedQ=Q.filter(q=>q.a>1);if(!m.seedQ.length&&!(m.seedRx>0)&&m.seedW>0){const a=take1(m,'seedW',m.seedW);addA(m,'idx',a)}}
/* Gran dies (or the reader dies first): letters never answered stay in the will, and the Tithe on gifts made under seven years before falls to whoever got them */
function seedEnd(F,m,pays){const q=m.slet;if(!q||q.done)return;q.L.forEach(l=>{if(!l.st)l.st='w'});const n=seedFix(F,m),p=(m.pend||[]).find(p=>p.k==='inh'&&!p.up&&p.from===q.E.from);q.done=1;q.ts=n.ts;if(!(n.ts>1))return;
 const a=Math.min(p?p.a:0,n.ts);if(p)p.a-=a;if(m.recv)m.recv.share=Math.max(0,(m.recv.share||0)-a);if(pays&&n.ts-a>1)take(m,n.ts-a,null);if(F&&F.cs)F.cs.ev.push(`${q.E.from} died less than seven years after giving the seed money, so the Inherited Hearth Tithe took ${C(n.ts)} of it.`)}
/* families played by the computer, and test games: into the garden of a child who has none, else keep it */
const seedKids=m=>kidsU18(m).slice().sort((a,b)=>(a.wg>1?1:0)-(b.wg>1?1:0)||kidAge(m,a)-kidAge(m,b));
function seedAuto(F){seedOpen(F.m).forEach(l=>{const k=seedKids(F.m)[0];seedAns(F,l,k?k.fs:'keep')})}
/* the letter on screen. The same words serve Mira's chat and the plain card */
function seedSay(F,l){const m=F.m,G=gpOf(m),K=seedKids(m),a=seedAmt(l),g=K.length?gpW(G):G.rel==='mum'?'Mum':'Dad',tip='**A gift while alive**\nFree of the Inherited Hearth Tithe (IHT) if the giver lives seven more years. Before that, a big estate may owe some on it; less after three years.\nMoney left in a will has no such rule.\n(= Inheritance Tax on gifts: '+C(UK.gx)+' a year is always free)';
 return{t:`A letter from ${g}`,q:`“${K.length?(l.bf?'I was keeping this for one day. One day came early.':'I put this by for a little one, and now is the time.'):'I put this by for a grandchild. No hurry, and no hints. If it helps you now, take it.'}” Inside: <b data-tip="${esc(tip)}">${C(a)}</b> from ${esc(G.name)}.${K.length?`<br>A Junior Island Seed Account grows tax-free, locked until 18, then it's theirs.${a>GKL?` ${C(GKL)} a year at most, so it goes in bit by bit.`:''}`:''}`,
  o:[...K.map(k=>[String(k.fs),`Into ${esc(k.name)}'s JISA`,k.wg>1?`${C(k.wg)} so far.`:'Empty so far.']),['keep','Keep it as my own','It joins your index fund.'],['no','No, thank you',`${esc(G.name)} keeps it. What is left one day comes in the will, after any Inherited Hearth Tithe.`]]}}
/* with Mira off, the letter still comes, on a plain card */
async function seedCard(F){for(const l of seedOpen(F.m)){const x=seedSay(F,l),G=gpOf(F.m),v=await choiceMo({art:moFace(G.fs,G.age),title:x.t,line:x.q,cur:x.o[0][0],opts:x.o.map(([k,l,s])=>({k,l,s}))});seedAns(F,l,v)}render()}
/* saves from before v72.25. A life in progress: work out each gift's share of the pot from the markets it has lived through. Gifts still on their way to the next life are put back to the amount given,
   and the monthly jar, which could go missing, is added if its year hasn't come. Money that has already arrived stays */
function giftSave(st){if(st.gv)return st;st.gv=1;
 const fit=(m,gi,end)=>{const G=gifts1(m),k=m.kids[0]||m.mentee;if(!G.length||!k)return;G.forEach(g=>{if(g.v!=null)return;const a0=Math.round(g.ka+k.born);g.v=g.a;for(let a=Math.max(18,a0);a<end;a++){const w=st.W[gi*CPA+Math.floor((a-18)/YPC)],y=w&&w.yrs[(a-18)%YPC];giftGrow({gl:[g],kids:[k]},a,1+(y?(y.idx-.0045)*(y.idx>0?.93:1):0))}});
  /* .93 = about what tax on the growth leaves; a small gap either way is that, not the jar */const V=G.reduce((a,g)=>a+g.v,0),f=(m.heir||0)/V;if(f<1.05)G.forEach(g=>{g.v*=f})};
 (st.fam||[]).forEach(F=>{const m=F.m;if(m&&m.kids)fit(m,Math.floor(st.ch/CPA),m.age)});
 ((st.hand||{}).rows||[]).forEach(r=>{const m=r.m,F=r.F,h=F&&F.m;if(!m||!m.kids||h===m)return;fit(m,st.hand.gi,DA(m));if(!h||h!==r.h)return;const N=r.N||1,G=(m.gl||[]).map(g=>({...g,a:giftAt(g)/N,age:Math.max(18,Math.round(g.ka))})).filter(g=>g.a>=1),P=h.pend||[],R=h.recv;
  P.filter(p=>p.k==='gift'&&!p.jar&&p.from===m.name).forEach(p=>{const i=G.findIndex(g=>g.k==='gift'&&g.age===p.age);if(i<0)return;const a=G.splice(i,1)[0].a;if(R)R.gifts=Math.max(0,(R.gifts||0)-p.a+a);p.a=a});
  const j=heirJar(m)/N,at=r.inhAge;if(j>=1&&at>h.age){P.push({a:j,age:at,k:'gift',jar:1,from:m.name,dA:DA(m)});h.pend=P;if(R){R.gifts=(R.gifts||0)+j;(R.giftAges??=[]).push(at)}}});
 return st}
/* saves from v72.15 to v72.21 kept both kinds of seed money in one jar, inside the estate: split them, and give the money set aside a letter */
function seedSave(st){giftSave(st);flSave(st);(st.fam||[]).forEach(F=>{const m=F.m;if(!m)return;m.basis??={};const old=m.seedW==null&&m.seed>0;POTS.forEach(([k])=>{if(m[k]==null)m[k]=0;if(m.basis[k]==null)m.basis[k]=0});if(F.plan&&F.plan.seed==null)F.plan.seed=0;
 if(F.cs&&F.cs.j0&&F.cs.j0.seedW==null)F.cs.j0.seedW=0;if(!old)return;const w=m.famTalk?Math.min(m.seed,m.seedRx||0):m.seed;if(w>0){take1(m,'seed',w);addA(m,m.seedRx>0?'seedW':'idx',w)}if(m.seed>=1)m.seedL=[{a:m.seed,ga:m.age}];else m.seed=0});return st}
