// Film check: the opening film plays in the game and settles into the start screen, at laptop and iPhone sizes.
//  1. A new player gets a button to tap, a Skip button from the first moment, and the film after one tap.
//  2. Its last picture lies exactly on the start screen's window, and the start screen is usable afterwards.
//  3. Skip works, the pie on the sill plays it again, and reloading the page doesn't.
//  4. With motion switched off it shows still pictures instead. If its files can't load, the game still opens.
//  5. A returning player sees it for their next three games (FRESH in js/27-first-steps.js), and it never comes before a saved game twice.
//  6. From space a solid cloud hides the town, and it stays hidden until we break through underneath (Loutra, 22 Dec, twice).
//  7. Nobody in the crowd appears twice in one picture, nobody is a head without a body, and every start screen picture loads.
// Usage: node tools/film-check.js   (HTML=/path/to/index.html to check another build, SHOTS=dir to keep pictures)
const {chromium,devices}=require('playwright'),path=require('path'),fs=require('fs'),http=require('http');
const HTML=path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),SHOTS=process.env.SHOTS;
// served over http, as in real life: a freshly started browser can lose localStorage on a file:// reload
const DIR=path.dirname(HTML),TYPE={html:'text/html',js:'text/javascript',webp:'image/webp',mp3:'audio/mpeg'};let URL0='';
const srv=http.createServer((q,r)=>{const f=path.join(DIR,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f.startsWith(DIR)?f:DIR,(e,d)=>{const h={'content-type':TYPE[f.split('.').pop()]||'application/octet-stream','accept-ranges':'bytes'},g=!e&&/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(g){const z=g[2]?+g[2]+1:d.length;r.writeHead(206,{...h,'content-range':`bytes ${g[1]}-${z-1}/${d.length}`,'content-length':z-g[1]});return r.end(d.subarray(+g[1],z))}r.writeHead(e?404:200,h);r.end(e?'':d)})});
const bad=[];let done=0,errs=0;const fail=m=>{bad.push(m);console.log('  ✗ '+m)};
const SIZES=[['laptop',{viewport:{width:1280,height:720}}],['iPhone',{...devices['iPhone 13']}]];
const open=async(b,opts,o={})=>{const c=await b.newContext(opts);await c.addInitScript(x=>{localStorage.setItem('pie-filmtest','1');for(const k in x)if(!localStorage.getItem('seeded'))localStorage.setItem(k,JSON.stringify(x[k]));localStorage.setItem('seeded','1')},o.has||{});if(o.block)await c.route('**/film/*.js',r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('  page error: '+e.message)});await p.goto(URL0+path.basename(HTML));return p};
const shot=(p,n)=>SHOTS?p.screenshot({path:path.join(SHOTS,n+'.jpg'),type:'jpeg',quality:85}):null;
const gone=(p,ms)=>p.waitForSelector('.filmo',{state:'detached',timeout:ms}).then(()=>true,()=>false);

