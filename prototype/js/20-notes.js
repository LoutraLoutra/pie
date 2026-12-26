/* v71.07 (Loutra): the playtester notebook. Jot notes during a run without sending anything; send them all at the end.
   Notes live in localStorage 'pie-notes' (text and stamps). Save snapshots live apart in 'pie-notes-saves', one per turn,
   so a full storage can only ever cost old snapshots, never the words. Nothing leaves the device until "Send all". */
const NOTE_KEEP=12;/* full save snapshots kept on the device (the newest turns with a note) */
function notesAll(){return store.get('pie-notes',[])}
function noteSaves(){return store.get('pie-notes-saves',{})}
function noteCtx(){const c={v:PIEV,at:new Date().toISOString(),phase:S.phase||''};try{const F=S.fam&&ME();if(F){c.name=F.m.name;c.age=F.m.age;c.alive=F.m.alive!==false}if(S.fam){c.gen=Math.floor(S.ch/CPA)+1;c.turn=S.ch%CPA+1;c.gens=S.gens||S.su.gens;c.rs=S.rs}}catch(e){}
 const mos=[...document.querySelectorAll('.mo,#tutov')],top=mos[mos.length-1],h=top&&top.querySelector('h2,h3');c.screen=h?h.textContent.trim().slice(0,80):(document.getElementById('stt')||{}).textContent||'';return c}
function noteSnap(){/* the same autosave "Copy save + error" sends; stored once per turn and shared by every note on that turn */const raw=localStorage.getItem('pie-save');if(!raw)return'';let k;try{const o=JSON.parse(raw);k=String(o.rs)+':'+o.t}catch(e){return''}
 const all=noteSaves();if(!all[k]){all[k]=raw;const ks=Object.keys(all);ks.sort((a,b)=>+a.split(':')[1]-+b.split(':')[1]);while(ks.length>NOTE_KEEP)delete all[ks.shift()];
  for(;;){try{localStorage.setItem('pie-notes-saves',JSON.stringify(all));break}catch(e){const o=Object.keys(all).sort((a,b)=>+a.split(':')[1]-+b.split(':')[1]);if(o.length<=1){try{localStorage.removeItem('pie-notes-saves')}catch(x){}return''}delete all[o[0]]}}}return k}
