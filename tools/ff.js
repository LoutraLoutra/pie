// Fast-forward: makes a real saved game that stands at a chosen life and age, on the build being tested, in a few seconds.
// The money engine plays the earlier years itself (window.__audit, as in the money audits), so the parents, the pay, the debts and the
// inheritance are real ones; no old save files to keep. Then the start's own set(F,m,H) arranges what its scene needs, and the game saves
// itself the ordinary way. From there everything is the player's path: opened with Continue, on the real screen, with nothing skipped.
module.exports={build};
// from: the localStorage of the leg before, to live on from there; without it, a new family.
async function build(browser,html,st,seed,from){
  for(let t=0;t<12;t++){const c=await browser.newContext(),p=await c.newPage();let err='';p.on('pageerror',e=>err=e.message);
    try{await p.addInitScript(v=>{window.__audit=1;for(const k in v)localStorage.setItem(k,v[k])},{'pie-intro':'1',...from});await p.goto('file://'+html);await p.waitForTimeout(300);
      const r=await p.evaluate(make,{gen:st.gen||1,age:st.age,gens:st.gens||3,seed:seed*100+t,set:st.set?st.set.toString():'',from:!!from});
      if(r.save)return r;if(r.why&&!/^(died|no parent)/.test(r.why))throw new Error(`${st.id}: ${r.why} ${err}`)}finally{await c.close()}}
  throw new Error(st.id+': twelve lives in a row ended before the start')}
