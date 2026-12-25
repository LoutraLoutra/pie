/* PIE game script: the rule book. Every UK money figure the game mirrors, with its official source, the tax year and the day it was checked.
   The game reads its figures from here (sums and words), so a rule and its source can't drift apart. Must load first, before 00-money.js.
   How to update it each April: docs/money-rules.md. tools/rulebook-check.js fails on a rule with no source. */

/* where the figures come from. GOV.UK sets rules; anything marked est:1 has no official figure and is the best estimate we found */
const RULESRC={
 it:'https://www.gov.uk/income-tax-rates',
 ni:'https://www.gov.uk/government/publications/rates-and-allowances-national-insurance-contributions/rates-and-allowances-national-insurance-contributions',
 vat:'https://www.gov.uk/vat-rates',
 cgt:'https://www.gov.uk/capital-gains-tax/rates',
 cga:'https://www.gov.uk/capital-gains-tax/allowances',
 iht:'https://www.gov.uk/inheritance-tax',
 ann:'https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances',
 gift:'https://www.gov.uk/inheritance-tax/gifts',
 lapse:'https://www.gov.uk/hmrc-internal-manuals/inheritance-tax-manual/ihtm12084',
 intest:'https://www.gov.uk/hmrc-internal-manuals/inheritance-tax-manual/ihtm12124',
 sdlt:'https://www.gov.uk/stamp-duty-land-tax/residential-property-rates',
 isa:'https://www.gov.uk/individual-savings-accounts',
 lisa:'https://www.gov.uk/lifetime-isa',
 jisa:'https://www.gov.uk/junior-individual-savings-accounts',
 hts:'https://www.gov.uk/get-help-savings-low-income',
 pen:'https://www.gov.uk/government/publications/rates-and-allowances-pension-schemes/pension-schemes-rates',
 dwp:'https://www.gov.uk/government/publications/benefit-and-pension-rates-2027-to-2028/proposed-benefit-and-pension-rates-2027-to-2028',
 cb:'https://www.gov.uk/child-benefit/what-youll-get',
 hic:'https://www.gov.uk/child-benefit-tax-charge',
 ucw:'https://www.gov.uk/universal-credit/how-your-wages-affect-your-payments',
 ucs:'https://www.gov.uk/guidance/universal-credit-money-savings-and-investments',
 cap:'https://www.gov.uk/benefit-cap/when-youre-not-affected',
 pc:'https://www.gov.uk/pension-credit/eligibility',
 bsp:'https://www.gov.uk/bereavement-support-payment/what-youll-get',
 red:'https://www.gov.uk/redundancy-your-rights/redundancy-pay',
 nmw:'https://www.gov.uk/national-minimum-wage-rates',
 nmwWho:'https://www.gov.uk/national-minimum-wage/who-gets-the-minimum-wage',
 sl:'https://www.gov.uk/repaying-your-student-loan/what-you-pay',
 sf:'https://www.gov.uk/student-finance/new-fulltime-students',
 care:'https://www.gov.uk/government/publications/social-care-charging-for-local-authorities-2026-to-2027/social-care-charging-for-care-and-support-2026-to-2027-local-authority-circular',
 fee:'https://www.carehome.co.uk/advice/care-home-fees-and-costs-how-much-do-you-pay?faq=1',
 hcost:'https://www.which.co.uk/money/pensions-and-retirement/financing-later-life-care/home-care-finance/paying-for-care-at-home-abknm6q9rmu4',
 bs:'https://www.gov.uk/options-for-paying-off-your-debts/breathing-space',
 cop:'https://www.careadvocate.co.uk/blog/deputyship-uk-family-guide-2026',
 fch:'https://www.gov.uk/30-hours-free-childcare/eligibility',
 tfc:'https://www.gov.uk/tax-free-childcare',
 ucc:'https://www.gov.uk/guidance/universal-credit-childcare-costs',
 cor:'https://www.coram.org.uk/wp-content/uploads/2026/03/Childcare-Survey-2026.pdf',
 corH:'https://www.coramfamilyandchildcare.org.uk/research/holiday-childcare-survey-2026/',
 which:'https://www.which.co.uk/reviews/washing-machines/article/which-washing-machine-should-you-buy-aafjl7E6UgGx',
 mo:'https://www.halifax.co.uk/mortgages/existing-customers/early-repayment-charges.html',
 app:'https://www.financial-ombudsman.org.uk/businesses/complaints-deal/fraud-scams/app-fraud-scams-involving-authorised-payments',
 cbs:'https://www.legislation.gov.uk/ukpga/2014/14/section/24',
 appW:'https://www.which.co.uk/news/article/how-scam-refund-rules-are-reducing-fraud-aUDGL7S9eMc3',
 eis:'https://www.gov.uk/guidance/venture-capital-schemes-tax-relief-for-investors',
 lnd:'https://www.laundryheap.com/blog/how-much-does-laundry-cost-at-laundromat-uk/'};

