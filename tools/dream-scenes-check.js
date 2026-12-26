// Dream scenes (prototype/js/66-dream-scenes.js): a dream's own two scenes, and the move to the country. A real page on a phone. Fails when:
//  - the move costs anything but what the plan said: the sale, the new home, the fees, the mortgage, the rent, and pay (a partner's too), going and coming back;
//  - a scene comes when it shouldn't, comes twice, doesn't make the dream come true there and then, or an ordinary "A dream come true" card follows it;
//  - a scene has a choice or money in it, says who wrote the line anywhere but the tooltip, is over 90 words, taller than the phone, or broken.
// Usage (repo root): node tools/dream-scenes-check.js   (HTML=... for another build, SHOTS=folder to keep pictures)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{if(SH)await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,70)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms));let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.gens=3;S.firstAll=1;
    const set=(age,o={})=>{S.ch=0;const m=F.m=JSON.parse(base);Object.assign(m,{age,hunt:null,noJob:0,study:0,studying:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,homeless:0,crg:null,cp:null,pt:null,kids:[],moments:{},reg:o.reg||'kiln',ctry:null,dsS:null,mfix:null,dr:[{id:'country',at:null,gone:0,...(o.hd?{hd:{n:'Odile',o:'Odile',a:20}}:{})}]});
      m.lv={h:60,r:60,p:60,f:60};setJob(m,'office',2);POTS.forEach(([k])=>{m[k]=0;m.basis[k]=0});m.d.card=m.d.car=m.d.mort=0;addA(m,'cash',o.cash??40000);F.work='steady';F.fnd=null;F.dec={};
      if(o.home){addA(m,'home',o.home);m.homeType=o.type||'family';m.d.mort=o.mort||0;m.mortEnd=age+20;m.rent=0;if(o.fix)m.mfix={r:.05,to:age+3,len:5}}else{m.home=0;m.homeType=null;m.rent=Math.round(rent0(m)*RP(m))}
      if(o.pt){newPartner(F);m.pt.on=true;m.pt.noJob=0;m.pt.off=0}F.cs=newCS(m);F.moq=[];S.y=1;return m};
    const num=(t,re)=>{const x=t.match(re);return x?+x[1].replace(/[,km]/g,'')*(/k/.test(x[1])?1e3:/m/.test(x[1])?1e6:1):null},worth=m=>POTS.reduce((t,[k])=>t+(m[k]||0),0)-m.d.mort-m.d.card,near=(a,b,e=2)=>Math.abs(a-b)<=(Math.abs(b)>=1e6?5001:Math.abs(b)>=1e5?501:e)/* the plan rounds from 100,000 up */,pay=m=>wage(m)+ptGross(m,m.age);
    /* ---- the move ---- */
    for(const reg of['kiln','bright','hollow','salt'])for(const age of[24,34,58])for(const pt of[0,1])for(const h of[{},{home:528000,mort:400000,type:'family'},{home:528000,mort:400000,fix:1},{home:320000,mort:0,type:'starter'},{home:200000,mort:150000,cash:9000},{home:180000,mort:170000,cash:200}]){
      const w=`${reg} ${age} ${pt?'couple':'alone'} ${JSON.stringify(h)}`,m=set(age,{reg,pt,...h});n++;const w0=pay(m),pw=pt?m.pt.w:0;
      const go=(v,tag)=>{const O=ctOpt(F,m).filter(o=>o[1]===v);if(O.length!==1)return no('the plan does not offer it',w+' '+tag);const t=O[0][3];if(/undefined|NaN|Infinity/.test(O[0].join()))no('broken words on the plan',w+' '+t);
        const a=worth(m),own=/buy there for/.test(t),fee=own?num(t,/stamp duty: ◕([\d,.]*\d[km]?)/):null,mo=num(t,/ to ◕([\d,.]*\d[km]?)\./),v1=num(t,/buy there for ◕([\d,.]*\d[km]?)/),old=m.home,k=m.d.mort,p0=pay(m),dp=num(t,/Pay (?:between you, )?before tax: [+−]◕([\d,.]*\d[km]?)/),rn=num(t,/^Rent ◕([\d,.]*\d[km]?)/);
        ctApply(F,{ctry:v});const d=worth(m)-a;
        if(own){if(!near(d,-fee))no('the move costs something else',`${w} ${tag}: ${Math.round(d)}, said ${fee}`);if(!near(m.home,v1))no('another price for the home',w);if(mo!=null&&!near(m.d.mort,mo))no('another mortgage',`${w} ${tag}: ${m.d.mort}, said ${mo}`);if(m.d.mort>m.home*.7501)no('a mortgage no bank would give',w);if(m.d.card>1)no('the move went on the card',w+' '+tag)}
        else if(old>0){if(m.home>0||m.d.mort>1)no('still owns the old home',w);if(!near(d,-sellCost(old),3)&&old-k-sellCost(old)>0)no('selling up costs something else',`${w} ${tag}: ${Math.round(d)}`);if(!near(m.rent,rent0(m)*RP(m)))no('rent from the wrong place',w)}
        else{if(!near(d,-2500))no('the movers cost something else',`${w}: ${d}`);if(!near(m.rent,rn))no('another rent',`${w}: ${m.rent}, said ${rn}`)}
        if(dp!=null&&!near(Math.abs(pay(m)-p0),dp))no('another pay',`${w} ${tag}: ${pay(m)-p0}, said ${dp}`);if(dp==null&&!near(pay(m),p0))no('pay moves without a word',w+' '+tag)};
      go('go','there');if(regOf(m)!=='hollow'||!ctIn(m))no('not in the country',w);if(ctOffer(m)[0]!=='back')no('no way back',w);m.age++;const e=F.cs.ev.length;go('back','back');m.age--;if(ctIn(m)||F.cs.ev.length!==e+1)no('moving back goes unsaid',w);
      if(reg!=='hollow'){if(regOf(m)!==reg)no('back to the wrong place',w);if(!near(pay(m),w0)||pt&&!near(m.pt.w,pw))no('pay does not come back',w)}}
    /* any other way of leaving counts as leaving, and a plain move takes a partner's pay along */
    {const m=set(34,{pt:1});const w=m.pt.w;ctApply(F,{ctry:'go'});moveTo(F,'gild');if(ctIn(m))no('left by the plan, and still in the country','');if(!near(m.pt.w,w*REG.gild.p/REG.kiln.p))no('a partner\'s pay stays behind',m.pt.w)}
    /* ---- the scenes ---- */
    const play=async(w,pr)=>{let on=1,all='',k=0;pr.then(()=>on=0);
      for(let i=0;i<200&&on;i++){await tick(4);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').innerText.replace(/\n/g,' ');n++;k++;all+=t+'\n';
        if(M.querySelectorAll('[data-so]').length!==1)no('a choice in a dream scene',`${w}: ${H}`);if(/◕|undefined|NaN|null|\[object/.test(c.innerHTML))no('money, or something broken, on a card',`${w}: ${H}`);if(/Hopkins|Windhover/i.test(t))no('the poet is named outside the tooltip',w);if(/hiding/.test(t)&&!/Hopkins/.test(c.querySelector('.tip').dataset.tip))no('nobody can find out whose line it is',w);
        if(t.split(/\s+/).length>90)no('too many words',`${w}: ${H}`);if(c.scrollHeight>innerHeight)no('taller than the phone',`${w}: ${H} ${c.scrollHeight}`);if(SH){await tick(300);await snap(w+' '+H)}M.querySelector('.go').click()}
      if(on)no('a scene never ends',w);return{t:all,k}};
    const due=()=>(dsDue(F)||[])[0]||null,sum=m=>JSON.stringify([POTS.map(([k])=>m[k]||0),m.d]);
    for(const pt of[0,1])for(const hd of[0,1])for(const reg of['kiln','hollow']){const w=`true ${pt?'couple':'alone'} ${hd?'handed on':'own'} ${reg}`,m=set(34,{pt,hd,reg});ctApply(F,{ctry:'go'});if(due())no('it comes on moving day',w);m.age=35;if(due()!=='country'){no('it never comes',w);continue}
      const s=sum(m),lv={...m.lv},{t,k}=await play(w,dsYear(F));if(k!==3)no('not three beats',w);if(m.dr[0].at!==35)no('the dream is not met there and then',w);if(sum(m)!==s)no('money moves',w);if(hd!==+/Odile/.test(t))no('whose dream was it',w);if(due())no('it comes twice',w);F.moq=[];checkDreams(F);if((F.moq||[]).length)no('a card follows the scene',w);m.age=40;if(due())no('it comes twice',w)}
    for(const pt of[0,1])for(const hd of[0,1]){const w=`never ${pt?'couple':'alone'} ${hd?'handed on':'own'}`,m=set(69,{pt,hd});checkDreams(F);if(due())no('too early',w);m.age=70;checkDreams(F);if(!m.dr[0].gone)no('the dream never closes',w);m.age=72;if(due()!=='countryNo'){no('it never comes',w);continue}const s=sum(m),lv=JSON.stringify(m.lv),{t,k}=await play(w,dsYear(F));if(k!==4)no('not four beats',w);if(sum(m)!==s||JSON.stringify(m.lv)!==lv)no('something moves',w);if(hd!==+/Odile/.test(t))no('whose dream was it',w);if(due())no('it comes twice',w);if(!/roundabout/.test(drHTML(m)))no('the letter forgets the roundabout',w)}
    const q=(w,f)=>{f();if(due())no('it comes when it should not',w+': '+due())},there=()=>{const m=set(34);ctApply(F,{ctry:'go'});m.age=35;return m};
    q('moved back',()=>{const m=there();ctApply(F,{ctry:'back'})});q('homeless',()=>{there().homeless=1});q('after a bankruptcy',()=>{there().bkAge=33});q('another scene this year',()=>{there().onLast=35});q('somebody who did go once',()=>{const m=there();ctApply(F,{ctry:'back'});m.age=72;m.dr[0].gone=1});q('another dream',()=>{set(72).dr=[{id:'boat',at:null,gone:1}]});
    /* in the audits and for a computer family the dream is met without a scene */
    {const m=there();window.__audit=1;if(dsYear(F))no('the audits get a scene','');checkDreams(F);window.__audit=0;if(!m.dr[0].at)no('the audits never meet it','')}
    for(const id in DSS)if(!dsWhen[id])no('a scene with no time to come',id);for(const id in DR)if(DR[id].sc&&!DSS[id])no('a dream waits for a scene it has not got',id);
    return{out,n}},!!SH);
  const g={};r.out.forEach(([k,x])=>{(g[k]??=[]).push(x)});for(const k in g)bad(k,`${g[k].length} times, e.g. ${[...new Set(g[k])].slice(0,4).join('  //  ')}`);await b.close();console.log('games',r.n,'/',r.n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
