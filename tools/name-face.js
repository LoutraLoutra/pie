// Name/face check: a meeple's name matches how their face looks (Loutra, 20 Dec, after the Gabe run:
// Gabe and Hugo had been dealt women's faces, because only ~90 men's names were tagged and every other
// name was drawn as a woman). Prints "N x bad face: ..." for each failure, so tools/ci-check.sh fails on it.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{url:'https://pie.test/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
const w=dom.window,E=s=>w.eval(s);let errs=0;const bad=[];
function check(name,fn){try{const r=fn();if(r!==true)bad.push(`bad face: ${name}${r?': '+r:''}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad face: ${name}: ${e.message}`)}}
const FEM=n=>E(`FEMN.has(${JSON.stringify(n)})`),NEU=n=>E(`NEUT.has(${JSON.stringify(n)})`),MAL=n=>E(`MALE.has(${JSON.stringify(n)})`);
const pool=E('[...new Set([...NAMES,...Object.values(REGN).flatMap(r=>r.g||[])])]');
// Who is wrong: a woman's or man's name on the other sex's face (fs odd = woman's face).
const wrong=p=>p&&p.name&&!NEU(p.name)&&(FEM(p.name)!==(p.fs%2===1));
check('Every given name is tagged exactly once (woman, man or anyone)',()=>{const b=pool.filter(n=>[FEM(n),NEU(n),MAL(n)].filter(Boolean).length!==1);return!b.length||b.slice(0,8).join(', ')});
check('Every tagged name gets a face of the same sex',()=>{const b=pool.filter(n=>!NEU(n)&&wrong({name:n,fs:E(`sx(${JSON.stringify(n)},123456789)`)}));return!b.length||b.slice(0,8).join(', ')});
check('Names from the Gabe run: Gabe and Hugo are men, Wren a woman',()=>{const s=n=>E(`sx("${n}",916315865)`)%2;return s('Gabe')===0&&s('Hugo')===0&&s('Wren')===1||'wrong sex'});
// Deal meeples, partners, children and grandchildren the way the game does, and look at every one.
const people=E(`(()=>{const out=[];for(let i=0;i<300;i++){const m=deal(1000+i*7919);out.push({w:'meeple',name:m.name,fs:m.fs});m.age=30;const c=ptCand(m);out.push({w:'partner',name:c.name,fs:c.fs,want:ptWantM(m)});try{newKid(m,30);const k=m.kids[m.kids.length-1];out.push({w:'child',name:k.name,fs:k.fs});newGrand(m);out.push({w:'grandchild',name:m.grand.name,fs:m.grand.fs})}catch(e){}}return out})()`);
check('Dealt meeples, partners, children and grandchildren: name and face agree',()=>{const b=people.filter(wrong);const kinds=new Set(people.map(p=>p.w));return!b.length&&kinds.size===4||`${b.length} of ${people.length}, e.g. ${b.slice(0,4).map(p=>p.w+' '+p.name).join(', ')} (kinds ${[...kinds]})`});
check('Partners never get a name that fits anyone',()=>{const b=people.filter(p=>p.w==='partner'&&NEU(p.name));return!b.length||b.map(p=>p.name).slice(0,5).join(', ')});
// Faces: hair follows the face's sex. Long hair, buns and headscarves on men, or cropped hair on women, stay rare.
const look=fs=>{const P=E(`faceParts(${fs},{age:30})`),s=P.back+P.head;return{long:/M9 27c0-12|M10 22v20|cx="24" cy="9"|M7 30c0 8/.test(s),scarf:/M7 30c0 8/.test(s),crop:/opacity="\.85"|M10 25a14 14 0 0 1 28 0c-3-6-9-9/.test(s)&&!/M9 27c0-12|M10 22v20|cx="24" cy="9"|r="17"/.test(s)}};
check('Faces: hair matches the sex (men rarely long-haired, never headscarved; women rarely cropped)',()=>{let mL=0,mS=0,fC=0,n=0;for(let i=0;i<2000;i++){const fs=(i*2654435761)>>>0;const L=look(fs);if(fs%2===0){mL+=L.long;mS+=L.scarf}else fC+=L.crop;n++}const r=x=>x/(n/2);return r(mL)<.1&&mS===0&&r(fC)<.1||`men long ${(r(mL)*100).toFixed(0)}%, scarves ${mS}, women cropped ${(r(fC)*100).toFixed(0)}%`});
for(const b of bad)console.log('1 x '+b);
console.log(`games 1 / 1 errors ${errs}`);
process.exit(0);
