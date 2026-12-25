/* PIE game script: a flat to let out, offered by somebody the meeple knows (Max, 24 Dec: the rental slider was rarely clicked and "doesn't make much sense"; Loutra picked "Yes, make it an offer").
   Nobody buys a sliver of a flat each year, so rental property is no longer a jar on the plan. Once or twice a life a friend is selling: price, stamp duty and fees, rent, costs and tax on one card, yes or no.
   It is only offered to a homeowner who could pay and keep three months of costs. What savings can't cover is borrowed on their own home, up to what a lender would allow (flLoan):
   36% of landlords bought their latest let without a loan (English Private Landlord Survey 2026), but in test games almost nobody could, and the offer never came.
   Owning another home brings the stamp duty surcharge (UK.sdA). A small flat costs less than the average one (◕190,821, UK House Price Index, October 2026).
   Years later the tenant may ask to buy it, a way out without an agent. Move money can still sell it at any time.
   m.flO = every offer this life and its answer. The two cards join CARDS in 99-boot.js. Functions and plain data only. Check: tools/flat-offer-check.js */
const FLRENT=.05;/* a year's rent before costs; FLY (04-household.js) is what is left after them */
const flPrice=m=>hpr(m,150000),flTax=v=>Math.round(sdlt(v,false)+v*UK.sdA),flAll=v=>v+flTax(v)+buyFees();
/* what can pay for it: savings the player hasn't marked "Never touch", less three months of costs. Investments go first, so the Safety jar is the last to shrink */
const FLSRC=['bond','idx','inh','fam','star','stock','hype'],flKeep=m=>costs(m)/4;
function flSrc(F){const no=F.sellNo||{};return sellOrd(F).filter(k=>FLSRC.includes(k)&&!no[k]&&F.m[k]>0)}
const flCan=F=>flSrc(F).reduce((a,k)=>a+F.m[k],0)+Math.max(0,F.m.cash-flKeep(F.m));
function flPay(F,need){const m=F.m,cs=F.cs;for(const k of flSrc(F)){if(need<=.01)break;const a=take1(m,k,need);need-=a;(cs.chose??={})[k]=(cs.chose[k]||0)+a}if(need>.01)take1(m,'cash',need)}
/* the part savings can't pay, borrowed on the meeple's own home: at most 75% of that home and of the flat, within the lender's own limits (lendCap), and only when the pay left over covers it. null = out of reach.
   pay = how much more the mortgage takes a year, the same sum as year() */
const FLBOR=1/* 0 = no borrowing: only somebody who can pay for all of it is asked */,FLFEE=1000,flMort=m=>m.d.mort>0?m.d.mort*(m.mfix&&m.age<m.mfix.to?m.mfix.r:rNow())+prinOf(m,'mort'):0,flEnd=m=>Math.max(m.mortEnd||0,Math.min(m.age+25,78));
function flLoan(F){const m=F.m,v=flPrice(m),sh=flAll(v)-flCan(F);if(sh<=0)return{a:0,fee:0,pay:0};if(!FLBOR||m.age>=62)return null;
  const a=Math.ceil((sh+FLFEE)/1000)*1000;if(a>Math.min(v*.75,m.home*.75-m.d.mort,lendCap(m,F)-m.d.mort))return null;
  const pay=flMort({...m,d:{...m.d,mort:m.d.mort+a},mortEnd:flEnd(m)})-flMort(m),n=flNet(F,v),b=budget(F);return b.In-b.Out+n.rent-n.cost-n.tax-pay<0?null:{a,fee:FLFEE,pay}}
