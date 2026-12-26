// Playtest notebook check: "Send all to Claude" really reaches Claude, never sends a note twice, and says truthfully what happened.
// Prints "N x bad send: ..." for each failure, so tools/ci-check.sh fails on it.
// Added in v72.64 after Loutra's Christmas Eve press (25 Dec): Send all only wrote the notes to the game's store, which tells nobody,
// and Copy all handed over 27 notes Claude had already read on 20 Dec. Now Send all also wakes Claude with a comment
// (comments.sendToClaude, at most 4 KiB), and where it can't, the button says the notes wait for the evening review.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const DB={},CM={can:'available',sent:[],fail:null,threadFail:null,dbFail:false};let clip='';
const db={doc:p=>({async set(d){if(CM.dbFail)throw new Error('offline');DB[p]=JSON.parse(JSON.stringify(d))},async get(){return{exists:p in DB,data:()=>DB[p]}}})};
const comments={async canSendToClaude(){return CM.can},async anchorFor(el){return{path:'#'+(el.id||'body'),x:0,y:0}},
 async sendToClaude(t){const by=Buffer.byteLength(t.text);if(by>4096)throw{code:'invalid',message:'over 4 KiB: '+by};if(/[\u0000-\u0008\u000B-\u001F\u007F]/.test(t.text))throw{code:'invalid',message:'control character'};
  if(t.threadId&&CM.threadFail){const c=CM.threadFail;CM.threadFail=null;throw{code:c,message:c}}if(CM.fail)throw{code:CM.fail,message:CM.fail};CM.sent.push(t);return{threadId:t.threadId||'th-'+CM.sent.length,commentId:'c'+CM.sent.length}}};
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};
 w.claude={use:async n=>n==='db'?db:n==='comments'?comments:null};Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async t=>{clip=t}}})}});
