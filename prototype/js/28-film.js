/* PIE game script: the opening film. Functions and plain data only (see the note at the top of the other files).
   Loutra, 16 to 22 Dec: about a minute, from a pale blue dot past the moon, through the clouds to the island, down to number 42, into the kitchen, to the pie on the windowsill, then up and out of the window.
   The last picture is the start screen (23-window.js), so the film settles into it. No words until the steam writes PIE.
   The film itself is film/film.js and film/art.js, about 5 MB, fetched only when it is about to play. It is built in design/intro-film. */
const FILMSTILLS=[2.5,19.6,31,44.9,50.1,60.4,68.2];   // the calm version: seven pictures that fade into each other, for people who switch off motion
/* robots skip the film unless they come to test it (tools/film-check.js) */
const filmCan=()=>!window.__audit&&typeof HTMLCanvasElement!=='undefined'&&(!navigator.webdriver||!!store.get('pie-filmtest',0));
/* When it is due (filmDue in 27-first-steps.js) the film opens the start screen. It never comes between a player and a game under way, except the very first time
   it is there to be seen: after that, someone with a saved game sees it when they start their next one (startNew and #begin). */
function filmOpen(){if(S.phase!=='setup'||S.reg||document.querySelector('.filmo')||!filmCan()||!filmDue()||showSeen().n>0&&store.get('pie-save',null))return;introSeq({ask:1})}
function filmFile(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>no(Error('could not load '+src));document.head.appendChild(s)})}
/* v72.27 (Loutra, iPhone: "not smooth"). Three things made the film jerk on a phone: it drew more dots than a phone needs, it chased the sound's clock, which a phone moves on in steps, and it answered
   any slowness by blurring the picture, even when that couldn't help.
   filmDots: how many canvas dots to a screen dot. A phone's picture has at most 1.3 million, a tablet's 2 million. */
const filmDots=(w,h,dpr,touch)=>Math.min(dpr||1,1920/w,2.5,touch?Math.sqrt((Math.min(w,h)<700?1.3e6:2e6)/(w*h)):9);
/* filmClock: film time runs on the screen's clock and leans towards the sound by at most 6%, too little to see. a = the sound's time, or null when it isn't playing. */
function filmClock(c,t,dt,a,now){t+=dt;c.off=0;if(a==null){c.a=null;return t}if(a!==c.a){c.a=a;c.at=now}const since=(now-c.at)/1000;if(since>.5)return t;const d=a+since-t;c.off=d;return Math.abs(d)<.04?t:t+Math.max(-.06*dt,Math.min(.06*dt,d))}
/* filmPace: every 24 frames, is the picture keeping up? If not, try a slightly softer one, and go back if that didn't help (in Low Power Mode an iPhone shows 30 pictures a second whatever we do).
   If it still stumbles between 30 and 60 a second, draw a steady 30. gap = ms since the last frame. Returns 1 when the size changed. */
const filmPaceNew=()=>({crisp:1,n:0,sum:0,ref:0,from:0,g:0,half:0});
function filmPace(p,gap){if(gap>250||p.half)return 0;p.sum+=gap;if(++p.n<24)return 0;const g=p.sum/p.n;p.n=p.sum=0;
  if(p.from){if(g<p.g*.93)p.from=0;else if(p.crisp>p.from*.7){p.crisp*=.8;return 1}else{p.crisp=p.from;p.from=0;p.ref=g;if(g<31)p.half=1;return 1}}   // a screen shows 60 or 30 a second with nothing between, so one step may not be enough to tell
  if(g<=Math.max(20,p.ref*1.3))return 0;if(p.crisp>.55){p.from=p.crisp;p.g=g;p.crisp*=.8;return 1}p.ref=g;if(g<31)p.half=1;return 0}
