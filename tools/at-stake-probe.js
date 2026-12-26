// What's at stake (prototype/js/44-at-stake.js): rides along with every event check. Put require('./at-stake-probe') at the top of a check that plays events, and each answer it gives is measured here too.
// The run fails when, on a card with picture answers:
//  - an answer has a price on it, or moves money or pay, and the card has no line about the money;
//  - the line's jar or "left over" is not the engine's own (worked out here from budget() and the jar, not by the line's code);
//  - the line names a slice that no answer to that card ever moved, or talks about money when no answer costs or moves any.
// It also reads every screen of a story as a new player would (Loutra, 25 Dec: "a bit hard to follow", "break up text a bit"), and fails when a paragraph runs past 32 words or an answer doesn't say what it means for the meeple.
// OK lists the cards where an answer without a price may move money or pay without a line, each with a reason.
const pw=require('playwright'),launch=pw.chromium.launch.bind(pw.chromium),cards=new Map();let errs=0,seen=0;
const OK=[[/^My coat$/,'a step up may or may not follow, and nobody could know that yet'],[/^By the kettle$/,'the same: the step up is drawn months later']];
// LATER: slices an answer moves years afterwards, in another scene, so nothing shows on the day
const LATER=[[/^Till Easter$/,'h','the evenings wear on whoever took the key alone: after() in 42-hall.js']];
// TIN: cards where the price comes out of a foundation's tin (57-the-table.js) or is the school's (60-school-roof.js), not the meeple's own money, so a line about the meeple's jar would mislead. No answer on them may move the meeple's money.
const TIN=/^(How fast should my foundation|Which letter gets a yes|Do we say yes to another one|What should the school have|The roof or the|What do I vote for|What do we leave for whoever|Do we still need the tin)/;
const bad=(k,x)=>{errs++;if(errs<=20)console.log(`ERR at stake: ${k} | ${x}`)};
const inPage=()=>addEventListener('load',()=>{const real=fmScene,hum=()=>S.fam.find(f=>f.human);let open=null;
  const snap=()=>{const F=hum(),m=F.m;return{h:m.lv.h,r:m.lv.r,p:m.lv.p,f:m.lv.f,age:m.age,$:POTS.reduce((s,[k])=>s+(m[k]||0),0)-Object.values(m.d).reduce((s,v)=>s+v,0)-m.tmp.reduce((s,t)=>s+t.a*(t.y||1),0),w:[m.wageX,m.track,m.lvl,F.work].join()}};
  const close=()=>{if(!open)return;const a=open.s,b=snap(),mv=a.age!==b.age?'':['h','r','p','f'].filter(k=>Math.abs(a[k]-b[k])>.05).join('')+(Math.abs(a.$-b.$)>=1||a.w!==b.w?'$':'');console.log('STAKE'+JSON.stringify({...open.c,o:open.o,mv}));open=null};
  const told=new Set(),say=(w,x)=>{const t='PLAIN'+w+' | '+x;if(!told.has(t)){told.add(t);console.log(t)}};
  const plain=l=>{for(const q of l.p||[]){const t=String(q).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ').trim(),n=t.split(/\s+/).length;if(n>32)say('a paragraph of '+n+' words, break it up',l.h+': '+t.slice(0,70))}
    for(const b of l.b||[])if(/fmdl/.test(b.cl||'')&&!/<small>\s*\S/.test(b.l))say('an answer with no word on what it means',l.h+': '+b.l.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ').trim());return l};
  window.fmScene=(f,pick)=>{let last;return real(s=>last=plain(f(s)),(k,s)=>{const L=last.b.filter(b=>/fmdl/.test(b.cl||''));if(L.length>1){close();const F=hum(),m=F.m,b=budget(F),t=[...document.querySelectorAll('.mo:not(.out):not(.swap) .stl span')].at(-1);open={s:snap(),o:k,c:{h:last.h,st:last.st||'',price:L.some(x=>/◕/.test(x.l))||/costs? ◕/i.test(last.p.join(' ').replace(/<[^>]*>/g,'')),line:t?t.textContent:'',cash:Math.round(m.cash),left:(b.In-b.Out)/12,age:last.age,p:last.p.join(' ')}}}
    const end=pick(k,s);if(end)close();return end})}});
const watch=p=>{p.on('console',m=>{const t=m.text();if(t.startsWith('PLAIN')){bad('hard to follow',t.slice(5));return}if(!t.startsWith('STAKE'))return;const c=JSON.parse(t.slice(5)),h=c.h.replace(/^\S+(?= (reads|has|on the|at the)\b)/,'…'),w=`${h}: ${c.line||'no line'}`,mon=/[ml]/.test(c.st);seen++;
    const g=cards.get(h+c.st)||{h,st:c.st,mv:'',price:0,line:c.line};cards.set(h+c.st,g);g.mv+=c.mv;g.price|=c.price;
    if(TIN.test(c.h)){if(c.mv.includes('$'))bad('somebody else pays, and yet the meeple\'s money moves',w)}else if((c.price||c.mv.includes('$')&&!OK.some(([r])=>r.test(c.h)))&&!mon)bad(c.price?'a price, and no line about the money':'an answer moves money, and the line doesn\'t mention it',w);
    if(c.st&&c.age>=18&&!c.line)bad('the line is missing',w);
    if(mon&&c.line){const N=[...c.line.matchAll(/◕([\d,]+)/g)].map(x=>+x[1].replace(/,/g,'')),a=Math.abs(c.left),r=a/(a>=1000?50:10),n=Math.round(r)*(a>=1000?50:10);
      if(n>=10?N.at(-1)!==n:!/nothing left over/i.test(c.line))bad('the line says something else is left over than the budget does',`${w} (${Math.round(c.left)})`);if(c.left<-5!==/a month short/.test(c.line)&&n>=10)bad('short, or left over?',`${w} (${Math.round(c.left)})`);
      if(/in the jar/.test(c.line)&&(c.cash<1?!/^Nothing in the jar/.test(c.line):N[0]!==c.cash))bad('the line counts the jar wrong',`${w} (${c.cash})`)}});return p};
pw.chromium.launch=async(...a)=>{const b=await launch(...a),nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);await c.addInitScript(inPage);c.on('page',watch);return c};
  b.newPage=async o=>(await b.newContext(o)).newPage();return b};
process.on('exit',()=>{for(const g of cards.values()){for(const k of'hrpf')if(g.st.includes(k)&&!g.mv.includes(k)&&!LATER.some(([r,q])=>r.test(g.h)&&q===k))bad(`the line can mention ${k}, and no answer moves it`,g.h);if(/[ml]/.test(g.st)&&!g.price&&!g.mv.includes('$'))bad('the line is about money, and no answer costs or moves any',g.h)}
  if(process.env.STAKES)for(const g of cards.values())console.log(`  ${g.h} | ${g.st||'-'} | moves ${[...new Set(g.mv)].join('')||'nothing'} | ${g.line}`);
  console.log(`at stake: ${seen} answers on ${cards.size} cards, errors ${errs}`);if(errs)process.exitCode=1});
