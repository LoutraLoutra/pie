/* PIE game script: the window on Hearthmere (start screen).
   All game files share one global scope. Files 00-21 hold only functions and plain data, so their order does not matter;
   99-boot.js holds every statement that runs while the page loads, and must load last. */

/* v71.66 (Loutra 21 Dec, option A): the start menu is a view from inside the kitchen, past the pie on the windowsill, out over the island.
   Far = the world's rules: saved games are lit houses in their region, the Register of Births starts a family, the Bakehouse Bank sets
   changing times, Commons Hall holds every rule on one page, boats in the harbour are the other timelines, Mira's lamp switches her on or off.
   Near = your own things on the sill: candles (game length), mugs (players), the radio (sound), Billy, the pie (the story again).
   Letters on the sill (a friend's start) appear once the setting-off phase provides seedLetters(). */

/* v71.88 (Loutra, iPhone): region names in the window are HTML text with a readable minimum size, not SVG text that shrinks with the scene (about 5 px on a phone). */
/* The island: seven regions keyed as in REG, drawn in a 1200x690 scene. isleSVG() is shared with the setting-off phase (region moment). */
const ISLE={
salt:{d:'M170 470q20-110 150-160l70 40l-40 120z',f:'#c4b37a',lx:205,ly:430,hx:272,hy:398},
hollow:{d:'M320 310q90-50 200-60l20 90l-160 40z',f:'#9cc77a',lx:350,ly:318,hx:432,hy:300},
spark:{d:'M520 250q130-10 230 20l-40 100l-170-30z',f:'#b6d68e',lx:640,ly:350,hx:603,hy:306},
long:{d:'M750 270q140 30 200 120l-110 40l-120-60z',f:'#8fbf74',lx:860,ly:395,hx:890,hy:352},
kiln:{d:'M380 390l160-40l170 30l-10 90l-330 0z',f:'#a3cb80',lx:430,ly:452,hx:585,hy:420},
gild:{d:'M700 410l140 20l90 40h-240z',f:'#c9d993',lx:768,ly:450,hx:800,hy:440},
bright:{d:'M900 400q60 40 70 70h-120z',f:'#d8c89a',lx:872,ly:494,hx:912,hy:452}};
function isleSVG(o={}){return`<path d="M130 470q30-150 200-200q120-40 260-30q170-10 300 40q170 60 170 190z" fill="#a9cf86"/>${Object.entries(ISLE).map(([k,r])=>`<path class="isr" data-reg="${k}" d="${r.d}" fill="${r.f}"${o.hl===k?' stroke="#ffd65a" stroke-width="5"':''}><title>${VOICE[k]}</title></path>`).join('')}${o.labels===false?'':Object.entries(ISLE).map(([k,r])=>`<text x="${r.lx}" y="${r.ly}" font-size="14" font-weight="600" fill="#2f3d14" font-family="Fredoka,Nunito,sans-serif">${VOICE[k]}</text>`).join('')}`}
const wHouse=(x,y,roof)=>`<g><circle cx="${x}" cy="${y}" r="34" fill="#ffe28a" opacity=".5" class="hwglow"/><ellipse cx="${x+1}" cy="${y+13}" rx="21" ry="4" fill="#3a4a20" opacity=".35"/><rect x="${x-15}" y="${y-10}" width="30" height="23" rx="1" fill="#fff0d0"/><path d="M${x-21} ${y-8}l21-17l21 17z" fill="${roof}"/><rect x="${x-10}" y="${y-5}" width="9" height="9" rx="1" fill="#ffc928"/><rect x="${x+2}" y="${y-3}" width="8" height="16" rx="1" fill="${roof}"/></g>`;
/* Billy on the kitchen floor, looking up at the pie. The drawing faces right, so it is turned round, and the B on his tag turned back. */
const windowBilly=()=>`<svg viewBox="952 556 240 132" width="100%" height="100%" aria-hidden="true"><ellipse cx="1072" cy="681" rx="104" ry="7" fill="#000" opacity=".16"/><g transform="translate(1192 556) scale(-1 1)">${billySide({w:240}).replace('<path d="M61.35 ','<path transform="matrix(-1 0 0 1 124.6 0)" d="M61.35 ')}</g></svg>`;
/* v72.06: the view and the things on the sill are the opening film's last picture (design/intro-film), so the film settles into this screen.
   A thing's place is given as in the film: 1600 units across, standing on x, y. */