async function whole(b,name,opts){const p=await open(b,opts);
  if(!await p.waitForSelector('.filmo .introskip',{timeout:4000}).catch(()=>0))return fail(name+': no film for a new player');
  if(!await p.waitForSelector('.filmgo:not([hidden]):not(.wait)',{timeout:20000}).catch(()=>0))return fail(name+': the film never became ready');
  for(const s of['.filmgo','.introskip']){const r=await p.locator(s).boundingBox();if(r.width<44||r.height<44)fail(`${name}: ${s} is under 44 px`)}
  await shot(p,name+'-1-tap');await p.click('.filmgo');await p.waitForTimeout(500);if(await p.isVisible('.filmgo'))fail(name+': the play button stays over the film');
  // every picture, a few times a second: no twins and no floating heads
  const r=await p.evaluate(()=>{const F=window.PIEFILM,c=document.createElement('canvas'),g=c.getContext('2d'),twins=[],heads=[],tall=innerHeight>innerWidth;c.width=tall?60:160;c.height=tall?127:90;let most=0;
    for(let t=1;t<12.2;t+=.2){F.depth.cast=[];F.depth.log=[];F.draw(g,c.width,c.height,F.filmAt(t));const n={},melt=t>6.5&&t<7.3||t>11.8;F.depth.cast.forEach(k=>n[k]=(n[k]||0)+1);most=Math.max(most,Object.keys(n).length);for(const k in n)if(n[k]>(melt?2:1))twins.push(t.toFixed(1)+' s, passer-by '+k);
      const L=F.depth.log;L.forEach((o,i)=>{if(o.k!=='person')return;const near=L.slice(i+1).filter(q=>q.list===o.list&&(q.k==='house'||q.k==='car')&&Math.abs(q.x-o.x)<(q.w+o.w)/2),see=u=>!near.some(q=>Math.abs(o.x-q.x)<q.w*.4&&o.y-u*o.h>q.y-q.h*(q.k==='car'?.6:.8)&&o.y-u*o.h<q.y);if(see(.78)&&[.1,.25,.4].every(u=>!see(u)))heads.push(t.toFixed(1)+' s at '+Math.round(o.x)+','+Math.round(o.y))})}
    F.depth.cast=F.depth.log=null;
    // once the great cloud faces us the middle of the world is nothing but cloud, and around the hand-over the whole picture is
    const holes=[],spots=[];for(let t=F.SEAM-5.5;t<F.SEAM-.4;t+=.2){F.draw(g,c.width,c.height,t);const w=Math.round(c.width*.12),d=g.getImageData((c.width-w)/2|0,(c.height-w)/2|0,w,w).data;for(let i=0;i<d.length;i+=4)if(Math.min(d[i],d[i+1],d[i+2])<150){spots.push(t.toFixed(1)+' s');break}}
    for(let t=F.SEAM-.1;t<=F.SEAM+.4;t+=.1){F.draw(g,c.width,c.height,t);const d=g.getImageData(0,0,c.width,c.height).data;let low=255;for(let i=0;i<d.length;i+=4)low=Math.min(low,d[i],d[i+1],d[i+2]);if(low<150)holes.push(t.toFixed(1)+' s ('+low+')')}return{twins,heads,most,spots,holes}});
  if(r.spots.length)fail(`${name}: the cloud over the town has a hole, seen from space (${r.spots.slice(0,3).join('; ')})`);if(r.holes.length)fail(`${name}: the clouds let the picture through (${r.holes.slice(0,3).join('; ')})`);
  if(r.twins.length)fail(`${name}: the same passer-by twice in one picture (${r.twins.slice(0,3).join('; ')})`);if(r.heads.length)fail(`${name}: a head with its body hidden (${r.heads.slice(0,3).join('; ')})`);if(r.most<60)fail(`${name}: the crowd is only ${r.most} strong`);
  await p.evaluate(()=>document.querySelector('.filmo').seek(window.PIEFILM.LEN-.8));await p.waitForTimeout(500);await shot(p,name+'-2-last');
  await p.waitForSelector('.filmo.settle',{timeout:6000}).catch(()=>fail(name+': the film does not settle into the start screen'));
  // where the last picture is heading, against the window it should cover
  const d=await p.evaluate(()=>{const c=document.querySelector('.filmo.settle canvas');if(!c)return null;const s=document.querySelector('.hwscene').getBoundingClientRect(),q=window.PIEFILM.fit(innerWidth,innerHeight),m=new DOMMatrix(c.style.transform);return[m.e+m.a*(innerWidth/2-800*q.z)-s.left,m.f+m.a*(innerHeight/2-460*q.z)-s.top,1600*q.z*m.a-s.width].map(Math.round)});
  if(!d||d.some(v=>Math.abs(v)>3))fail(`${name}: the last picture misses the start screen by ${d} px`);
  if(!await gone(p,4000))fail(name+': the film stays on the page');await p.waitForTimeout(1200);await shot(p,name+'-4-start');
  const im=await p.evaluate(()=>Promise.all([...document.querySelectorAll('.hwsvg image')].map(i=>new Promise(k=>{const x=new Image();x.onload=()=>k(0);x.onerror=()=>k(i.getAttribute('href'));x.src=i.getAttribute('href')}))).then(a=>a.filter(Boolean)));if(im.length)fail(name+': start screen pictures missing: '+im);
  if(!await p.evaluate(()=>{const b=document.querySelector('#newfam'),r=b.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===b}))fail(name+': the Register of Births cannot be pressed after the film');
  // not again on a reload, but whenever the pie is tapped
  await p.reload();await p.waitForSelector('.hw');await p.waitForTimeout(500);if(await p.$('.filmo'))fail(name+': the film plays again on a reload '+await p.evaluate(()=>localStorage.getItem('pie-film')+filmKey()));
  await p.click('#hwpie');if(!await p.waitForSelector('.filmo.ready',{timeout:20000}).catch(()=>0))fail(name+': the pie does not play the film');if(await p.isVisible('.filmgo'))fail(name+': asks for a second tap after the pie');
  await p.click('.introskip');if(!await gone(p,1500))fail(name+': Skip does not end the film');if(!await p.isVisible('.hw'))fail(name+': no start screen after Skip');done++;await p.context().close()}
