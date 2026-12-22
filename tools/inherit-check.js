// Inheritance check: an heir who dies before the person leaving the money.
// The money stays out of the heir's estate and pays no tax there. If the heir was that person's child,
// the heir's own children take the share; otherwise it lapses (RULELAW.lapse in 00-rulebook.js).
// Added in v72.08 after the story check found Ada, dead at 63 and in debt, leaving the 2.51m she was due at 75.
const {JSDOM}=require('jsdom');const html=require('./page.js')(),guard=require('./estate-guard.js');
const bad=[];let errs=0,done=0;const near=(a,b)=>Math.abs(a-b)<=1;
function life(name,o,test){
  try{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
    const w=dom.window,P=w.__pie,E=s=>w.eval(s);P.S.su.gens=o.last?1:3;P.S=P.newGame(P.S.su);const S=P.S,F=S.fam.find(f=>f.human)||S.fam[0],m=F.m;
    guard(w,(k,ex)=>bad.push(`bad estate (${name}): ${k}: ${ex}`));
    S.ch=E('CPA')-1;for(const[k]of E('POTS'))m[k]=0;
    Object.assign(m,{age:o.died,dAge:o.dAge,home:0,cash:o.cash||0,heir:0,gk:0,gl:[],will:1,legacy:0,child:!!o.child,mentee0:!o.child,pt:null,partner:null,mentee:null,pend:[{a:1e6,age:o.due,k:'inh',from:'Sigrun',dA:103},...(o.seed?[{a:2e5,age:o.due,k:'seed',from:'Sigrun',dA:103}]:[])],recv:{from:'Sigrun',share:1e6,inhAge:o.due,gifts:0,giftAges:[],jisa:0}});
    m.kids=(o.kids||[]).map((born,i)=>({name:'Kid'+i,fs:i+5,born}));for(const k in m.d)m.d[k]=0;m.d.card=o.card||0;
    w.handover();const r=S.hand.rows.find(x=>x.F===F);test(r,w,E('willHTML(__pie.S.hand.rows.find(x=>x.F.human)||__pie.S.hand.rows[0],__pie.S.fam.find(f=>f.human)||__pie.S.fam[0])'),(c,t)=>{if(!c)bad.push(`bad estate (${name}): ${t}`)});done++;w.close();
  }catch(e){errs++;console.log('EXC',name,e.stack.split('\n').slice(0,3).join(' | '))}}
const up=h=>(h.pend||[]).filter(g=>g.from==='Sigrun');
life('last heir, in debt, dies 12 years too soon',{last:1,died:63,due:75,card:9000},(r,w,will,ok)=>{ok(near(r.est,0),`estate ${Math.round(r.est)}, should be 0`);ok(near(r.tax,0),`tax ${Math.round(r.tax)}, should be 0`);ok(/Sigrun is still living/.test(will),'the will does not say why the money is missing');ok(r.m.recv.share===0,'the life story still says it arrived')});
life('child of the giver, two children',{child:1,died:63,due:75,cash:4e5,kids:[30,33]},(r,w,will,ok)=>{const g=up(r.h);ok(near(r.est,4e5),`estate ${Math.round(r.est)}, should be 400000`);ok(g.length===1&&near(g[0].a,5e5),`first child is due ${g.map(x=>Math.round(x.a))}, should be 500000`);ok(g.length===1&&g[0].age===45,`first child gets it at ${g.map(x=>x.age)}, should be 45`);ok(/straight to/.test(will),'the will does not say the children take the share');
  // and it does arrive: live the year the grandparent dies
  w.eval('startNextGen')();const F=r.F,m=F.m,y=__w=>w.eval('year')(F,w.__pie.S.W[w.__pie.S.ch].yrs[0],null);m.age=45;const p0=up(m).length;y();ok(p0===1&&!up(m).length&&near(F.cs.inhGot||0,5e5+r.share),`the share does not arrive at 45 beside the parent's own (got ${Math.round(F.cs.inhGot||0)})`);const mo=(F.moq||[]).find(x=>/Sigrun/.test(x.title||''));ok(!mo||!/nobody's child/.test(mo.line),'a grandparent is mourned as a parent')});
/* v72.23: the gift by letter (taken, declined, brought forward by a first child, the grandparent dying before the year or within seven years) has its own check, tools/seed-check.js */
/* v72.09 seed pot: seed money left to a child who dies first goes to that child's children too (s33), not into the child's estate */
life('seed money: the child dies first',{child:1,died:63,due:75,cash:4e5,kids:[30,33],seed:1},(r,w,will,ok)=>{const g=up(r.h);ok(near(r.est,4e5),`estate ${Math.round(r.est)}, should be 400000 (seed money still on its way counted)`);ok(g.length===2&&near(g.reduce((a,x)=>a+x.a,0),6e5),`first child is due ${g.map(x=>Math.round(x.a))}, should be 500000 and 100000`)});
life('godchild of the giver: it lapses',{died:63,due:75,cash:1e4,kids:[30]},(r,w,will,ok)=>{ok(!up(r.h).length,'the share passed on to a godchild\'s child');ok(/stays in Sigrun/.test(will),'the will does not say it stays in the family')});
life('giver died first: the money arrived',{child:1,died:88,dAge:95,due:90,cash:0,kids:[30]},(r,w,will,ok)=>{ok(near(r.est,1e6),`estate ${Math.round(r.est)}, should be 1000000`);ok(!up(r.h).length,'the same money arrives twice')});
for(const b of bad)console.log('1 x '+b);console.log(`games ${done} / 5 errors ${errs}`);
