// Natural lines: collects the sentences a player can read, in the order they are written, for a reader to say aloud.
// A script can't hear whether a line sounds natural. This one only makes sure no new line reaches a player unread.
// Usage: node tools/lines.js                      lines new since the last reading (tools/lines-read.json)
//        SINCE=origin/main node tools/lines.js    lines this branch adds
//        node tools/lines.js mock-up.html ...     every line in a mock-up (or any .js file)
//        ALL=1 node tools/lines.js [34-once ...]  every line in the game, or in the files named
//        node tools/lines.js --release            exits 1 if there are unread lines
//        node tools/lines.js --read v72.43        after reading: marks everything committed so far as read
// SPOKEN=1 keeps only lines somebody says aloud. The brief for the reader: tools/NATURAL-LINES.md.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'),FILE=process.env.LEDGER||path.join(__dirname,'lines-read.json'),JS='prototype/js';
const git=(...a)=>execFileSync('git',a,{cwd:ROOT,encoding:'utf8',maxBuffer:1<<28,stdio:['ignore','pipe','pipe']});

// Every string in a piece of JavaScript: [{line, text}]. A sum or name inside a template becomes {…}; strings inside it are listed too.
const KW=/(?:^|[^\w$.])(?:return|typeof|case|in|of|delete|void|else|do)$/;
function strings(src,first=1){const out=[];let i=0,line=first,prev='';
  const step=()=>{if(src[i]==='\n')line++;return src[i++]};
  const esc=()=>{step();const c=step();if(c==='n')return' ';if(c==='\n')return'';
    if(c==='u'||c==='x'){const m=(c==='u'?/^(?:\{([\da-f]+)\}|([\da-f]{4}))/i:/^()([\da-f]{2})/i).exec(src.slice(i,i+10));if(m){i+=m[0].length;return String.fromCodePoint(parseInt(m[1]||m[2],16))}}return c};
  function code(inTpl){let depth=0;while(i<src.length){const c=src[i],d=src[i+1];
    if(/\s/.test(c)){step();if(/[\w$]$/.test(prev))prev+=' ';continue}
    if(c==='/'&&d==='/'){while(i<src.length&&src[i]!=='\n')i++;continue}
    if(c==='/'&&d==='*'){while(i<src.length&&!(src[i]==='*'&&src[i+1]==='/'))step();i+=2;continue}
    if(c==="'"||c==='"'){const o={line,text:''};out.push(o);step();while(i<src.length&&src[i]!==c)o.text+=src[i]==='\\'?esc():step();step();prev='x';continue}
    if(c==='`'){const o={line,text:''};out.push(o);step();while(i<src.length&&src[i]!=='`'){if(src[i]==='\\')o.text+=esc();else if(src[i]==='$'&&src[i+1]==='{'){i+=2;o.text+='{…}';prev='';code(true)}else o.text+=step()}step();prev='x';continue}
    if(c==='/'){const p=prev.trimEnd();if(!p||/[(,=:[!&|?{};+\-*%<>~^]$/.test(p)||KW.test(p)){let set=false;step();while(i<src.length&&(src[i]!=='/'||set)){if(src[i]==='\\')i++;else if(src[i]==='[')set=true;else if(src[i]===']')set=false;step()}step();while(/[a-z]/.test(src[i]||''))i++;prev='x';continue}}
    if(inTpl){if(c==='{')depth++;else if(c==='}'&&!depth--){i++;return}}
    prev=(prev+step()).slice(-12)}}
  code(false);return out}

// Words a player reads, or '' for markup, styles, keys and short labels.
function prose(t){let s=t.replace(/<(style|script)[\s\S]*?<\/\1>/g,' ').replace(/<\/?(?:b|i|em|strong|span|u)\b[^<>]*>/g,'').replace(/<[^<>]*>/g,' / ').replace(/^[^<]*?"\s*\/?>/,'').replace(/<[^>]*$/,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&(?:rsquo|#39);/g,'’').replace(/&[lr]dquo;/g,'"').replace(/\s+/g,' ').replace(/^(?: ?\/)+ ?| ?(?:\/ ?)+$/g,'').replace(/(?:\/ )+/g,'/ ').trim();
  const w=s.replace(/\{…\}/g,' ').match(/[A-Za-z][A-Za-z'’-]*/g)||[];
  if(w.length<(spoken(s)?2:3)||/^https?:|\b[a-z-]+="/.test(s)||!/[a-z]{2}/.test(s)||/[a-z-]+:\s?[^;{}]+;|^[.#@][\w-]+|[{}]\s*$(?<!…\})|=>|\bvar\(|^[MmLl]\s?-?[\d.]/.test(s))return'';
  if(!/[.!?…”"’]/.test(s.replace(/\{…\}/g,''))&&w.length<6)return'';
  return s}
const spoken=s=>/[“”"]/.test(s);
const fromText=(name,txt)=>{const L=[];if(/\.html?$/.test(name)){let last=0;const re=/<script\b[^>]*>([\s\S]*?)<\/script>/g;let m;while(m=re.exec(txt)){const at=m.index+m[0].indexOf('>')+1;L.push(...strings(m[1],txt.slice(0,at).split('\n').length))}
    const body=txt.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g,x=>x.replace(/[^\n]/g,' ')).replace(/<!--[\s\S]*?-->/g,x=>x.replace(/[^\n]/g,' '));body.split('\n').forEach((t,i)=>L.push({line:i+1,text:t}))}else L.push(...strings(txt));
  return L.map(o=>({file:path.basename(name),line:o.line,text:prose(o.text)})).filter(o=>o.text)};
const now=()=>fs.readdirSync(path.join(ROOT,JS)).filter(f=>f.endsWith('.js')).flatMap(f=>fromText(f,fs.readFileSync(path.join(ROOT,JS,f),'utf8'))).concat(fromText('index.html',fs.readFileSync(path.join(ROOT,'prototype/index.html'),'utf8')));
// After a squash merge the marked commit is only on GitHub, so fetch it when a fresh clone lacks it.
const have=ref=>{try{git('cat-file','-e',ref+'^{commit}')}catch{git('fetch','-q','origin',ref)}return ref};
const then=ref=>new Set(git('ls-tree','--name-only',ref,JS+'/','prototype/index.html').trim().split('\n').filter(f=>/\.(js|html)$/.test(f)).flatMap(f=>fromText(f,git('show',`${ref}:${f}`))).map(o=>o.text));
const fresh=(L,old)=>L.filter(o=>!old.has(o.text));
const list=L=>{let h='',s='';for(const o of L){const k=`${o.file}:${o.line}`;if(k!==h)s+=`\n## ${h=k}\n`;s+=`- ${spoken(o.text)?'[said] ':''}${o.text}\n`}return s};
module.exports={strings,prose,spoken,fromText,fresh,list};

if(require.main===module){const a=process.argv.slice(2),led=()=>JSON.parse(fs.readFileSync(FILE,'utf8'));
  if(a[0]==='--read'){if(!/^v\d+\.\d+$/.test(a[1]||'')){console.error('usage: node tools/lines.js --read vNN.NN');process.exit(2)}
    if(git('status','--porcelain','--','prototype').trim()){console.error('Commit prototype/ first: only committed lines can be marked as read.');process.exit(2)}
    const commit=git('rev-parse','HEAD').trim();fs.writeFileSync(FILE,JSON.stringify({commit,version:a[1]},null,2)+'\n');console.log(`Everything up to ${a[1]} (${commit.slice(0,7)}) is marked as read.`);process.exit(0)}
  const rel=a[0]==='--release';if(rel)a.shift();
  const files=a.filter(f=>/\.(html?|js)$/.test(f)&&fs.existsSync(f));let L,what;
  if(files.length){L=files.flatMap(f=>fromText(f,fs.readFileSync(f,'utf8')));what=files.map(f=>path.basename(f)).join(', ')}
  else{L=now();if(process.env.ALL)what='the whole game';else{const ref=process.env.SINCE||led().commit;L=fresh(L,then(have(ref)));what=process.env.SINCE?`new since ${ref}`:`unread since ${led().version}`}if(a.length){L=L.filter(o=>a.some(x=>o.file.startsWith(x)));what+=` (${a.join(', ')})`}}
  if(process.env.SPOKEN)L=L.filter(o=>spoken(o.text));
  console.log(`# Lines to read aloud: ${what}\n\n${L.length} lines, ${L.filter(o=>spoken(o.text)).length} of them said by somebody. Brief: tools/NATURAL-LINES.md\n${list(L)}`);
  if(rel&&L.length){console.error(`${L.length} lines nobody has read aloud. Read them (tools/NATURAL-LINES.md), settle the flags, then run --read.`);process.exit(1)}}