async function calm(b){const p=await open(b,{viewport:{width:1280,height:720},reducedMotion:'reduce'});await p.click('.filmgo',{timeout:20000}).catch(()=>fail('calm: no button'));await p.waitForTimeout(900);await shot(p,'calm-1');
  const a=await p.evaluate(()=>document.querySelector('.filmo canvas').toDataURL().length);await p.waitForTimeout(500);const c=await p.evaluate(()=>document.querySelector('.filmo canvas').toDataURL().length);if(a!==c)fail('calm: the picture moves');if(!await gone(p,30000))fail('calm: it never ends');done++}
async function broken(b){const p=await open(b,{viewport:{width:1280,height:720}},{block:1});if(!await gone(p,4000))fail('missing files: the film blocks the game');if(!await p.isVisible('#newfam'))fail('missing files: no start screen');done++}
async function early(b){const p=await open(b,{viewport:{width:1280,height:720}});await p.click('.introskip',{timeout:4000}).catch(()=>fail('early: no Skip'));if(!await gone(p,1500))fail('early: Skip does not work before the film has loaded');done++}

// who sees it: a returning player for their next three games, then nobody; someone in the middle of a game only the first time
const SAVE={t:1.7e12,name:'Wren',reg:'kiln',age:33,act:1,gens:3};
async function who(b,name,has,want){const p=await open(b,{viewport:{width:900,height:600}},{has});await p.waitForSelector('.hw');await p.waitForTimeout(500);const got=!!await p.$('.filmo');if(got!==want)fail(`${name}: ${got?'sees':'does not see'} the film`);
  const due=await p.evaluate(()=>filmDue());if(!want&&has.due!=null&&due!==has.due)fail(`${name}: the film should ${has.due?'':'not '}wait for their next game`);done++;await p.context().close()}

(async()=>{await new Promise(k=>srv.listen(0,'127.0.0.1',k));URL0=`http://127.0.0.1:${srv.address().port}/`;const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});
  await Promise.all([whole(b,...SIZES[0]),whole(b,...SIZES[1]),calm(b),broken(b),early(b)]);const old={'pie-intro':1,'pie-plays':9};
  await Promise.all([who(b,'a returning player',old,true),who(b,'a returning player on their third game',{...old,'pie-show':{id:'opening',n:2}},true),who(b,'a returning player after three games',{...old,'pie-show':{id:'opening',n:3},due:false},false),
    who(b,'a player with a saved game, first time',{...old,'pie-save':SAVE},true),who(b,'a player with a saved game who has seen it',{...old,'pie-save':SAVE,'pie-show':{id:'opening',n:1},'pie-film':'opening:0',due:true},false)]);srv.close();await b.close();
  console.log(`games ${done} / 10 errors ${errs}`);bad.forEach(m=>console.log('1 x '+m));process.exit(bad.length||errs||done<10?1:0)})();