const WBOX={mug0:[-24,-56,54,64],mug1:[-24,-56,54,64],mug2:[-24,-56,54,64],mug3:[-24,-56,54,64],letters:[-92,-58,190,74],candles:[-78,-128,156,144],radio:[-66,-84,132,92],flame:[-26,-44,52,52]};
const wItem=(k,x,y,z)=>{const b=WBOX[k],f=v=>+(v*.75).toFixed(1);return`<image href="film/start/${k}.webp" x="${f(x+b[0]*z)}" y="${(f(y+b[1]*z)+7.5).toFixed(1)}" width="${f(b[2]*z)}" height="${f(b[3]*z)}"/>`};
function windowSVG(sv,ov){const H=[];if(sv)H.push(wHouse(ISLE[sv.reg]?.hx??ISLE.kiln.hx,ISLE[sv.reg]?.hy??ISLE.kiln.hy,'#3f6fb0'));if(ov){const r=ISLE[ov.reg]||ISLE.hollow,same=sv&&(sv.reg||'kiln')===(ov.reg||'hollow');H.push(wHouse(r.hx+(same?44:0),r.hy+(same?-8:0),'#5a8a3a'))}
const su={...S.su,...store.get('pie-lastsu',{})},n=Math.max(1,(su.humans||[]).length);   // as last chosen, also after a reload
return`<svg viewBox="0 0 1200 690" class="hwsvg" role="img" aria-label="From inside the kitchen, looking out of the window over the island of Hearthmere, with the pie on the windowsill">
<rect width="1200" height="690" fill="#efd9b0"/><image href="film/start/window.webp" width="1200" height="690"/>
<g>${miraOn()?'<circle cx="411" cy="447" r="24" fill="#ffe28a" opacity=".45" class="hwglow"/>':''}<ellipse cx="412" cy="459" rx="15" ry="3" fill="#3a4a20" opacity=".3"/><rect x="400" y="440" width="22" height="19" rx="1" fill="#f6e6c8"/><path d="M395 442l16-13l16 13z" fill="#7a5a96"/><rect x="406" y="445" width="10" height="9" rx="1" fill="${miraOn()?'#ffd65a':'#7d8a94'}"/></g>
${H.join('')}
${typeof seedLetters==='function'?wItem('letters',520,744,1):''}
${Array.from({length:Math.min(4,n)},(_,i)=>wItem('mug'+i,244+i*54,746,1.5)).join('')}
${wItem('candles',1066,742,1.05)}
${wItem('radio',1282,744,1.12)}
</svg>`}
/* v72.27 (Loutra, iPhone): the flames and Billy, the only things that move, lie over the picture as small pieces of their own. Inside it, a phone had to paint the whole view again for every flicker, sixty times a second. */
function windowLive(){const su={...S.su,...store.get('pie-lastsu',{})},one=su.gens===3?0:1,b=WBOX.flame,z=1.05,pc=(v,n)=>(v/n*100).toFixed(2)+'%';
return`<div class="hwlive" aria-hidden="true">${[-44,0,44].map((x,i)=>one&&i!==1?'':`<img class="hwflame" alt="" src="film/start/flame.webp" style="left:${pc((1066+x*z+b[0]*z)*.75,1200)};top:${pc((742-86*z+b[1]*z)*.75+7.5,690)};width:${pc(b[2]*z*.75,1200)};animation-delay:-${i*.37}s">`).join('')}<div class="hwbil">${windowBilly()}</div></div>`}
/* Spots: [id, x, y, label, primary]. x and y are in the 1200x690 scene. Primary spots keep their place on a phone; the rest line up on the sill below. */
function windowSpots(sv,ov,last){const first=!sv&&!last&&store.get('pie-plays',0)===0,S0=[];
if(sv){const r=ISLE[sv.reg]||ISLE.kiln;S0.push(['cont',r.hx,r.hy,`${esc(sv.name)}'s ${sv.gens===3?'family':'life'} · age ${sv.age}`,1,`Continue ${esc(sv.name)}'s ${sv.gens===3?'family':'life'}: ${sv.gens===3?`generation ${sv.act} of 3, `:''}age ${sv.age}, saved ${new Date(sv.t).toLocaleString([], {weekday:'short',hour:'2-digit',minute:'2-digit'})}${sv.cloud?' to your account':''}`,r.hx,r.hy-44])}
if(ov){const r=ISLE[ov.reg]||ISLE.hollow,same=sv&&(sv.reg||'kiln')===(ov.reg||'hollow');S0.push(['contold',r.hx+(same?44:0),r.hy+(same?-8:0),`${esc(ov.name)} · age ${ov.age}`,1,`Go back to ${esc(ov.name)}'s ${ov.gens===3?'family':'life'}, your earlier game: age ${ov.age}`,r.hx+(same?44:0),r.hy+(same?-8:0)-44])}
S0.push(['newfam',497,392,first?'Begin at the Register of Births':'The Register of Births',1,first?'Begin: choose where your meeple\'s story starts':'Start a new family'+(last?', or the same start as last time':''),497,480]);
S0.push(['hwbank',670,397,'The Bakehouse Bank',0,'Changing times: how much harder life gets for each new generation',680,438],['openreg',805,355,'Commons Hall',0,'All the rules of play, on one page',793,404],['hwmira',411,449,'Mira\'s lamp',0,`Mira, the money adviser: ${miraOn()?'on':'off'}`,336,452],['hwboats',1015,500,'Other timelines',0,'Other versions of the same meeple, living beside you',1030,470]);
S0.push(['hwmugs',204,542,'Mugs: who\'s playing',0,'How many people take turns on this device',208,616],['hwpie',600,540,'The pie: the story again',0,'Watch the story of Hearthmere again',600,616],['hwcand',800,520,'Candles: how long',0,'Game length: one life, three generations, or more',790,616],['hwradio',962,535,'Radio',0,'Sound: '+(typeof SND!=='undefined'?SND.LBL[SND.mode]:''),948,616],['hwbilly',1072,617,'Billy: is he home?',0,'Will a dog like Billy turn up in this game?',868,640]);
if(typeof seedLetters==='function')S0.push(['hwletters',390,552,'Letters: a friend\'s start',0,'Play the same start as a friend, or one picked for a good challenge',402,616]);
return{first,spots:S0}}
function windowHTML(){const sl=store.get('pie-save',null),sv=CLOUD.meta&&(!sl||CLOUD.meta.t>sl.t+1000)?{...CLOUD.meta,cloud:1}:sl,ol=store.get('pie-save-old',null),ov0=CLOUD.old&&(!ol||CLOUD.old.t>ol.t+1000)?{...CLOUD.old,cloud:1}:ol,ov=ov0&&sv&&ov0.rs!==sv.rs?ov0:null,last=store.get('pie-lastsu',null);S.tl??=titleLL();
const{first,spots}=windowSpots(sv,ov,last);
return`<div class="hw notip${first?' first':''}"><div class="hwscene">${windowSVG(sv,ov)}${windowLive()}<div class="hwregs" aria-hidden="true">${Object.entries(ISLE).map(([k,r])=>`<span class="hwr" style="left:${(r.lx/12).toFixed(2)}%;top:${((r.ly-5)/6.9).toFixed(2)}%">${VOICE[k]}</span>`).join('')}</div>${[1,0].map(P=>`<div class="${P?'hwmap':'hwsill'}">${spots.filter(x=>!!x[4]===!!P).map(([id,x,y,l,p,t,lx,ly])=>`<button class="hws${p?' pri':''}${id==='newfam'&&(first||!sv)?' glow':''}" id="${id}" style="left:${(x/12).toFixed(2)}%;top:${(y/6.9).toFixed(2)}%" title="${t}" aria-label="${t}"><span class="lab">${l}</span></button><label class="hwl${p?' pri':''}" for="${id}" style="left:${(lx/12).toFixed(2)}%;top:${(ly/6.9).toFixed(2)}%">${l}</label>`).join('')}</div>`).join('')}</div>
<p class="lline hwline">${S.tl}</p>
<p class="hwfoot"><button class="lnk" id="openreg2">All settings on one page</button> · <button class="lnk" id="pastesv">Paste a save</button></p>
<small class="mut hwfoot" id="cloudst">${CLOUD.st==='on'?(CLOUD.meta?'':'Your account has no saved game yet.'):CLOUD.st?'Saves to your account can\'t be reached here, so only games played on this device show. To move a game, use Copy my save on the other device, then Paste a save here.':'Checking your account for a saved game…'}</small>
${sv?'<small class="mut hwfoot">Your game saves itself at the start and end of every turn. A lit window is a game you can go back to.</small>':''}</div>`}
const lastSu=()=>{const l=store.get('pie-lastsu',null);if(l)Object.assign(S.su,l);return S.su},keepSu=()=>store.set('pie-lastsu',JSON.parse(JSON.stringify(S.su)));
const WCANDLES=()=>[{k:'1',l:'One candle: one life',s:'About 15 minutes.'},{k:'3',l:'Three candles: a family',s:'Three generations, each inheriting from the last.',lock:has('gens')?'':'Opens after your first game.'},{k:'e',l:'Candles that never go out',s:'The family carries on for as long as you like.',lock:has('gens')?'':'Opens after your first game.'}];
async function windowSpot(id){const su=lastSu(),again=()=>renderPlan();
if(id==='newfam'){const last=store.get('pie-lastsu',null);if(!last){startNew();return}const k=await choiceMo({art:SUART.cradle,title:'The Register of Births',line:'The clerk opens the big book at a clean page.',cur:'new',opts:[{k:'new',l:'A new family',s:'Choose where the story begins.'},{k:'same',l:'The same start as last time',s:suWords(last)},{k:'x',l:'Not yet',s:'Back to the window.'}]});if(k==='new')startNew();else if(k==='same'){Object.assign(S.su,last);S=newGame(S.su);billyLuck();S.phase='deal';S.cur=0;render()}return}
if(id==='hwbank'){const k=await choiceMo({art:SUART.window,title:'The Bakehouse Bank',line:'"Every generation finds the world a little different."<br>How much harder will it get for each new generation? The first life is the same on every setting.',cur:su.pull||'real',opts:[{k:'gentle',l:'Gentle',s:'Small changes from one generation to the next.'},{k:'real',l:'Real-world',s:'Homes, jobs and pensions harder to come by, as they have been.'},{k:'harsh',l:'Harsh',s:'Much harder, with storms and strikes more often.'}].map(o=>has('gens')?o:{...o,lock:'Opens after your first game, with three generations.'}).concat([{k:'x',l:'Back to the window',s:''}])});if(k!=='x'){su.pull=k;keepSu()}again();return}
if(id==='hwmira'){const k=await choiceMo({title:'Mira\'s lamp',line:'Mira, the money adviser, drops by at big money moments with one question at a time.<br>You can change this any time in ⚙ Settings.',cur:miraOn()?'on':'off',opts:[{k:'on',l:'Lamp lit: Mira is on',s:'She helps at big money moments.'},{k:'off',l:'Lamp out: Mira is off',s:'Every choice comes from your plan alone.'}]});setMira(k==='on');again();return}
if(id==='hwboats'){for(;;){const k=await choiceMo({title:'Other timelines',line:'Boats in the harbour: other versions of the same meeple, making different kinds of choices. Tap one to add it or take it away.',cur:'done',opts:Object.entries(BOTS).map(([b,x])=>({k:b,l:(su.bots.includes(b)?'⛵ ':'')+x.n+(su.bots.includes(b)?': sailing':': in port'),s:x.d})).concat([{k:'done',l:'Done',s:''}])});if(k==='done')break;su.bots=su.bots.includes(k)?su.bots.filter(b=>b!==k):su.bots.concat(k)}keepSu();again();return}
if(id==='hwmugs'){const k=await choiceMo({title:'Mugs on the sill',line:'How many people take turns on this device? You pass it round each turn. Names can be changed in Commons Hall.',cur:String(su.humans.length),opts:[1,2,3,4].map(n=>({k:String(n),l:n===1?'Just me':n+' of us',s:n===1?'One family, yours.':n+' families, one each.'}))});const n=+k;su.humans=Array.from({length:n},(_,i)=>su.humans[i]||'');keepSu();again();return}
if(id==='hwcand'){const g=await choiceMo({art:SUART.cake,title:'How many candles?',line:'One candle for one life.<br>Three for a family, passed from parent to child.',cur:su.endless?'e':String(su.gens||1),opts:WCANDLES()});su.gens=g==='1'?1:3;su.endless=g==='e';keepSu();again();return}
if(id==='hwradio'){const k=await choiceMo({title:'The radio',line:'Sound for the game. Muted plays with captions, for classrooms.',cur:String(SND.mode),opts:SND.LBL.map((l,i)=>({k:String(i),l,s:['Sound and music','Sound effects only','Muted, with captions'][i]||''}))});SND.setMode(+k);again();return}
if(id==='hwbilly'){const k=await choiceMo({title:'Is Billy home?',line:'A dog like Billy can turn up in a meeple\'s life, now and then.',cur:su.billy?'1':'',opts:[{k:'',l:'As usual',s:'Left to chance.'},{k:'1',l:'Always offered',s:'A dog is offered in every life. Games set this way are marked as custom in the run records.'}]});su.billy=k?1:0;keepSu();again();return}
if(id==='hwpie'){await introSeq();store.set('pie-guide',1);again();return}
if(id==='hwletters'&&typeof seedLetters==='function'){await seedLetters();return}}
/* v72.27: drawn again only when something in it has changed. The answer from the player's account comes a second or two after opening, and used to throw the picture away and draw the same one again,
   so it blinked and a tap at that moment was lost. Only the line about the account is swapped. */
function windowShow(el){const h=windowHTML(),rx=/(id="cloudst">)([^<]*)/,k=h.replace(rx,'$1'),c=el.querySelector('#cloudst');
if(c&&el.__win===k){const t=document.createElement('i');t.innerHTML=(rx.exec(h)||[])[2]||'';c.textContent=t.textContent;el.querySelectorAll('.hws:disabled').forEach(b=>b.disabled=false);setTimeout(filmOpen,0);return}
el.__win=k;el.innerHTML=h;bindWindow(el)}
function bindWindow(el){bindTitle(el);setTimeout(filmOpen,0);const nf=el.querySelector('#newfam');if(nf)nf.onclick=()=>windowSpot('newfam');
el.querySelectorAll('.hws').forEach(b=>{if(!['cont','contold','newfam','openreg'].includes(b.id))b.onclick=()=>windowSpot(b.id)});
const o2=el.querySelector('#openreg2');if(o2)o2.onclick=()=>{lastSu();S.reg=true;renderPlan()}}
