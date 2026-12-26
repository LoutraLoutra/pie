// Dreams that cost more than money (v71.52): the price shown on each answer must be
// the price the game takes (working rule 3: screen and engine read the same thing).
// For every partner "make room" dream and each answer, it gives a meeple of 34 a partner
// with that dream, applies the answer, and compares the icons on screen with what changed:
//   ⏳ time  <-> free-time points used this turn went up
//   💼 career <-> this turn's pay went down (you), or the partner's pay stops or falls
//   📍 place <-> the region changed
//   🪙 coins <-> the household paid coins now, put them into a business, or took on a yearly cost
// It also checks the taking-turns favour: after making room, the next own-dream time or
// career price is halved, and the favour is used up.
// Usage: node tools/dream-costs.js   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
let bad=[],runs=0,errs=0;
const mk=()=>{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
  const w=dom.window,P=w.__pie;P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();return w};
const ids=['coast','study','cafe','band','bigjob','foster'];
for(const id of ids)for(const ans of['room','half','no'])for(const kids of[0,1]){
  try{const w=mk();
    const r=JSON.parse(w.eval(`(()=>{const F=S.fam.find(f=>f.human)||S.fam[0],m=F.m;F.cs=F.cs||{ev:[]};F.cs.ev=F.cs.ev||[];
      m.age=34;m.track=m.track||'office';m.reg='kiln';if(!(m.cash>50000))m.cash=50000;m.d.card=0;
      ${kids?`if(!m.kids.length)newKid(m,m.age-6,0);`:'m.kids=[];'}
      const P=newPartner(F);P.dr=['${id}','isles'];P.drMet=0;P.mrAsk=0;P.met=m.age-5;P.noJob=0;P.retd=0;P.ptm=0;P.lvl=0;P.owe=0;P.track=P.track||'office';
      if(!(MR['${id}'].ok?MR['${id}'].ok(m):true))return JSON.stringify({skip:1});
      if(mrDue(m)!=='${id}')return JSON.stringify({err:'card not due: '+mrDue(m)});
      { const P=m.pt; P.dying={n:2}; if(mrDue(m))return JSON.stringify({err:'offered with months to live: '+mrDue(m)}); delete P.dying; }
      const O=mrOpt(m,'${ans}'),s=O?String(mrTxt(O.s,m)):'',bz0=m.biz||0,t0=cmtT(m),ch0=m.chMult,pw0=P.w,pj0=P.noJob||0,rg0=regOf(m),nw0=nw(m),tmp0=m.tmp.length,owe0=P.owe||0;
      mrApply(F,m,'${ans}');
      const tmpNew=m.tmp.slice(tmp0).some(t=>t.a>0);
      return JSON.stringify({s,time:cmtT(m)>t0,career:m.chMult<ch0-1e-9||(P.noJob||0)>pj0||P.w<pw0-1,place:regOf(m)!==rg0,coins:nw(m)<nw0-50||tmpNew||(m.biz||0)>bz0+50,met:!!P.drMet,owe:(P.owe||0)-owe0})})()`));
    if(r.skip)continue;runs++;const tag=`${id}/${ans}/${kids?'kids':'no kids'}`;
    if(r.err){bad.push(tag+': '+r.err);continue}
    if(ans==='no'){if(r.time||r.career||r.place||r.coins)bad.push(tag+': "Not now" took a price');if(r.met)bad.push(tag+': "Not now" met the dream');continue}
    const show={time:r.s.includes('⏳'),career:r.s.includes('💼'),place:r.s.includes('📍'),coins:r.s.includes('🪙')};
    for(const k of['time','career','place','coins'])if(show[k]!==r[k])bad.push(`${tag}: ${k} ${show[k]?'shown but not taken':'taken but not shown'} | "${r.s}"`);
    if(!r.s)bad.push(tag+': no price line');
    if(ans==='room'&&!r.met)bad.push(tag+': making room did not meet the dream');
    if(ans==='room'&&r.owe!==1)bad.push(tag+': making room did not earn a favour');
  }catch(e){errs++;console.log('EXC',id,ans,String(e.stack).split('\n').slice(0,3).join(' | '))}
}
// taking turns: the favour halves the book (two turns -> one) and the school-years pay cut (20% -> 10%)
for(const k of['book','there'])try{const w=mk();runs++;
  const r=JSON.parse(w.eval(`(()=>{const F=S.fam.find(f=>f.human)||S.fam[0],m=F.m;m.age=34;const P=newPartner(F);P.owe=1;
    const a=addCmt(m,${k==='book'?"{k:'book',t:1,yrs:2*YPC,fav:1}":"{k:'there',pay:.8,t:-1,fav:1}"}),c=m.cmt[m.cmt.length-1];return JSON.stringify({a,yrs:c.a1-c.a0,pay:c.pay,owe:P.owe})})()`));
  if(!r.a||r.owe!==0)bad.push(k+': the favour was not used');
  if(k==='book'&&r.yrs!==5)bad.push('book: the favour did not halve the writing time ('+r.yrs+' years)');
  if(k==='there'&&Math.abs(r.pay-.9)>1e-6)bad.push('there: the favour did not halve the pay cut ('+r.pay+')');
}catch(e){errs++;console.log('EXC',k,String(e.stack).split('\n').slice(0,3).join(' | '))}
console.log('answers checked:',runs);console.log('games',1,'/',1,'errors',errs);
if(!runs){console.log('1 x nothing was checked');process.exitCode=1}
const agg={};bad.forEach(b=>agg[b]=(agg[b]||0)+1);
for(const k in agg)console.log(agg[k],'x',k);
if(bad.length||errs)process.exitCode=1;
