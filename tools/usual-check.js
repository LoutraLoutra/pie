// The usual (prototype/js/68-the-usual.js): how a treat stops being one. A real page on a phone. Fails when:
//  - the treats come to more than the lifestyle extras the engine took, or a treat put back doesn't cut the year's costs by exactly what the button said, once, for good, and never below nothing;
//  - any other answer moves money (the coffee machine costs what it says);
//  - it comes to somebody whose spending never grew, in a tight year, on top of two big scenes, twice, in an audit or to a computer family;
//  - a card is over 90 words, taller than the phone, broken, or tells the player off for liking things.
// Usage (repo root): node tools/usual-check.js   (HTML=... for another build, SHOTS=folder to keep pictures, TXT=file for the words)
require('./at-stake-probe');const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SH=process.env.SHOTS;
let errs=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
(async()=>{if(SH)fs.mkdirSync(SH,{recursive:true});const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));let sn=0;
  await p.exposeFunction('snap',async h=>{await p.screenshot({path:path.join(SH,`${String(sn++).padStart(3,'0')}-${h.replace(/\W+/g,'_').slice(0,70)}.png`)})});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async SH=>{const out=[],no=(k,x)=>out.push([k,x??'']),tick=ms=>new Promise(z=>setTimeout(z,ms)),seen=new Set(),txt=[];let n=0;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m);S.phase='living';S.lived=0;S.gens=3;S.firstAll=1;
    const set=(g,age,life,U,o={})=>{S.ch=g*CPA;const m=F.m=JSON.parse(base);Object.assign(m,{hunt:null,noJob:0,study:0,onN:[],nmN:[],onLast:0,forced:false,pend:[],eol:null,sch2:1,hf:null,en:null,homeless:0,age,pt:null,friend:null,kids:[],pet:null,sibs:[],orphan:!g?false:true,moments:{},once:[],us:undefined});
      m.lv={h:60,r:60,p:60,f:60};setJob(m,'office',o.lvl||3);for(const k in m.d)m.d[k]=0;m.cash=o.cash??20000;m.life=life;F.life=o.plan||'grow';F.work='steady';F.us=U?{act:g,a0:24,l0:200,w0:wage(m)*.45,lo:{n:'Lorna',fs:37121},d:{first:24},...U}:undefined;F.moq=[];F.cs=newCS(m);S.y=1;return m};
    const play=async(w,pr,picks=[])=>{let on=1,all='';const left=picks.slice();pr.then(()=>on=0);
      for(let i=0;i<400&&on;i++){await tick(4);const M=[...document.querySelectorAll('.mo:not(.out):not(.swap)')].at(-1);if(!M||!on)continue;const c=M.querySelector('.mocard'),t=c.innerText,H=c.querySelector('h2').textContent,L=[...M.querySelectorAll('.fmdl')];n++;all+='## '+H+'\n'+t+'\n';
        const words=[...c.querySelectorAll('.fmp p')].map(x=>x.innerText).join(' ').split(/\s+/).length;if(words>90)no('too many words',`${w}: ${H} ${words}`);if(c.scrollHeight>innerHeight)no('taller than the phone',`${w}: ${H} ${c.scrollHeight}`);
        if(/undefined|NaN|null|\[object/.test(c.innerHTML))no('something broken on a card',w+': '+H+' '+c.innerHTML.match(/[^]{0,60}(undefined|NaN|null|\[object)[^]{0,20}/)[0]);if(/treadmill|hedonic|waste|silly|should have|foolish|greedy|lesson|afford to lose/i.test(t))no('a card tells the player off',`${w}: ${H}`);
        const key=H+t;if(!seen.has(key)){seen.add(key);txt.push('## '+w+' | '+t);if(SH){await tick(420);await snap(w+' '+H)}}
        if(L.length){const T=L.map(x=>x.querySelector('span').firstChild.textContent),j=T.findIndex(x=>x.startsWith(left[0]));if(j<0)no('an answer was never offered',`${w}: ${left[0]} in ${T}`);left.shift();L[Math.max(0,j)].click()}else M.querySelector('.go').click()}
      if(on)no('a scene never ends',w);if(left.length)no('no question came',`${w}: ${left}`);return all};
    const worth=m=>POTS.reduce((s,[k])=>s+(m[k]||0),0)-Object.values(m.d).reduce((s,v)=>s+v,0),run=async(w,id,picks)=>{const d=tuDue(F);if(d!==id){no('the wrong scene is due',`${w}: ${d} not ${id}`);return''}const N=F.m.onN.length,t=await play(w,tuYear(F),picks);if(F.m.onN.length!==N+(id==='look'?1:0))no('counted wrongly as a big scene',w);if(tuDue(F))no('due again the same year',w);return t};
    const coins=(t,k)=>+((t.match(new RegExp(`${k}\\s*\\n?[^\\n◕]*◕([\\d,]+) a month`))||[])[1]||'0').replace(/,/g,''),NM={bun:'The bun',taxi:'The taxi',food:'The curry'};
    /* the sum: never more than the engine took */
    for(let l=2500;l<=60000;l+=130){const m=set(0,37,l,{}),o=tuOf(m),s=Object.keys(o).reduce((a,k)=>a+o[k]*TUP[k]*12,0);if(s>l)no('the treats come to more than the extras',`${l}: ${s}`);for(const k in o)if(o[k]<3||!(tuSave(o,k)>0))no('a treat with nothing to put back',`${l} ${k} ${o[k]}`)}
    /* the quiet cards, three lives */
    for(const g of[0,1,2]){set(g,24,0,null,{lvl:1});await run('first '+g,'first');for(const l of[1300,2600,5200,16000]){set(g,30,l,{});await run('known '+l,'known')}set(g,36,0,{},{plan:'hold'});await run('kept '+g,'kept')}
    /* every answer, small and large extras, both plans, with and without the machine; then the years after, with the engine's own year() */
    const wy={idx:.04,bond:.01,cash:0,infl:0,debt:0,star:0,hype:0,hy:1,flat:0,home:0,stock:0};
    for(const life of[2600,5200,16000])for(const plan of['grow','hold'])for(const mach of[0,1])for(const k of['bun','taxi','food','none']){const w=`look ${life} ${plan} ${mach?'machine ':''}${k}`,m=set(0,37,life,{d:{first:24,known:30}},{plan}),A=worth(m),c0=costs(m),t=await run(w,'look',[mach?'Get the':'Put one',NM[k]||'None']);if(!t)continue;
      if(Math.abs(A-worth(m)-(mach?900:0))>.5)no('money moves that no button mentioned',`${w}: ${A-worth(m)}`);const s=k==='none'?0:coins(t,NM[k])*12;if(k!=='none'&&!s)no('no price on the answer',w);if(Math.abs(c0-costs(m)-s)>.5)no('costs don\'t fall by what the button said',`${w}: ${c0-costs(m)} not ${s}`);
      /* the same life with nothing put back, side by side */
      const keep=JSON.stringify(m),two=on=>{F.m=JSON.parse(keep);F.cs=newCS(F.m);if(!on){F.m.life+=s;F.m.us=undefined}const L=[];for(let i=0;i<4;i++){year(F,wy,{});L.push(F.m.life)}return L},a=two(1),z=two(0);
      a.forEach((v,i)=>{const d=z[i]-v;if(v<0||d<-.5||d>s+.5||life>=5200&&plan==='grow'&&i===0&&Math.abs(d-s)>s*.3)no('the saving doesn\'t last, or is counted twice',`${w} year ${i+1}: ${Math.round(d)} of ${s}`)});
      const M=F.m=JSON.parse(keep);F.cs=newCS(M);M.age=39;M.onLast=0;M.cash=20000;if(k==='none'){if(tuDue(F))no('something comes back when nothing was put back',w)}else{const y=await run(w+' year','year');if(!y.includes(C(s)+' in a year'))no('the year adds up to something else',w);if(tuLetter(M).length!==1)no('no line in the letter',w);M.age=41;M.onLast=0;if(tuDue(F))no('a second year card',w)}}
    /* who gets it */
    const q=(w,f)=>{f();if(tuDue(F))no('it comes when it should not',w+': '+tuDue(F))},K={d:{first:24,known:30}};
    q('spending never grew',()=>set(0,37,0,K));q('living simply at 26',()=>{set(0,26,0,{})});q('card debt',()=>set(0,37,5000,K).d.card=2000);q('an empty jar',()=>set(0,37,5000,K,{cash:100}));q('crowded',()=>set(0,37,5000,K).onN=[36,35]);q('out of work',()=>set(0,37,5000,K).noJob=1);q('pay no better',()=>{const m=set(0,37,5000,K);F.us.w0=wage(m)});q('trimmed since',()=>{const m=set(0,39,3000,{d:{first:24,known:30,look:37}},{plan:'trim'});m.us={p:'bun',s:700,a:37}});
    q('told in an earlier life',()=>set(1,24,0,{act:0,d:{first:24,look:37}}));set(1,24,0,{act:0});if(tuDue(F)!=='first')no('a life it never fitted uses it up','');
    window.__audit=1;set(0,37,5000,K);if(tuYear(F))no('the audits are asked','');window.__audit=0;const B=S.fam.find(f=>!f.human);if(B&&tuYear(B))no('a computer family is asked','');
    return{out,n,txt:txt.join('\n')}},!!SH);
  if(process.env.TXT)fs.writeFileSync(process.env.TXT,r.txt);
  const g={};r.out.forEach(([k,x])=>{(g[k]??=[]).push(x)});for(const k in g)bad(k,`${g[k].length} times, e.g. ${[...new Set(g[k])].slice(0,4).join('  //  ')}`);await b.close();console.log('games',r.n,'/',r.n,'errors',errs);process.exitCode=errs?1:0})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