function noteAdd(text,target){const t=String(text||'').trim();if(!t)return false;const n={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),text:t.slice(0,4000),...noteCtx(),save:noteSnap()};if(target)n.target=target;const all=notesAll();all.push(n);store.set('pie-notes',all);return true}
function noteLine(n){const who=n.name?`${n.name}, ${n.age}`:'no meeple yet',where=n.gen?`gen ${n.gen} turn ${n.turn}`:'',tm=new Date(n.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return`[${tm} · ${n.v} · ${who}${where?' · '+where:''} · ${n.phase}${n.screen?' · '+n.screen:''}]`+(n.target?`\n↳ pointed at: ${n.target}`:'')}
function notesText(any){/* v72.64: Copy all copies only notes not yet sent, unless asked twice, so old notes are never passed on again by mistake */const all=notesAll().filter(n=>any||!n.sent);return`PIE playtest notes (${all.length}${any?', already sent':''})\n\n`+all.map((n,i)=>`${i+1}. ${noteLine(n)}\n${n.text}`).join('\n\n')}
async function notesSend(id0){/* v71.09: the words go first, in runs/notes-<id>, and are marked sent as soon as they land; the save snapshots follow
   as best-effort parts runs/notes-<id>-p<i> of 60k (docs are capped at 256 KiB escaped), so a refused snapshot (or a slow phone) can no longer stop the notes themselves */
 const all=notesAll(),todo=all.filter(n=>!n.sent);if(!todo.length)return{n:0};
 const db=await Promise.race([window.claude?.use?.('db'),new Promise(r=>setTimeout(()=>r(null),15000))]);if(!db)throw new Error('the game cannot reach its store from here');
 const sv=noteSaves(),keys=[...new Set(todo.map(n=>n.save).filter(k=>k&&sv[k]))],blob=keys.length?JSON.stringify(Object.fromEntries(keys.map(k=>[k,sv[k]]))):'',N=60000,parts=Math.ceil(blob.length/N);
 const at=new Date().toISOString(),id=id0||notesId();
 /* v71.11: each db document is capped at 256 KiB (escaped), so notes go in batches of about 60k characters: runs/notes-<id>, then -b1, -b2… */
 const slim=n=>{const{save,...o}=n;return{...o,save:save&&sv[save]?save:''}},batches=[];let cur=[],sz=0;for(const n of todo){const l=JSON.stringify(slim(n)).length*2+n.text.length+200;if(cur.length&&sz+l>60000){batches.push(cur);cur=[];sz=0}cur.push(n);sz+=l}batches.push(cur);
 let k=0,num=0;for(const b of batches){const did=id+(k?'-b'+k:''),text=`PIE playtest notes (${b.length}${batches.length>1?`, part ${k+1} of ${batches.length}`:''})\n\n`+b.map(n=>`${++num}. ${noteLine(n)}\n${n.text}`).join('\n\n');
  await db.doc('runs/'+did).set({type:'notes',at,v:PIEV,n:b.length,of:id,batch:k,batches:batches.length,parts,plays:store.get('pie-plays',0),run:store.get('pie-lastrunid',''),rs:[...new Set(b.map(n=>n.rs).filter(Boolean))].join(','),ua:String(navigator.userAgent||'').slice(0,160),text,notes:JSON.stringify(b.map(slim))});
  {const ck=await db.doc('runs/'+did).get();if(!ck||!ck.exists)throw new Error('the store did not keep them')}/* read back: only a doc that is really there counts as sent */
  const ids=new Set(b.map(n=>n.id));store.set('pie-notes',notesAll().map(n=>ids.has(n.id)?{...n,sent:did}:n));k++}
 let lost=0;for(let i=0;i<parts;i++){try{await db.doc('runs/'+id+'-p'+i).set({type:'notes-saves',of:id,i,data:blob.slice(i*N,(i+1)*N)})}catch(e){lost++}}
 return{n:todo.length,id,lost}}
function notesId(){return'notes-'+new Date().toISOString().replace(/[^0-9]/g,'').slice(0,14)+'-'+Math.random().toString(36).slice(2,6)}
/* v72.64: Send all also wakes Claude. A db write tells nobody, so the button posts one comment on the game through the comments capability
   (sendToClaude: the artifact's editors only, from the tap itself, at most 4 KiB). The comment carries as much of the notes as fits and the
   batch id; the whole batch stays in runs/notes-<id>. One thread is reused per device ('pie-notes-thread') so sends never pile up threads.
   Where Claude can't be woken (a playtester who isn't an editor, no session, an old app), the batch waits in the store and the nightly run
   review picks up every batch without a runs/notes-<id>-told mark. The button says which of the two happened. Check: tools/notes-check.js */
let NOTE_CM=null;function noteCm(){return NOTE_CM??=(async()=>{try{return await window.claude?.use?.('comments')||null}catch(e){return null}})()}
const NOTE_MAX=4000;function noteBytes(t){return typeof TextEncoder!=="undefined"?new TextEncoder().encode(t).length:unescape(encodeURIComponent(t)).length}
function notesTellText(todo,id){/* as many whole notes as fit in 4 KiB, then a pointer to the rest; a first note too long on its own is cut */
 const more=k=>k?`…and ${k} more in runs/${id}.`:'',body=todo.map((n,i)=>`${i+1}. ${noteLine(n)}\n${n.text}\n\n`);
 let t=`📝 ${todo.length} new playtest note${todo.length>1?'s':''} from the in-game notebook (${todo[0].v}). The whole batch, with a save for each, is in the game's store as runs/${id}. Please read it there and sort the notes, along with any comments pinned to the game and not sent yet.\n\n`,i=0;
 while(i<todo.length&&noteBytes(t+body[i]+more(todo.length-i-1))<=NOTE_MAX)t+=body[i++];
 if(!i){let c=body[0];while(c.length&&noteBytes(t+c+'…\n\n'+more(todo.length-1))>NOTE_MAX)c=Array.from(c).slice(0,-20).join('');t+=c+'…\n\n';i=1}
 return(t+more(todo.length-i)).replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g,'').trim()}
/* v72.99 (Loutra): comments pinned to the game with a right-click aren't in the notebook, and the page can't count them. So the button is never
   dead: with nothing new in the notebook, a tap asks Claude to read every comment pinned since the last time it was asked. */
