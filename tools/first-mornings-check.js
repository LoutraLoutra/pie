// First mornings check (v72.32): the childhood scenes and the first morning in prototype/js/31-first-mornings.js.
// Plays the scenes with every slice a birthday child can take, on a phone and a laptop. Fails when:
//  - a card is taller than a phone screen, or a word runs out of its button;
//  - a face or shirt has no colour (a negative seed once drew Mum all black), or a pie has anything but six slices;
//  - a classmate has the meeple's own name, or the slice taken at seven is not the one the game then uses;
//  - the first morning has no name box or start button, runs off the side with the longest name and dreams, or a later game skips the birthday table.
// Usage (repo root): node tools/first-mornings-check.js   (HTML=... for another build)
const {chromium,devices}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;console.log(`ERR ${k} | ${x??''}`)};
const PICKS=['s','h','r','p','c','f','all','secret'];
async function scenes(b,ctx,tag){const c=await b.newContext({...ctx,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',tag+' '+e.message));await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  for(const[i,k]of PICKS.entries()){const r=await p.evaluate(async([k,i])=>{const out=[],so={...randomSO({}),reg:i%7,luck:1000+i*4099,name:NAMES.indexOf(i%2?'Juno':'Bea'),look:i};
      const look=()=>{const m=document.querySelector('.fmmo'),c=m.querySelector('.mocard'),t=m.innerText,h=m.querySelector('h2').textContent;
        if(c.getBoundingClientRect().height>innerHeight)out.push(['taller than the screen',h+' '+Math.round(c.getBoundingClientRect().height)+' of '+innerHeight]);
        m.querySelectorAll('button').forEach(b=>{if(b.scrollWidth>b.clientWidth+1)out.push(['words run out of a button',b.innerText]);if(b.getBoundingClientRect().height<44)out.push(['too small to tap',b.innerText])});
        if(/undefined|NaN/.test(m.innerHTML))out.push(['something in the picture has no colour or place',h]);
        m.querySelectorAll('svg svg[viewBox="0 0 200 200"]').forEach(s=>{if(s.querySelectorAll('g').length!==6)out.push(['a pie without six slices',h])});
        if(/Hold them/.test(h)&&[...m.querySelectorAll('.fmb button')].some(b=>b.innerText.trim()===NAMES[so.name]))out.push(['a classmate has the same name as the meeple',NAMES[so.name]]);return h};
      const drive=async(pr,ch)=>{let on=1;pr.then(()=>on=0);for(let j=0;j<40&&on;j++){await new Promise(z=>setTimeout(z,15));const m=document.querySelector('.fmmo');if(!m)continue;const h=look();const q=ch(h,m)||m.querySelector('.go')||m.querySelector('[data-so]');q.click()}if(on)out.push(['a scene never ends',document.querySelector('.fmmo h2').textContent])};
      await drive(soMomSeven(so),(h,m)=>m.querySelector('.go')||m.querySelector(`[data-so="${k}"]`));if(fmTook(so)!==k)out.push(['the slice taken is not the one kept',k+' '+fmTook(so)]);
      let kid=0;await drive(soMomBig(so),(h,m)=>/Hold them/.test(h)&&kid<3?m.querySelector(`[data-so="k${kid++}"]`):null);await drive(soMomWinter(so),()=>null);await drive(soMomCoat(so),(h,m)=>m.querySelector(`[data-so="o${i%2}"]`));if(so.coat!==1-i%2)out.push(["the answer at twelve is not kept",so.coat]);return out},[k,i]);
    for(const x of r)bad(x[0],`${tag}, ${k}: ${x[1]}`);n++}
  // the first morning, with the longest name and dreams, then a second game on the same settings
  const m=await p.evaluate(async()=>{const o={},P=soDrPool(),L=P.map((d,i)=>[DR[d].t.length,i]).sort((a,b)=>b[0]-a[0]),so={...randomSO({}),d1:L[0][1],d2:L[1][1],name:NAMES.map((x,i)=>[x.length,i]).sort((a,b)=>b[0]-a[0])[0][1]};
    soMoments=async s=>{Object.assign(s,so);s.care=SOCARE.indexOf('Family First')};soMomCase=async()=>{};choiceMo=async()=>'1';soRepeat=()=>false;await startNew();
    o.ph=S.phase;o.mode=S.mode;o.go=document.querySelector('#go')?.checkVisibility();o.name=document.querySelector('[data-nm]')?.value===S.fam.find(f=>f.human).m.name;o.table=!!document.querySelector('.ftw');o.off=document.querySelector('.fmm').scrollWidth>document.querySelector('.fmm').clientWidth+1||document.documentElement.scrollWidth>screen.width+1;o.bad=/undefined|NaN/.test(document.querySelector('.fmm').innerHTML);o.words=document.querySelector('.fmm').innerText.split(/\s+/).length;
    document.querySelector('#go').click();o.start=S.phase!=='deal';soRepeat=()=>true;await startNew();o.table2=!!document.querySelector('.ftw');return o});
  if(m.ph!=='deal'||!m.go||!m.name||m.table||m.off||m.bad||!m.start)bad('the first morning is not right',tag+' '+JSON.stringify(m));if(m.mode!=='Family First')bad('the slice taken at seven is not used',tag+' '+m.mode);if(!m.table2)bad('a later game skips the birthday table',tag);if(m.words>150)bad('the first morning says too much',m.words);console.log(tag,'morning words',m.words);await c.close()}
(async()=>{const b=await chromium.launch();await Promise.all([scenes(b,devices['iPhone 13'],'phone'),scenes(b,{viewport:{width:1280,height:800}},'laptop')]);await b.close();console.log('games',n,'/',PICKS.length*2,'errors',errs);process.exitCode=errs||n<PICKS.length*2?1:0})();
