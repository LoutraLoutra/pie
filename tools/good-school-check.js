// The house by the good school (prototype/js/36-good-school.js, v72.45). Plays every card and answer on a phone, in three generations, owning and renting. Fails when:
//  - a card is taller than the phone, over 120 words, has a broken word or picture, or names the pattern while it is happening;
//  - moving costs anything but what the card said, staying costs anything, or a home already paid off has the whole sum fall due at once;
//  - paying and missing out is common (over 1 in 5 after a rumour, 1 in 10 otherwise), or can never happen;
//  - moving is right for every child or for none; or going to ask, and knocking for others, does not ease the line, or ends it for good;
//  - a child reaches eleven with no school chosen, the old card and the story both ask, or a computer family or an old save breaks;
//  - the next generation does not start from the line and the talk the last one left, or the pie's gap changes.
// Usage (repo root): node tools/good-school-check.js   (HTML=... for another build). SHOTS=dir saves a picture of every card.
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0,n=0;const seen=new Set(),bad=(k,x)=>{errs++;const s=`ERR ${k} | ${x??''}`;if(!seen.has(s)){seen.add(s);console.log(s)}};
async function gen(b,A,own){const c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',A+' '+e.message));await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));
  const shots=new Set();await p.exposeFunction('__shot',async h=>{if(!SH||shots.has(h))return;shots.add(h);await p.screenshot({path:`${SH}/${A}${own}-${String(shots.size).padStart(2,'0')}.png`})});
  await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async([A,own,SH])=>{const out=[],no=(k,x)=>out.push([k,`generation ${A+1}${own?'':', renting'}: ${x}`]);let n=0,paths=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m),me=F.m.name,L='Bartholomew';S.phase='living';S.lived=A?0:1;
    const kfs=need=>{for(let i=1;i<9999;i++)if(!!lnNeed({fs:i})===!!need)return i};
    const set=(age,o={})=>{S.ch=A*CPA;S.y=1;const m=F.m=JSON.parse(base);m.fs=o.fs||182137;m.hunt=null;m.noJob=0;m.study=0;m.once=null;m.onP=null;m.onN=null;m.nmN=null;m.onLast=0;setJob(m,'office',1);m.age=age;for(const[k]of POTS)m[k]=0;for(const k in m.d)m.d[k]=0;m.cash=o.cash??20000;m.lv={h:50,r:50,p:50,f:50};m.pend=[];m.pt=o.pt?{on:1,name:'Juno',fs:47515,age,lv:{},bond:60,track:'office',lvl:1}:null;m.friend=null;m.home=own?330000:0;m.rent=own?0:9000;m.d.mort=own?(o.mort??60000):0;m.mortEnd=own?(o.end??age+20):null;m.relief=0;
      m.kids=[{name:o.kn||L,fs:kfs(o.need),born:age-(o.kid??9),tie:60,mem:[]}];m.sibs=[];m.sch1='local';m.sch2=null;m.anc=A?[{name:'Clementine',fs:4243,age:84,at:o.dead?20:60,on:'x'}]:[];F.work='steady';F.cs=newCS(m);F.moq=[];F.nm=o.ln?{ln:{k:me,p:'Clementine',act:A-1,in:0,buy:0,said:'fire',set:0,l0:6,reg:regOf(m),...o.ln}}:{};S.nm={...nmFresh(),act:A,...o.town};m.nm={};return m};
    const tick=ms=>new Promise(z=>setTimeout(z,ms)),sum=m=>Object.values(m.lv).reduce((a,b)=>a+b),num=s=>+s.replace(/,/g,'');
    const shot=new Set(),look=async w=>{const M=[...document.querySelectorAll('.fmmo')].at(-1),c=M.querySelector('.mocard'),t=c.innerText,H=w+': '+c.querySelector('h2').textContent;n++;if(SH&&!shot.has(H+t.slice(0,90))){shot.add(H+t.slice(0,90));await tick(300);await __shot(H+t.slice(0,90))}if(c.getBoundingClientRect().height>innerHeight||c.scrollHeight>c.clientHeight+1)no('taller than the phone',H+' '+c.scrollHeight);if(t.split(/\s+/).length>120)no('over 120 words',H);if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on the card',H);if(/\btraps?\b|moloch|stoker|arms race|bidding war/i.test(t))no('the card names what is happening',H);if([...c.querySelectorAll('.fmp p')].some(x=>!x.textContent.trim()))no('an empty line',H);c.querySelectorAll('button').forEach(b=>{if(b.scrollWidth>b.clientWidth+1)no('words run out of a button',H+' '+b.innerText)});return M};
    /* every way through: the three questions are asked two ways, everything else is tried in turn */
    const all=async(id,mk)=>{let path=[];for(let g=0;g<500;g++){const m=mk(),h0=m.home,d0=m.d.mort,r0=m.rent,c0=m.cash;let done=0,k=0,txt='',wide=[],Q=null;const q=LNS[id](F,m);if(!q){no('a scene that is not there',id);return}
        nmPlay(F,q,()=>{}).then(()=>done=1);for(let i=0;i<60&&!done;i++){const M=await look(id),h=M.querySelector('h2').textContent;let O=[...M.querySelectorAll('[data-so]')];txt+=h+'\n'+M.innerText+'\n';
          if(/questions? left/.test(h)){if(!Q){path[k]??=0;wide[k]=2;Q=[[/fire/,/worst/,/reading/],[/lunch/,/yours/,/worst/]][path[k]].slice();k++}const w=Q.shift();O.find(b=>w.test(b.innerText)).click()}
          else{O=O.filter(b=>!/Back to the map/.test(b.innerText));if(O.length>1){path[k]??=0;wide[k]=O.length;O[path[k]].click();k++}else O[0].click()}await tick(done?0:7)}
        if(!done){no('a scene that never ends',id);return}paths++;path.length=k;
        if(id==='line'||id==='again'){const buy=m.nm.ln.buy&&m.nm.l!=='done',up=own?m.home-h0:m.rent-r0,fee=c0-m.cash,priv=m.sch2==='priv';if(!m.sch2)no('no school chosen',txt.slice(-80));
          if(buy){const say=/◕([\d,]+) (?:more|extra|a year)/.exec(txt),f=[...txt.matchAll(/◕([\d,]+) to move/g)].at(-1);if(Math.abs(up-num(say[1]))>1)no('the move costs something else',up+' against '+say[1]);if(Math.abs(fee-num(f[1]))>1)no('moving day costs something else',fee+' against '+f[1]);if(own&&m.d.mort-d0!==up)no('the mortgage and the home rose apart','');
            const q=/About ◕([\d,]+) a month/.exec(txt);if(q&&Math.abs(num(q[1])-mortPay(up,m.mortEnd-m.age)/12)>6)no('the monthly figure is wrong',q[1]);if(Math.abs(up-(own?330000:9000)*CATCHP)>500)no('the price moved',up)}
          else if(up||(!priv&&Math.abs(fee)>1))no('staying cost money',up+' '+fee)}
        if(!Object.values(m.lv).every(Number.isFinite))no('a scene breaks a number',id);
        while(path.length&&path.at(-1)+1>=wide[path.length-1])path.pop();if(!path.length)return;path[path.length-1]++}no('too many ways through',id)};
    const story=(o,said,buy)=>{const m=set(38,o),N=m.nm.ln={k:L,set:0,l0:6,h:4,need:o.need?1:0,q:[],mv:[],L:[6],buy,said};lnDraw(m,N);return m};
    if(!A||A===2)for(const need of[0,1])await all('line',()=>set(38,{need,pt:need}));
    if(!A){for(const o of[{cash:300},{kid:10}])await all('line',()=>set(38,o));
      for(const need of[0,1])for(const buy of[0,1])for(const said of['fire','dk','toast'])for(const fs of[7,1009,1013,5501])await all('letter',()=>story({need,fs,pt:fs===7},said,buy));
      for(const need of[0,1])for(const buy of[0,1])for(const st of[0,1])await all('res',()=>{const m=story({need,kid:16},'dk',buy);m.kids[0].strC=st;return m});
      /* paying and missing out: rare, but real */
      const miss={};for(const said of['fire','dk','toast']){let x=0,l=0;for(let i=0;i<4000;i++){const m=F.m;m.fs=1000+i*7919;const N={l0:6,h:4,buy:1,said,mv:[],L:[6]};lnDraw(m,N);x+=!N.in;l+=N.L.at(-1);if(N.L.some((v,j)=>j&&v>N.L[j-1]))no('the line went back out','')}miss[said]=[+(x/40).toFixed(1),+(l/4000).toFixed(2)]}
      out.miss=miss;if(!(miss.fire[0]>5&&miss.fire[0]<=20&&miss.dk[0]>=2&&miss.dk[0]<=10&&miss.toast[0]<=2))no('the chance of paying and missing out',JSON.stringify(miss));if(!(miss.fire[1]<miss.dk[1]-.2&&miss.dk[1]<miss.toast[1]-.2))no('what people say does not move the line',JSON.stringify(miss));
      /* moving is right for some children and wrong for others */
      const life=(need,buy)=>{let t=0;for(let i=0;i<60;i++){const m=story({need,fs:9000+i*131},'dk',buy);if(buy)catchMove(F);const go=(id)=>{let q=LNS[id](F,m);for(let j=0;q&&j<20;j++)q=q.next()};const f0=sum(m);go('letter');m.age+=6;go('res');t+=sum(m)-f0}return t/60};
      const ok=life(0,0)-life(0,1),nd=life(1,1)-life(1,0);out.right=[ok.toFixed(1),nd.toFixed(1)];if(!(ok>3&&nd>3))no('moving is right for every child, or for none',`staying +${ok.toFixed(1)} for most, moving +${nd.toFixed(1)} with reading`);
      /* the next generation starts where this one ended */
      const roll=(o,t={})=>{set(40);S.nm={...nmFresh(),...t,out:o};S.ch=CPA;const T={...nmTown()};S.ch=0;return T},id=F.id;
      {const f=roll({[id]:{line:5,said:'fire'}}),t=roll({[id]:{line:6,said:'toast'}}),x=roll({});if(!(f.line<=2&&f.say==='fire'))no('the talk is not handed on',JSON.stringify(f));if(!(t.line<6&&t.line>f.line+1&&t.say==='toast'))no('asking does not ease it, or ends it',JSON.stringify(t));if(!(x.line<6&&x.line>=4))no('a town left alone does not creep',JSON.stringify(x))}
      /* somebody always asks, once. The card waits for the story, and asks if it can't */
      {const card=CARDS.find(c=>c.id==='sch2');for(let off=0;off<5;off++)for(const at of[1,2,6,8]){const m=set(30,{kid:at-off});let story=0,crd=0;for(let a=31;a<48;a++){const y=(a-31)%5;if(y===0){m.age=a-1;if(card.due(m)){crd++;m.sch2='local'}}m.age=a;S.y=y;m.onLast=a%2?a:0;const was=m.sch2;window.__audit=1;nmYear(F);delete window.__audit;if(was==null&&m.sch2!=null)story++}if(story+crd!==1)no('the school question came '+(story+crd)+' times',`child ${at-off} at the start`)}
        const B=S.fam.find(f=>!f.human);if(B){const k={name:'Zed',fs:3,born:B.m.age-7};const kk=B.m.kids,s=B.m.sch2;B.m.kids=[k];B.m.sch2=null;if(!card.due(B.m))no('a computer family is never asked','');B.m.kids=kk;B.m.sch2=s}}
      /* a save from before v72.45 */
      {const m=set(38);S.nm={act:0,go:6,bag:1,board:0,cap:0,out:{}};delete m.nm;if(nmDue(F)!=='line')no('an older save has no map','');S.nm.act=0;S.ch=CPA;const T=nmTown();if(!(T.line>=1&&T.line<=6))no('an older save has no line',T.line);S.ch=0}
      if(own){const m=set(50,{mort:0,end:45});catchMove(F);const due=prinOf(m,'mort');if(due>m.d.mort*.12)no('a paid-off home owes the whole sum at once',Math.round(due)+' of '+m.d.mort)}}
    else for(const[o,t]of[[{},{line:2,say:'fire'}],[{ln:{said:'toast'}},{line:5,say:'toast'}],[{dead:1,ln:{k:'Lena',buy:1,in:1,said:'dk'}},{line:1,say:'fire'}],[{ln:{reg:'elsewhere'}},{line:2,say:'fire'}],[{ln:{},cash:300},{line:2,say:'fire'}]])for(const need of[0,1])for(const fs of[182137,...(need?[]:[3,5,11,17,23,31,47,53])].slice(0,SH?1:9))await all('again',()=>set(38,{ln:{},...o,need,fs,town:t}));
    {const g=()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg');drawPie(v,slicePts(F.m),true);return v.querySelector('.gap').outerHTML+v.querySelector('.flk').outerHTML};const m=set(40),a=g();S.nm.line=1;S.nm.say='toast';m.nm.ln={k:L};if(g()!==a)no('the gap in the pie changed','')}
    return{out:[...out],n,paths,miss:out.miss,right:out.right}},[A,own,!!SH]);
  r.out.forEach(x=>bad(...x));n+=r.n;console.log(`generation ${A+1}, ${own?'owning':'renting'}: ${r.paths} ways through`,r.miss?`| missed out, and where the line ended: ${JSON.stringify(r.miss)} | slices: staying +${r.right[0]} for most children, moving +${r.right[1]} for one who needs help reading`:'');await c.close()}
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch();await Promise.all([[0,1],[0,0],[1,1],[1,0],[2,1]].map(([A,o])=>gen(b,A,o)));await b.close();console.log('games',n,'/',n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
