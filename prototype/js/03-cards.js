/* PIE game script: cards. 
   All game files share one global scope. Files 00-19 hold only functions and plain data, so their order does not matter;
   99-boot.js holds every statement that runs while the page loads, in its original order, and must load last. */

/* ---------- world ---------- */
function genWorld(seed){const o={rs:seed},W=[];let prevBoom=false;
for(let c=0;c<21;c++){const u=rn(o);const type=prevBoom&&u<.5?'crash':u<.14?'crash':u<.25?'boom':u<.34?'infl':u<.41?'rates':u<.55?'slump':u<.67?'flat':'calm';W.push({type,cy:1+Math.floor(rn(o)*7),yrs:[]});prevBoom=type==='boom'}
for(let g=0;g<3;g++)if(!W.slice(g*7,g*7+7).some(w=>w.type==='crash'))W[g*7+1+Math.floor(rn(o)*5)].type='crash';
W.forEach(w=>{if(w.type==='crash'){w.slide=rn(o)<1/3;if(w.slide&&w.cy>6)w.cy=6}});
W.forEach((w,c)=>{const pb=c>0&&W[c-1].type==='boom';for(let y=0;y<10;y++){let idx=.07+.17*gs(o),bond=.015+.035*gs(o),infl=.025,debt=0,cash=0;const u2=rn(o);let hy=u2<.06?2.5:u2<.5?.5:1;
if(w.type==='boom'){idx=.11+.09*gs(o);hy=u2<.2?2.5:u2<.5?.6:1.2}
if(w.type==='crash'&&!w.slide&&y===w.cy){idx=-.33;hy=.2}if(w.type==='crash'&&!w.slide&&y===w.cy+1)idx=.2+.05*gs(o);if(w.type==='crash'&&w.slide&&y>=w.cy&&y<=w.cy+3){idx=[-.2,-.15,-.2,.15][y-w.cy];if(y<w.cy+3)hy=.3}
if(w.type==='infl'&&y<4){infl=.08;bond=-.04+.02*gs(o);idx=.12*gs(o);cash=-.04}if(w.type==='infl')debt=[.005,.015,.025,.02,.01,.005,0,0,0,0][y];
if(w.type==='rates'){bond=y===0?-.15:.035+.02*gs(o);cash=.02;debt=[.005,.015,.03,.04,.045,.045,.04,.035,.03,.02][y]}
if(w.type==='flat'){idx=.01+.12*gs(o);hy=u2<.03?2:u2<.6?.5:1}
if(w.type==='slump'&&y===w.cy){idx=-.15+.05*gs(o);hy=.4}
if(pb&&y===0){hy=.15;idx=Math.min(idx,-.05)}
w.yrs.push({idx:clamp(idx,-.33,.4),bond,infl,cash,hy,debt})}});
/* v70.24 mean reversion (evidence brief 2): the index is pulled back toward a 4.5% a year real trend */{let L=0,T=0;const tr=Math.log(1.045);W.forEach(w=>w.yrs.forEach(y=>{const r=Math.exp(Math.log(1+y.idx)+.12*(T-L))-1;y.idx=clamp(r,-.4,.5);L+=Math.log(1+y.idx);T+=tr}))}
const H=[];W.forEach(w=>{for(let h=0;h<2;h++){const yrs=w.yrs.slice(h*5,h*5+5),inH=w.cy>=h*5&&w.cy<h*5+5;let type=w.type;
if((type==='crash'||type==='slump')&&!inH)type=h&&w.type==='crash'?'calm':'calm';if(type==='infl'&&h)type='calm';H.push({type,cy:w.cy-h*5,yrs})}});return H}
const NICK={crash:['the Brightwater Panic','Black Tuesday at the Counting Rows','the Low Light Crash'],slump:['the Long Thaw','the Hollow Winter','the Lean Years'],boom:['the Sparkwright Bubble','the Golden Batch','the Pear Year'],infl:['the Oven Ran Hot','the Dear Years'],rates:['the Bakehouse Tightens','Dear Money'],calm:['the Quiet Bake','the Long Table Years'],flat:['the Long Stall','the Stale Years','the Cold Oven']};
const WEV={slump:['Recession','Businesses cut back. Jobs were lost and the index fund slid.'],crash:['Market crash','The index fund fell a third in one terrible year.'],boom:['Boom times','Prices soared and Hype coins went wild.'],infl:['Prices jump','Inflation hit 8% for a few years. Cash lost value fast.'],rates:['Rates rise','Loans cost more; bonds paid more.'],calm:['Steady years','Markets did their usual bumpy climb.'],flat:['Lost years','Markets went sideways for years. Prices crept up; shares did not.']};
/* ---------- meeples ---------- */
function deal(rs,heir,who,parent){const o={rs};const jo=jobOpts(o,parent),s=pick(o,STR),nm=who?who.name:pick(o,NAMES),fs=who?who.fs:sx(nm,Math.floor(rn(o)*1e9));
const m={name:nm,sur:who&&who.sur?who.sur:who&&parent&&(parent.kids||[]).includes(who)?surOf(parent):undefined,rs:o.rs,age:18,jobOpts:jo,str:s[0],xp:s[0]==='studious'?6000:0,wageX:1,raise:0,cost:11000-(s[0]==='handy'?800:0),homeType:null,tmp:[],d:{card:0,car:0,student:0,mort:0},basis:{},
lv:{h:s[0]==='fit'?68:52,r:s[0]==='sociable'?66:50,p:45,f:45},hist:{h:[],r:[],p:[],f:[],s:[],c:[],w:[],pi:[]},fb:0,noPay:0,chMult:1,match:false,peak:0,freeAge:null,alive:true,sd:0,ss:0,firstFun:0,windfall:false,network:false,start:'',partner:0,fs,kids:[],bets:[],pet:null,grand:null,next:null,mentee:null,mult:1,room:0,noJob:0,life:0,forced:false};
POTS.forEach(([k])=>{m[k]=0;m.basis[k]=0});setJob(m,jo[0][0],jo[0][1]);
if(!heir){const u=rn(o);if(u<.3){addA(m,'cash',2500);m.start='◕2,500 saved'}else if(u<.6){addA(m,'cash',1200);m.start='◕1,200 saved'}/* v71.59 (Loutra 21 Dec): no 18-year-old starts with card debt (under-18s can't have a credit card) */else if(u<.85){addA(m,'cash',600);m.start='◕600 saved'}else m.start='Nothing saved, no debt'}
if(rn(o)<.35){m.noPay=(m.noPay||0)+1;m.start+=' · Finding a first job took months: half pay in the first year'}m.heirD=!!heir;m.dr=mkDreams(m,heir);m.rs=o.rs;return m}