function notesPinText(){const t=store.get('pie-pins-told','');return`📌 Please read every comment pinned to the game${t?` since ${t.slice(0,16).replace('T',' ')} UTC`:''} that hasn't been sent to you yet, and sort them as playtest notes. Nothing new is in the notebook (${PIEV}).`}
async function notesTell(todo,id){/* call straight from the tap: sendToClaude needs the viewer's own recent gesture. Returns 'told' or why not */
 const c=await noteCm();if(!c||!c.sendToClaude)return'none';let can='off';try{can=await c.canSendToClaude()}catch(e){}if(can!=='available')return can;
 const text=todo.length?notesTellText(todo,id):notesPinText(),th=store.get('pie-notes-thread','');
 const go=async t=>{const r=await c.sendToClaude(t);if(r&&r.threadId)store.set('pie-notes-thread',r.threadId);store.set('pie-pins-told',new Date().toISOString());return'told'};
 try{if(th)return await go({threadId:th,text})}catch(e){if(!['reply_limit','not_found','invalid','forbidden'].includes(e&&e.code))return(e&&e.code)||'error';store.set('pie-notes-thread','')}
 try{const el=document.getElementById('notesb')||document.body;return await go({anchor:await c.anchorFor(el),text})}catch(e){return(e&&e.code)||'error'}}
