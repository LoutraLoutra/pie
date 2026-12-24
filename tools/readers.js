// Cuts one recorded game down to its drawn scenes, big moments, births and deaths, for the readers in READERS.md.
// A whole game is about 45,000 words of transcript, mostly plans and accounts; the scenes are about a tenth of that.
//
//   SCREENS=1 PERSONA=story FAMILY=2 OUT=/tmp/g node tools/journey.js 1
//   node tools/readers.js /tmp/g/<game>-screens.json /tmp/readers
//
// Writes /tmp/readers/game.md (the whole cut) and /tmp/readers/parts/01.md, 02.md… Each part but the last ends on a choice
// the player hasn't answered yet, so a first-time reader can say what they would do before opening the next one.
// STOPS below names those choices by their title. A new trap or once-only choice belongs in it.
const fs=require('fs'),path=require('path');
const STOPS=/^((October|January), six o'clock|By the kettle|Orchard Lane|Pear Lane|School Row|Mint Lane|What goes in\?|At the school gate|Till Easter|My coat|A message)$/,APRIL=/^The first Sunday in April$/;
const [,,file,out]=process.argv;if(!file||!out){console.error('node tools/readers.js <game>-screens.json <out folder>');process.exit(1)}
let R=JSON.parse(fs.readFileSync(file));
// The bot may live the childhood more than once before it sets off: keep the last one.
const s0=R.map(x=>x.phase==='setup'&&/is four$/.test(x.title)).lastIndexOf(true),first=R.slice(0,s0).map(x=>/Who is in the cradle/.test(x.title)).lastIndexOf(true);
R=R.slice(Math.max(0,first+1));
const SKIP=/^(Two free evenings a week|And so the year went)$/;
const raw=o=>(o.match(/"([\s\S]*)"$/)||[,o])[1].trim();
// journey.js cuts a button's words at 40 letters and runs its small print on: find both again, whole, among the screen's lines.
const btn=(x,o)=>{const t=raw(o),q=s=>s.replace(/\s+/g,'');let b=null;x.lines.forEach((l,i)=>{const h=x.lines[i+1]||'';if(q(t).startsWith(q(l))&&(!b||l.length>b.l.length)){const r=q(t).slice(q(l).length);b={l,h:r&&q(h).startsWith(r)?h:'',i}}else if(!b&&t.length>=39&&q(l).startsWith(q(t)))b={l,h:x.lines[i+1]||'',i}});return b?{t:b.l+(b.h?` (${b.h})`:''),used:[b.i,...(b.h?[b.i+1]:[])]}:{t,used:[]}};
// A funeral page also holds accounts and the news: only what was said, and the last line, is story.
const funeral=x=>{const a=Math.max(0,x.lines.findIndex(l=>/'s life, ages/.test(l))),i=x.lines.findIndex(l=>/^The estate of/.test(l)),j=x.lines.findIndex(l=>/what would .+ tell an 18-year-old/.test(l));return[...x.lines.slice(a,i<0?a+25:i).filter(l=>!/^\d+ keepsakes/.test(l)),...(j<0?[]:x.lines.slice(j,j+7))]};
// Bankruptcy, a lost home, dreams and the people a gift helped stay in: a funeral speaks of them, and without them its lines look like mistakes (24 Dec trial).
const keep=[];for(const x of R){
  const scene=/\b(fmmo|birth|death|bk|homeless|rentw|dream|mon|talk|helped|tea|care)\b/.test(x.dlg)&&!SKIP.test(x.title),fun=x.phase==='handover'&&!x.dlg;
  if(!scene&&!fun)continue;
  const lines=fun?funeral(x):x.lines,p=keep.at(-1);
  if(p&&p.title===x.title&&p.lines.join()===lines.join()){p.tap=x.tap;continue}
  keep.push({...x,lines,fun})}
let head='',H=x=>{const h=`Life ${x.gen}, ${x.phase==='setup'?'childhood':x.phase==='handover'?'the funeral':`${x.name}, aged ${x.age}`}`;if(h===head)return'';head=h;return`\n## ${h}\n`};
const opts=x=>x.fun?[]:x.opts.map(o=>btn(x,o)).filter(o=>o.t);
// One or two loose words in a row are labels inside the drawing.
const body=(x,O)=>{const used=new Set(O.flatMap(o=>o.used)),out=[];let pic=[];const end=()=>{if(pic.length)out.push(`[In the picture: ${pic.join(', ')}]`);pic=[]};
  x.lines.forEach((l,i)=>{if(used.has(i)||(O.length===1&&l===O[0].t)||l===x.title||/^AGE \d+$/.test(l)||l==='Continue')return;if(!x.fun&&l.split(' ').length<=2&&!/[.!?”:]$/.test(l))pic.push(l);else{end();out.push(l)}});end();return out.join('\n')};
const ask=x=>{const O=opts(x);return H(x)+`\n**${x.title||'At the Long Table'}**\n\n`+body(x,O)+(O.length>1?'\n\nChoices:\n'+O.map(o=>'- '+o.t).join('\n'):'')+'\n'};
const did=x=>opts(x).length>1&&x.tap?`\n> The player chose: ${btn(x,x.tap).t}\n`:'';
const parts=[''];for(const x of keep){parts[parts.length-1]+=ask(x);
  if(opts(x).length>1&&(STOPS.test(x.title)||APRIL.test(x.title)))parts.push('');
  parts[parts.length-1]+=did(x)}
fs.mkdirSync(path.join(out,'parts'),{recursive:true});for(const f of fs.readdirSync(path.join(out,'parts')))if(/^\d\d\.md$/.test(f))fs.unlinkSync(path.join(out,'parts',f));
parts.forEach((t,i)=>fs.writeFileSync(path.join(out,'parts',String(i+1).padStart(2,'0')+'.md'),t.trim()+'\n'));
fs.writeFileSync(path.join(out,'game.md'),parts.join('').trim()+'\n');
console.log(`${keep.length} scenes of ${R.length} screens, ${parts.join(' ').split(/\s+/).length} words, ${parts.length} parts`);
