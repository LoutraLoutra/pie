
/* PIE game script: past plans (25 Dec 2026). Quietly keeps what a player set on each plan, so that a later life can one day see what their parent chose at the same age (the "pencil marks" mock-up, waiting for Loutra).
   Nothing on screen reads it yet, and it never changes the life. It is written once a turn, when the plan is locked in (donePlan in 10).
   F.past = {life number: 'turn;turn;…'}, the last three lives only (you, your parent and your grandparent), so an endless family's save doesn't grow.
   One turn is text, not an object, because a save spends far more on objects: age,work,months wanted in the Safety jar,week,jars,cash,left over,cards and car loan,children,partner
     work: s steady, e easy, p part-time, h hustle, x stopped, t studying. week: squares for exercise, people, fun and learning, with dots between. jars: percent of spare pay, a letter each (PPJ), as f45.d20.
     cash, left over (a year) and debts are whole coins; children is how many are at home; partner is 1 or 0.
   Going back to a save and living the same five years again writes over that turn. Players' families only. Read it with ppRead(). Check: tools/past-plans-check.js */
const PPKEEP=3,PPW={steady:'s',easy:'e',part:'p',hustle:'h',stop:'x'},PPJ={fun:'f',debt:'d',skill:'s',lisa:'l',hts:'t',idx:'i',shel:'p',bond:'b',heir:'h'};
/* the jars with a slider on the plan: the same list as planHTML's (16) */
const ppJars=m=>JARS.filter(j=>!['angel','star','hype','stock'].includes(j.k)&&(!j.adv||has(j.adv))&&(j.k!=='debt'||m.d.card+m.d.car+m.d.mort>1)&&(!j.ok||j.ok(m)));
function ppTurn(F){const m=F.m,b=budget(F),J=ppJars(m),t=J.reduce((a,j)=>a+(+F.plan[j.k]||0),0)||1,w=F.wk||{},R=x=>Math.round(+x||0);
  return[m.age,m.study>0?'t':m.age>=68?'x':PPW[F.work]||F.work,Math.round((+F.plan.safeM||0)*10)/10,['h','r','f','l'].map(k=>R(w[k])).join('.'),J.filter(j=>F.plan[j.k]>0).map(j=>(PPJ[j.k]||j.k)+R(F.plan[j.k]/t*100)).join('.'),R(m.cash),R(b.In-b.Out),R(m.d.card+m.d.car),m.kids.filter(k=>kidAge(m,k)>=0&&kidAge(m,k)<18).length,m.pt&&m.pt.on?1:0].join(',')}
function ppKeep(F){if(!F.human)return;try{const g=F.gens.length,P=F.past||(F.past={}),t=ppTurn(F),age=F.m.age;
  P[g]=(P[g]?P[g].split(';'):[]).filter(x=>parseInt(x,10)<age).concat(t).join(';');for(const k in P)if(+k<=g-PPKEEP)delete P[k]}catch(e){if(window.__audit)console.error(e)}}
/* the plan of one life at one age, or null: life 0 is the first in the family */
function ppRead(F,g,age){const s=((F.past||{})[g]||'').split(';').find(x=>x&&parseInt(x,10)===age);if(!s)return null;const[a,work,safe,wk,jars,cash,left,owed,kids,pt]=s.split(','),W=wk.split('.');
  const out={age:+a,work:work==='t'?'study':Object.keys(PPW).find(k=>PPW[k]===work)||work,safeM:+safe,wk:{h:+W[0],r:+W[1],f:+W[2],l:+W[3]},jars:{},cash:+cash,left:+left,owed:+owed,kids:+kids,pt:+pt};
  jars.split('.').forEach(x=>{const q=/^([a-z]+)(\d+)$/.exec(x);if(q)out.jars[Object.keys(PPJ).find(k=>PPJ[k]===q[1])||q[1]]=+q[2]});return out}
