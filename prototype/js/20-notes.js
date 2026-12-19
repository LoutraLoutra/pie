/* v71.05 (Loutra): the playtester notebook. Jot notes during a run without sending anything; send them all at the end.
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
function noteAdd(text){const t=String(text||'').trim();if(!t)return false;const n={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),text:t.slice(0,4000),...noteCtx(),save:noteSnap()};const all=notesAll();all.push(n);store.set('pie-notes',all);return true}
function noteLine(n){const who=n.name?`${n.name}, ${n.age}`:'no meeple yet',where=n.gen?`gen ${n.gen} turn ${n.turn}`:'',tm=new Date(n.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return`[${tm} · ${n.v} · ${who}${where?' · '+where:''} · ${n.phase}${n.screen?' · '+n.screen:''}]`}
function notesText(){const all=notesAll();return`PIE playtest notes (${all.length})\n\n`+all.map((n,i)=>`${i+1}. ${noteLine(n)}\n${n.text}`).join('\n\n')}
async function notesSend(){/* one doc per batch: runs/notes-<id>, with the snapshots split into parts of runs/notes-<id>-p<i> like the cloud save */const all=notesAll(),todo=all.filter(n=>!n.sent);if(!todo.length)return{n:0};const db=await window.claude?.use?.('db');if(!db)throw new Error('no store');
 const sv=noteSaves(),keys=[...new Set(todo.map(n=>n.save).filter(k=>k&&sv[k]))],blob=JSON.stringify(Object.fromEntries(keys.map(k=>[k,sv[k]]))),N=250000,parts=keys.length?Math.ceil(blob.length/N):0;
 const at=new Date().toISOString(),id='notes-'+at.replace(/[^0-9]/g,'').slice(0,14)+'-'+Math.random().toString(36).slice(2,6);
 for(let i=0;i<parts;i++)await db.doc('runs/'+id+'-p'+i).set({type:'notes-saves',of:id,i,data:blob.slice(i*N,(i+1)*N)});
 await db.doc('runs/'+id).set({type:'notes',at,v:PIEV,n:todo.length,parts,plays:store.get('pie-plays',0),run:store.get('pie-lastrunid',''),text:notesText().slice(0,60000),notes:JSON.stringify(todo.map(({save,...n})=>({...n,save:save&&sv[save]?save:''})))});
 const ids=new Set(todo.map(n=>n.id));store.set('pie-notes',all.map(n=>ids.has(n.id)?{...n,sent:id}:n));return{n:todo.length,id}}
function notesClear(){try{localStorage.removeItem('pie-notes');localStorage.removeItem('pie-notes-saves')}catch(e){}}
function notesBadge(){const b=document.getElementById('notesb');if(!b)return;const n=notesAll().filter(x=>!x.sent).length;b.textContent='📝 Notes'+(n?` (${n})`:'')}
function notesOpen(){let p=document.getElementById('notesp');if(p){p.querySelector('#notet').focus();return}
 p=document.createElement('div');p.id='notesp';p.className='notesp';p.setAttribute('role','dialog');p.setAttribute('aria-label','Playtest notebook');
 p.innerHTML=`<div class="nth"><b>📝 Playtest notebook</b><button class="lnk" id="notex" aria-label="Close the notebook">✕</button></div>
<textarea id="notet" rows="3" placeholder="What did you just notice? Enter saves, Shift+Enter for a new line."></textarea>
<div class="ntb"><button class="go" id="notego">Save note</button><span class="mut" id="notes" aria-live="polite"></span></div>
<details id="notel"><summary></summary><ol></ol></details>
<div class="ntb"><button class="alt" id="notesend">Send all to Claude</button><button class="lnk" id="notecp">Copy all</button><button class="lnk" id="noteclr">Clear…</button></div>
<p class="mut ntf">Saved on this device only, with the moment it was written (meeple, age, turn and a save), until you send them. N opens this, Esc closes it.</p>`;
 document.body.appendChild(p);const q=s=>p.querySelector(s),st=q('#notes'),say=t=>{st.textContent=t},ta=q('#notet');
 const list=()=>{const all=notesAll(),un=all.filter(n=>!n.sent).length;q('#notel summary').textContent=all.length?`${all.length} note${all.length>1?'s':''}${all.length>un?` (${all.length-un} sent)`:''}`:'No notes yet';q('#notel ol').innerHTML=all.map(n=>`<li${n.sent?' class="sent"':''}><small class="mut">${esc(noteLine(n))}</small><br>${esc(n.text).replace(/\n/g,'<br>')}</li>`).join('');q('#notesend').disabled=!un;notesBadge()};
 const save=()=>{if(noteAdd(ta.value)){ta.value='';say('Saved. Carry on playing.');list()}else say('Type a note first.')};
 q('#notego').onclick=save;ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();save()}});
 q('#notex').onclick=notesClose;
 q('#notecp').onclick=()=>{const t=notesText();const ok=()=>say('Copied. Paste it into a message to Claude.');try{navigator.clipboard.writeText(t).then(ok,fb)}catch(x){fb()}function fb(){const a=document.createElement('textarea');a.value=t;a.rows=6;a.style.width='100%';p.insertBefore(a,q('.ntf'));a.select();try{document.execCommand('copy');ok()}catch(y){say('Select the text above and copy it.')}}};
 q('#noteclr').onclick=()=>{const b=q('#noteclr');if(b.dataset.arm){notesClear();delete b.dataset.arm;b.textContent='Clear…';say('All notes cleared.');list();return}b.dataset.arm=1;b.textContent='Tap again to delete every note';say(notesAll().some(n=>!n.sent)?'Some notes are not sent yet.':'')};
 q('#notesend').onclick=async()=>{const b=q('#notesend');b.disabled=true;say('Sending…');try{const r=await notesSend();say(r.n?`Sent ${r.n} note${r.n>1?'s':''}. Thank you. They stay here until you clear them.`:'Nothing new to send.')}catch(e){say('Could not send from here. Use Copy all and paste the notes into a message instead.')}list()};
 list();ta.focus()}
function notesClose(){const p=document.getElementById('notesp');if(p)p.remove();notesBadge()}
/* A card that opens while a note is being typed moves focus to itself after a moment; keep the words going into the note
   unless the player clicked or tabbed away themselves. */
let NOTE_USR=0;function notesFocus(e){const p=document.getElementById('notesp');if(!p||p.contains(e.target)||Date.now()-NOTE_USR<400)return;const ta=p.querySelector('#notet');if(e.relatedTarget===ta)ta.focus()}
function notesKey(e){if(e.key==='Escape'){const p=document.getElementById('notesp');if(p&&(e.target===document.body||p.contains(e.target)))notesClose();return}if(e.key!=='n'&&e.key!=='N')return;if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tg=t&&t.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(t&&t.isContentEditable))return;e.preventDefault();notesOpen()}
