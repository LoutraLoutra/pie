// Scene check: little animated scenes show whole meeples, never a floating head.
// Added in v71.44 after Loutra's Billy walk (21 Dec): the walk in the park slid the meeple's
// round portrait (a head in a circle) along behind the dog, so it looked as if the dog was
// dragging a head. Nothing checked what the moving scenes are drawn from.
// Rule for every scene where the meeple does something (walk, ride, run across the screen):
//  - no bare portrait (.mof, a face in a circle) inside the scene;
//  - every face in the scene belongs to a figure with a body drawn in the same group;
//  - a lead, if drawn, runs from the meeple's hand to the dog's collar.
// Prints "N x bad scene: ..." for each failure, so tools/ci-check.sh fails on it.
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s),D=w.document;let errs=0;const bad=[];
// home-scene.js is loaded as a separate file in the browser; jsdom doesn't fetch it, so load it here.
const hs=path.join(path.dirname(process.env.HTML||path.join(__dirname,'..','prototype','index.html')),'home-scene.js');
if(fs.existsSync(hs))w.eval(fs.readFileSync(hs,'utf8'));
function check(name,fn){try{const r=fn();if(r!==true)bad.push(`bad scene: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad scene: ${name}: ${e.message}`)}}
const clear=()=>D.querySelectorAll('.mo,.pwalk,.pcross').forEach(e=>e.remove());
w.localStorage.setItem('pie-tut','1');P.S=P.newGame(P.S.su);E('S.phase="plan"');
const me=()=>E('petM()');
// A face is the game's 48x48 face drawing. It must sit in a figure: its parent group or svg also draws a body.
const faces=root=>[...root.querySelectorAll('svg')].filter(s=>s.getAttribute('viewBox')==='0 0 48 48');
const hasBody=f=>{const p=f.parentElement;return!!p&&[...p.children].some(c=>c!==f&&/^(path|rect|ellipse|polygon)$/i.test(c.tagName)&&!/^none$/i.test(c.getAttribute('fill')||''))};
function sceneRule(sel){const sc=[...D.querySelectorAll(sel)];if(!sc.length)return'no scene on screen';for(const s of sc){const heads=s.querySelectorAll('.mof');if(heads.length)return`${heads.length} bare portrait(s), a floating head`;const fc=faces(s);if(!fc.length)return'no meeple in the scene';const loose=fc.filter(f=>!hasBody(f));if(loose.length)return`${loose.length} face(s) with no body`}return true}
// The lead's two ends: the start at the meeple's hand (inside the figure's reach), the end on the dog.
function leadRule(){const L=D.querySelector('.pwpark .pwlead');if(!L)return'no lead between meeple and dog';const n=(L.getAttribute('d').match(/-?[\d.]+/g)||[]).map(Number),[x0,y0]=n,[x1,y1]=n.slice(-2);const dog=[...D.querySelectorAll('.pwpark .pwpair > svg')].pop();if(!dog)return'no dog in the walk';const dx=+dog.getAttribute('x'),dy=+dog.getAttribute('y'),dw=+dog.getAttribute('width'),dh=+(dog.getAttribute('height')||dw*.55);
  const handOK=x0>=22&&x0<=36&&y0>=28&&y0<=44,collarOK=x1>=dx+dw*.55&&x1<=dx+dw*.85&&y1>=dy&&y1<=dy+dh;return handOK&&collarOK||`lead runs from (${x0},${y0}) to (${x1},${y1}); dog box ${dx},${dy} ${dw}x${dh}`}
const pets=[['rescue dog',{k:'dog',name:'Rex'}],['Billy',{k:'dog',name:'Billy',billy:1}]];
for(const[who,pet]of pets)for(const age of[24,82]){
  check(`Walk in the park with ${who} at ${age}: the whole meeple walks the dog`,()=>{clear();const m=me();m.age=age;m.pet={...pet,born:age-2,life:9999};E('petWalk(petM())');return sceneRule('.pwpark')});
  check(`Walk in the park with ${who} at ${age}: the lead joins hand and collar`,()=>leadRule());
}
check('Pony ride: the rider has a body',()=>{clear();const m=me();m.age=30;m.pet={k:'pony',name:'Clover',born:20,life:9999};E('petRide(petM())');return sceneRule('.pwpark')});
check('Dog runs across the screen: no floating head',()=>{clear();const m=me();m.pet={k:'dog',name:'Rex',born:20,life:9999};E('petCross()');const c=D.querySelector('.pcross');return!c||!c.querySelector('.mof')||'a bare portrait runs across the screen'});
// v72.69 (Loutra, 25 Dec: "too big ... its size needs to be realistic"): the pie on the windowsill is an ordinary pie, no wider than 26 of
// the scene's units (a meeple's head is about 22), and it carries no scores: the big pie does that. The drawing is about 95 wide.
check('Windowsill pie: the size of a real pie, with no scores on it',()=>{const m=me();m.age=30;const v={s:61,h:72,r:43,p:34,c:25,f:86};
  for(const flat of[true,false]){const d=D.createElement('div');d.innerHTML=w.PIEHome.render(w.PIEHome.sceneState(m,{slices:v,flat}));const g=d.querySelector('.ph-sill'),at=flat?'rented room':'house';if(!g)return at+': no pie';
    const wide=95*+(/scale\(([\d.]+)\)/.exec(g.getAttribute('transform'))||[])[1];if(!(wide>=14&&wide<=26))return`${at}: ${wide} wide`;if(/\d/.test(g.textContent))return`${at}: says "${g.textContent}"`}return true});
clear();
for(const b of bad)console.log('1 x '+b);
console.log(`games 1 / 1 errors ${errs}`);
process.exit(0);
