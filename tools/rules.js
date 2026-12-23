// Benefit rules check: builds test households and compares the game's safety nets
// with the UK rules they mirror (GOV.UK benefit and pension rates 2026/27, yearly).
// Prints "N x bad rule: ..." for each mismatch, so tools/ci-check.sh fails on it.
// Added in v71.17 after the safety-nets audit found rules that the money audit
// (which checks that money adds up, not that it follows the rules) could not catch.
const {JSDOM}=require('jsdom');const html=require('./page.js')();
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.__audit=1;w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.ResizeObserver=class{observe(){}};w.Element.prototype.animate=function(){return{set onfinish(f){}}}}});
const w=dom.window,P=w.__pie,E=s=>w.eval(s);let errs=0;const bad=[];
P.S=P.newGame(P.S.su);
const base=()=>{const m=P.S.fam[0].m;for(const[k]of E('POTS'))m[k]=0;Object.assign(m,{age:30,home:0,rent:6000,kids:[],tmp:[],pt:null,partner:null,forced:false,lcwra:0,esaOK:undefined,sickNJ:0,pip:null,pipS:0,care:0,grad:0,gradAt:0,ucOffTo:0,hd:0,spAdj:null,g1:0,niH:[1,1],crg:null,ccw:{d:0,who:'me',g:0},_pe:0,niQ:undefined,niGap:undefined});m.lv=Object.assign({},m.lv,{h:70});for(const k in m.d)m.d[k]=0;return m};
const D=E("DR_('rel')"),SPA=(()=>{try{return E('spaOf(__pie.S.fam[0].m)')}catch(e){return E("DR_('sp')[1]")}})();
// Yes/no and year-count checks (expected under 50) must match closely: a flat ◕2 tolerance let every 0-or-1 check pass whatever the game did (found in v71.79).
const near=(a,b)=>Math.abs(a-b)<=(Math.abs(b)<50?.5:Math.max(2,Math.abs(b)*.0005));
function check(name,fn,exp){try{const got=fn();if(!near(got,exp))bad.push(`bad rule: ${name}: game ${Math.round(got)}, rule ${Math.round(exp)}`);else console.log('ok',name)}catch(e){errs++;bad.push(`bad rule: ${name}: ${e.message}`)}}
const aid=(m,age,g,earn,unearn,nyk)=>w.aid(m,age,g,earn,unearn,nyk);
// Universal Credit (Hearth Relief), working age
check('UC single 25+, no pay, rent 6,000: allowance + 90% of rent',()=>{const m=base();return aid(m,30,0,0,0,0).uc},(5099+5400)*D);
check('UC single under 25, no pay, no rent',()=>{const m=base();m.rent=0;m.home=1;return aid(m,22,0,0,0,0).uc},4063*D);
check('UC 55% taper above the work allowance (parent, no rent)',()=>{const m=base();m.home=1;m.kids=[{born:20}];return aid(m,30,12000,12000,0,1).uc},(5099+3647-.55*(12000-8520))*D);
check('UC savings over 16,000 stop it',()=>{const m=base();m.cash=17000;return aid(m,30,0,0,0,0).uc},0);
check('UC work allowance also for the health element (£710 a month)',()=>{const m=base();m.home=1;m.forced=true;m.lcwra=1;return aid(m,30,5000,5000,0,0).uc},(5099+2607)*D);
check('Benefit cap single (◕14,753) applies with no earnings',()=>{const m=base();m.rent=12000;return aid(m,30,0,0,0,0).uc},14753);
check('Benefit cap lifted at £881 a month earnings (◕10,572)',()=>{const m=base();m.rent=12000;return aid(m,30,10600,10600,0,0).uc},Math.max(0,(5099+10800)*D-.55*10600));
check('No benefit cap with the health element',()=>{const m=base();m.rent=12000;m.forced=true;m.lcwra=1;return aid(m,30,0,0,0,0).uc},(5099+2607+10800)*D);
check('No benefit cap in the first year after a year in work (grace)',()=>{const m=base();m.rent=12000;m.g1=15000;return aid(m,30,0,0,0,0).uc},(5099+10800)*D);
// Pension age: Pension Credit and the end of NI follow the game's State Pension age
check(`Below pension age (${SPA-1}) it is still UC, not Pension Credit`,()=>{const m=base();m.home=1;return aid(m,SPA-1,0,0,0,0).uc},5099*D);
check(`Below pension age (${SPA-1}) savings over 16,000 stop help`,()=>{const m=base();m.home=1;m.cash=20000;return aid(m,SPA-1,0,0,0,0).uc},0);
check(`Pension Credit at pension age (${SPA}): ◕12,376 single`,()=>{const m=base();m.home=1;return aid(m,SPA,0,0,0,0).uc},12376*D);
check(`NI is still paid below pension age (${SPA-1})`,()=>{const m=base();m.age=SPA-1;return E('incomeTax(30000)')+E('natI(30000)')+w.netOf(m,30000,0)},30000);
check(`No NI from pension age (${SPA})`,()=>{const m=base();m.age=SPA;return E('incomeTax(30000)')+w.netOf(m,30000,0)},30000);
// Carer's Allowance: £86.45 a week if earnings after tax are £204 a week or less
check("Carer's Allowance paid at ◕10,400 gross (under £204 a week after tax)",()=>{const m=base();m.tmp=[{k:'care',a:0}];return aid(m,40,10400,10400,0,0).ca},4495);
check("Carer's Allowance lost just over the limit (cliff edge)",()=>{const m=base();m.tmp=[{k:'care',a:0}];const a=aid(m,40,11200,11200,0,0);return a.ca+(a.caCliff?0:1)},0);
// Child Benefit
check('Child Benefit, two children (£27.05 + £17.90 a week)',()=>{const m=base();return aid(m,30,30000,30000,0,2).cb},1407+931);
// New-style JSA needs NI paid last year and the year before paid or credited
check('JSA: fresh 19-year-old who never worked gets none',()=>{const m=base();m.age=19;m.niH=undefined;return E('niOK')(m)?1:0},0);
check('JSA: after two years in work',()=>{const m=base();m.niH=[1,1];return E('niOK')(m)?1:0},1);
check('JSA: under-25 rate (£75.65 a week for 26 weeks)',()=>E('jsaAmt(22)'),1967);
check('JSA: 25+ rate (£95.55 a week for 26 weeks)',()=>E('jsaAmt(30)'),2484);
// Sickness ladder (v71.28): SSP, then new-style ESA, then the health element after an assessment
check('UC health element waits for the assessment',()=>{const m=base();m.home=1;m.forced=true;m.lcwra=0;return aid(m,30,0,0,0,0).uc},5099*D);
check('SSP: lower of £123.25 a week or 80% of pay, 28 weeks',()=>{const m=base();return E('sspY')(m,28)/Math.min(123.25,.8*E('wage')(m)/52)/28*1000},1000);
check('ESA assessment rate 25+ (£95.55 a week)',()=>E('esaA(30)')*52,95.55*52);
check('ESA assessment rate under 25 (£75.65 a week)',()=>E('esaA(22)')*52,75.65*52);
check('ESA support group (£95.55 + £50.35 a week)',()=>E('(ESAA+ESAS)*52'),(95.55+50.35)*52);
// Disability help as a claim (v71.29): PIP rates by need, Attendance Allowance for new claims from pension age
check('PIP: poor health, still working: daily living standard (£76.70 a week)',()=>{const m=base();m.lv.h=10;m.hd=8;return aid(m,40,20000,20000,0,0).dis},76.70*52);
check('PIP: illness ends work: daily living + mobility standard (£107.00 a week)',()=>{const m=base();m.forced=true;return aid(m,50,0,0,0,0).dis},107.00*52);
check('PIP: disabling accident: both enhanced (£194.60 a week)',()=>{const m=base();m.forced=true;m.pipS=2;return aid(m,40,0,0,0,0).dis},194.60*52);
check(`Attendance Allowance, not PIP, for a new claim at pension age (${SPA}): £76.70, no mobility`,()=>{const m=base();m.forced=true;return aid(m,SPA,0,0,0,0).dis},76.70*52);
check('Attendance Allowance for needing care after a fall',()=>{const m=base();m.care=1;return aid(m,SPA+8,0,0,0,0).dis},76.70*52);
check('A PIP award made before pension age carries on, with mobility',()=>{const m=base();m.forced=true;m.pip={st:'on',pre:true};return aid(m,SPA+2,0,0,0,0).dis},107.00*52);
check('PIP is not means-tested (◕50k saved)',()=>{const m=base();m.forced=true;m.cash=50000;return aid(m,50,0,0,0,0).dis},107.00*52);
check('A refused disability claim pays nothing until challenged',()=>{const m=base();m.forced=true;m.claim={dis:1};m.pip={st:'no'};const A=w.aid(m,50,0,0,0,0);w.claimGate(m,A,50,{});return A.dis},0);
check('A won tribunal pays this year and back to the claim',()=>{const m=base();m.forced=true;m.claim={dis:1};m.pip={st:'app'};let r;do{m.pip={st:'app'};const A=w.aid(m,50,0,0,0,0);w.claimGate(m,A,50,{});r=A.dis}while(m.pip.st!=='on');return r},2*107.00*52);
// Support is claimed, not paid by itself (v71.26)
check('Unclaimed Relief is not paid, and is counted as owed',()=>{const m=base();m.claim={};const A=w.aid(m,30,0,0,0,0),cs={};w.claimGate(m,A,30,cs);return A.uc+(cs.owedT>1?0:1)},0);
check('Claimed Relief is paid',()=>{const m=base();m.claim={hr:1};const A=w.aid(m,30,0,0,0,0),cs={};w.claimGate(m,A,30,cs);return A.uc},(5099+5400)*D);
check('A Relief claim closes in a year with nothing due',()=>{const m=base();m.claim={hr:1};m.cash=30000;const A=w.aid(m,30,0,0,0,0);w.claimGate(m,A,30,{});return m.claim.hr?1:0},0);
check('Old saves: adults count as having claimed',()=>{const m=base();m.claim=undefined;m.age=40;return w.claimOf(m).hr?1:0},1);
// The caring years (v71.55): the caring slider's lines match the rules for carers
const carer=(lvl)=>{const m=base();m.crg={on:1,lvl,who:'Mum',fs:1,from:40,to:50,die:1,ev:{}};return m};
check("Caring 20 hours: no Carer's Allowance",()=>{const m=carer(1);return aid(m,40,w.cgPay(m,30000),w.cgPay(m,30000),0,0).ca},0);
check("Caring 35 hours: pay kept at the limit, Carer's Allowance paid",()=>{const m=carer(2);const g=w.cgPay(m,30000);return aid(m,40,g,g,0,0).ca},4495);
check("Caring full-time: no pay, Carer's Allowance paid",()=>{const m=carer(3);return w.cgPay(m,30000)+aid(m,40,0,0,0,0).ca},4495);
check("Half of pension contributions don't count as earnings (◕520 over, ◕1,113 paid in)",()=>{const m=carer(2);m.crg.cap=520;m._pe=1113;const g=w.cgPay(m,30000);return aid(m,40,g,g,0,0).ca},4495);
check("Over the limit without the pension: Carer's Allowance lost",()=>{const m=carer(2);m.crg.cap=520;m._pe=0;const g=w.cgPay(m,30000);return aid(m,40,g,g,0,0).ca},0);
check("UC carer amount (£209.34 a month) at 35 hours, less Carer's Allowance",()=>{const m=carer(3);m.home=1;m.rent=0;return aid(m,40,0,0,0,0).uc},(5099+2512-4495)*D);
check(`Pension Credit carer amount (£48.15 a week) at pension age (${SPA})`,()=>{const m=carer(3);m.home=1;m.rent=0;const a=aid(m,SPA,0,0,0,0).uc;m.crg=null;return a-aid(m,SPA,0,0,0,0).uc},2504*D);
check("Paying towards a care home is not caring",()=>{const m=base();m.tmp=[{k:'care',a:4000,y:5,fee:1}];return aid(m,40,0,0,0,0).ca},0);
check('Caring pay changes are commitments with numeric free time (no NaN on the plan)',()=>{const m=base();m.cmt=[];m.chMult=1;w.cgCmt(m,'cgback','back at work after caring',.9,m.age+5);return m.cmt.every(c=>typeof c.t==='number')?1:0},1);
// NI qualifying years for the Hearth Pension (v71.78): 35 for the full pension, a 35th each, nothing under 10
const SPF=E("DR_('sp')[0]");
check('Full Hearth Pension with 35 qualifying years',()=>{const m=base();m.niQ=35;return w.spA(m,SPA)},SPF);
check('A 35th for each year: 20 years = 20/35',()=>{const m=base();m.niQ=20;return w.spA(m,SPA)},SPF*20/35);
check('Under 10 qualifying years: no Hearth Pension',()=>{const m=base();m.niQ=9;return w.spA(m,SPA)},0);
check('A year at university is a gap',()=>{const m=base();m.niQ=0;m.niH=[0,0];w.niYear(m,19,0);return m.niQ},0);
check("Caring 20 hours earns a qualifying year (Carer's Credit)",()=>{const m=base();m.niQ=0;m.niH=[0,0];m.crg={on:1,lvl:1,ev:{}};w.niYear(m,40,0);return m.niQ},1);
check('Raising a child under 12 earns a qualifying year (Child Benefit)',()=>{const m=base();m.niQ=0;m.niH=[0,0];m.kids=[{born:35}];w.niYear(m,40,0);return m.niQ},1);
check('Pay over the lower earnings limit earns a year',()=>{const m=base();m.niQ=0;m.niH=[1,1];w.niYear(m,40,20000);return m.niQ},1);
check('Pay just under £129 a week does not earn a qualifying year',()=>{const m=base();m.niQ=0;return 6600>=E('LEL')?1:0},0);
check('Pension Credit, couple (£363.25 a week)',()=>{const m=base();m.home=1;m.pt={on:1};return aid(m,SPA,0,0,0,0).uc},18889*D);
check('Only gaps in the last six years can be filled',()=>{const m=base();m.age=60;m.niGap=[30,50,55,58];return w.niBuy(m)},2);
for(const b of bad)console.log('1 x '+b);
console.log(`games 1 / 1 errors ${errs}`);