/* Shows the film and resolves when it has ended or been skipped. ask: wait for a tap first, because a browser plays no sound before one. */
function introSeq(o={}){if(!filmCan())return Promise.resolve();return new Promise(done=>{
  const calm=RM,quiet=SND.mode!==0,ov=document.createElement('div'),back=document.activeElement;ov.className='filmo';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','The opening film');
  ov.innerHTML=`<canvas aria-hidden="true"></canvas><p class="sr">A film without words. A pale blue dot in the dark. We drift past the moon, until the dot is a turning blue world with the sun rising behind it. Through the clouds there is an island at dawn, and then a tall house with number 42 on its door. The front swings open. A family is busy in the kitchen, a pie cools on the windowsill, a child takes a slice, and Billy the black Labrador snatches it. The steam from the pie writes PIE. Then the window looks out over the island again.</p><button class="filmgo wait${o.ask?'':' ok'}" aria-label="Play the opening film (still loading)"><span aria-hidden="true"></span></button><button class="alt introskip">Skip</button>`;
  const cv=ov.querySelector('canvas'),go=ov.querySelector('.filmgo'),skip=ov.querySelector('.introskip'),au=new Audio('sounds/intro-film.mp3');let g=null,F=null,t=0,on=false,last=0,odd=0,over=false,ready=false,tapped=!o.ask;const pace=filmPaceNew(),clk={},touch=matchMedia('(pointer:coarse)').matches;au.preload='auto';au.muted=quiet||calm;
  store.set('pie-film',filmKey());store.set('pie-intro',1);document.body.classList.add('filming');document.body.appendChild(ov);skip.focus({preventScroll:true});try{SND.stopMusic()}catch(e){}
  const unlock=()=>{if(!au.muted)au.play().then(()=>{if(!on)au.pause()}).catch(()=>{})};if(tapped)unlock();
  const size=()=>{const d=filmDots(innerWidth,innerHeight,devicePixelRatio,touch)*pace.crisp,w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}paint()};
  const paint=()=>{if(F&&!over)F.draw(g,cv.width,cv.height,t)};
  const leave=()=>{if(over)return;over=true;on=false;const fin=t>=(F?F.LEN:99)-.05;removeEventListener('resize',size);document.removeEventListener('keydown',keys,true);document.removeEventListener('visibilitychange',hid);
    if(!fin||calm)au.pause();   // the last chord rings on over the start screen
    const sc=document.querySelector('.hwscene');if(fin&&!calm&&sc&&F){scrollTo(0,0);const r=sc.getBoundingClientRect(),W=innerWidth,H=innerHeight,q=F.fit(W,H),s=r.width/1600/q.z;cv.style.transformOrigin='0 0';cv.style.transform=`translate(${r.left-s*(W/2-q.x*q.z)}px,${r.top-s*(H/2-(q.y+10)*q.z)}px) scale(${s})`;ov.classList.add('settle')}   // the last picture shrinks into place on the start screen
    ov.classList.add('out');skip.remove();go.remove();document.body.classList.remove('filming');const b=document.querySelector('.hwbil');if(b&&fin&&!calm)b.classList.add('hop');
    setTimeout(()=>{ov.remove();cv.width=cv.height=1;if(F)F.unload();window.PIEFILM=null;const n=document.querySelector('.hwscene')||back;if(n&&n.isConnected){if(n.className==='hwscene')n.tabIndex=-1;n.focus({preventScroll:true})}done()},calm?500:fin?1250:350)};
  const keys=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();leave()}else if(e.key==='Tab'){const f=[go,skip].filter(b=>!b.hidden);e.preventDefault();f[(f.indexOf(document.activeElement)+1)%f.length].focus()}else if(!['Enter',' '].includes(e.key))e.stopPropagation()};
  const hid=()=>{if(document.hidden){au.pause()}else if(on){last=performance.now();if(!au.muted&&t<F.LEN)au.play().catch(()=>{})}};
  const tick=n=>{if(!on||over)return;const gap=n-last,dt=Math.max(0,Math.min(.1,gap/1000));last=n;if(filmPace(pace,gap))size();
    t=filmClock(clk,t,dt,!au.paused&&au.readyState>2?au.currentTime:null,n);if(Math.abs(clk.off)>.6&&n-(clk.fix||0)>2000){clk.fix=n;au.currentTime=t}   // far apart, as after a stall: the sound moves, never the picture
    if(t>=F.LEN){t=F.LEN;paint();setTimeout(leave,250);on=false;return}if(!pace.half||(odd=!odd))paint();requestAnimationFrame(tick)};
  const stills=async()=>{for(const s of FILMSTILLS){if(over)return;cv.classList.add('dim');await new Promise(r=>setTimeout(r,380));if(over)return;t=s;paint();cv.classList.remove('dim');await new Promise(r=>setTimeout(r,2400))}leave()};
  const play=()=>{if(on||over)return;if(!ready){tapped=true;go.classList.add('ok');unlock();return}   // tapped while it loads: it starts by itself
    go.hidden=true;skip.focus({preventScroll:true});on=true;last=performance.now();if(calm){stills();return}if(!au.muted){au.currentTime=0;au.play().catch(()=>{})}requestAnimationFrame(tick)};
  ov.seek=s=>{t=s;if(!au.muted)au.currentTime=s;paint()};   // for the check
  skip.onclick=leave;go.onclick=play;document.addEventListener('keydown',keys,true);document.addEventListener('visibilitychange',hid);addEventListener('resize',size);
  const late=setTimeout(()=>{if(!F)leave()},30000);   // no film is better than a stuck screen
  (async()=>{try{await filmFile('film/film.js');await filmFile('film/art.js');F=window.PIEFILM;F.OPT.labels=false;{const su={...S.su,...store.get('pie-lastsu',{})};F.OPT.mugs=Math.max(1,(su.humans||[]).length);F.OPT.gens=su.gens}await F.load();if(over){F.unload();return}ready=true;g=cv.getContext('2d');clearTimeout(late);size();ov.classList.add('ready');go.classList.remove('wait');go.setAttribute('aria-label','Play the opening film');if(tapped)play();else go.focus({preventScroll:true})}catch(e){console.warn('film:',e.message);clearTimeout(late);leave()}})();
})}