async function notesTold(id){try{const db=await window.claude?.use?.('db');if(db)await db.doc('runs/'+id+'-told').set({type:'notes-told',of:id,at:new Date().toISOString()})}catch(e){}}
function notesWhen(){/* the nightly run review (21:47 London) reads every batch Claude wasn't woken for */let late=false;try{const t=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()).split(':');late=+t[0]*60+ +t[1]>=21*60+40}catch(e){}return`${late?'tomorrow':'this'} evening at 9:47 pm (UK time)`}
/* If a send fails, the notes stay on the device and the game quietly tries again every minute while it is open (and on the next visit) */
let NOTE_RT=0;function notesRetryArm(delay){clearTimeout(NOTE_RT);if(!store.get('pie-notes-retry',0)||!notesAll().some(n=>!n.sent))return;NOTE_RT=setTimeout(async()=>{try{const r=await notesSend();store.set('pie-notes-retry',0);notesBadge();if(r.n)notesToast(`Saved ✓ ${r.n} note${r.n>1?'s':''} for Claude`);const p=document.getElementById('notesp');if(p&&r.n){p.__list&&p.__list();p.querySelector('#notes').textContent=`Saved ✓ ${r.n} note${r.n>1?'s':''} for Claude, to be read ${notesWhen()}.`}}catch(e){notesRetryArm(60000)}},delay??60000)}
function notesToast(t){const d=document.createElement('div');d.className='notestoast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),5000)}
/* iPhone: when sending fails, hand the notes to the phone's own share sheet (Messages, Mail, Notes, Claude) */
async function notesShare(){const t=notesText();if(navigator.share){try{await navigator.share({title:'PIE playtest notes',text:t});return true}catch(e){if(e&&e.name==='AbortError')return true}}return false}
/* "Point at it" (Loutra, v71.07): the next tap on the game names the thing tapped instead of pressing it */
function noteDescribe(el){const ia=el.closest('button,a,label,input,select,textarea,[role],[data-c]'),tx=String(el.innerText||'').trim(),pick=ia||(tx&&tx.length<=240?el:el.closest('[id],.rung,.row,.chip,.dr,section,.mocard'))||el,txt=s=>String(s||'').replace(/\s+/g,' ').trim(),own=txt(pick.getAttribute('aria-label')||pick.getAttribute('title')||(pick.tagName==='INPUT'?pick.value:pick.innerText||pick.textContent)).slice(0,70),
 box=pick.closest('.mocard,#tutov,section,.plan,.board,header'),hd=box&&box.querySelector('h2,h3,legend,summary'),head=hd?txt(hd.textContent).slice(0,50):'',kind=pick.tagName==='BUTTON'?'button':pick.tagName==='INPUT'?(pick.type==='range'?'slider':pick.type||'field'):pick.tagName==='SELECT'?'menu':'';
 return[kind?`${kind} "${own}"`:`"${own}"`,pick.id?'#'+pick.id:'',head&&!own.startsWith(head)?`in "${head}"`:''].filter(Boolean).join(' ')}
let NOTE_PT=null;function notesPoint(on){const p=document.getElementById('notesp');document.body.classList.toggle('notept',!!on);if(NOTE_PT){document.removeEventListener('click',NOTE_PT.c,true);document.removeEventListener('pointerover',NOTE_PT.o,true);NOTE_PT.h&&NOTE_PT.h.classList.remove('notehl');NOTE_PT=null}if(!on||!p)return;
 const ign=e=>p.contains(e.target),st={h:null};st.o=e=>{if(ign(e))return;st.h&&st.h.classList.remove('notehl');st.h=e.target;st.h.classList.add('notehl')};
 st.c=e=>{if(ign(e))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const d=noteDescribe(e.target);notesPoint(false);p.dataset.target=d;const t=p.querySelector('#notetg');t.hidden=false;t.querySelector('span').textContent=d;p.querySelector('#notet').focus()};
 NOTE_PT=st;document.addEventListener('click',st.c,true);document.addEventListener('pointerover',st.o,true)}
/* v71.09 (Loutra, note 9): on a phone, double-tap any text, or press and hold anything (a button too, without pressing it),
   and the notebook opens already pointed at it */
function notesAt(el){notesOpen();const p=document.getElementById('notesp');if(!p)return;const d=noteDescribe(el);p.dataset.target=d;const t=p.querySelector('#notetg');t.hidden=false;t.querySelector('span').textContent=d;el.classList.add('notehl');setTimeout(()=>el.classList.remove('notehl'),1500);p.querySelector('#notet').focus()}
function notesTapInit(){if(!noteTouch())return;const own=e=>e.target.closest&&e.target.closest('#notesp,#notesfab,.notestoast'),IA='button,a,input,select,textarea,label,summary,[role=button],[data-c]';let last={t:0,x:0,y:0},lp=0,lpHit=0,x0=0,y0=0;
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||own(e))return;x0=e.clientX;y0=e.clientY;lpHit=0;clearTimeout(lp);const el=e.target;if(el.closest('input[type=range]'))return;lp=setTimeout(()=>{lpHit=1;notesAt(el)},600)},true);
 document.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)>10)clearTimeout(lp)},true);
 document.addEventListener('pointercancel',()=>clearTimeout(lp),true);
 document.addEventListener('pointerup',e=>{clearTimeout(lp);if(e.pointerType!=='touch'||own(e)||lpHit)return;const now=Date.now(),near=Math.hypot(e.clientX-last.x,e.clientY-last.y)<30;if(now-last.t<350&&near&&!e.target.closest(IA)){last.t=0;e.preventDefault();notesAt(e.target);return}last={t:now,x:e.clientX,y:e.clientY}},true);
 document.addEventListener('click',e=>{if(lpHit&&!own(e)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();lpHit=0}},true);
 document.addEventListener('contextmenu',e=>{if(lpHit)e.preventDefault()},true)}
/* v72.78 (Loutra): right-click with a mouse switches claude.ai's commenting on at that spot, and off again. Text boxes and the notebook keep
   the browser's own menu, and so does everything where commenting isn't offered. To learn whether commenting is on, and to switch it off,
   the page takes over the pins for a moment and hands them back; that needs "customAnchors": true in the artifact's comments declaration */
let NOTE_RC=null,NOTE_RG=null;const noteRcSpot=t=>t&&t.closest?t.closest('button,a,label,summary,p,h1,h2,h3,li,svg')||t:document.body;
async function noteRcOff(el,at){if(!NOTE_RC.customAnchors)return false;let ca=null,mode=false,box=false;const wait=ms=>new Promise(r=>setTimeout(r,ms));
 try{ca=await NOTE_RC.customAnchors({mode:v=>{mode=v},composing:v=>{box=v},threads:()=>{ca&&ca.placed({})},reveal:()=>{}});await wait(80);const on=mode||box;
  if(box){const[a,p]=ca.domAnchor(el,at);await ca.compose(a,p).catch(()=>{})}if(mode)ca.exitMode();if(on)await wait(250);return on}catch(e){return false}finally{try{ca&&ca.release()}catch(e){}}}