const w=dom.window,E=s=>w.eval(s),LS=w.localStorage,$=s=>w.document.querySelector(s);const bad=[];let errs=0;
async function check(name,fn){try{const r=await fn();if(r!==true)bad.push(`bad send: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad send: ${name}: ${e&&e.message||e}`)}}
const tick=ms=>new Promise(r=>setTimeout(r,ms));
const status=()=>$('#notesp #notes').textContent;
async function press(sel){const before=status();$('#notesp '+sel).click();for(let i=0;i<100;i++){await tick(10);const s=status();if(s&&s!==before&&s!=='Sending…')return s}return status()}
const notes=()=>JSON.parse(LS.getItem('pie-notes')||'[]');
const docs=t=>Object.entries(DB).filter(([,d])=>d.type===t);
function reset(){for(const k in DB)delete DB[k];CM.sent.length=0;CM.can='available';CM.fail=CM.threadFail=null;CM.dbFail=false;LS.removeItem('pie-notes');LS.removeItem('pie-notes-thread');LS.removeItem('pie-notes-retry');E('notesClose()');E('notesOpen()')}
const add=(t,k=1)=>{for(let i=0;i<k;i++)E(`noteAdd(${JSON.stringify(t)})`);E('notesClose();notesOpen()')};
(async()=>{
 await tick(50);LS.setItem('pie-tut','1');
 await check('Send all writes the batch, marks it sent and wakes Claude once, with the batch id',async()=>{reset();add('I expected a pay cut of 20%. I got 45%.',3);const s=await press('#notesend');
  const nd=docs('notes'),c=CM.sent[0];if(nd.length!==1)return`${nd.length} notes docs`;const id=nd[0][1].of;
  if(CM.sent.length!==1)return`${CM.sent.length} comments`;if(!c.text.includes('runs/'+id))return'comment does not name the batch';if(!c.text.includes('I got 45%'))return'comment lacks the words';
  if(!DB['runs/'+id+'-told'])return'no told mark, so the evening review would read it again';if(notes().some(n=>!n.sent))return'notes not marked sent';return/told/.test(s)||`status "${s}"`});
 await check('A second press sends no note twice: it asks Claude to read the pinned comments instead',async()=>{const n0=docs('notes').length;const s=await press('#notesend');const c=CM.sent[1];return docs('notes').length===n0&&CM.sent.length===2&&/pinned to the game since \d{4}/.test(c.text)&&!c.text.includes('I got 45%')&&/pinned/.test(s)||`docs ${docs('notes').length} comments ${CM.sent.length} "${s}"`});
 await check('The panel says the notes were already sent, and the button now offers the pinned comments',()=>{E('notesClose();notesOpen()');return !$('#notesp #notesend').disabled&&/pinned/.test($('#notesp #notesend').textContent)&&/All 3 sent/.test(status())||`disabled=${$('#notesp #notesend').disabled} "${status()}"`});
 await check('An empty notebook: the button works and sends the pinned comments (Max pinned 69, and it was greyed out)',async()=>{const keep={...LS},db0={...DB},sent=CM.sent.slice();reset();LS.removeItem('pie-pins-told');const b=$('#notesp #notesend');if(b.disabled)return'the button is dead';const s=await press('#notesend'),c=CM.sent[0];const ok=CM.sent.length===1&&/every comment pinned to the game that/.test(c.text)&&!docs('notes').length&&/Sent/.test(s);
  CM.can='writers_only';E('notesClose();notesOpen()');const s2=await press('#notesend');const ok2=CM.sent.length===1&&/project chat/.test(s2);CM.can='available';for(const k in keep)LS.setItem(k,keep[k]);Object.assign(DB,db0);CM.sent.length=0;CM.sent.push(...sent);E('notesClose();notesOpen()');return ok&&ok2||`"${s}" / "${s2}"`});
 await check('Copy all with everything sent: the first tap warns, only a second copies (marked as already sent)',async()=>{clip='';$('#notesp #notecp').click();await tick(20);if(clip)return'copied old notes on the first tap';$('#notesp #notecp').click();await tick(20);return/already sent/.test(clip)||`clip "${clip.slice(0,60)}"`});
 await check('A new note after a send: only it goes, in the same comment thread',async()=>{add('Second thought');await press('#notesend');const last=CM.sent[CM.sent.length-1],nd=docs('notes');const lastDoc=nd[nd.length-1][1];
  return CM.sent.length===3&&last.threadId==='th-1'&&lastDoc.n===1&&!/I got 45%/.test(last.text)||`comments ${CM.sent.length} thread ${last.threadId} n ${lastDoc.n}`});
 await check('Copy all copies only notes not yet sent',async()=>{add('Unsent one');clip='';$('#notesp #notecp').click();await tick(20);return/Unsent one/.test(clip)&&!/Second thought/.test(clip)&&!/45%/.test(clip)||`clip "${clip.slice(0,80)}"`});
 await check('A full thread: a new one is started, nothing lost',async()=>{CM.threadFail='reply_limit';const s=await press('#notesend');const last=CM.sent[CM.sent.length-1];return last&&last.anchor&&/told/.test(s)||`"${s}"`});
 await check('A playtester who is not an editor: saved, no comment, and the button says when it will be read',async()=>{reset();CM.can='writers_only';add('From Max');const s=await press('#notesend');const id=docs('notes')[0]&&docs('notes')[0][1].of;
  return CM.sent.length===0&&id&&!DB['runs/'+id+'-told']&&notes().every(n=>n.sent)&&/evening/.test(s)&&!/told/.test(s)||`comments ${CM.sent.length} "${s}"`});
 await check('Claude unavailable at the moment of sending: saved, and the button does not claim Claude was told',async()=>{reset();CM.fail='claude_unavailable';add('x');const s=await press('#notesend');return CM.sent.length===0&&/evening/.test(s)||`"${s}"`});
 await check('Worst case: 60 long notes. Every store doc is under the 256 KiB cap and the comment under 4 KiB, pointing to the rest',async()=>{reset();add('🎂 '.repeat(1300)+'end',60);const s=await press('#notesend');
  const big=Object.entries(DB).filter(([,d])=>JSON.stringify(JSON.stringify(d)).length*2>256*1024);const c=CM.sent[0];if(big.length)return`${big.length} docs over the cap`;if(!c)return`no comment: "${s}"`;
  const by=Buffer.byteLength(c.text);return by<=4096&&/more in runs\//.test(c.text)&&notes().every(n=>n.sent)||`comment ${by} bytes`});
 await check('One note longer than a comment holds: it is cut, not refused',async()=>{reset();add('é'.repeat(3990));const s=await press('#notesend');const c=CM.sent[0];return c&&Buffer.byteLength(c.text)<=4096||`"${s}"`});
 await check('Store refuses: nothing marked sent, Claude not told about a batch that is not there, retry armed',async()=>{reset();CM.dbFail=true;CM.can='off';add('lost?');const s=await press('#notesend');return notes().every(n=>!n.sent)&&LS.getItem('pie-notes-retry')==='1'&&/try again/.test(s)||`"${s}"`});
 // right-click (Loutra, 25 Dec): the first version could switch commenting on and never off
 const L={mode:false,box:false,typed:false,held:0,opens:0};let cb=null;const say=()=>{if(cb){cb.mode(L.mode);cb.composing(L.box)}};
 comments.openComposer=async()=>{L.opens++;if(L.typed)return{opened:false};L.box=true;say();return{opened:true}};
 comments.customAnchors=async k=>{cb=k;L.held++;say();k.threads([]);return{domAnchor:(el,e)=>['p',{x:e.clientX,y:e.clientY}],compose:async()=>{if(L.box&&!L.typed)L.box=false;return{opened:false}},exitMode:()=>{if(!L.typed)L.mode=L.box=false},placed(){},release(){cb=null;L.held--}}};
 const right=async sel=>{let menu=true;const el=$(sel);for(const t of['mousedown','contextmenu']){const e=new w.MouseEvent(t,{button:2,bubbles:true,cancelable:true});el.dispatchEvent(e);if(t==='contextmenu')menu=!e.defaultPrevented}await tick(450);return menu};
 await check('Right-click switches commenting on, then off, then on again, and gives the pins back each time',async()=>{E('notesClose()');const s=[];for(let i=0;i<3;i++){await right('header');s.push(L.box)}return s.join()==='true,false,true'&&L.held===0||`${s} held ${L.held}`});
 await check('Right-click also switches off commenting that claude.ai\'s own button turned on',async()=>{L.box=false;L.mode=true;L.opens=0;await right('header');return!L.mode&&!L.opens||`mode ${L.mode} opens ${L.opens}`});
 await check('Words already typed in the comment box are never lost',async()=>{L.mode=false;L.box=L.typed=true;L.opens=0;await right('header');const r=L.box&&!L.opens;L.typed=L.box=false;return r||'the box closed or moved'});
 await check('Text boxes and the notebook keep the browser menu, for pasting',async()=>{E('notesOpen()');L.opens=0;const menu=await right('#notesp #notet');return menu&&!L.opens||`menu ${menu} opens ${L.opens}`});
 await check('Without the comment tool the browser menu stays',async()=>{E('notesClose();NOTE_RC=null');return await right('header')||'the menu was blocked'});
 for(const b of bad)console.log('1 x '+b);console.log(`games 1 / 1 errors ${errs}`);process.exit(0);
})();
