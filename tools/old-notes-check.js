// Loutra's playtest notes from the Gabe game (v71.25) that were still true five days later. Fails when:
//  - a partner's second dream is shown on their card but can never be helped, or comes up twice;
//  - a partner who died leaves no photo, coat or empty chair at home, or the photo goes when somebody new moves in, or the house stays sad for ever;
//  - "Make room for love again" isn't offered to a widowed meeple;
//  - the passive income engine's total isn't green;
//  - the foundation's building stops growing after the first million;
//  - "The same gifts as last time" sets other gifts than last turn's, or gifts the savings can't pay for;
//  - the funeral doesn't say where a dog who moved in late came from;
//  - "Just cover the gap" says other sums than the plan's gap, sells investments while the Safety jar can pay, or a set draw takes money for the same gap twice;
//  - a mark on the draw slider doesn't do what its name says;
//  - the seven-year rule on gifts isn't in the words about them.
// Usage (repo root): node tools/old-notes-check.js   (HTML=... for another build)
const {chromium}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
(async()=>{const b=await chromium.launch();
for(const[w,h]of[[1280,900],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{const out=[],no=(k,x)=>out.push([k,x??'']);let n=0;const T=(k,f)=>{n++;try{f()}catch(e){no(k,'stopped: '+e.message)}};
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();document.querySelectorAll('.mo').forEach(e=>e.remove());
    const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m),flat={idx:0,bond:0,debt:0,stock:0,star:0,hype:0,infl:0,flat:0,home:0};S.lived=0;S.first=null;S.gens=3;S.phase='plan';S.ch=5;S.cur=S.fam.indexOf(F);
    const life=o=>{const m=F.m=JSON.parse(base);Object.assign(m,{hunt:null,noJob:0,study:0,forced:false,age:50,pt:null,kids:[],tmp:[],pend:[],dr:[],home:300000,rent:0,raise:0,pet:null,late:null,lg:null});setJob(m,'tech',2);for(const[k]of POTS)if(k!=='home')m[k]=0;for(const k in m.d)m.d[k]=0;Object.assign(m,{cash:40000,idx:600000,bond:100000},o);F.work='steady';F.acts={};F.dec={};F.card=null;F.cardMsg=null;F._fo=null;F.fnd=null;F.sellOrd=null;F.sellNo=null;F.mix=null;F.cs=newCS(m);return m};
    const kid=a=>({name:'Ada',born:50-a,fs:9,tie:80,tieN:1,lean:{}}),$q=q=>document.querySelector(q),txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent},draw=()=>{document.querySelectorAll('.mo').forEach(e=>e.remove());renderPlan()},
      scene=()=>{const e=$q('#homesc');e.dataset.k='';e.hidden=false;renderHome();return e.innerHTML};
    /* 11: both of a partner's dreams */
    for(const d2 of['garden','cafe'])T('second dream',()=>{const m=life({});newPartner(F);const P=m.pt;Object.assign(P,{dr:['trip',d2],drMet:1,seen2:1,met:35,noJob:0,bond:70});if(!PDR.trip)P.dr[0]=Object.keys(PDR).find(k=>k!==d2&&k!=='family'&&!MR[k]);const d1=P.dr[0];
      if(ptNextDr(m)&&m.age-P.drAt<YPC)no('the second dream comes straight after the first');m.age+=YPC;ptNextDr(m);if(P.dr[0]!==d2||P.drMet)return no('a second dream never opens',d2);
      if(MR[d2])P.mrAsk=1;draw();if(!$q('[data-dk="ptdr"]'))no('the second dream is on the card, but nothing on the plan helps with it',d2);tsPop(document.querySelector('#tspt'));const t=$q('.tspop')?.textContent||'';tsPop(null);if(!t.includes(PDR[d1][0]+' ✓')||!t.includes(PDR[d2][0]))no('the partner card loses a dream',t.slice(0,200));
      P.drMet=1;m.age+=20;if(ptNextDr(m))no('a third dream out of nowhere',d2)});
    /* 14: a partner who died */
    T('widowed',()=>{const m=life({age:66});newPartner(F);m.pt.mar=1;m.pt.met=30;const nm=m.pt.name;ptEnd(F,'death');F.cs=newCS(m);let h=scene();if(!h.includes('A photo of '+esc(nm)))no('no photo of the partner who died');for(const ow of[300000,0]){m.home=ow;m.rent=ow?0:9000;scene();const fr=$q('#homesc [data-late] rect');if(!fr)no('no photo in this home',ow);else{const x=+fr.getAttribute('x'),hit=[...document.querySelectorAll('#homesc rect[width="28"][height="24"]')].find(r=>{const X=+r.getAttribute('x');return x+24>X&&x<X+28&&Math.abs(+r.getAttribute('y')-+fr.getAttribute('y'))<24});if(hit)no('the photo hangs over the window',ow)}}m.home=300000;m.rent=0;if(!/belongs to someone who has died/.test(h)||!/stays empty/.test(h))no('no coat or empty chair for the partner who died');
      m.age=66;m.late.at=m.pt.endAge=66-YPC;draw();const d=$q('[data-dk="date"]');if(!d||!/again/.test(d.textContent)||!d.textContent.includes(nm))no('no room for love again after a loss',d&&d.textContent);
      newPartner(F);h=scene();if(!h.includes('A photo of '+esc(nm)))no('the photo went when somebody new moved in')});
    /* 8: the engine's total */
    T('engine',()=>{life({cash:50000,idx:3e6});document.querySelector('#meeple').hidden=false;renderMeeple();const e=document.querySelector('#road .rac b');if(!e)return no('the money panel has no total');if(parseInt(e.textContent)<100)return no('the test life is not covered',e.textContent);const[R,G,B]=getComputedStyle(e).color.match(/[\d.]+/g).map(Number);if(!(G>R&&G>B))no("what the money covers isn't green",getComputedStyle(e).color)});
    /* 15: the building grows with what is given */
    T('foundation',()=>{const m=life({});let last='',L=[];for(const a of[50000,500000,2e6,5e6,2e7]){F.fnd={by:m.name,fdr:m.name,cf:'Books',cw:'',reg:regOf(m),amt:a,gk:'books',a:40};const h=scene(),q=h.match(/data-fnd="(\d)"/),z=fSize(F.fnd);L.push(z);if(!q||+q[1]!==z)no('the foundation has no building',a);const e=$q('#homesc [data-fnd]'),g=e&&[...e.children].filter(x=>x.tagName!=='title').map(x=>x.outerHTML).join('');if(g===last&&L[L.length-2]!==z)no('the building looks the same after a much bigger gift',a);last=g}if(L.some((z,i)=>i&&z<L[i-1])||L[4]<=L[1]||L[4]<=L[2])no('the building stops growing',L.join())});
    /* 17: last turn's gifts in one tap */
    T('same gifts',()=>{const m=life({age:50,kids:[kid(9)],idx:800000});giveKeep(m,{gift:50000,found:.1,wg:4000,home:0});giveKeep(m,{});if(!m.lg||m.lg.gift!==50000)no('a turn without gifts forgets the ones before');draw();const s=$q('[data-sameg]');if(!s)return no('no button for the same gifts');const want=C(50000+4000*YPC+g1k(liquid(m)*.1));if(!s.textContent.includes(want))no('the button names another sum',s.textContent+' / '+want);s.click();
      if(F.dec.gift!==50000||F.dec.found!==.1||F.dec.wg!==4000)no('the button sets other gifts',JSON.stringify(F.dec));$q('[data-sameg]').click();if(F.dec.gift||F.dec.found||F.dec.wg)no('a second tap keeps the gifts');
      Object.assign(m,{cash:0,bond:0,idx:52000});draw();if($q('[data-sameg]'))no('offered with too little to pay for it')});
    /* 19: where the dog came from */
    T('late dog',()=>{const m=life({age:95});m.pet={k:'dog',name:'Billy',billy:1,born:93,from:'Dad'};m.anc=[{name:'Viggo',rel:'Dad'}];const t=txt(billyFrom(m,95));if(!/Viggo's dog first/.test(t)||!t.includes('at 93'))no("the funeral doesn't say where the dog came from",t);m.pet.from=null;if(billyFrom(m,95))no('a dog of their own is called somebody else\'s')});
    /* 3: the gap between what comes in and what goes out */
    const yrs=(m,f,to)=>{F.dec={};if(f>0){F.dec.sell_pf=f;F.dec.to_pf=to}const i0=m.idx+m.bond,c0=m.cash,q0=pfGap(F);if(f>0){const P=i0,a=Math.round(P*f/YPC/100)*100;m.pfDraw={a,y:YPC,to};F.dec={}}Math.random=()=>.5;year(F,flat,{});return{inv:i0-m.idx-m.bond,cash:c0-m.cash,q:q0,card:m.d.card}};
    for(const cash of[0,15000,400000])for(const wk of['stop'])T('the gap',()=>{const L={age:60,cash,idx:600000,bond:100000,isaV:300000};life(L);F.work=wk;const g0=pfGap(F);if(!g0)return no('the test has no gap');draw();const k=$q('#pfk'),b0=$q('[data-pfm="0"]');if(!k||!/Just cover the gap/.test(b0.textContent)||b0.getAttribute('aria-pressed')!=='true')return no('"Just cover the gap" isn\'t the plan\'s own way');
      if(!k.textContent.includes(C(g0)+' a year'))no('the words name another gap',k.textContent);const{tk}=gapWalk(F.m,g0*YPC,F),sold=(tk.idx||0)+(tk.bond||0);if(cash>=g0*YPC&&sold>1)no('investments sold while the Safety jar can pay');if(cash&&k.textContent.indexOf('Safety jar')<0)no('the Safety jar isn\'t named first',k.textContent);
      F.m=life(L);F.work=wk;const A=yrs(F.m,0);life(L);F.work=wk;const f=pfMarks(F,700000,.04)[0][1]*YPC/700000,B=yrs(F.m,f,'cash');const a=A.inv+A.cash,b=B.inv+B.cash;if(Math.abs(a-b)>Math.max(150,A.q*.01))no('a set draw changes what the year costs: the gap is paid twice',`${Math.round(a)} / ${Math.round(b)}`);if(B.inv<A.inv-1)no('the draw comes from somewhere else')});
    T('the marks',()=>{const m=life({age:55,idx:600000});m.d.card=9000;F.work='stop';draw();const M=pfMarks(F,700000,.04),g=pfGap(F);if(M[0][1]!==g)no('the gap mark is not the gap');const cd=M.find(x=>x[2]==='debt');if(!cd)return no('no mark for the card');let d=9000;const r=pdR(m,'card');for(let i=0;i<YPC;i++)d=d*(1+r)-cd[1];if(d>1||d<-1500)no("the card mark doesn't clear the card in five years",Math.round(d));
      const chip=[...document.querySelectorAll('[data-pfm]')].find(x=>/card/i.test(x.textContent));chip.click();if(F.dec.to_pf!=='debt'||Math.abs(F.dec.sell_pf*700000/YPC-cd[1])>1)no('the card mark sets another draw',JSON.stringify(F.dec));if(!/ a year<\/b> for five years/.test($q('#pfo').innerHTML)&&!$q('#pfo').textContent.includes(C(cd[1])))no('the words name another draw',$q('#pfo').textContent);$q('[data-pfm="0"]').click();if(F.dec.sell_pf)no('"Just cover the gap" keeps the draw')});
    T('no gap',()=>{life({age:45});draw();if(pfGap(F))return no('the test has a gap');if(!/Nothing is needed/.test($q('#pfk').textContent))no('a plan with no gap still talks of one')});
    T('fits',()=>{life({age:55});F.m.d.card=9000;F.work='stop';F.m.lg={gift:50000};F.m.kids=[kid(25)];draw();document.querySelectorAll('#plan details').forEach(d=>d.open=true);const e=$q('.pfr');if(e.scrollWidth>e.clientWidth+1)no('the draw row is wider than its box',e.scrollWidth+' / '+e.clientWidth)});
    /* 13: the seven-year rule */
    T('gift rule',()=>{life({age:60,kids:[kid(30)]});F.m.kids[0].born=25;draw();const g=[...document.querySelectorAll('#plan .amtc')].find(x=>/Gift money/.test(x.textContent));if(!g||!/seven more years/.test(g.textContent))no('the gift choice leaves out the seven years',g&&g.textContent)});
    return{out,n}});
  n+=r.n;r.out.forEach(([k,x])=>bad(k,`${w}px: ${x}`));await c.close()}
await b.close();console.log('games',n,'/',n,'errors',errs);process.exit(errs?1:0)})();
