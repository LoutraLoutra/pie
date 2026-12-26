// Setting-off check (v71.56): the recipe card round-trips, the same card gives the same life whatever the
// browser's own dice do, chosen loves and dreads come back in the story, and no love or region runs away with
// the score in a quick sample (the full sweep waits for a milestone and Loutra's go).
// Usage: node tools/setoff-check.js [games per sample, default 3]
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=+process.argv[2]||3,agg={};let errs=0,games=0,total=0;const bad=(k,ex)=>{agg[k]=agg[k]||{n:0,ex};agg[k].n++};
function page(rs){const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Math.random=mb(rs);let tt=1.8e12;w.Date.now=()=>(tt+=1000);w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}});return dom.window}
// plays one game from a card with a fixed bot; returns a fingerprint and what the story said
function play(code,rs,botSeed,G){total++;const w=page(rs),P=w.__pie,ev=s=>w.eval(s);const so=ev(`readRecipe(${JSON.stringify(code)})`);if(!so){bad('card did not read back',code);return null}
 ev(`S.su.humans=['You'];S.su.bots=['sam'];S.su.same=true;S.su.depth='full';soToSu(readRecipe(${JSON.stringify(code)}),S.su);S.su.gens=${G};S.su.endless=false;S=newGame(S.su);S.phase='deal';S.cur=0;render()`);
 const txt=[],dealTxt=w.document.querySelector('#plan')?w.document.querySelector('#plan').textContent:w.document.body.textContent;w.document.querySelector('#go').click();const R=mb(botSeed),q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)];
 try{for(let i=0;i<6000;i++){const S=P.S,ph=S.phase,F=S.fam[S.cur];if(ph==='end'){games++;break}
  if(ph==='card'){const b=qa('[data-c]');b[Math.floor(R()*b.length)].click()}
  else if(ph==='plan'){for(const k in F.plan)F.plan[k]=Math.floor(R()*5)*10;if(F.human)F.wk.f=2+Math.floor(R()*3);const o=qa('[data-dk]');for(let j=0;j<3&&o.length;j++){const b=o[Math.floor(R()*o.length)];if(b.isConnected)b.click()}if(F.human)txt.push(w.document.body.textContent);const lv=q('#live');lv&&lv.click()}
  else if(ph==='recap'){if(S.fam[S.cur]&&S.fam[S.cur].human)txt.push(w.document.body.textContent);const b=q('#nx');b&&b.click()}else if(ph==='crash')P.crashChoice(R()<.3);else if(ph==='free')P.freeChoice(R()<.5);else if(ph==='pass')P.afterPass();
  else{const b=q('#nx')||q('#ok');if(b)b.click();else{bad('stuck phase',ph);break}}}}catch(e){errs++;console.log('EXC',e.stack.split('\n').slice(0,3).join(' | '))}
 const H=P.S.fam.find(f=>f.human),m=H.gens&&H.gens[0]?H.gens[0]:null;
 return{fp:require('crypto').createHash('sha1').update(JSON.stringify(P.S.fam.map(f=>f.gens))).digest('hex').slice(0,12),score:+ev('famScore?famScore(S.fam.find(f=>f.human)):0')||0,dealTxt,txt:txt.join('\n'),love:ev('LOVES[S.su.so&&SOLOVE[S.su.so.love]].l'),hob:ev('LOVES[SOLOVE[S.su.so.love]].hob'),dread:ev('LOVES[SOLOVE[S.su.so.dread]].l'),w,ev}}
// 1. round trip, on one page
{const w=page(7),ev=s=>w.eval(s);const r=ev(`(()=>{let bad=[];for(let i=0;i<3000;i++){const so=randomSO({gens:1,pull:'real',diff:'normal',mode:'Balanced'});const c=recipeCode(so),b=readRecipe(c);if(!b||SOF.some(([k])=>b[k]!==so[k])||b.luck!==so.luck){bad.push(c);if(bad.length>3)break}}return JSON.stringify({bad,luckN:soLuckN(),ex:recipeCode(randomSO({}))})})()`);const o=JSON.parse(r);
 console.log('recipe example:',o.ex,'| worlds per meeple:',o.luckN);o.bad.forEach(c=>bad('card does not round-trip',c));if(o.luckN<10000)bad('too few worlds per meeple',o.luckN);
 if(ev(`readRecipe('Apple · Apple · Apple · Apple · Apple · Zzz · 01')`)!==null)bad('a nonsense card was accepted','Zzz');
 // the three curated letters are valid cards that read back to the start their letter describes
 JSON.parse(ev(`JSON.stringify(SOCUR.map(c=>{const so=soCurSO(c),b=readRecipe(recipeCode(so)),P=soDrPool();return{t:c.t,ok:!!b&&b.name===NAMES.indexOf(c.name)&&SOREG[b.reg]===c.reg&&SOLOVE[b.love]===c.love&&P[b.d1]===c.dr[0]&&P[b.d2]===c.dr[1]&&drOk([c.dr[0]],c.dr[1])}}))`)).forEach(o=>{if(!o.ok)bad('curated letter is not a valid card',o.t)});
 // the card shown on the deal screen is the card the game was built from
 const c=ev(`(()=>{const so=randomSO({gens:1,pull:'real',diff:'normal',mode:'Balanced'});S.su.humans=['You'];S.su.bots=[];S.su.same=true;soToSu(so,S.su);S=newGame(S.su);S.phase='deal';render();return recipeCode(so)+'|'+curRecipe()+'|'+(document.querySelector('.recipe')?1:0)})()`).split('|');
 if(c[0]!==c[1])bad('deal screen shows a different card',c.join(' vs '));if(c[2]!=='1')bad('no recipe card on the deal screen','')}
