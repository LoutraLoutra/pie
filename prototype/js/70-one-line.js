/* v72.97 (Loutra's pick, 26 Dec): every answer already given on the plan stands in one line, and a tap opens it to change it.
   The choices themselves are still made in 16-plan-ui.js, 11-money-moves.js, 45-overpay.js and 48-week.js; this file only folds them and writes the answer on the line.
   A line must always say what is chosen inside it. It never changes a choice or money. Check: tools/one-line-check.js */
/* open or shut: what the player last did this turn, else open when something is due. In a new player's first life a line starts open the first turn it is there, so they see what is in it once */
function olOpen(F,id,due){const m=F.m,fo=F._fo&&F._fo.a===m.age?F._fo:null;if(F.human&&firstOn()&&firstStep()>0){m.olS??={};m.olS[id]??=m.age;if(m.olS[id]===m.age)due=true}return fo&&id in fo?fo[id]:!!due}
function olH(F,id,title,ans,h,due){return`<details class="fold ol" data-fold="ol-${id}"${olOpen(F,'ol-'+id,due)?' open':''}><summary><span class="fh">${title}</span>${ans?`<span class="ola">${ans}</span>`:''}</summary><div class="olb">${h}</div></details>`}
/* how they live: the answer in the words of the buttons */
const olLife=(l,life)=>`${l===null?'Mixed':BUDN[l+1]}, ${{grow:'and growing',hold:'held steady',trim:'being trimmed'}[life]||'held steady'}`;
/* one rung of the money ladder: its name and what it takes from pay; the settings and the arrows are inside */
function olRung(F,k,n,t,sub,ctl,amt,left,move,cls){const id='ol-r-'+k,top=`<b>${t}</b>`;
 return`<li class="rung ${cls||''}"><span class="rn">${n}</span><div class="rb">${k?`<details data-fold="${id}"${olOpen(F,id)?' open':''}><summary>${top}</summary><small>${sub}</small>${ctl||''}<div class="olm"><small class="rleft">${left} left after this</small>${move}</div></details>`:`${top}${sub?`<small>${sub}</small>`:''}`}</div><span class="ra">${amt}</span>${k?`<button class="grip" type="button" data-grip="${k}" aria-hidden="true" tabindex="-1" title="Drag to move this rung">≡</button>`:''}</li>`}
/* the jars: those with something in them stand in the open, the empty ones share a line. Settled once a turn, so a jar never moves while its slider is being dragged */
function olJars(F,vis){const at=S.ch+'|'+S.cur+'|'+F.m.age,ks=vis.map(j=>j.k);if(!F._olJ||F._olJ.at!==at||F._olJ.gen!==F.m.fs)F._olJ={at,gen:F.m.fs,k:ks.filter(k=>F.plan[k]>0)};const used=F._olJ.k,rest=vis.filter(j=>!used.includes(j.k));return used.length&&rest.length>1?{open:vis.filter(j=>used.includes(j.k)),rest}:{open:vis,rest:[]}}
const OLJN={idx:'index fund',shel:'pension',bond:'bonds',lisa:'lifetime account',heir:'gifts for heirs',fun:'fun now',debt:'debt',skill:'skills',gk:'a grandchild',seed:'seed money'};
const olJarsSay=(F,L,tot)=>{const on=L.filter(j=>F.plan[j.k]>0),n=j=>OLJN[j.k]||j.n;return on.length?on.map(j=>`${n(j)} ${Math.round(F.plan[j.k]/tot*100)}%`).join(', '):'empty: '+L.map(n).join(', ')};
/* the week: paid and longer activities that are on stand with the four everyday ones, the others share a line. Also settled once a turn. It opens by itself when an open square is asking what goes there, or when the week is too empty to be good for anybody */
function olActs(F,acts){const at=S.ch+'|'+S.cur+'|'+F.m.age;if(!F._olA||F._olA.at!==at||F._olA.gen!==F.m.fs)F._olA={at,gen:F.m.fs,k:acts.filter(x=>F.acts[x.k]).map(x=>x.k)};const rest=acts.filter(x=>!F._olA.k.includes(x.k));return rest.length>1?{open:acts.filter(x=>F._olA.k.includes(x.k)),rest}:{open:acts,rest:[]}}
const olActsSay=(F,L)=>{const on=L.filter(x=>F.acts[x.k]);return on.length?'✓ '+on.map(x=>x.n).join(', '):`${L.length} ideas`};
/* "How they spend their life": what is on, in words */
const olYear=(F,L)=>{const on=L.filter(x=>F.acts[x.k]);return on.length?on.map(x=>x.k==='give'?`${x.n}, ${((F.giveR??.05)*100).toFixed(1).replace(/\.0$/,'')}%`:x.n).join(' · '):'none of these yet'};
/* two groups that were already folded now say their answer too: what goes into the pension from pay, and which cover is on */
function olPen(F){const m=F.m;if(m.age>=68||F.work==='stop'||m.forced||m.noJob>0||!['dc','self'].includes(penT(m)))return'';if(!F.pen)return'not paying in';const[y,e]=penR(F,m);return`you ${pct(y)}${penT(m)==='dc'?`, employer ${pct(e)}`:''}`}
function olIns(F){if(!has('ins'))return'';const m=F.m,L=[F.ins.big&&'disaster shield',F.ins.life&&S.gens>1&&m.age<68&&'life insurance',F.ins.ip&&m.age<66&&!m.forced&&'income protection'].filter(Boolean);return L.length?L.join(', '):'no cover yet'}
/* opens the line a link points at ("Cut back a commitment" goes to how they live) */
function olGo(el,id){const d=el.querySelector(`details[data-fold="ol-${id}"]`);if(!d)return;d.open=true;d.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}