/* v = the figure exactly as published; p = how it is published ('w' a week, 'm' a month, otherwise a year or a plain figure or rate);
   s = source above; y = tax year; c = date checked; next = a change already published {v, from, st:'announced'|'proposed'}; g = the rounded yearly figure the game uses, when it is not simply v x 52 or v x 12 */
const RULEBOOK=(()=>{const Y='2026/27',C='2026-12-21',R={},add=(s,o)=>{for(const k in o){const e=o[k];R[k]={n:e[0],v:e[1],p:e[2]||'',s,y:Y,c:C,...(e[3]||{})}}},nx=(v,st='proposed')=>({next:{v,from:'2027-04',st}});
add('it',{pa:['Tax-free allowance',12570],basic:['Income taxed at the basic rate',37700],hi:['Higher rate starts',50270],taper:['Allowance starts to shrink',100000],add:['Additional rate starts',125140],rb:['Basic rate',.2],rh:['Higher rate',.4],ra:['Additional rate',.45]});
add('ni',{niR:['National Insurance rate',.08],niU:['National Insurance rate above the higher line',.02],lel:['Lower earnings limit: pay that earns a qualifying year',129,'w',nx(133)],ni3:['Filling a missing year (Class 3)',18.40,'w',nx(19.05)]});
add('eis',{eis:['Enterprise Investment Scheme: income tax back on money put into a young company',.3,'',{c:'2026-12-25'}]});
add('vat',{vat:['Value Added Tax, standard rate',.2]});
add('cgt',{cgB:['Capital gains tax, basic rate',.18],cgH:['Capital gains tax, higher rate',.24]});
add('cga',{cga:['Gains free of tax each year',3000]});
add('iht',{nrb:['Estate passed on free of tax',325000],ihR:['Inheritance tax',.4],ihC:['Inheritance tax when a tenth goes to charity',.36]});
add('ann',{rnrb:['Extra when a home goes to children',175000,'',nx(175000)],rnrT:['Estate size where the home extra starts to shrink',2000000,'',nx(2000000)]});
add('gift',{gx:['Gifts free of tax each year',3000]});
add('sdlt',{sd1:['Stamp duty starts',125000],sd2:['Stamp duty 5% band starts',250000],sd3:['Stamp duty 10% band starts',925000],sd4:['Stamp duty 12% band starts',1500000],sdF:['First-time buyers pay nothing up to',300000],sdX:['First-time buyer help ends above',500000],sdA:['Stamp duty added when you own another home',.05,'',{c:'2026-12-25'}]});
add('isa',{isa:['ISA limit',20000]});
add('lisa',{lisa:['Lifetime ISA limit',4000]});
add('jisa',{jisa:['Junior ISA limit',9000]});
add('hts',{hts:['Help to Save, most you can pay in',50,'m']});
add('pen',{paa:['Pension saving with tax relief',60000],mpaa:['The limit once you draw on the pot',10000],relMin:['Pension saving with relief on no earnings',3600],lsa:['Tax-free lump sum limit',268275]});
add('dwp',{sp:['Full State Pension',241.30,'w',{...nx(250.70),g:12500}],
 ucY:['Universal Credit, single under 25',338.58,'m',nx(353.87)],uc:['Universal Credit, single 25 and over',424.90,'m',nx(443.21)],ucYC:['Universal Credit, couple under 25',528.34,'m',nx(551.11)],ucC:['Universal Credit, couple 25 and over',666.97,'m',nx(695.71)],
 ucK:['Universal Credit for each child',303.94,'m',nx(314.58)],ucH:['Universal Credit health element',217.26,'m',nx(217.26)],ucR:['Universal Credit carer element',209.34,'m',nx(216.67)],
 waL:['Work allowance, with help for rent',427,'m',nx(442)],waH:['Work allowance, no help for rent',710,'m',nx(735)],
 capF:['Benefit cap, couples and parents outside London',22020,'',nx(22020)],capS:['Benefit cap, single adults outside London',14753,'',nx(14753)],
 ucLo:['Savings that start to reduce Universal Credit',6000,'',nx(6000)],ucHi:['Savings that stop Universal Credit',16000,'',nx(16000)],
 pcS:['Pension Credit, single',238,'w',nx(247.30)],pcC:['Pension Credit, couple',363.25,'w',nx(377.40)],pcR:['Pension Credit carer amount',48.15,'w',nx(49.85)],
 ca:["Carer's Allowance",86.45,'w',nx(89.50)],caE:["Carer's Allowance earnings limit",204,'w',nx(212)],
 pipD:['PIP daily living, standard',76.70,'w',nx(79.40)],pipDE:['PIP daily living, enhanced',114.60,'w',nx(118.60)],pipM:['PIP mobility, standard',30.30,'w',nx(31.35)],pipME:['PIP mobility, enhanced',80,'w',nx(82.80)],
 jsa:["Jobseeker's and sickness pay, 25 and over",95.55,'w',nx(98.90)],jsaY:["Jobseeker's and sickness pay, under 25",75.65,'w',nx(78.30)],esaS:['Sickness pay, support part',50.35,'w',nx(52.10)],ssp:['Statutory Sick Pay',123.25,'w',nx(127.55)]});
add('cb',{cb1:['Child Benefit, first child',27.05,'w',nx(28)],cb2:['Child Benefit, each other child',17.90,'w',nx(18.55)]});
add('hic',{hic:['Child Benefit starts to be clawed back',60000],hicE:['Child Benefit all clawed back',80000]});
add('ucw',{ucT:['Relief lost for each 1 earned',.55]});
add('ucs',{ucS:['Universal Credit lost a month for each 250 of savings over the lower line',4.35,'m',{g:.2088}]});
add('cap',{capE:['Earnings that lift the benefit cap',881,'m']});
add('pc',{pcLo:['Savings that start to reduce Pension Credit',10000]});
add('bsp',{bsF:['Bereavement Support, raising children (all payments)',9800],bsP:['Bereavement Support, no children (all payments)',4300]});
add('red',{red:['Most a week counts for in redundancy pay',751]});
add('nmw',{nmw:['Minimum wage an hour, 21 and over',12.71,'',nx(13.21,'announced')],nmwY:['Minimum wage an hour, 18 to 20',10.85,'',nx(11.27,'announced')],nmwA:['Minimum wage an hour, apprentices under 19 or in their first year, and anyone under 18',8,'',{...nx(8.31,'announced'),c:'2026-12-23'}]});
add('sl',{slT:['Student loan (Plan 5) repaid above',25000],slR:['Student loan share of pay above the line',.09]});
add('sf',{fee:['University fees',9790],mlA:['Living-costs loan, away from home',10830],mlH:['Living-costs loan, at home',9118]});
add('care',{cHi:['Savings above this pay full care fees',23250],cLo:['Savings below this are left alone',14250],cPx:['Spending money left in a care home',31.80,'w'],mig:['Income left alone when care comes to your home',241.45,'w']});
add('fee',{careF:['A year in a care home',69000,'',{est:1}]});
add('hcost',{homeH:['An hour of a home carer',34,'',{est:1,c:'2026-12-22'}]});
add('bs',{bsD:['Breathing Space: days in which lenders add no interest',60,'',{c:'2026-12-23'}]});
add('cop',{cop:['The Court of Protection, with a solicitor, in the first year',3500,'',{est:1,c:'2026-12-22'}]});
/* childcare (v72.38, Loutra chose 23 Dec). Prices are Coram's England averages for 2026 (no official figure exists); the help is GOV.UK's */
add('fch',{ccFH:['Free childcare hours a year for working parents, 9 months to school (30 a week, 38 weeks)',1140,'',{c:'2026-12-23'}],ccUH:['Free hours a year for every 3 and 4 year old (15 a week, 38 weeks)',570,'',{c:'2026-12-23'}],
 ccMin:['Earnings each parent needs over 3 months for free hours and Tax-Free Childcare, 21 and over',2643.68,'',{g:10575,c:'2026-12-23'}],ccMinY:['The same, 18 to 20',2256.80,'',{g:9027,c:'2026-12-23'}]});
add('tfc',{tfcR:['Tax-Free Childcare: the share of the bill the government adds (2 for every 8)',.2,'',{c:'2026-12-23'}],tfcX:['Tax-Free Childcare, most a year for each child',2000,'',{c:'2026-12-23'}]});
add('ucc',{uccR:['Universal Credit: the share of childcare it pays',.85,'',{c:'2026-12-23'}],uccM1:['Universal Credit: most childcare counted a month, one child',1071.09,'m',{c:'2026-12-23'}],uccM2:['Universal Credit: most childcare counted a month, two or more children',1836.16,'m',{c:'2026-12-23'}]});
add('cor',{ccU2:['Nursery, 50 hours a week, under 2',372.06,'w',{est:1,c:'2026-12-23'}],ccT2:['Nursery, 50 hours a week, age 2',351.81,'w',{est:1,c:'2026-12-23'}],ccP:['Nursery, 50 hours a week, age 3 to 4',331.79,'w',{est:1,c:'2026-12-23'}],ccA:['After-school club, five days',69.38,'w',{est:1,c:'2026-12-23'}]});
add('corH',{ccH:['Holiday club, a week',190.77,'w',{est:1,c:'2026-12-23'}]});
/* the neighbours' savings pot (43-the-pot.js). Prices only: no official figure exists. The launderette is the lowest London price; the source says elsewhere is 15 to 20% less, and a drying is extra */
add('which',{wmac:['A good ordinary washing machine (Which? found several of the best between 250 and 400)',400,'',{est:1,c:'2026-12-24'}]});
add('lnd',{wash:['One wash at a launderette',5,'',{est:1,c:'2026-12-24'}]});
/* overpaying a fixed-rate mortgage (45-overpay.js). Lenders set these, not the law: Halifax, Santander and Nationwide all allow 10% a year, and Halifax's own example charge is 5% with 5 years left, 3% with 3 and 1% with 1 */
add('mo',{moFree:['Share of a fixed-rate mortgage that can be overpaid each year with no charge',.1,'',{est:1,c:'2026-12-24'}],moErcY:['Early repayment charge for each year the fixed rate still has to run',.01,'',{est:1,c:'2026-12-24'}],moErcM:['Early repayment charge, the most',.05,'',{est:1,c:'2026-12-24'}]});
/* money taken by somebody pretending to be the bank (50-evening-after.js). The Financial Ombudsman sets the rules out: up to 85,000 a scam, and the bank may keep the first 100 unless the customer is vulnerable. Which?: within five working days, except in unusual cases */
add('app',{appC:['Money taken by a bank scam: the most a bank must pay back',85000,'',{est:1,c:'2026-12-25'}],appX:['The same: the first part a bank may keep',100,'',{est:1,c:'2026-12-25'}]});
/* shares in a pub, shop or hall its neighbours own (53-three-knocks.js): the most one member may hold that can be taken back out */
add('cbs',{shC:['Community shares: the most one member can hold',100000,'',{c:'2026-12-25'}]});
add('appW',{appD:['The same: working days the bank has to pay it back',5,'',{est:1,c:'2026-12-25'}]});
return R})();

