// Graduate pay check (v72.65): a degree is counted once.
// Loutra, 24 Dec 2026: "is the rise in pay too fast?" A senior developer earned ◕140,000. The pay table already holds what everybody in a job
// earns, graduates included, and the engine then added up to 30% for the degree on top.
//  1. In every job where most people have a degree, an average worker in their early forties (graduates and non-graduates in their real shares,
//     average region, no raises, the skills the job asks for) earns within 25% of the real UK middle pay for that job.
//     Doctors: first years, registrars and consultants against NHS pay, at the ages they do the job.
//  2. A graduate earns a little more than a non-graduate in the same job, never more than 11%, and nothing extra before the course ends.
//  3. The case Loutra met, built at its worst: a trained senior developer in Sparkwright, with a raise, stays under the
//     line only one in ten UK programmers passes.
//  4. Every job has a graduate share for every rung.
// The figures are typed from the sources on purpose, not read from the game. Update them when ONS publishes the next year (each autumn).
// Usage: node tools/grad-pay-check.js   (HTML=/path/to/index.html for another copy)
const {JSDOM}=require('jsdom');const html=require('./page.js')();
// ONS, Annual Survey of Hours and Earnings 2026 (provisional), Table 14.7a, full-time, median pay a year; share with a degree: ONS, Annual Population Survey, July 2023 to June 2024
const ASHE=[// job, rung, UK job (SOC 2020), middle pay, % with a degree
['tech',1,'2134 programmers',59863,78],['law',1,'2412 solicitors',57198,99],['teach',1,'2313 secondary teachers',49492,96],['teach',1,'2314 primary teachers',47207,95],
['social',1,'2461 social workers',45912,86],['acad',1,'2311 university teaching',53159,92],['lab',1,'2113 biochemists and biomedical scientists',49121,99],
['eng',1,'2129 engineering professionals',50307,57],['pharm',1,'2251 pharmacists',55410,95],['para',1,'2255 paramedics',52875,68],['care',2,'2237 nurses',44601,70],
['design',1,'2142 graphic and multimedia designers',35703,73],['pub',1,'2491 editors',44792,100],['news',1,'2492 journalists',48153,96],['gov',1,'3560 public service associate professionals',41534,52]];
// Nuffield Trust, NHS doctors' whole pay in 2025/26 (first year £45,900, registrar £80,500, consultant £161,600), with the 2026/27 rise: 6.2% for first years (BMA scale 38,831 to 41,226), 3.5% (our estimate) for the others
const NHS=[['medic',1,'first-year doctor',48700,24],['medic',2,'registrar',83300,34],['medic',3,'consultant',167000,48]];
const P90=114051;// ASHE 2026: the top tenth of programmers earn more than this
let errs=0,n=0;const agg={},bad=(k,ex)=>{(agg[k]=agg[k]||{n:0,ex}).n++};
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}};w.onerror=e=>{errs++;console.log('ERR',e)}}}).window;
try{
const E=x=>w.eval(x);
E(`window.__pay=(tr,l,age,o)=>wage(Object.assign({name:'Pat',fs:7,age,track:tr,lvl:l,since:age-3,wage:TRACKS[tr].p[l],reg:'bright',raise:0,wageX:1,xp:Math.max(8000,XPN[l]*1.15)},o))`);
const G={grad:1,subj:'mid',gradAt:21},pay=(tr,l,age,o)=>w.__pay(tr,l,age,o||{});
const mix=(tr,l,age,s)=>s*pay(tr,l,age,G)+(1-s)*pay(tr,l,age);
for(const[tr,l,job,med,deg]of ASHE){n++;const x=mix(tr,l,42,deg/100),d=x/med-1;if(process.env.SHOW)console.log(job.padEnd(48),'game',Math.round(x),'UK',med,(100*d).toFixed(0)+'%');if(Math.abs(d)>.25)bad('an average worker is far from real UK pay',`${job}: ${Math.round(x)}, UK ${med}`)}
for(const[tr,l,job,avg,age]of NHS){n++;const x=pay(tr,l,age,{...G,subj:'hi'}),d=x/avg-1;if(process.env.SHOW)console.log(job.padEnd(48),'game',Math.round(x),'UK',avg,(100*d).toFixed(0)+'%');if(Math.abs(d)>.15)bad('a doctor is far from real NHS pay',`${job} at ${age}: ${Math.round(x)}, NHS ${avg}`)}
for(const[tr,k]of E('Object.keys(TRACKS).map(t=>[t,TRACKS[t].t.length])'))for(let l=0;l<k;l++){
 if(!E(`typeof GSH!=='undefined'&&GSH['${tr}']&&GSH['${tr}'][${l}]>=0&&GSH['${tr}'][${l}]<=100`))bad('a job with no graduate share',tr+' '+l);
 for(const subj of['hi','mid','lo','voc'])for(const age of[24,42,60]){n++;const a=pay(tr,l,age,{...G,subj}),b=pay(tr,l,age),r=a/b;if(r>1.11)bad('a degree counted twice: a graduate earns far more than a non-graduate in the same job',`${tr} ${l} ${subj} at ${age}: ${Math.round(a)} against ${Math.round(b)}`);if(r<1)bad('a graduate earns less than a non-graduate in the same job',`${tr} ${l} ${subj} at ${age}`)}
 {n++;const a=pay(tr,l,19,{...G,gradAt:22}),b=pay(tr,l,19);if(Math.abs(a-b)>1)bad('paid for a degree before it is finished',`${tr} ${l}: ${Math.round(a)} against ${Math.round(b)}`)}}
{n++;const x=pay('tech',2,44,{...G,subj:'hi',reg:'spark',xp:130000,wageX:1.06});if(process.env.SHOW)console.log('senior developer at their best',Math.round(x),'UK top tenth',P90);if(x>P90)bad('a senior developer earns more than nine in ten UK programmers',`${Math.round(x)}, UK top tenth ${P90}`)}
}catch(e){errs++;console.log('EXC',String(e.stack).split('\n').slice(0,4).join(' | '))}
if(n<1500){errs++;console.log('ERR only',n,'pays checked')}
const ks=Object.keys(agg);console.log('pays checked:',n);console.log('games',ks.length||errs?0:1,'/ 1 errors',errs);
for(const k of ks)console.log(agg[k].n,'x bad pay:',k,'| e.g.',agg[k].ex);process.exit(ks.length||errs?1:0);
