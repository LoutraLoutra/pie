// Playtest tools check: the things a human tester relies on to tell us what happened.
// Prints "N x bad tool: ..." for each failure, so tools/ci-check.sh fails on it.
// Added in v71.35 after two escapes in Loutra's Gabe run (20 Dec):
//  1. "Export this run" handed over the last FINISHED game (v70.99, a day old) instead of the game in progress.
//  2. Mira's "I'll manage on my own" switched her off on the device for every later game, silently,
//     so a whole game went by with no Mira and no sign she was off.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s),LS=w.localStorage;let errs=0;const bad=[];
function check(name,fn){try{const r=fn();if(r!==true)bad.push(`bad tool: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad tool: ${name}: ${e.message}`)}}
const closeMo=()=>w.document.querySelectorAll('.mo').forEach(e=>e.remove());
const exported=()=>{E('exportRun()');const t=w.document.querySelector('.mo textarea'),h=w.document.querySelector('.mo h2');const d=JSON.parse(t.value);const head=h.textContent;closeMo();return{d,head}};
// A game in progress: start one, play to a plan screen, save it.
LS.setItem('pie-tut','1');LS.setItem('pie-lastrun',JSON.stringify({v:'v70.99',at:'2026-12-19T22:56:22Z',fams:[]}));
P.S=P.newGame(P.S.su);E('S.phase="plan";autoSave()');
check('Export, game on screen: exports this game, not the last finished one',()=>{const{d,head}=exported();return d.live===1&&d.v===E('PIEV')&&/so far/.test(head)||`got v=${d.v} live=${d.live} "${head}"`});
check('Export, title screen with an autosave: exports the saved game in progress',()=>{const keep=P.S;E('S.phase="setup"');const{d}=exported();P.S=keep;E('S.phase="plan"');return d.live===1&&d.rs===P.S.rs||`got v=${d.v} live=${d.live}`});
check('Export, no game in progress: falls back to the last finished game',()=>{const sv=LS.getItem('pie-save');LS.removeItem('pie-save');const keep=P.S;E('S.phase="end"');const{d,head}=exported();P.S=keep;E('S.phase="plan"');LS.setItem('pie-save',sv);return d.v==='v70.99'&&/finished/i.test(head)||`got v=${d.v} "${head}"`});
check('An old device-wide Mira off (before v71.35) is ignored: a new game starts with Mira on',()=>{LS.setItem('pie-mira','off');P.S=P.newGame(P.S.su);E('S.phase="plan"');const on=E('miraOn()');LS.removeItem('pie-mira');return on===true||'still off'});
// Mira: "manage on my own" is for this game only, and while she is off the header says so.
LS.setItem('pie-mira2','on');
check('Mira "manage on my own" switches her off for this game only',()=>{E('miraGameOff();miraBtn()');const off=!E('miraOn()'),dev=LS.getItem('pie-mira2'),btn=!w.document.getElementById('miraoffb').hidden;return off&&dev==='on'&&btn||`miraOn=${!off} device=${dev} button shown=${btn}`});
check('Mira is back in the next game',()=>{P.S=P.newGame(P.S.su);E('S.phase="plan"');return E('miraOn()')===true||'still off in a new game'});
check('Mira off on the device: the header button shows, and one tap brings her back',()=>{LS.setItem('pie-mira2','off');E('S.phase="plan";miraBtn()');const shown=!w.document.getElementById('miraoffb').hidden;E('miraBack()');closeMo();const on=E('miraOn()'),gone=w.document.getElementById('miraoffb').hidden;return shown&&on&&gone||`shown=${shown} on after tap=${on} hidden after=${gone}`});
for(const b of bad)console.log('1 x '+b);
console.log(`games 1 / 1 errors ${errs}`);
process.exit(0);