/* UK.x = the yearly figure the sums use; UKP.x = the figure as published (a weekly benefit stays weekly); ukn('x') = the yearly figure for the words, with a comma; ukw('x') = the published figure for the words;
   uk0('x') = the published figure to the nearest whole one (two keys add up); ukpc('x') = a rate as a percentage; ukp('x') = a rate as pence in each coin */
const UKP={},UK={};for(const k in RULEBOOK){const e=RULEBOOK[k];UKP[k]=e.v;UK[k]=e.g??(e.p==='w'?Math.round(e.v*52):e.p==='m'?Math.round(e.v*12):e.v)}
const ukn=(k,to=1)=>(Math.round(UK[k]/to)*to).toLocaleString('en-GB'),ukw=k=>UKP[k]%1?UKP[k].toFixed(2):UKP[k].toLocaleString('en-GB'),uk0=(k,k2)=>Math.round(UKP[k]+(k2?UKP[k2]:0))+'',ukp=k=>Math.round(UK[k]*100)+'p',ukpc=k=>Math.round(UK[k]*1000)/10+'%';

/* rules with no figure in them: n = the rule in words, s = source above, c = date checked. England and Wales */
const RULELAW={
 bs:{n:'Breathing Space: a debt adviser applies, free of charge. For up to 60 days lenders add no interest or fees, take no action and do not chase. The person still owes the money and still makes their payments. Card debt counts; it can be used once in 12 months (the game allows once in ten years)',s:'bs',c:'2026-12-23'},
 nmw:{n:'The minimum wage goes by age: 18 to 20, then 21 and over. An apprentice gets the apprentice rate under 19 or in the first year, then the rate for their age. People who work for themselves have no minimum wage, and nor do students on a course placement of up to a year',s:'nmwWho',c:'2026-12-23'},
 pet:{n:'A gift to a person is free of Inheritance Tax if the giver lives seven more years. If not, it uses the tax-free band first; above it the tax is 40%, tapering from three years (32%, 24%, 16%, 8%), and whoever got the gift pays. 3,000 a year is free at once, and one unused year can be carried forward',s:'gift',c:'2026-12-22'},
 lapse:{n:'An heir who dies before the person leaving the money gets nothing, so it is not in the heir\'s estate. If the heir was that person\'s child (or grandchild) and leaves children, they take the share in equal parts (Wills Act 1837, section 33)',s:'lapse',c:'2026-12-22'},
 lapseN:{n:'With no will the same holds: the children of a child who died first share that child\'s part equally',s:'intest',c:'2026-12-22'}};

