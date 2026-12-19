const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.HTML||require('path').join(__dirname,'..','prototype','index.html'),'utf8');
const N=+process.argv[2]||4,G=+(process.env.G||3);const agg={};let errs=0,games=0;const add=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
for(let g=0;g<N;g++){
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});
const w=dom.window,P=w.__pie;let S=P.S;S.su.gens=3;S.su.endless=true;S.su.depth='full';S.su.hard=Math.random()<.3;P.S=P.newGame(S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();const R=Math.random;
try{for(let i=0;i<6000;i++){S=P.S;const ph=S.phase,F=S.fam[S.cur],q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];if(ph==='end'){games++;break}
 if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
 else if(ph==='plan'){const m=F.m;for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;const opts=qa('[data-dk]');for(let j=0;j<3&&opts.length;j++){const b=opts[Math.floor(R()*opts.length)];if(b.isConnected)b.click()}
  const L=qa('[data-life]');if(L.length&&R()<.3)L[Math.floor(R()*L.length)].click();const D=qa('[data-dd]');if(D.length&&R()<.3)D[Math.floor(R()*D.length)].click();
  if(m.pend)m.pend.forEach(x=>{if(!(x.age>=m.age-1))add('pending gift in the past','age '+m.age+' '+JSON.stringify(x))});
  const lv=q('#live');lv&&lv.click()}
 else if(ph==='recap'){if(S.hand&&S.phase==='handover'&&S.hand.gi>=4){const c=q('#closebk');if(c){c.click();continue}}const b=q('#nx');b&&b.click()}else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
 else if(ph==='handover'){S.hand.rows.forEach(r=>{if(r.h){if(r.h.age!==18)add('heir not 18',r.h.age);(r.h.pend||[]).forEach(x=>{if(x.age<18||x.age>110)add('odd pending age',x.age)});if(r.inhAge<18)add('inh before 18',r.inhAge)}const m=r.m,da=m.dAge||m.age;if(r.dAge!=null&&r.dAge!==da)add('death age mismatch (row)',r.dAge+' vs '+da);{const g=r.F.gens[r.F.gens.length-1];if(g&&g.age!==da)add('death age mismatch (record)',g.age+' vs '+da)}if(r.F.human){const h2=(w.document.querySelector('#plan h2')||{}).textContent||'';const mm=h2.match(/ages 18 to (\d+)/);if(mm&&+mm[1]!==da)add('death age mismatch (screen)',h2+' vs '+da)}if(r.h&&r.inhAge!=null&&r.inhAge!==Math.max(18,da-((m.kids[0]||m.mentee||{}).born??(m.age-18))))add('inheritance age mismatch',r.inhAge+' died '+da);if(m.pend&&m.pend.length)add('pending money lost at death',JSON.stringify(m.pend.map(x=>[x.k,x.age,Math.round(x.a)]))+' died '+m.age)});if(S.hand&&S.phase==='handover'&&S.hand.gi>=4){const c=q('#closebk');if(c){c.click();continue}}const b=q('#nx');b&&b.click()}
 else {const b=q('#nx')||q('#ok');if(b)b.click();else{add('stuck phase',ph);break}}}}catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}
{const st=w.__ptStat||{};for(const k in st)(global.PT??={})[k]=(global.PT[k]||0)+st[k];P.S.fam.forEach(F=>F.gens.forEach(g=>{(global.JOB??={})[g.job]=(global.JOB[g.job]||0)+1;global.LIVES=(global.LIVES||0)+1}))}
(w.__auditLog||[]).forEach(x=>x.bad.forEach(b=>add(b.replace(/-?\d+(\.\d+)?(e[-+]?\d+)?/g,'#'),`${x.who} age ${x.age} act ${x.act} ${b} sold ${Math.round(x.sold)}`)))}
console.log('games',games,'/',N,'errors',errs);for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex)

console.log('partners',JSON.stringify(global.PT),'lives',global.LIVES);console.log('jobs',JSON.stringify(Object.entries(global.JOB||{}).sort((a,b)=>b[1]-a[1])));