// Runs in the page.
async function make({gen,age,gens,seed,set,from}){
  let s=seed;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};Math.random=R;
  const P=window.__pie,q=x=>document.querySelector(x),qa=x=>[...document.querySelectorAll(x)];if(from){if(!loadSave())return{why:'the save from the leg before will not open'};/* each life carries its own luck in the save, so without this all twelve tries would be the same life, and die the same year */for(const f of S.fam)if(f.m&&f.m.rs)f.m.rs=1+Math.floor(R()*2147483645)}else{const su=P.S.su;su.gens=gens;su.depth='full';P.S=P.newGame(su);P.S.phase='deal';P.render();q('#go').click()}
  let F,idle=0;for(let i=0;i<4000;i++){const ph=S.phase;F=S.fam.find(f=>f.human);const m=F.m,g=Math.floor(S.ch/CPA)+1;
    if(ph==='plan'&&S.fam[S.cur]===F){if(g>gen||g===gen&&(!m.alive||m.age>age+20))return{why:'died'};if(g===gen&&m.age>=age)break;if(g===gen&&m.age>18){/* keep them alive and well until the start */m.lv.h=Math.max(m.lv.h,60);m.eol=null;m.doom=false;m.sudden=0}
      const l=q('#live');if(!l)return{why:'no End turn on the plan'};l.click()}
    else if(ph==='end')return{why:'died'};else if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
    else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(false);else if(ph==='pass')P.afterPass();
    else{const b=q('#nx')||q('#ok');if(!b){/* the years can pause for a moment */if(idle++>150)return{why:'stuck in '+ph};await new Promise(z=>setTimeout(z,20));continue}idle=0;b.click()}}
  const m=F.m;if(!m.alive||S.phase!=='plan')return{why:'died'};
  const H={R,
    // nothing else waiting for this meeple: no hunt, illness, caring, debts or earlier big scenes in the way
    clear(){Object.assign(m,{hunt:null,noJob:0,jobTBC:0,study:0,uni:null,onN:[],nmN:[],onLast:0,forced:false,eol:null,doom:false,sudden:0,crg:null,cp:null,homeless:0,rough:0,noPay:0,sickNJ:0,sch2:1});m.lv={...m.lv,h:Math.max(60,m.lv.h),r:Math.max(55,m.lv.r),p:Math.max(50,m.lv.p),f:Math.max(50,m.lv.f)};m.d.card=0;m.d.car=0;if(F.work==='stop'&&m.age<60)F.work='steady';if(!m.track)setJob(m,'office',1)},
    money(cash,idx=0){POTS.forEach(([k])=>{if(k!=='home'&&k!=='shel'){m[k]=0;m.basis[k]=0}});m.cash=cash;m.basis.cash=cash;m.idx=idx;m.basis.idx=idx*.7},
    job(t,l=1){setJob(m,t,l)},
    // a child of the meeple's own, so many years old now
    // every other story as already told, so the one being tested isn't crowded out. more: this is a later leg, so keep what was answered. keep: the story under test
    only(more,keep){H.clear();if(!more){onPals(m);m.once=['trip','hollow','hut','walk','late','key'].map(id=>({id,ans:'yes',a:Math.min(m.age,24),who:onPals(m)[0].n,fs:onPals(m)[0].fs}));m.once[0].k='train';m.once.push({id:'elder',ans:'yes',gone:1,c:'Gran',who:'Gran',a:24});m.onWd=1;m.hf={y:[],chip:1};
        m.nm={w:'done',b:'done',l:'done'};F.nm??={};F.nm.st=1;m.ltG={k:'no',at:m.age-12,aft:1};m.ltO={k:'stay',at:m.age-12,back:m.age-6};m.sch1='local';m.en=null}
      /* a face that isn't due the hat (63), unless the hat is what we came for. The three knocks (53) need a family without a boat story, or the child's boat never comes: a hat face, past the age for buying it */if(!more&&act()===0)while((hlToss(m.fs)==='hat')!==(keep==='ht'||keep==='kk'))m.fs+=2;
      m.sch2='local';m.nm&&Object.assign(m.nm,m.nm.ln?{}:{l:'done'});m.hf&&!m.hf.face&&(m.hf.y=[]);
      const A=act();if(keep!=='hl'&&keep!=='nc'&&!more){F.nc={...(F.nc||{}),coat:1,gone:1,ring:(F.nc||{}).ring||{k:0,by:''}};if(!F.hl||!F.hl.k)F.hl=undefined}if(keep==='hl')F.nc={...(F.nc||{}),coat:0,gone:1,ring:{k:0,by:''}};
      /* the rhyme on the stairs waits for a small child: tell it, unless it is the story being played or the family has another handed-on thing */if(keep!=='rh'&&keep!=='hl'&&keep!=='kk'&&!more&&(!F.hl||!F.hl.k||F.hl.k==='rhyme'))F.hl={k:'rhyme',me:{n:m.name,fs:m.fs},a0:m.age,a:'goat',...(F.hl||{}),d:{...(F.hl||{}).d,['mis'+A]:1,['light'+A]:1,['arm'+A]:1,['end'+A]:1}};if(keep==='rh'&&!more&&A===0)F.hl=undefined;
      F.jr={lid:1,smile:1};if(keep!=='hall')F.hall={k:'hold',A,K:m.age,d:{['spoon'+A]:1,['bo'+A]:1,['eight'+A]:1},y:[],me:{n:m.name,fs:m.fs}};if(keep!=='pot')F.pot={act:9,a:'alone',d:{msg:1,next:1},nm:{}};if(keep!=='ea')F.ea={act:9,d:{}};if(keep!=='kk')F.kk={act:9,d:{},c:{},g:[]};if(keep!=='tb'&&!more)F.tbN=9;F.wt=keep==='wt'?F.wt:{...(F.wt||{}),d:{...(F.wt||{}).d,['sup'+A]:1,['ask'+A]:1}};if(keep!=='su')F.su={act:9,d:{},nm:{}};if(keep!=='rf')F.rf={act:9,d:{}};if(keep!=='us')F.us={act:9,d:{look:1}};if(keep!=='ag')F.ag={act:9,d:{}};if(!more)F.kt=keep==='kt'?undefined:{act:9,k:'shift',kid:{},d:{}};if(keep==='lt'){if(!more){m.ltG=undefined;m.ltO=undefined}F.kk={act:9,d:{},c:{},g:[]}}},
    calmMarkets(){for(const w of S.W){w.type='calm';w.yrs.forEach(y=>{y.idx=.05})}},
    kid(a){const b=m.next;m.next=null;newKid(m,m.age-a);m.next=b;const k=m.kids.at(-1);k.tie=70;return k},
    noKids(){m.kids=[];m.next=null;m.tmp=(m.tmp||[]).filter(t=>t.k!=='kid')},
    partner(yrs=5){if(!(m.pt&&m.pt.on))newPartner(F);m.pt.met=m.age-yrs;m.pt.bond=70;return m.pt},
    // the late parent: how many years ago they died (below nought: still alive)
    parentDied(n){const a=(m.anc||[])[0];if(!a)return null;a.at=m.age-n;if(n<0)a.dead=0;return a},
    did(id,o={}){(m.once??=[]).push({id,a:m.age-10,...id==='trip'?{k:'train'}:{},...o})},pals(){return onPals(m)},
    need(x,why){if(!x)throw new Error('no parent: '+why)}};
  if(set)try{(0,eval)('({'+set+'})').set(F,m,H)}catch(e){return{why:/^no parent/.test(e.message)?e.message:'its set() failed: '+e.message}}
  try{trimPips(F)}catch(e){}F.cs=newCS(m);F.moq=[];F._ra=null;S.y=0;window.__audit=0;/* which event cards could come now (their own rule, and their stage of life) */const cards=CARDS.filter(c=>{try{return c.due?c.due(m):c.st.includes(stage(m.age))&&(!c.ok||c.ok(m,F))}catch(e){return false}}).map(c=>c.id);S.cur=S.fam.indexOf(F);S.phase='plan';saveK=null;autoSave();
  localStorage.removeItem('pie-live');/* or the page opens the game by itself, without the start screen */return{save:{...localStorage},who:m.name,age:m.age,gen,cards}}