/* where the game knowingly differs from the UK rule, so nobody "fixes" it by accident */
const RULEGAPS=[
 ['Rent is taxed like pay. From April 2027 the UK taxes rent at 22%, 42% and 47%: 2 points more in each band (Budget 2025).',null],
 ['A landlord gets 20% of the interest on money borrowed to buy a let home back off their tax bill. The game leaves this out, so a flat bought with a loan does a little worse than in the UK.',null],
 ['Capital gains tax on a flat let out is counted a little each year, not all at once when it is sold.','cgB'],
 ['The 10% free overpayment is counted from what is owed as each year begins (as Halifax does); Nationwide counts it from the first loan. Some fixed deals charge more or less than 1% a year.','moFree'],
 ['Selling or moving home during a fixed rate never brings an early repayment charge: the game treats every mortgage as one that moves with you. Borrowing more to release money does not either.','moErcY'],
 ['Full Hearth Pension is 12,500 a year, the UK figure (12,548) rounded; the drift settings lower it from there.','sp'],
 ['The Hearth Pension starts at 68 from the first generation; in the UK it is 66, rising to 67 by 2028, with 68 planned later.','sp'],
 ['Pension pots open at 58; in the UK it is 55, and 57 from 6 April 2028.','lsa'],
 ['Child maintenance uses 12%, 16% and 19% of all pay; the UK rate is lower on pay above 800 a week.',null],
 ['Childcare is counted by the year: a nursery open 51 weeks, the free hours taken off the year\'s hours, school from 4, after-school and holiday clubs to 11. Extra charges for meals and nappies are left out.','ccU2'],
 ['Universal Credit pays childcare a month behind in the UK; the game counts it in the same year, and Mira only mentions the wait.','uccR'],
 ['Free hours for 2 year olds in families on low incomes are left out, and so is the grace period when a parent stops work.','ccFH']];
