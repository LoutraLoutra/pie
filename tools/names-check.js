// Money names (v72.51): Hearthmere's names spell the UK acronym they stand for. Usage: node tools/names-check.js
// Fails when: a retired name is back in the game's text; an old nickname is used outside speech, letters and the Crier;
// the first use on a screen comes without its letters, or a later one repeats them; letters on their own have no tooltip;
// or a tooltip doesn't give the real UK name. The "what changed" history keeps its old names.
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const page=process.env.HTML||path.join(__dirname,'..','prototype','index.html'),dir=path.dirname(page);
const NAMES=[['Island Seed Account','ISA','Individual Savings Account'],['Junior Island Seed Account','JISA','Junior Individual Savings Account'],['Lifetime Island Seed Account','LISA','Lifetime Individual Savings Account'],
 ['HearthMere Revenue and Customs','HMRC','HM Revenue and Customs'],['National Hearth Service','NHS','National Health Service'],["Neighbours' Insurance",'NI','National Insurance'],['Pay As You Eat','PAYE','Pay As You Earn'],
 ['Value Added Tithe','VAT','Value Added Tax'],['Capital Grain Tithe','CGT','Capital Gains Tax'],['Inherited Hearth Tithe','IHT','Inheritance Tax'],['Universal Crust','UC','Universal Credit'],
 ['Flour Trade and Stock Exchange','FTSE','Financial Times Stock Exchange'],['Self-Invested Personal Pantry','SIPP','Self-Invested Personal Pension']];
const RETIRED=/Hearth Basket|Doorstep Basket|Hearth dues|Hearth Relief|(?<!National )Hearth Service|\bRelief office/;
// where people still say the old names: file -> the line must match this
const NICK=/Walled Garden|Table Tithe|Tithe Office/,SAID={'09-partners-world.js':/Tithe Office reminder/,'14-scenes.js':/paid into my Walled Garden/,'17-extras.js':/The Walled Garden (?:I opened|for my)/,'19-start.js':/a Walled Garden with my name/,'24-ticker.js':/Tithe Office/};
const bad=[];let errs=0;const no=(t,x)=>bad.push(t+' | '+x);
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/^\s*\/\/.*$/gm,'');
const files=[...fs.readdirSync(path.join(dir,'js')).filter(f=>f.endsWith('.js')).map(f=>'js/'+f),'index.html','home-scene.js'];
for(const f of files){const b=path.basename(f);if(b==='tips.js')continue;// its patterns must still know the old names, for saved diaries
 strip(fs.readFileSync(path.join(dir,f),'utf8')).split('\n').forEach((l,i)=>{if(b==='19-start.js')l=l.replace(/<li>.*<\/li>/g,'');
  const r=l.match(RETIRED);if(r)no('retired name in the text',`${b}:${i+1} ${r[0]}`);
  const n=l.match(NICK);if(n&&!(SAID[b]&&SAID[b].test(l)))no('an old name outside what people say',`${b}:${i+1} ${n[0]}`)})}
const w=new JSDOM(require('./page.js')(page),{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=m=>{errs++;console.log('ERR',m)}}}).window;
w.__show=h=>{const d=w.document.createElement('div');d.className='card';d.innerHTML=h;w.document.body.appendChild(d);w.eval('addTips')(d);return d};
const tipOf=sp=>{w.eval('showTip')(sp);return w.document.querySelector('#tipbox').textContent};
for(const[n,a,uk]of NAMES){
 let d=w.__show(`<p>The ${n} is here. The ${n} again.</p>`),t=d.textContent;
 if(t!==`The ${n} (${a}) is here. The ${n} again.`)no('first use should show the letters, once',t);
 const sp=d.querySelector('.tip');if(!sp)no('no tooltip',n);else{const x=tipOf(sp);if(!x.includes(`${n} (${a})`)||!x.includes(uk)||!x.includes('in the UK'))no('the tooltip does not give the UK name',x.slice(0,120))}
 d.remove();
 d=w.__show(`<p>The ${n} (${a}) is here.</p>`);if(d.textContent!==`The ${n} (${a}) is here.`)no('letters already there were changed',d.textContent);d.remove();
 d=w.__show(`<p>Your ${a} grew.</p>`);const s2=d.querySelector('.tip');if(!s2||!tipOf(s2).includes(uk)||d.textContent!==`Your ${a} grew.`)no('letters on their own are not explained',d.textContent);d.remove();
}
for(const[old,a]of[['Walled Garden','JISA'],['Table Tithe','IHT'],['Tithe Office','HMRC'],['Hearth Basket','ISA'],['Hearth Relief','UC'],['Hearth dues','NI']]){const d=w.__show(`<p>Gran's ${old}.</p>`),s=d.querySelector('.tip');if(!s||!tipOf(s).includes(`(${a})`)||d.textContent!==`Gran's ${old}.`)no('an old name in a saved diary is not explained',d.textContent);d.remove()}
console.log('games',bad.length||errs?0:1,'/ 1 errors',errs);bad.slice(0,30).forEach(b=>console.log('1 x bad money name:',b));process.exit(bad.length||errs?1:0);