// 2. same card, same life (different browser dice), and 3. callbacks
const codes=[];{const w=page(11);for(let g=0;g<N;g++)codes.push(w.eval(`recipeCode(randomSO({gens:1,pull:'real',diff:'${['normal','easy','hard'][g%3]}',mode:'Balanced'}))`))}
const byLove={},byReg={};
codes.forEach((code,g)=>{const a=play(code,100+g,900+g,1),b=play(code,500+g,900+g,1);if(!a||!b)return;
 if(a.fp!==b.fp)bad('same card, different life',code+' '+a.fp+' vs '+b.fp);
 const lv=a.love.toLowerCase(),dr=a.dread.toLowerCase();if(!a.dealTxt.toLowerCase().includes('loves '+lv))bad('love not shown when meeting the meeple',code);if(!a.dealTxt.toLowerCase().includes('dreads '+dr))bad('dread not shown when meeting the meeple',code);
 if(!a.txt.includes('Time for '+a.hob)&&!/would love it|Loves the work/.test(a.txt))bad('love never comes back in play',code);
 const k=a.love;(byLove[k]=byLove[k]||[]).push(a.score);const rg=a.ev('VOICE[SOREG[S.su.so.reg]]');(byReg[rg]=byReg[rg]||[]).push(a.score);a.w.close();b.w.close()});
// 4. no best pick (quick sample; information only below 8 games per pick)
const avg=x=>x.reduce((s,v)=>s+v,0)/x.length,rep=(n,o)=>Object.entries(o).map(([k,v])=>`${k} ${avg(v).toFixed(1)} (${v.length})`).join(', ');
console.log('score by love:',rep('love',byLove));console.log('score by region:',rep('reg',byReg));
// 5. the moments themselves: walk them by tapping, count taps and words, and check an heir's own setting-off
(async()=>{const w=page(21),d=w.document;let taps=0,maxW=0,maxT='';const tapper=setInterval(()=>{const mo=d.querySelector('.mo.somo:not(.out)');if(!mo)return;const t=mo.querySelector('h2').textContent+' '+(mo.querySelector('.moline,.fmp')||mo).textContent,n=t.split(/\s+/).length;if(n>maxW){maxW=n;maxT=t}
 const b=[...mo.querySelectorAll('[data-so]')],k=b.find(x=>x.dataset.so==='go')||b.find(x=>!['more','all'].includes(x.dataset.so));if(k&&!mo.classList.contains('swap')){taps++;k.dispatchEvent(new w.Event('click'))}},5);
 try{w.eval("soRepeat=()=>false");const su=await w.eval("setOff(S.su)");if(!su.so)bad('first setting off made no card','');if(taps>29)bad('first setting off takes too many taps',taps)/* v72.94: half of all families say the rhyme on the stairs at five (7, one a stair, which Loutra loved on 25 Dec) instead of the toast at nine; v72.32: 9 picks, then the pie at seven (2), big school (5) and the winter (3), which Loutra asked for on 23 Dec; v72.53: the supper question at twelve (1), approved on 24 Dec; v72.93: the Midwinter toast at nine (3), which Loutra asked for on 25 Dec */;if(maxW>55)/* the rhyme's last stair shows all six lines, five of them already read */bad('a moment has too many words',maxW+': '+maxT);console.log('first game: taps',taps,'most words',maxW);
  taps=0;w.eval("soRepeat=()=>true");await w.eval("setOff(S.su)");if(taps>2)bad('a repeat player cannot set off in two taps',taps);console.log('repeat game: taps',taps);
  taps=0;const r=await w.eval("(async()=>{const su=S.su;su.humans=['You'];su.bots=[];S=newGame(su);const h=deal(77,true,null,S.fam[0].m);h.lv={h:50,r:50,p:45,f:45};const before=JSON.stringify([h.love,h.str]);await soHeir(h,S.fam[0].m);return JSON.stringify({before,love:h.love,dread:h.dread,str:h.str,dr:h.dr.length,ok:!!(LOVES[h.love]&&LOVES[h.dread]&&h.love!==h.dread)})})()");const o=JSON.parse(r);
  if(!o.ok)bad('heir setting off did not set love and dread',r);if(o.dr<3)bad('heir has fewer than three dreams',r);console.log('heir: taps',taps,r)}catch(e){errs++;console.log('EXC moments',e.stack.split('\n').slice(0,3).join(' | '))}
 clearInterval(tapper);w.close();
 console.log('games',games,'/',total,'errors',errs);for(const k in agg)console.log(agg[k].n,'x',k,'| e.g.',agg[k].ex);process.exit(0)})()