/* the flat's part of the mortgage: m.flL as it stood when the mortgage was m.flM. It shrinks as the mortgage does. Money totals that count the flat but leave the home out (46-road-ahead.js) take it off, or a borrowed flat would look like wealth */
const flOwe=m=>m.flL>0?m.flL*Math.min(1,(m.d.mort||0)/Math.max(1,m.flM)):0;
function flTick(m){if(m.flL>0){m.flL=flOwe(m);m.flM=m.d.mort;if(m.flL<1)m.flL=0}}
/* what the rent adds to the year, after costs and the tax on top of everything else that comes in: the same sums as year() */
function flNet(F,v){const P=budget(F).P,t=Math.max(0,P.inc-P.pen-P.sac+P.oth+P.dA*.75),r=v*FLY;return{rent:v*FLRENT,cost:v*(FLRENT-FLY),tax:incomeTax(t+r)-incomeTax(t)}}
const flWho=m=>onPals(m)[1+(m.flO||[]).length%2],flC=v=>'◕'+Math.round(v).toLocaleString('en-GB'),flR=v=>flC(Math.round(v/100)*100);/* in full, so that the column adds up */
const flRows=L=>`<span class="flo">${L.map(([t,v,b])=>`<span${b?` class="b${b}"`:''}>${t}</span><span${b?` class="b${b}"`:''}>${v}</span>`).join('')}</span>`;
const flLast=m=>(m.flO||[]).at(-1),flLuck=(m,k,pc)=>nHash(m.fs,k+m.age)%100<pc;
const RENTCARD={id:'rental',ty:'Opportunity',st:'BPSF',max:2,t:'A flat for sale',
 due:m=>{const F=FofM(m),l=flLast(m);return!!(F&&F.cs&&m.home>0&&!(m.flat>0)&&m.age>=30&&m.age<70&&!m.forced&&!(m.noJob>0)&&!(m.bkUntil>m.age)&&!(m.d.card>1)&&(!l||l.a==='no'&&m.age-l.age>=10)&&flLuck(m,461,60)&&!(m.miss&&m.age-m.miss<6)&&flLoan(F))},
 pic:m=>dFace(flWho(m).fs,m.age,66),
 x:m=>{const F=FofM(m),v=flPrice(m),w=esc(flWho(m).n),l=flLast(m),n=flNet(F,v),L=flLoan(F)||{a:0,fee:0,pay:0},all=flAll(v)+L.fee,left=n.rent-n.cost-n.tax-L.pay;
  return`${l?`${w} had heard about the last flat ${m.name} was offered. “Mine's smaller, and the lift works.`:`${w} was moving in with somebody and had a small flat to sell. “I'd sooner it went to someone I know.`} You could let it out.”${flRows([['Price',flC(v)],[`<span data-tip="A second home pays ${ukpc('sdA')} of the price on top of the usual stamp duty.">Stamp duty</span> and legal fees`,flC(flTax(v)+buyFees()+L.fee)],['To pay now',flC(all),1],...(L.a?[['From your savings',flC(all-L.a)],['Borrowed on your home',flC(L.a),2]]:[]),['Rent, a year',flR(n.rent)],['<span data-tip="The letting agent, repairs, insurance, and months with no tenant.">Costs and empty months</span>','−'+flR(n.cost)],['Tax on what\'s left','−'+flR(n.tax)],...(L.a?[[`Extra mortgage, to age ${flEnd(m)}`,'−'+flR(L.pay)]]:[]),[left<0?'You would add, a year':'Left for you, a year',flR(Math.abs(left)),1]])}Flats take months to sell, and a boiler or a bad tenant costs extra.`},c:[
 {l:'Buy it',s:'From your investments first, then what your Safety jar holds above three months of costs.',tag:'smart',f:(m,F)=>{const v=flPrice(m),L=flLoan(F)||{a:0,fee:0},fee=flAll(v)-v+L.fee,w=F.human?flWho(m).n:'';if(L.a){m.d.mort+=L.a;m.mortEnd=flEnd(m);m.flL=L.a;m.flM=m.d.mort}flPay(F,v+fee-L.a);addA(m,'flat',v);F.cs.hair=(F.cs.hair||0)+fee;(m.flO??=[]).push({age:m.age,a:'yes',w,v});return F.human?`${w} handed over two keys and a list of what sticks. The first tenants moved in a month later.`:'A flat, and its first tenants.'}},
 {l:'No, thanks',s:'Your money stays where it is.',tag:'safe',f:(m,F)=>{const w=F.human?flWho(m).n:'';(m.flO??=[]).push({age:m.age,a:'no',w,v:flPrice(m)});return F.human?`${w} sold it to a couple from the next street, and brought a cake round anyway.`:'Not this time.'}}]};
/* the tenant asks. Only the flat bought from the friend is theirs to buy: a parent's house let out stays */
const flWorth=m=>{const l=flLast(m);return l&&l.a==='yes'?Math.min(m.flat||0,l.v*Math.pow(1.015,m.age-l.age)):0},flLegal=()=>Math.round(1500*SDS()),flTen=m=>{const no=[m.name,...onPals(m).map(p=>p.n),...m.kids.map(k=>k.name),m.pt&&m.pt.name,...(m.anc||[]).map(a=>a.name),...(m.pets||[]).map(p=>p.name)],L=NAMES.filter(n=>!no.includes(n));return L[nHash(m.fs,463)%L.length]};
const TENCARD={id:'tenant',ty:'Hard choice',st:'BPSF',max:1,t:'The tenant asks',
 due:m=>{const F=FofM(m),l=flLast(m);return!!(F&&F.human&&l&&l.a==='yes'&&m.age-l.age>=8&&m.age<85&&!m.forced&&flWorth(m)>l.v*.6&&flLuck(m,467,50))},
 pic:m=>dFace(sx(flTen(m),1000+nHash(m.fs,464)%900000),45,66),
 x:m=>{const n=flNet(FofM(m),flWorth(m)),v=flWorth(m);return`${flTen(m)} has rented the flat for years. “The bank says yes at last. I'd like to buy it, if you'd sell. I've painted that hall three times.”${flRows([['Their offer: today\'s value',flC(v)],['Your solicitor','−'+flC(flLegal())],['You would get',flC(v-flLegal()),1],['Rent you give up, a year',flR(n.rent-n.cost-n.tax)]])}`},c:[
 {l:'Sell it to them',s:'The money goes into your Safety jar, ready to use. The rent stops.',tag:'family',f:(m,F)=>{const v=take1(m,'flat',flWorth(m)),fee=flLegal(),n=F.human?flTen(m):'';addA(m,'cash',v-fee);F.cs.hair=(F.cs.hair||0)+fee;mvRec(F,'flat','cash',v);flLast(m).a='sold';return`${n} kept the same key. ${m.name} saw the hall when they signed: yellow, this time.`}},
 {l:'Keep it',s:'The rent carries on, and so do the repairs.',tag:'smart',f:(m,F)=>{const n=F.human?flTen(m):'';return`${n} said they understood. They started looking for a place of their own, and new tenants came in the spring.`}}]};
/* the jar is gone from the plan: a share set aside for it in an older save goes into the index fund */
function flSave(st){for(const F of st.fam||[])if(F.plan&&F.plan.flat>0){F.plan.idx=(F.plan.idx||0)+F.plan.flat;F.plan.flat=0}}
