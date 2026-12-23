// Homes near a top school (v72.36). Usage: node tools/school-cost-check.js
// The card says how much more a home near a top school costs. Buying and renting must both cost that, for both school stages,
// the mortgage must rise with the home, and the tooltip's range must hold the figure. The figure must also stay inside what UK studies
// find near a top school, 6 to 8.4% (sources beside CATCHP in 08-game-state.js); change these limits only with new evidence.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const bad=[];let errs=0;const no=(t,x)=>bad.push(t+' | '+x);
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}}).window,P=w.__pie;
P.S.su.gens=1;P.S.su.depth='full';P.S=P.newGame(P.S.su);P.S.phase='deal';P.render();w.document.querySelector('#go').click();
/* answer the card for a given family, then put the real meeple back */
w.eval(`window.__move=(lvs,o)=>{const F=S.fam.find(f=>f.human),k=F.m,cs=F.cs,m=JSON.parse(JSON.stringify(k));Object.assign(m,{age:35,cash:100000,home:0,rent:0,kids:[{name:'Kit',born:0,fs:1}]},o);m.d.mort=o.mort||0;F.m=m;F.cs=newCS(m);
try{const row=()=>({home:m.home,mort:m.d.mort,rent:m.rent,cost:m.cost,cash:m.cash}),r=[row()];for(const lv of lvs){schC(lv).find(c=>c.l==='Move near a top school').f(m,F);r.push(row())}return r}finally{F.m=k;F.cs=cs}}`);
for(const lv of[1,2]){
 const c=w.eval(`(()=>{const c=schC(${lv}).find(c=>c.l==='Move near a top school');return{s:c.s,tip:c.tip}})()`);
 const said=+(c.s.match(/about (\d+)% more/)||[])[1]/100,[,lo,hi]=(c.tip.match(/about (\d+) to (\d+)% more/)||[]).map(Number);
 if(!(said>0))no('the card names no extra cost',c.s);
 if(!(said>=.06&&said<=.084))no('the extra cost is outside the UK evidence',`${said*100}%, not 6 to 8.4%`);
 if(!(said*100>=lo&&said*100<=hi))no('the tooltip range leaves out the card figure',`${said*100}% against ${lo} to ${hi}%`);
 for(const home of[150000,330000,900000]){const[a,b]=w.__move([lv],{home,mort:home/2}),up=b.home-a.home;
  if(Math.abs(up-home*said)>500)no('buying does not cost what the card says',`${home} home went up ${up}, not ${home*said}`);
  if(b.mort-a.mort!==up)no('the mortgage and the home rose by different amounts',[b.mort-a.mort,up]);
  if(!(b.cash<a.cash))no('moving was free',home)}
 for(const rent of[7200,14400]){const[a,b]=w.__move([lv],{rent}),up=b.rent-a.rent;
  if(Math.abs(up-rent*said)>1)no('renting does not cost what the card says',`${rent} rent went up ${up}, not ${rent*said}`);
  if(b.cost-a.cost!==up)no('the rent and the living costs rose by different amounts',[b.cost-a.cost,up])}
}
{const[,b,c]=w.__move([1,2],{home:330000,mort:100000});if(!(c.home>b.home))no('a second move, for secondary school, cost nothing',[b.home,c.home])}
/* v72.44: a paid-off home gets a new mortgage over the usual years, not the whole sum in one */
{const y=w.eval(`(()=>{const F=S.fam.find(f=>f.human),k=F.m,cs=F.cs,m=JSON.parse(JSON.stringify(k));Object.assign(m,{age:50,cash:100000,home:330000,rent:0,mortEnd:45,kids:[]});m.d.mort=0;F.m=m;F.cs=newCS(m);try{catchMove(F);return[prinOf(m,'mort'),m.d.mort]}finally{F.m=k;F.cs=cs}})()`);if(!(y[0]<y[1]*.12))no('a paid-off home owes the whole extra sum in one year',y.map(Math.round))}
console.log('games',bad.length||errs?0:1,'/ 1 errors',errs);bad.slice(0,20).forEach(b=>console.log('1 x bad school cost:',b));process.exit(bad.length||errs?1:0);
