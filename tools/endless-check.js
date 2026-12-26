// Endless mode check. Added 22 Dec 2026 after bots found house prices with no ceiling (90 years' pay by generation 8),
// prices that were redrawn at every handover, and a family letter quoting a different price from the engine's.
//  1. A new generation never changes the prices already lived through, and no overnight jump at a handover.
//  2. After generation 3 the price line stays under its ceiling (HPTOP), leaving room for a boom.
//  3. The family letter and the "will they ever afford a home" worry read the engine's own price.
//  4. The Crier names the right generation.
//  5. Food costs the same through generation 3, then only rises, faster in spells with storms, never past its ceiling, and never redraws the past.
//  6. The food line in the budget is what the meeple is charged: rent, pets and the budget lines add up to costs().
//  7. In every game, one life to endless, a run of booms never carries homes far from their long-run line, or past HPTOP (Max, 26 Dec: 74 years of a first wage).
// Usage: node tools/endless-check.js [worlds]   (HTML=/path/to/index.html to check another build)
const {JSDOM}=require('jsdom');const html=require('./page.js')();const N=+process.argv[2]||40;
const w=new JSDOM(html,{runScripts:'dangerously',beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=()=>({});w.setTimeout=()=>0;w.onerror=e=>{errs++;console.log('ERR',e)}}}).window;
let errs=0,done=0;const bad={},fail=(k,x)=>{(bad[k]??={n:0,x}).n++};const P=w.__pie,E=s=>w.eval(s);
const L=E('CPA*YPC');
for(let i=0;i<N;i++){const pl=['gentle','real','harsh'][i%3];
  Object.assign(P.S.su,{gens:3,endless:true,pull:pl,bots:['sita'],same:true});P.S=P.newGame(P.S.su);let prev=E('hpArr().slice()'),pf=E('foodArr().slice()');
  for(let g=4;g<=9;g++){P.S.gens=g;E('extendWorld()');const a=E('hpArr().slice()');
    if(prev.some((v,j)=>Math.abs(v-a[j])>1e-9))fail('past prices redrawn at a handover',`${pl} gen ${g}`);
    const j=(g-1)*L,step=a[j+1]/a[j];if(step<.85||step>1.15)fail('price jump at a handover',`${pl} gen ${g} x${step.toFixed(2)}`);
    /* booms and slumps cancel out over a generation, so at each handover the price sits on its long-run line */const top=Math.max(E("typeof HPTOP==='number'?HPTOP:4.5"),a[3*L]),at=a[j];if(at>top*1.001)fail('house prices pass their ceiling',`${pl} gen ${g} ${at.toFixed(1)}x`);if(Math.max(...a.slice(3*L))>top*2.5)fail('a boom runs away',`${pl} gen ${g}`);prev=a}
  {const T=E('FDTOP'),W=P.S.W;if(pf.some(v=>v!==1))fail('food moves before generation 4',pl);const f=E('foodArr().slice()');let calm=0,storm=0;
    for(let j=1;j<f.length;j++){const c=Math.floor((j-1)/E('YPC')),r=f[j]/f[j-1]-1;if(j<=3*L&&r)fail('food moves before generation 4',pl);if(r<0||f[j]>T+1e-9)fail('food falls back or passes its ceiling',pl);if(j>3*L&&f[j]<T)((W[c].sh||[]).includes('climate'))?storm=r:calm=r}
    if(f[f.length-1]<1.3)fail('food does not get dearer',`${pl} ${f[f.length-1].toFixed(2)}x`);if(storm&&calm&&storm<=calm)fail('storms do not push food up faster',pl);
    /* the sum on the bill and the lines on screen, in generation 7 */P.S.ch=6*14+5;P.S.gens=9;for(const l of[-1,0,1,2]){const r=E(`(()=>{const m=S.fam[0].m,o=m.bud;m.bud={food:${l},bills:0,move:1,small:-1};const lines=BUD.reduce((a,[k,,p])=>a+budP(m,k,p)*(1+BUDM[m.bud[k]+1]),0),want=lines+rentOf(m)+petC(m),rest=(m.home>0?Math.round(m.home*.006):0)+(m.life||0)+m.tmp.reduce((a,t)=>a+(t.d>0?0:t.a),0)+Math.round((m.hd||0)*150),raw=m.cost+coreUp(m)-rentOf(m)-petC(m);const x=raw>=3000?costs(m)-rest-want:0,u=foodUp(m);m.bud=o;return[x,u]})()`);if(Math.abs(r[0])>1)fail('the food line is not what is charged',`${pl} off by ${r[0].toFixed(0)}`);if(!(r[1]>1))fail('a generation 7 meeple pays the old food price',pl)}P.S.ch=0}
  for(const g of [1,4,8]){const t=E(`crierHTML(${g-1}).match(/today · (\\S+) generation/)[1]`);const want={1:'First',4:'Fourth',8:'Eighth'}[g];if(t!==want)fail('Crier names the wrong generation',`gen ${g}: ${t}`)}
  done++}
/* 7: the worst hands that can be dealt, not only random ones: every boom in one stretch, and the slumps in another */
for(const pl of ['gentle','real','harsh'])for(const gens of [1,3])for(const from of [0,gens*14-14])for(const [hot,cold] of [['boom','slump'],['slump','boom']]){Object.assign(P.S.su,{gens,endless:false,pull:pl});P.S.gens=gens;const n=gens*14;P.S.W=Array.from({length:n},(_,c)=>({type:c>=from&&c<from+9?hot:cold,cy:0,yrs:[]}));
  const a=E('hpArr().slice()'),t=E('pull().hpy[0]'),T=E("typeof HPTOP==='number'?HPTOP:4.5");if(Math.max(...a)>T*1.0001)fail('house prices pass their ceiling in a set game',`${pl}, ${gens} lives: ${Math.max(...a).toFixed(1)}x`);
  const off=a.map((v,j)=>v/Math.min(T,Math.pow(1+t,j)));if(Math.max(...off)>1.5||Math.min(...off)<.6)fail('booms or slumps pile up in house prices',`${pl}, ${gens} lives: ${Math.min(...off).toFixed(2)} to ${Math.max(...off).toFixed(2)} of the long-run line`)}
const src=E('kidWorry.toString()')+html;if(/DRX\((?:pull\(\)|D0)\.hp,/.test(src))fail('a price on screen is not the engine\'s own','reads DRIFT.hp');
console.log(`games ${done} / ${N} errors ${errs}`);for(const k in bad)console.log(`${bad[k].n} x ${k} (e.g. ${bad[k].x})`);
process.exit(errs||done<N||Object.keys(bad).length?1:0);
