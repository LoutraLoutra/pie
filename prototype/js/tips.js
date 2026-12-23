/* PIE game script: tips. Tooltips, slice colours and sentence breaks. Loads after the game.
   All game files share one global scope. Files 00-19 hold only functions and plain data, so their order does not matter;
   99-boot.js holds every statement that runs while the page loads, in its original order, and must load last. */


/* ---- Tooltips for new players (v16) ---- */
const GLOSS=[
['Doorstep Basket','Doorstep Basket','A savings basket for a first home or later life. Open it before 40; the Tithe Office adds 25% to what you put in, up to ◕1,000 a year. Free to use for a first home or from 60. Otherwise you lose a quarter.'],
["Saver's Lift","Saver's Lift",'For working people on Hearth Relief: save up to ◕'+ukw('hts')+' a month for four years and the Hearth adds 50 coins for every 100.'],
['Pie Coins?|◕ Pie Coins?','Pie Coin','Hearthmere\'s money (◕). The coin is a pie with one slice missing: the slice you give away to strangers.'],
['Hearthmere','Hearthmere','The island nation where PIE is set. Its money rules (tax, pensions, savings, benefits, loans, homes and inheritance) follow the UK\'s, under Hearthmere names.'],
['Longfield','Longfield','Farming country in the middle of the island: fields, villages and bakeries.'],
['Brightwater','Brightwater','The busy port city, full of shops, buses and trains.'],
['Kilnbury(?! Plan)','Kilnbury','The capital: offices, courts, newspapers and the government.'],
['Hollow Downs','Hollow Downs','Hill towns where builders, mechanics and electricians learn their trades.'],
['Sparkwright','Sparkwright','The town of tech firms, labs and design studios.'],
['Gildhaven','Gildhaven','An old, wealthy town of artists, galleries and grand houses.'],
['Saltmarsh','Saltmarsh','The fishing coast of marshes, beaches and harbours.'],
['Ember Isles','Ember Isles','Warm islands off the coast: the holiday everyone dreams of.'],
['Hearthday','Hearthday','The weekly family day, like Sunday, when families eat together.'],
['Hearth Watch','Hearth Watch','The police.'],
['Hearth Service','Hearth Service','The free health service, like the NHS.'],
['Tithe Office','Tithe Office','The tax office.'],
['Baker.s Half','Baker\'s Half','A workplace pension: you put in 5% of your pay and your employer adds a match on top.'],
['Longfield Ten','Longfield Ten','A ten-mile run across the fields of Longfield, held every spring since before anyone can remember. The dream comes true if you run it between 58 and 68 with Health of 62 or more.'],
['the Hearth\\b(?! Relief| Watch| Service| dues| Basket| Bank| Pension| Council)','The Hearth','Hearthmere\'s government, named after the shared hearth of the first villages. It runs Hearth Relief, the Hearth Service and the Tithe Office, and awards honours for public service.'],
['Bakehouse Bank|Bakehouse','Bakehouse Bank','Hearthmere\'s central bank, like the Bank of England. It sets interest rates: when it tightens, loans and mortgages cost more and savings earn more.'],
['Counting Rows','Counting Rows','Hearthmere\'s stock exchange, in Kilnbury, where shares and bonds are bought and sold.'],
['Commons','Commons','Hearthmere\'s parliament, where the Hearth\'s laws and budgets are voted on.'],
['Tablekeepers?','Tablekeepers','Keepers of the Long Table, an old honours roll for people who gave to strangers.'],
['Compact','Compact','The Bakers\' Compact: Hearthmere\'s founding promise, nearly 400 years old. Keep back the seed, feed the oven, return a slice to the table.'],
["[Ww]ardens' Court","Wardens' Court",'The court that appoints someone to manage the money of a person who can no longer decide, when there is no power of attorney. Slow and costly.'],['[Pp]ower of attorney','Power of attorney','A signed paper naming someone you trust to handle your money and care decisions if you can no longer decide. Cheap and quick while you are well; impossible once you are not.'],['[Bb]uy now, pay later|[Ss]plit it into 3','Split it into 3','Buy now, pay later. No interest if every payment is on time. Miss one and the fees, the debt and a mark on your credit file arrive together.'],['[Pp]ayday loan','Payday loan','A small, short loan at a very high price. By law it can never cost more than double what you borrowed.'],
['[Mm]eans-tested','Means-tested','Help that depends on how much money and savings you have. The more you have, the less you get.'],
['Hearth care','Hearth care','Help from the Hearth Council with care fees, means-tested. Savings over ◕'+ukn('cHi')+' pay in full; between ◕'+ukn('cLo')+' and ◕'+ukn('cHi')+' you pay ◕1 a week per ◕250; below that, the Hearth pays all but your income, leaving ◕'+ukw('cPx')+' a week for personal spending. The home is ignored while a partner lives there, and for the first 12 weeks in a care home. Less choice of home.'],['[Dd]eferred against the home','Deferred payment','The Hearth Council pays the fees now and is repaid, with a little interest, when the home is sold after death. Nobody has to sell in a hurry.'],
['Nursery Top-up','Nursery Top-up','Hearthmere\'s Tax-Free Childcare. For every ◕8 a working family pays the nursery or after-school club, the Hearth adds ◕2, up to ◕'+ukn('tfcX')+' a child a year, until 11. Every parent must earn at least ◕'+ukn('ccMin')+' a year and none over ◕'+ukn('taper')+'. Never together with Hearth Relief.'],
['Hearth Relief','Hearth Relief','Hearthmere\'s Universal Credit. A basic allowance (about ◕'+ukn('uc',100)+' a year, ◕'+ukn('ucC',100)+' for a couple), plus ◕'+ukn('ucK',50)+' per child, most of the rent and 85% of childcare when everyone in the home works. Every ◕1 earned above a small allowance cuts it by '+ukp('ucT')+'. Savings over ◕'+ukn('ucLo')+' reduce it; over ◕'+ukn('ucHi')+' (not counting your home or pension) stop it. Out of work, total help is capped. From pension age it becomes Pension Credit.'],
['[Dd]efined benefit|public-service pension','Defined benefit pension','A promise, not a pot. Each year you work adds a slice of that year\'s pay (about 1/43 to 1/57) to a pension paid for life from 68, rising with prices. The scheme carries the risk: markets can crash and your pension stays the same. Mostly public service: civil service, teaching, NHS, Hearth Watch. Worth far more than it looks: matching it yourself would need a pot of 20 to 25 times the yearly pension.'],
['[Dd]efined contribution|Baker.s Half pension|[Pp]ersonal pension','Defined contribution pension','A pot, not a promise. Money goes in (yours, your employer\'s, and 25% tax relief), it is invested, and what you get depends on how much went in and how the markets did. You carry the risk, and you choose how fast to draw it down from 58, so it could run out. The Baker\'s Half and personal pensions work like this.'],
['Child Benefit','Child Benefit','About ◕'+ukn('cb1',100)+' a year for the first child and ◕'+ukn('cb2',10)+' for each other child, whatever you earn, until the highest earner in the home passes ◕'+ukn('hic')+'; it is all clawed back by ◕'+ukn('hicE')+'.'],
['Walled Gardens?','Walled Garden','A tax-free growth pot for a child or grandchild. Nobody can touch it, so it compounds quietly and passes to them whole at 18.'],
['Table Tithe','Table Tithe','Inheritance tax: the Hearth\'s share of a large estate when someone dies. Gifts made while alive avoid it.'],
['Kilnbury Plan','Kilnbury Plan','The student loan (= Plan 5, England). You repay '+ukpc('slR')+' of pay above ◕'+ukn('slT')+' through your Tithe, and nothing in years you earn less. Until 392 AC its interest runs about 1% a year above rising prices; after that it only matches them. Whatever is left 40 years after you finish is written off, and it is cancelled if you die or can never work again. More than 4 in 10 are expected never to repay it in full, so for many it works like a tax on graduates. You can pay extra at any time, but it can\'t be taken back.'],
['[Pp]assive income engine|[Pp]assive income','Passive income engine','What your investments could pay you each year without shrinking: about 3.5% of what you hold. When it covers your yearly costs, you are free to stop working.'],
['[Mm]oney engine','Money engine','How much of your yearly costs your investments could already pay for. Full means freedom.'],
['[Ss]afety jar|Safety','Safety jar','Cash for emergencies. It earns little, but it stops a bad year turning into card debt.'],
['[Ii]ndex funds?|Index','Index fund','A tiny slice of every big company at once. Low fees, follows the whole market. The first ◕'+ukn('isa')+' you put in each year goes into a Hearth Basket (like a UK ISA): it grows free of tax for as long as it stays in, and you can take it out any time. Above that, gains over ◕'+ukn('cga')+' a year are taxed at '+ukpc('cgB')+', or '+ukpc('cgH')+' for higher earners.'],
['AC','AC','After the Compact. Hearthmere counts its years from the spring the Bakers\' Compact was signed, after the hungry years of the Scramble.'],
['Hearth Basket','Hearth Basket','Hearthmere\'s ISA. Up to ◕'+ukn('isa')+' a year of new savings grows completely free of tax, for ever, and you can take it out whenever you like. One of the best deals going.'],
['[Pp]ension pot','Pension pot','Your own pension, a tax-free index fund. For every ◕4 you put in, the Tithe Office adds ◕1 (25% relief); higher earners get up to another ◕1.25 back. Up to ◕'+ukn('paa')+' a year. Locked until 58. Then 25% comes out tax-free (up to ◕'+ukn('lsa')+' in a life) and the rest is taxed like pay. It counts towards the Table Tithe when you die.'],
['Star fund','Star fund','A fund run by a picker who tries to beat the market. Higher fees, and most don\'t beat the index for long.'],
['[Ss]ingle stocks?','Single stocks','Shares in one company you pick. Can soar or sink.'],
['Hype( coin)?','Hype coin','A speculative coin. Huge swings both ways, and it can fall to almost nothing.'],
['Bonds','Bonds','Lending money to the Hearth or big firms. Steadier and lower returns; they soften crashes.'],
['[Pp]ension( pot)?','Pension','Savings locked until 58. Tax relief on the way in, and 25% comes out tax-free. From 58 you can draw it down as income.'],
['[Dd]rawdown|[Dd]raw it down|[Dd]raw down','Drawdown','Taking a share of your pension pot each year as income. Around 4% tends to last; 10% can run dry.'],
['Old wounds','Old wounds','Hardship before about 33 (money worry, bankruptcy, a slice falling very low) leaves scars. Scars cap Health, Relationships, Purpose and Fun later in life, however rich you become.'],
['The last slice is the hardest to bake','The last slice is the hardest to bake','Above 50, each slice grows more slowly the fuller it gets: at 80 you keep only 40% of any gain, and at 95 just 10%. Staying near the top takes real, varied effort.'],
['Hearth dues','Hearth dues','Like National Insurance: '+ukpc('niR')+' of pay between ◕'+ukn('pa')+' and ◕'+ukn('hi')+', and '+ukpc('niU')+' above that, paid while working until the Hearth Pension starts at 68. It pays for the state pension and the Hearth Service (health care).'],
['[Gg]ood times fade','Good times fade','Fun fades: roughly 40% of it wears off each turn unless you refill it with play, spending or time off work.'],
['In − Out','In − Out','Money coming in this year minus money going out. Above zero, you are saving.'],
['Own − Owe','Own − Owe','Everything you own minus everything you owe: your net worth.'],
['Free time','Free time','Spare hours each turn. Put points into Health, Relationships, Play or Learn. Work, children and big projects use some up.'],
['[Ll]ifestyle','Lifestyle','Spending beyond the basics. It creeps up as pay and savings grow unless you hold or trim it, and every upgrade raises all future years\' costs.'],
['[Mm]ortgages?','Mortgage','A loan to buy a home, repaid over 25 years. You pay interest, but each payment builds equity instead of paying rent.'],
['[Ee]quity','Equity','The part of your home you truly own: its price minus what is left on the mortgage.'],
['[Cc]ard debt','Card debt','Borrowing on cards. Above ◕8k it costs 30% a year, and it snowballs fast.'],
['[Bb]ankrupt(cy)?','Bankruptcy','When debts can\'t be paid: the home is sold, lifestyle resets, credit is bad for 6 years, and young meeples carry old wounds.'],
['[Ii]nheritance','Inheritance','What a parent leaves after the Table Tithe. It reaches the heir at the age they were when the parent died, not at 18.'],
['[Cc]ompound(ing|s|ed)?','Compounding','Returns that earn returns of their own. Small and slow at first, then huge: time matters more than timing.'],
['The Long Table|the Long Table','The Long Table','An old honours roll in Kilnbury, carved with the names of people who gave to strangers.'],
['Lastlines?','Lastline','A meeple\'s last piece of advice, signed at death. Nobody knows quite how they find their way to the living.'],
['[Ff]oundation','Foundation','Giving a large fortune to a lasting charity. It counts towards the slices baked for strangers.'],
['[Mm]entee','Mentee','A niece, nephew or godchild you guide. If you have no children, they become your heir.'],
['Startups|[Aa]ngel','Startups','Backing tiny new firms. Most fail; a few pay back many times over.'],
['Side bets','Side bets','Get-rich-quick offers. Some are honest gambles, some are scams.'],
['Rental property','Rental property','A home you let out. Rent comes in, but repairs, empty months and selling fees bite.'],
['[Gg]ains tax','Gains tax','Tax on profit when investments grow outside a pension, Hearth Basket or Walled Garden. The first ◕'+ukn('cga')+' of gains a year is free, then '+ukpc('cgB')+', or '+ukpc('cgH')+' for higher earners.'],
['Hearth Pension|[Ss]tate pension','Hearth Pension','◕'+ukn('sp')+' a year from 68, whatever you saved, if you have 35 years of Hearth dues paid or credited. Fewer years pay less, and under 10 pay nothing.'],
['(?!x)x','Security','The floor under them. If something went wrong, would they still have a home, food and heat? Counts money you can reach quickly (safety jar, Hearth Basket and other savings, less card debt) set against a home, food and energy, if a pay packet stopped. With two earners, the other one\'s pay still counts. 3 months reaches 30, a year reaches 60. The home itself doesn\'t count: you can\'t buy supper with a wall.'],
['(?!x)x','Wealth','Everything you own minus everything you owe. It isn\'t a slice of the pie: it matters for what it makes possible.'],
['(?!x)x','Health','The walls that hold them up. Are body and mind strong enough to carry them? Grows with Health time; falls with age, overwork and money stress. Low health brings illness and a shorter life.'],
['(?!x)x','Relationships','The table they sit around. Who would they call with good news, or bad? Friends, family, a partner, children and pets. Fed by Relationships time; hurt by overwork and money fights.'],
['(?!x)x','Purpose','The light in the window. What gets them up in the morning? Work that matters, learning, teaching and giving. It sags when work is a grind and nothing new is growing.'],
['(?!x)x','Freedom','The doors open to them. If they wanted a different life, could they choose it? A home nobody can make them leave, money to spare after the basics, time of their own, work they could walk away from, and a future to look forward to. Debt and other traps close doors. (Security is the floor under them; Freedom is the doors.)'],
['(?!x)x','Fun','The music in the kitchen. When did they last laugh? Play, treats and good company. It fades each turn, so it needs topping up.'],
['[Cc]are fund','Care fund','Money ring-fenced for care in old age, kept in steady bonds. It can only be spent on care; whatever is left goes to your heirs.'],
["Giver's Lift","Giver's Lift",'(Gift Aid) The cause claims back the basic-rate Tithe you already paid: 25p on every ◕1 you give. If some of your pay is taxed at '+ukpc('rh')+', you claim a fifth of the grossed-up gift back on that part (a quarter at 45%).'],['Leave a tenth','Leave a tenth to a cause','Gifts to causes in a will are free of the Table Tithe (Inheritance Tax). If they are at least a tenth of the estate above the tax-free band, the rest is taxed at '+ukpc('ihC')+' instead of '+ukpc('ihR')+', so heirs lose much less than the gift.'],
['Swap pay for pension','Swap pay for pension','Give up part of your pay and your employer puts it in your pension instead. No Tithe or Hearth dues on it, and it lowers the income the traps look at.'],
['Hearth Draw','Hearth Draw','The national lottery. About half of each ticket goes back out as prizes.'],
/* v71.81: money and official words the bots found on screen with no tooltip (tools/tip-words.json) */
['Disaster shield','Disaster shield','Insurance against rare, huge losses, like a flood or an illness that ends your working life. You pay a little every year; if the worst happens, it pays.'],
['[Ii]ncome protection','Income protection','Insurance for your pay. If you are too ill to work, it pays part of your wage until you are back.'],
['[Ll]ife insurance','Life insurance','You pay a little each year. If you die while covered, the people you name get a lump sum.'],
['[Pp]remiums?','Premium','What you pay each year to be insured. You pay it whether or not anything goes wrong.'],
['[Nn]et worth','Net worth','Everything you own minus everything you owe.'],
['[Ii]nflation|[Rr]ising prices','Rising prices','(Inflation) Most things cost a little more each year, so the same coins buy less. Money that earns less than prices rise is slowly shrinking.'],
['[Ii]nterest(?! in)','Interest','The price of borrowing, or the reward for saving: a percentage added every year. On a debt it works against you; on savings it works for you.'],
['[Tt]ax relief','Tax relief','Tax you get back. On pension savings, the Tithe Office adds ◕1 for every ◕4 you put in, because that pay was already taxed.'],
['[Cc]redit file','Credit file','A record of how you have borrowed and repaid. Lenders read it: missed payments make loans dearer or closed to you, and fade after six years.'],
['[Ss]tamp duty','Stamp duty','A tax you pay when you buy a home. It is higher on a second home.'],
['(?<![Dd]eferred )[Dd]eposit(?! account)','Deposit','The part of a home\'s price you pay yourself, up front. The bank lends the rest. A bigger deposit means a cheaper mortgage.'],
['[Bb]ailiffs?','Bailiffs','People the court sends to collect a debt. They can take belongings and sell them to repay what is owed.'],
['[Rr]edundan(?:cy pay|cy|t)','Redundancy','Losing a job because the job itself has gone, not because of anything you did. After two years in a job you are owed a payoff.'],
['(?:[Ss]tatutory )?[Ss]ick [Pp]ay','Sick pay','What an employer pays while you are too ill to work. Some pay your full wage for a while; many pay only the legal minimum, for up to 28 weeks.'],
["(?:[Nn]ew-style )?Jobseeker's(?: Allowance| pay)?","Jobseeker's pay",'Money for the first six months after losing a job: about ◕'+uk0('jsa')+' a week, or ◕'+uk0('jsaY')+' under 25. You need two years of Hearth dues from work first.'],
['[Ww]ork coach','Work coach','Your contact at the Relief office. You meet them regularly while looking for work, and they check you are looking and can offer training.'],
['[Ss]anction(?:s|ed)?','Sanction','A cut in Hearth Relief for missing a meeting or turning down a suitable job without a good reason.'],
['CV gap|CV','CV','The list of jobs and training you show an employer. A gap is a stretch with nothing on it, which some employers ask about.'],
['[Aa]pprenticeships?','Apprenticeship','A paid job that teaches you a trade as you work. The pay starts low and you finish with a qualification.'],
['[Ee]state(?! agent)','Estate','Everything someone leaves when they die, after their debts are paid.'],
['(?:[Aa]|[Tt]he|[Yy]our|[Nn]o) will(?! \\w+ (?:be|have))','Will','A signed paper saying who gets what when you die. Without one, the law decides, and it goes to a married partner and close family only.'],
['Gifts for heirs','Gifts for heirs','Money set aside for your children, shared when you die. Gifts made in life are free of the Table Tithe and land at the ages you choose.'],
];
const REALW={'Hearth Pension':'state pension',"Giver's Lift":'Gift Aid','Swap pay for pension':'salary sacrifice','Hearth Draw':'National Lottery',"Wardens' Court":'Court of Protection','Power of attorney':'lasting power of attorney','Split it into 3':'buy now, pay later','Bakehouse Bank':'Bank of England','Hearth care':'council-funded care','Deferred payment':'deferred payment agreement','Doorstep Basket':'Lifetime ISA',"Saver's Lift":'Help to Save','The Hearth':'the government','Hearth Relief':'benefits','Tithe Office':'tax office','Table Tithe':'inheritance tax','Baker\'s Half':'workplace pension','Kilnbury Plan':'student loan','Walled Garden':'child savings','Hearth Basket':'ISA','Hearth dues':'National Insurance','Hearth Watch':'police','Hearth Service':'health service','Bakehouse Bank':'central bank','Counting Rows':'stock exchange','Commons':'parliament','Hearthday':'Sunday','Kilnbury':'capital city','Gildhaven':'wealthy town'};
const GRX=new RegExp('(?<![\\w-])('+GLOSS.map(g=>g[0]).join('|')+')(?![\\w-])');
const GMAP=GLOSS.map(g=>[new RegExp('^(?:'+g[0]+')$'),g[1],g[2]]);
const gfind=t=>GMAP.find(([r])=>r.test(t));
const TSKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','svg','SVG','TITLE','text','tspan','CANVAS']);
let tipBusy=false;
function tipScope(el){/* v71.81: a pop-up is its own place. Before, a word already explained on the page behind it was left unexplained in the pop-up; the page's footer used up others */return el.closest('.mo,.foot,.grp,.card,.sec,.row,.note,#yrflow,#plan,#live,#setup,#log')||document.body}
/* v40 one tooltip system: every title= becomes data-tip and opens the same styled box on hover, tap or keyboard (Loutra 16 Dec: tap and hover, dotted underline, no ⓘ) */
const TIPIN=new Set(['SPAN','B','SMALL','STRONG','I','EM','TD','TH','Q','LABEL','DT','DD','SUP']);
function tipTitles(root){(root.querySelectorAll?root:document).querySelectorAll('[title]').forEach(e=>{if(e.namespaceURI==='http://www.w3.org/2000/svg'&&e.tagName.toLowerCase()!=='svg')return;const t=e.getAttribute('title');e.removeAttribute('title');if(!t)return;e.dataset.tip=t;if(TIPIN.has(e.tagName))e.classList.add('tipu');if(!e.matches('button,input,a,select,textarea,[tabindex]'))e.tabIndex=0})}
/* v40 readability (Loutra 16 Dec): in the plan, recap and diary, slice names take their slice colour, and descriptive text starts each sentence on a new line */
const SLRX=/\b(Security|Health|Relationships|Purpose|Freedom|Fun|Wealth|Passive income(?: engine)?)\b(?! now| reached)/;
const SLCOL={Health:'#2e9e5b',Relationships:'#ef7d3c',Security:'#d08a1c',Freedom:'#b8409f',Purpose:'#5b5bd6',Fun:'#19a7c9',Wealth:'#d08a1c','Passive income':'#b8285a','Passive income engine':'#b8285a'};
const SLSCOPE='#plan,.recap,#log,.rdiary,.story,.mocard';
function sliceColour(root){const sc=(root.closest&&root.closest(SLSCOPE))?[root]:[...(root.querySelectorAll?root:document).querySelectorAll(SLSCOPE)];sc.forEach(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||p.closest('.sln,.tip,svg,script,style,textarea,input,select,option,h2,h3,#tipbox,.pie,.sl'))return NodeFilter.FILTER_REJECT;return SLRX.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}}),L=[];while(w.nextNode())L.push(w.currentNode);
for(let n of L){let mm;while(n&&(mm=SLRX.exec(n.data))){const mid=n.splitText(mm.index),rest=mid.splitText(mm[1].length),sp=document.createElement('span');sp.className='sln';sp.style.color=slInk(SLCOL[mm[1]]);mid.parentNode.insertBefore(sp,mid);sp.appendChild(mid);n=rest}}})}
const SBRX=/([a-z0-9%)’'”"][.!?])\s+(?=[A-Z“◕])/g;
function sentenceBreaks(root){(root.querySelectorAll?root:document).querySelectorAll('#plan small,#plan .mdesc,#plan p.mut,#plan .note').forEach(el=>{if(el.dataset.sb||el.closest('button,.chip,label.act'))return;el.dataset.sb=1;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,hit=0;while((n=w.nextNode())){if(n.parentNode.closest('.tip,.sln'))continue;const t=n.data.replace(SBRX,(all,a,off,str)=>{const prev=str.lastIndexOf('\n',off);return off-prev>14?a+'\n':all});if(t!==n.data){n.data=t;hit=1}}if(hit)el.classList.add('sbr')})}
function addTips(root){if(tipBusy)return;tipBusy=true;try{tipTitles(root);/* v71.81: words in a folded or hidden part are counted apart, so an unseen tooltip never uses up the one the player needs */const shows=e=>!e.checkVisibility||e.checkVisibility(),hid=new Map(),book=(e,sc)=>{const b=shows(e)?seen:hid;if(!b.has(sc))b.set(sc,new Set());return b.get(sc)};const seen=new Map(),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{for(let e=n.parentNode;e&&e!==root.parentNode;e=e.parentNode){if(TSKIP.has(e.nodeName)||e.namespaceURI==='http://www.w3.org/2000/svg'||(e.classList&&(e.classList.contains('tip')||e.classList.contains('notip')))||e.id==='tipbox')return NodeFilter.FILTER_REJECT}return GRX.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}}),list=[];
 document.querySelectorAll('.tip').forEach(t=>{book(t,tipScope(t)).add(t.dataset.g)});
 while(w.nextNode())list.push(w.currentNode);
 for(const n of list){const got=book(n.parentNode,tipScope(n.parentNode));
  const rg=new RegExp(GRX.source,'g');let mm,hit=null;while((mm=rg.exec(n.data))){const g=gfind(mm[1]);if(g&&!got.has(g[1])){hit=[mm.index,mm[1],g];break}}
  if(!hit)continue;const[ix,txt,g]=hit;got.add(g[1]);const mid=n.splitText(ix);mid.splitText(txt.length);const sp=document.createElement('span');sp.className='tip';sp.dataset.g=g[1];mid.parentNode.insertBefore(sp,mid);sp.appendChild(mid);if(!sp.parentNode.closest('button'))sp.tabIndex=0;{const nx=sp.nextSibling;if(nx&&nx.nodeType===3){const mm=nx.data.match(/^\s*\([^()]{1,40}\)/);if(mm)nx.data=nx.data.slice(mm[0].length)}};
  if(sp.nextSibling&&sp.nextSibling.nodeType===3&&GRX.test(sp.nextSibling.data))list.push(sp.nextSibling)}
 try{sliceColour(root);sentenceBreaks(root)}catch(e){}
 tipObs&&tipObs.takeRecords();
}finally{tipBusy=false}}
const tipBox=document.createElement('div');tipBox.id='tipbox';tipBox.setAttribute('role','tooltip');document.body.appendChild(tipBox);
let tipFor=null;
const fmtTip=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
function showTip(sp){let html=null,g=null;if(sp.dataset.tiph&&typeof TIPH!=='undefined'&&TIPH[sp.dataset.tiph]){try{html=TIPH[sp.dataset.tiph]()}catch(e){html=null}}if(html==null){if(sp.dataset.tip&&!sp.dataset.g)html=fmtTip(sp.dataset.tip);else{g=GLOSS.find(x=>x[1]===sp.dataset.g);if(!g)return}}tipFor=sp;tipBox.innerHTML=html!=null?html:'<b>'+g[1]+'</b>'+(REALW[g[1]]?' <span class="mut">= '+REALW[g[1]]+'</span>':'')+'<br>'+g[2];tipBox.classList.add('on');/* v72.22 (journey bots, iPhone): a box taller than the screen gets wider first, then its text a little smaller */tipBox.style.maxWidth=tipBox.style.fontSize='';const room=innerHeight-16;if(tipBox.offsetHeight>room){for(const w of[560,760])if(tipBox.offsetHeight>room)tipBox.style.maxWidth=Math.min(w,innerWidth-16)+'px';for(let f=13;f>=12&&tipBox.offsetHeight>room;f--)tipBox.style.fontSize=f+'px'}const r=sp.getBoundingClientRect(),bw=tipBox.offsetWidth,bh=tipBox.offsetHeight;let x=Math.min(Math.max(8,r.left+r.width/2-bw/2),innerWidth-bw-8),y=r.top-bh-8;if(y<8)y=r.bottom+8;/* v71.81: a tall box stays on the screen */y=Math.max(8,Math.min(y,innerHeight-bh-8));tipBox.style.left=x+'px';tipBox.style.top=y+'px'}
function hideTip(){tipFor=null;tipBox.classList.remove('on')}
/* v51 hover intent (Max): a box opens only when the pointer rests on its own words, and never while the page is scrolling */
(function(){/* v70.51: the wheel scrolls the column under the pointer's x, wherever the pointer is */
const canY=(el,dy)=>{const cs=getComputedStyle(el);if(!/(auto|scroll)/.test(cs.overflowY)||el.scrollHeight<=el.clientHeight+1)return false;return dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>0};
addEventListener('wheel',e=>{if(e.ctrlKey||!matchMedia('(min-width:901px)').matches||document.querySelector('.mo'))return;let dy=e.deltaY;if(!dy||Math.abs(e.deltaX)>Math.abs(dy))return;
for(let el=e.target instanceof Element?e.target:null;el&&el!==document.documentElement;el=el.parentElement){if(el===document.body)break;if(canY(el,dy))return}
const se=document.scrollingElement||document.documentElement;if(dy>0?se.scrollTop+innerHeight<se.scrollHeight-1:se.scrollTop>0)return;
const cols=[...document.querySelectorAll('.board,.plan')].filter(c=>c.offsetParent&&canY(c,dy));if(!cols.length)return;
let best=null,bd=1e9;for(const c of cols){const r=c.getBoundingClientRect(),d=e.clientX<r.left?r.left-e.clientX:e.clientX>r.right?e.clientX-r.right:0;if(d<bd){bd=d;best=c}}
if(e.deltaMode===1)dy*=40;else if(e.deltaMode===2)dy*=best.clientHeight;e.preventDefault();best.scrollTop+=dy},{passive:false});})();
let hovT=0,hovB=0,lastScroll=0;addEventListener('wheel',()=>{lastScroll=Date.now()},{passive:true,capture:true});addEventListener('scroll',()=>{lastScroll=Date.now()},true);addEventListener('touchmove',()=>{lastScroll=Date.now()},{passive:true,capture:true});
function onWords(el,x,y){const r=el.getBoundingClientRect();if(r.width<240||el.namespaceURI==='http://www.w3.org/2000/svg'||el.querySelector('svg')&&!el.textContent.trim())return true;let n=null,o=0;if(document.caretRangeFromPoint){const g=document.caretRangeFromPoint(x,y);if(g){n=g.startContainer;o=g.startOffset}}else if(document.caretPositionFromPoint){const q=document.caretPositionFromPoint(x,y);if(q){n=q.offsetNode;o=q.offset}}if(!n||n.nodeType!==3||!el.contains(n))return false;const R=document.createRange();for(const a of[o-1,o]){if(a<0||a>=n.length)continue;R.setStart(n,a);R.setEnd(n,a+1);const b=R.getBoundingClientRect();if(x>=b.left-4&&x<=b.right+4&&y>=b.top-3&&y<=b.bottom+3)return true}return false}
document.addEventListener('mousemove',e=>{const b=e.target.closest&&e.target.closest('.opt button');document.querySelectorAll('.opt button.hov').forEach(x=>{if(x!==b)x.classList.remove('hov')});clearTimeout(hovB);if(!b||b.classList.contains('hov'))return;if(Date.now()-lastScroll<400)return;const x=e.clientX,y=e.clientY;hovB=setTimeout(()=>{if(Date.now()-lastScroll<400||!b.isConnected)return;if(onWords(b,x,y))b.classList.add('hov');else hovB=setTimeout(()=>{if(Date.now()-lastScroll<400||!b.isConnected)return;b.classList.add('hov')},360)},140)});
let tipTouch=false;document.addEventListener('pointerdown',e=>{tipTouch=e.pointerType!=='mouse'},true);
document.addEventListener('mousemove',e=>{if(tipTouch)return;clearTimeout(hovT);const sp=e.target.closest&&e.target.closest('.tip,[data-tip]');if(!sp){if(tipFor)hideTip();return}if(sp===tipFor)return;if(Date.now()-lastScroll<400)return;const x=e.clientX,y=e.clientY;hovT=setTimeout(()=>{if(Date.now()-lastScroll<400)return;if(onWords(sp,x,y))showTip(sp);else hovT=setTimeout(()=>{if(Date.now()-lastScroll<400||!sp.isConnected)return;showTip(sp)},360)},140)});
document.addEventListener('focusin',e=>{if(tipTouch)return;/* v72.27: on a phone a tap opens tips; a pop-up putting the focus on its first button must not */const sp=e.target.closest&&e.target.closest('.tip,[data-tip]');if(sp)showTip(sp)});
document.addEventListener('focusout',()=>{if(!tipTouch)hideTip()});
document.addEventListener('scroll',hideTip,true);
document.addEventListener('click',e=>{const sp=e.target.closest&&e.target.closest('.tip,[data-tip]');if(sp&&!e.target.closest('button,input,label,a,select,summary,.chip,.lnk,[data-dk],[data-c],[data-fj]')){e.preventDefault();e.stopPropagation();showTip(sp)}else if(sp&&tipTouch){showTip(sp);clearTimeout(window.__tipH);window.__tipH=setTimeout(hideTip,2600)}else if(tipFor&&!sp)hideTip()},true);
let tipT=0;var tipObs=null;tipObs=new MutationObserver(L=>{/* v72.27 (Loutra, iPhone): a tap on a button that opens a pop-up left the button's tooltip lying over the pop-up's choices */if(tipFor&&L.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.matches('.mo,.filmo')&&!n.contains(tipFor))))hideTip();if(tipBusy)return;clearTimeout(tipT);tipT=setTimeout(()=>addTips(document.body),60)});
tipObs.observe(document.body,{childList:true,subtree:true,characterData:true});addTips(document.body);

