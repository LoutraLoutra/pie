// What the journey bots read on every screen, for three double loops (docs/loops/README.md):
//   tooltips       words a newcomer won't know with no tooltip, and tooltips that open badly
//   show-not-tell  lines that explain, repeat, name a feeling or put numbers on a big moment
//   peaks          each big moment: its lead-up, its numbers, what crowds it, and whether it is called back later
// journey.js calls page() in the browser on each new screen, add() on the result, and the report functions at the end.
const fs=require('fs'),path=require('path');
const WORDS=JSON.parse(fs.readFileSync(path.join(__dirname,'tip-words.json'),'utf8')).words;

// Big moments, by the class of their pop-up (showMo's k in 13-panels.js). The funeral is a whole screen, not a pop-up.
const PEAKS={birth:'a birth',death:'a death',dream:'a dream come true',love:'falling in love',split:'a parting',ill:'a serious illness',bk:'bankruptcy',homeless:'losing the home',fost:'a child in care'};

// Runs in the page. Needs no arguments beyond the list of hard words, so it can be passed to page.evaluate.
function page(words){
  const vis=e=>e&&(!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  const NOT='script,style,svg,textarea,select,[hidden],#tipbox,#notesp,#notesfab,#tkbar,.notestoast';
  const dl=[...document.querySelectorAll('[role=dialog],.mo,[aria-modal=true],.tutcard')].filter(vis).filter(e=>!e.closest('#notesp,#notes')),dlg=dl[dl.length-1]||null;
  const roots=dlg?[dlg]:[...document.querySelectorAll('main,#plan,#meeple,#tbl')].filter(vis).filter((e,i,a)=>!a.some(o=>o!==e&&o.contains(e)));
  const S=window.__pie&&__pie.S,F=S&&S.fam&&S.fam.find(f=>f.human),m=F&&F.m;
  const out={kind:dlg?String(dlg.className).split(/\s+/).filter(c=>c!=='mo'&&c!=='out')[0]||'dialog':'',phase:S&&S.phase,gen:S?Math.floor((S.ch||0)/14)+1:0,name:m&&m.name,age:m&&m.age,lines:[],gaps:[],bad:[],
    names:m?[...(m.kids||[]).map(k=>k.name),m.pt&&m.pt.name,...(m.pets||[]).map(p=>p.name),m.pet&&m.pet.name,m.mentee&&m.mentee.name,...(m.anc||[]).map(a=>a.name)].filter(Boolean):[]};
  // Lines, with where they sit: a choice has to be told, so it is marked and never listed as telling.
  const seen=new Set();
  for(const r of roots){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const p=n.parentElement;if(!p||n.data.trim().length<2||p.closest(NOT)||!vis(p))continue;
      let b=p;while(b!==r&&/^inline/.test(getComputedStyle(b).display)&&!b.matches('button'))b=b.parentElement;if(seen.has(b))continue;seen.add(b);
      // A box that holds other boxes would read the whole panel as one line: take only its own words.
      if([...b.children].some(c=>!/^(inline|none)/.test(getComputedStyle(c).display)))b=p;if(b!==p||!seen.has(p))seen.add(b);
      const t=(b.innerText||'').replace(/\s+/g,' ').trim();if(t.length>2&&t.length<900)out.lines.push({t,choice:!!b.closest('button,.opt,.chopts,.chip,label,[data-c]')||!!b.querySelector('button')})}}
  // Hard words: on screen, with nothing on this screen (this pop-up, when one is open) that explains them.
  const tipped=new Set(),blind=new Map();
  for(const r of roots)r.querySelectorAll('.tip').forEach(t=>{if(vis(t))tipped.add(t.dataset.g)});
  for(const r of roots){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const p=n.parentElement;if(!p||p.closest(NOT)||!vis(p))continue;const own=p.closest('.tip,[data-tip],[data-tiph]');
      const rg=new RegExp(GRX.source,'g');let k;while((k=rg.exec(n.data))){const g=gfind(k[1]);if(g&&!tipped.has(g[1])&&!own&&!blind.has(g[1]))blind.set(g[1],{word:g[1],why:'in the glossary, but not marked here',ctx:n.data})}
      for(const x of words){const k=new RegExp('\\b(?:'+x+')\\b','i').exec(n.data);if(k&&!own&&!gfind(k[0])&&!blind.has(k[0].toLowerCase()))blind.set(k[0].toLowerCase(),{word:k[0].toLowerCase(),why:'not in the glossary',ctx:n.data})}}}
  out.gaps=[...blind.values()].map(g=>({...g,ctx:g.ctx.replace(/\s+/g,' ').trim().slice(0,120)}));
  // Every tooltip opens with something in it, inside the screen.
  const shown=window.__tipsSeen||(window.__tipsSeen=new Set());
  for(const r of roots)for(const e of r.querySelectorAll('.tip,[data-tip],[data-tiph]')){const key=e.dataset.g||e.dataset.tiph||e.dataset.tip;if(!key||shown.has(key)||!vis(e))continue;const q=e.getBoundingClientRect();if(q.bottom<0||q.top>innerHeight||!q.width)continue;shown.add(key);
    showTip(e);const b=tipBox.getBoundingClientRect(),t=tipBox.innerText.trim(),what=(e.textContent||e.getAttribute('aria-label')||key).trim().replace(/\s+/g,' ').slice(0,40);
    if(!tipBox.classList.contains('on')||!t)out.bad.push(['tooltip opens empty',what]);
    else if(/\bNaN\b|\bundefined\b|\[object |\$\{/.test(t))out.bad.push(['broken text in a tooltip',`${what}: ${t.slice(0,100)}`]);
    else if(b.top<-1||b.left<-1||b.right>innerWidth+1||b.bottom>innerHeight+1)out.bad.push(['tooltip runs off the screen',`${what} (${Math.round(b.width)}x${Math.round(b.height)} at ${Math.round(b.left)},${Math.round(b.top)} on ${innerWidth}x${innerHeight})`]);
    hideTip();tipBox.innerHTML=""}
  return out}

const make=()=>({screens:[],gaps:new Map(),bad:new Map()});
function add(L,s){
  const key=s.name+'/'+s.age,at=`gen ${s.gen}, ${s.name} ${s.age}, ${s.phase}${s.kind?' ['+s.kind+']':''}`;
  L.screens.push({...s,key,at});
  for(const g of s.gaps){const k=g.word+'|'+g.why,x=L.gaps.get(k)||{...g,n:0,at};x.n++;L.gaps.set(k,x)}
  for(const[k,ex]of s.bad){const x=L.bad.get(k)||{n:0,ex:[]};x.n++;if(x.ex.length<4)x.ex.push(ex);L.bad.set(k,x)}}

// ---- show, not tell ----
const STAT=/(Health|People|Purpose|Fun|Wealth|Freedom)\s*[+−-]\s*\d+/;
const FEEL=/\b(is|are|was|were|feels?|felt|looks?|seems?|very|so)\s+(sad|happy|lonely|proud|worried|scared|angry|heartbroken|delighted|devastated|relieved|exhausted|miserable|anxious|grateful)\b/i;
const MORAL=/\b(that's why|the lesson|remember that|it pays to|it's (always )?(better|best|worth)|the (sooner|earlier|longer)\b.{3,60}\bthe|you should|don't forget)\b/i;
const quoted=t=>/^[“"‘']/.test(t);
const norm=(t,names)=>{for(const n of names)t=t.split(n).join('X');return t.replace(/\d[\d,.]*/g,'#')};
const REP=4,MINW=9;// an explanation of 9+ words, met in 4 or more different turns of one game
function telling(L){
  const names=[...new Set(L.screens.flatMap(s=>[s.name,...s.names]).filter(Boolean))].sort((a,b)=>b.length-a.length),R=new Map();
  for(const s of L.screens)for(const{t,choice}of s.lines){if(choice)continue;const w=t.split(' ').length,k=norm(t,names),x=R.get(k)||{ex:t,words:w,turns:new Set(),at:s.at,why:new Set()};x.turns.add(s.key);
      if(!quoted(t)&&FEEL.test(t))x.why.add('names the feeling');if(MORAL.test(t))x.why.add('says the lesson');if(PEAKS[s.kind]&&STAT.test(t))x.why.add('puts numbers on a big moment');R.set(k,x)}
  for(const x of R.values())if(x.words>=MINW&&x.turns.size>=REP)x.why.add('explains again');
  return[...R.values()].filter(x=>x.why.size).map(x=>({ex:x.ex,at:x.at,turns:x.turns.size,read:x.words*x.turns.size,why:[...x.why]})).sort((a,b)=>b.read-a.read)}

// ---- peaks and callbacks ----
function peaks(L){
  const P=[],S=L.screens,has=(s,n)=>s.lines.some(l=>new RegExp('(^|[^\\p{L}])'+n+'($|[^\\p{L}])','u').test(l.t));
  S.forEach((s,i)=>{const funeral=s.phase==='handover'&&!s.kind&&!(S[i-1]&&S[i-1].phase==='handover');if(!PEAKS[s.kind]&&!funeral)return;
    const text=s.lines.map(l=>l.t).join(' / '),title=(s.lines[0]||{}).t||'';if(P.length&&P[P.length-1].title===title&&P[P.length-1].key===s.key)return;
    // Who it is about: someone in the family named in the moment (not the meeple, who is named everywhere).
    const who=funeral?s.name:s.names.find(n=>text.includes(n)),turns=(from,to,n)=>new Set(S.slice(from,to).filter(x=>x.key!==s.key&&has(x,n)).map(x=>x.key)).size;
    let next=S.slice(i+1).find(x=>x.kind!==s.kind);if(!next||next.key!==s.key||!next.kind||funeral)next=null;
    P.push({key:s.key,line:(s.lines[1]||{}).t||'',kind:funeral?'the funeral':PEAKS[s.kind],title,at:s.at,words:text.split(/\s+/).length,stat:(text.match(STAT)||[])[0]||'',who,before:who?turns(0,i,who):null,after:who?turns(i+1,S.length,who):null,next:next?`${next.kind}: ${(next.lines[0]||{}).t||''}`.slice(0,60):''})});
  const seen={};P.forEach(p=>{const k=(p.kind===PEAKS.dream?p.line:p.title).replace(/\d+/g,'#');seen[k]=(seen[k]||0)+1;p.nth=seen[k]});return P}
const flags=p=>[p.nth>2?`seen ${p.nth} times`:'',p.stat?`numbers in the moment (${p.stat})`:'',p.who&&p.before===0&&p.kind!=='a birth'&&p.kind!=='falling in love'?`${p.who} was never on screen before`:'',p.who&&p.after===0?`${p.who} is never mentioned again`:'',p.next?`straight into "${p.next}"`:''].filter(Boolean);

const esc=t=>String(t).replace(/\|/g,'/').slice(0,220);
const row=x=>`| ${x.read} | ${x.turns} | ${x.why.join(', ')} | ${esc(x.ex)} | ${x.at} |`,HEAD='| Words read | Turns | Why it is listed | Line | First seen |\n|---|---|---|---|---|\n';
function tellMd(G){let md='# Show, not tell: where the game explains\n\nWords read = words in the line x turns it came back in. Choices are left out: a choice has to say what it does.\nWhat to do with this list: `tools/SHOW-NOT-TELL.md`.\n';
  for(const g of G){const T=telling(g.log),said=T.filter(x=>x.why.some(w=>w!=='explains again')),again=T.filter(x=>!said.includes(x));
    md+=`\n## ${g.tag}: ${T.length} lines, ${T.reduce((a,x)=>a+x.read,0)} words read\n\n### Feelings named, lessons said, numbers on big moments (${said.length})\n\n${said.length?HEAD+said.slice(0,20).map(row).join('\n'):'None.'}\n\n### Explained again and again (${again.length})\n\n${again.length?HEAD+again.slice(0,20).map(row).join('\n'):'None.'}\n`}return md}
function peakMd(G){let md='# Emotional peaks and callbacks\n\nEvery big moment, in order. "Before" and "after" count the other turns whose screens name the person. The reader (tools/STORY-CHECK.md) judges whether each one lands; this list only says where to look.\n';
  for(const g of G){const P=peaks(g.log),bare=P.filter(p=>!flags(p).length).length;md+=`\n## ${g.tag}: ${P.length} peaks, ${bare} with nothing flagged\n\n| When | Moment | About | Before | After | Look at |\n|---|---|---|---|---|---|\n`+P.map(p=>`| ${p.at} | ${p.kind}: ${esc(p.title)} | ${p.who||''} | ${p.before??''} | ${p.after??''} | ${flags(p).join('; ')} |`).join('\n')+'\n'}return md}
module.exports={WORDS,page,make,add,telling,peaks,flags,tellMd,peakMd};