function notesRightInit(){noteCm().then(c=>{NOTE_RC=c});const own=e=>!NOTE_RC||e.pointerType==='touch'||!!(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable],#notesp')),go=e=>noteRcOff(noteRcSpot(e.target),{clientX:e.clientX,clientY:e.clientY});
 addEventListener('mousedown',e=>{if(e.button===2&&!own(e))NOTE_RG=go(e)},true);
 addEventListener('contextmenu',async e=>{if(own(e))return;e.preventDefault();const g=NOTE_RG||go(e);NOTE_RG=null;if(await g)return;NOTE_RC.openComposer({element:noteRcSpot(e.target)}).catch(()=>{})},true)}
/* v71.11 (Loutra): speak a note. Uses the artifact's dictation capability (Chrome and the Claude desktop app); where it isn't offered
   (Safari, the Claude phone apps) the button stays hidden and the phone keyboard's own 🎤 does the job */
let NOTE_D=null,NOTE_DP=null,NOTE_DH=null;function noteDict(){return NOTE_DP??=(async()=>{try{NOTE_D=await window.claude?.use?.('dictation')}catch(e){NOTE_D=null}
 if(NOTE_D){NOTE_D.onFinal(({text})=>NOTE_DH&&NOTE_DH.fin(text));NOTE_D.onPartial(({text})=>NOTE_DH&&NOTE_DH.part(text));NOTE_D.onState(({state,reason})=>NOTE_DH&&NOTE_DH.st(state,reason))}return NOTE_D})()}
function notesMic(p,ta,say){const b=p.querySelector('#notemic');noteDict().then(d=>{if(d&&p.isConnected&&!store.get('pie-notes-nomic',0))b.hidden=false});
 NOTE_DH={fin:t=>{if(!p.isConnected)return;ta.value=(ta.value?ta.value+t:t.replace(/^\s+/,''));say('')},part:t=>{if(p.isConnected&&t)say('… '+t)},
  st:(state,reason)=>{if(!p.isConnected)return;const on=state!=='idle';b.textContent=on?'⏹ Stop':'🎤 Speak';b.setAttribute('aria-pressed',on?'true':'false');if(state==='listening')say('Listening… speak your note, then tap Stop.');
   if(state==='idle'){if(reason==='not_granted'||reason==='unavailable'){store.set('pie-notes-nomic',1);b.hidden=true;say('Voice isn\'t available here, so type instead.')}else if(reason==='rate_limited'||reason==='upstream_error')say('Voice didn\'t work just now. Try again in a moment, or type.');else if(ta.value.trim())say('Check the words, then Save note.')}}};
 b.onclick=()=>{const d=NOTE_D;if(!d)return;if(d.active()){d.stop().catch(()=>{});return}d.start().catch(e=>{const c=e&&e.code;if(c==='not_granted'||c==='unavailable'){store.set('pie-notes-nomic',1);b.hidden=true;say('Voice isn\'t available here, so type instead.')}else if(c!=='stopped'&&c!=='dismissed')say('Voice didn\'t start. Try again, or type.')})}}
function notesClear(){try{localStorage.removeItem('pie-notes');localStorage.removeItem('pie-notes-saves')}catch(e){}}
const noteTouch=()=>{try{return matchMedia('(pointer:coarse)').matches||innerWidth<700}catch(e){return false}};
function notesBadge(){const n=notesAll().filter(x=>!x.sent).length,b=document.getElementById('notesb');if(b)b.textContent='📝 Notes'+(n?` (${n})`:'');
 /* v71.09 (Loutra, iPhone): on a phone the header scrolls away, so a round 📝 button stays in the corner */let f=document.getElementById('notesfab');if(!noteTouch()){if(f)f.remove();return}
 if(!f){f=document.createElement('button');f.id='notesfab';f.className='notesfab';f.setAttribute('aria-label','Playtest notebook');f.onclick=notesOpen;document.body.appendChild(f)}f.innerHTML='📝'+(n?`<span>${n}</span>`:'');f.hidden=!!document.getElementById('notesp')}
/* iPhone: keep the panel above the on-screen keyboard and inside what is visible */
function notesVV(){const p=document.getElementById('notesp'),v=window.visualViewport;if(!p||!v)return;const kb=Math.max(0,innerHeight-v.height-v.offsetTop);p.style.bottom=(kb+8)+'px';p.style.maxHeight=Math.max(160,v.height-16)+'px'}
function notesOpen(){let p=document.getElementById('notesp');if(p){p.querySelector('#notet').focus();return}
 p=document.createElement('div');p.id='notesp';p.className='notesp';p.setAttribute('role','dialog');p.setAttribute('aria-label','Playtest notebook');
 p.innerHTML=`<div class="nth"><b>📝 Playtest notebook</b><button class="lnk" id="notex" aria-label="Close the notebook">✕</button></div>
<textarea id="notet" rows="3" placeholder="${noteTouch()?'I expected… I got…  (Return saves)':'I expected… I got…  (Enter saves, Shift+Enter for a new line)'}"></textarea>
<p id="notetg" class="ntg" hidden>↳ <span></span> <button class="lnk" id="notetx" aria-label="Forget what I pointed at">✕</button></p>
<div class="ntb"><button class="go" id="notego">Save note</button><button class="alt" id="notept" title="Then tap the button, number or panel the note is about">🎯 Point at it</button><button class="alt" id="notemic" hidden aria-pressed="false">🎤 Speak</button><span class="mut" id="notes" aria-live="polite"></span></div>
<details id="notel"><summary></summary><ol></ol></details>
<div class="ntb"><button class="alt" id="notesend">Send all to Claude</button><button class="alt" id="noteshr" hidden>Share…</button><button class="lnk" id="notecp">Copy all</button><button class="lnk" id="noteclr">Clear…</button></div>
<p class="mut ntt">Handy shape: <b>I expected</b> … <b>I got</b> … (and why it matters).${noteTouch()?' Tap 🎤 on your keyboard to speak a note. Double-tap words, or press and hold a button, to open this pointed at it.':''}</p><p class="mut ntf">Kept on this device, with the moment and a save, until you send them.${noteTouch()?'':' N opens, Esc closes.'}</p>`;
 document.body.appendChild(p);noteCm();const q=s=>p.querySelector(s),st=q('#notes'),say=t=>{st.textContent=t},ta=q('#notet');
 const list=()=>{const all=notesAll(),un=all.filter(n=>!n.sent).length;q('#notel summary').textContent=all.length?`${all.length} note${all.length>1?'s':''}${all.length>un?` (${all.length-un} sent)`:''}`:'No notes yet';q('#notel ol').innerHTML=all.map(n=>`<li${n.sent?' class="sent"':''}><small class="mut">${esc(noteLine(n))}</small><br>${esc(n.text).replace(/\n/g,'<br>')}</li>`).join('');q('#notesend').disabled=false;q('#notesend').textContent=un?'Send all to Claude':'Send pinned comments to Claude';if(!un&&all.length&&!st.textContent){const d=all[all.length-1].sent||'',m=/notes-(\d{4})(\d\d)(\d\d)/.exec(d);st.textContent=`All ${all.length} sent${m?' on '+new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString([],{day:'numeric',month:'short'}):''}. New notes go next time.`}else if(!all.length&&!st.textContent)st.textContent='Comments pinned to the game can be sent from here too.';notesBadge()};
 const untg=()=>{delete p.dataset.target;q('#notetg').hidden=true};q('#notetx').onclick=untg;
 q('#notept').onclick=()=>{if(NOTE_PT){notesPoint(false);say('');return}notesPoint(true);say('Now tap the thing you mean. Esc cancels.')};
 const save=()=>{if(noteAdd(ta.value,p.dataset.target)){ta.value='';untg();say('Saved. Carry on playing.');list();if(noteTouch()){ta.blur();setTimeout(notesClose,700)}}else say('Type a note first.')};
 q('#notego').onclick=save;ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();save()}});
 q('#notex').onclick=notesClose;
 q('#notecp').onclick=()=>{const b=q('#notecp'),un=notesAll().some(n=>!n.sent),any=!un&&!!b.dataset.arm;if(!un&&notesAll().length&&!any){b.dataset.arm=1;say('Every note here was already sent to Claude. Tap Copy all again to copy them anyway.');return}delete b.dataset.arm;const t=notesText(any);const ok=()=>say(any?'Copied, including notes Claude already has.':'Copied the notes not sent yet. Paste them into a message to Claude.');try{navigator.clipboard.writeText(t).then(ok,fb)}catch(x){fb()}function fb(){const a=document.createElement('textarea');a.value=t;a.rows=6;a.style.width='100%';p.insertBefore(a,q('.ntf'));a.select();try{document.execCommand('copy');ok()}catch(y){say('Select the text above and copy it.')}}};
 q('#noteclr').onclick=()=>{const b=q('#noteclr');if(b.dataset.arm){notesClear();delete b.dataset.arm;b.textContent='Clear…';say('All notes cleared.');list();return}b.dataset.arm=1;b.textContent='Tap again to delete every note';say(notesAll().some(n=>!n.sent)?'Some notes are not sent yet.':'')};
 q('#notesend').onclick=async()=>{const b=q('#notesend');b.disabled=true;say('Sending…');const todo=notesAll().filter(n=>!n.sent),id=notesId(),tell=notesTell(todo,id);/* the wake-up starts inside the tap; the store write runs beside it */
  if(!todo.length){const t=await tell;say(t==='told'?"Sent ✓ Claude has been asked to read every comment pinned to the game, and will answer in the game's comments.":'Claude can\'t be told from here. Pinned comments are safe on the game: ask Claude in the project chat to read them.');if(t==='told')notesToast('Sent ✓ pinned comments to Claude');list();return}
  try{const r=await notesSend(id);store.set('pie-notes-retry',0);clearTimeout(NOTE_RT);const told=r.n&&(await tell)==='told';if(told)notesTold(r.id);const nn=`${r.n} note${r.n>1?'s':''}`,lost=r.lost?' (without '+(r.lost>1?'some saves':'a save')+')':'';
   say(!r.n?'Nothing new to send.':told?`Sent ✓ ${nn}${lost}. Claude has been told and will answer in the game's comments. They stay here, marked sent, until you clear them.`:`Saved ✓ ${nn}${lost} for Claude. Claude can't be woken from here, so they'll be read ${notesWhen()}.`);if(r.n)notesToast(told?`Sent ✓ ${nn} to Claude`:`Saved ✓ ${nn} for Claude`)}
  catch(e){const told=(await tell)==='told';store.set('pie-notes-retry',1);notesRetryArm(60000);const why=String(e&&e.message||e).slice(0,120);say(told?`Claude has the notes' words, but not the saves yet (${why}). The game will try again every minute.`:`Not sent yet (${why}). Your notes are safe here, and the game will try again every minute. ${navigator.share?'To send them now, tap Share, or':'To send them now, use'} Copy all and paste them into a message to Claude.`);q('#noteshr').hidden=!navigator.share}list()};
 q('#noteshr').onclick=async()=>{if(!await notesShare())q('#notecp').click()};q('#noteshr').hidden=!(noteTouch()&&navigator.share);
 notesMic(p,ta,say);p.__list=list;list();notesBadge();notesVVOn(true);notesVV();ta.focus()}
function notesClose(){notesPoint(false);try{NOTE_D&&NOTE_D.active()&&NOTE_D.stop()}catch(e){}notesVVOn(false);const p=document.getElementById('notesp');if(p)p.remove();notesBadge()}
function notesVVOn(on){const v=window.visualViewport;if(!v)return;v[on?'addEventListener':'removeEventListener']('resize',notesVV);v[on?'addEventListener':'removeEventListener']('scroll',notesVV)}
/* A card that opens while a note is being typed moves focus to itself after a moment; keep the words going into the note
   unless the player clicked or tabbed away themselves. */
let NOTE_USR=0;function notesFocus(e){const p=document.getElementById('notesp');if(!p||p.contains(e.target)||Date.now()-NOTE_USR<400)return;const ta=p.querySelector('#notet');if(e.relatedTarget===ta)ta.focus()}
function notesKey(e){if(e.key==='Escape'){if(NOTE_PT){notesPoint(false);e.preventDefault();return}const p=document.getElementById('notesp');if(p&&(e.target===document.body||p.contains(e.target)))notesClose();return}if(e.key!=='n'&&e.key!=='N')return;if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tg=t&&t.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(t&&t.isContentEditable))return;e.preventDefault();notesOpen()}
