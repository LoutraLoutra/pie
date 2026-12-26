// Where the bots start: beside every scene, so that meeting it never waits for luck. Played by tools/reach.js.
//
// A story is one or more legs, played in order. Each leg is a life and an age to start at; the years in between are lived by the money engine
// (tools/ff.js), so what the first life answered on screen is really there when the second life opens.
//   gen, age   which life (1 to 3) and how old, a multiple of five from 18 (18, 23, 28 ...)
//   set        (F, m, H) => arrange what the scene needs. Runs in the page, so it can use anything in js/. H has the helpers at the end of tools/ff.js:
//              H.only() marks every other story as told, H.clear() clears debts, illness and job hunts, H.money(cash, invested), H.kid(age), H.partner(), H.parentDied(yearsAgo)
//   want       scenes that must turn up in this leg: 'KKS.knock' as the table in js/ names it, or 'title: some words' for a pop-up with no table
//   turns      most End turns to play (default 1); it stops early once everything wanted has been seen
//   baby       1: the bot presses "Have a baby" on the plan
//   answers    words to look for on the buttons, for a path that depends on an answer; otherwise the player type chooses
//   Each leg carries on from the game the leg before left; from: 'new' starts a fresh family instead.
// Adding a scene to the game means adding it to a story here: tools/reach.js --list fails while any scene has no start.
// Keep set() honest: put the life where the scene can happen, never call the scene itself.
module.exports=[
/* ---- 34 once-only invitations ---- */
{id:'friends',legs:[
  {gen:1,age:23,turns:3,want:['ONS.trip','ONS.hollow'],set(F,m,H){H.only();m.once=[];m.onWd=0;H.money(6000)}},
  {gen:1,age:38,turns:2,want:['ONS.wed'],answers:['yes'],set(F,m,H){H.only(1);m.age=38;m.once=m.once.filter(o=>['trip','hollow','elder'].includes(o.id));H.did('elder',{ans:'yes',gone:1,c:'Gran'});if(!onGet(m,'trip'))H.did('trip',{a:24});onGet(m,'trip').a=24;m.onWd=0;const p=onPals(m)[0];m.friend=p.n;H.money(9000)}}]},
{id:'work-or-people',legs:[
  {gen:1,age:33,turns:5,want:['ONS.elder','ONS.kind','ONS.gone','ONS.walk'],set(F,m,H){H.only();m.once=[];H.did('trip');H.did('hollow');m.onWd=1;H.noKids();H.kid(5);m.friend=onPals(m)[0].n;H.money(9000)}}]},
{id:'lost-job-friend',legs:[{gen:1,age:33,want:['ONS.out'],set(F,m,H){H.only();m.onOff=m.age;m.onOut=0;m.friend=onPals(m)[0].n;H.money(9000)}}]},
{id:'old-friend',legs:[{gen:1,age:63,turns:2,want:['ONS.late'],set(F,m,H){H.only();m.once=m.once.filter(o=>o.id!=='late');const t=onGet(m,'trip');t.ans='no';t.rg=1;m.friend=onPals(m)[0].n;H.money(20000,100000)}}]},
{id:'parent-asks',legs:[{gen:2,age:28,turns:2,want:['ONS.elder','ONS.gone'],set(F,m,H){H.only();m.once=[];H.did('trip');H.did('hollow');H.need(m.anc[0].name,'nobody');m.orphan=false;H.parentDied(-3);H.money(9000)}}]},
/* ---- 35 what's normal ---- */
{id:'evenings-and-bags',legs:[
  {gen:1,age:28,turns:4,want:['NMS.aut','NMS.offer','NMS.bags'],answers:['stay','another','late'],set(F,m,H){H.only();m.nm={};F.nm={};H.noKids();H.kid(1);H.job('office',1);H.money(8000)}},
  {gen:2,age:23,turns:2,want:['NMS.coat|NMS.board'],set(F,m,H){H.only();m.nm={};H.job('office',1);H.money(8000)}}]},
{id:'thursdays-mine',legs:[
  {gen:1,age:28,turns:4,want:['NMS.aut','NMS.bags'],answers:['night each','each had','ask','home'],set(F,m,H){H.only();m.nm={};F.nm={};H.noKids();H.kid(1);H.job('office',1);H.money(8000)}},
  {gen:2,age:23,turns:2,want:['NMS.board'],set(F,m,H){H.only();m.nm={};nmTown().board=1;H.job('office',1);H.money(8000)}}]},
{id:'bedtime-story',legs:[{gen:1,age:33,want:['NMS.story'],set(F,m,H){H.only();m.nm={w:'done',b:'done',own:3};F.nm={};H.noKids();H.kid(4);H.money(8000)}}]},
{id:'party-bags',legs:[
  {gen:2,age:33,turns:2,want:['NMS.bags','NMS.nell'],set(F,m,H){H.only();m.nm={w:'done'};F.nm={st:1};H.noKids();H.kid(5);H.partner();H.money(12000)}},
  {gen:3,age:33,turns:2,want:['NMS.fen'],set(F,m,H){H.only();m.nm={w:'done'};nmFam(F).sol={n:'Sol',act:1,...nmFam(F).sol,k:m.name};H.noKids();H.kid(5);H.money(12000)}}]},
/* ---- 36 the house by the good school ---- */
{id:'good-school',legs:[
  {gen:1,age:33,turns:3,want:['LNS.line','LNS.letter','LNS.res'],set(F,m,H){H.only();m.nm={w:'done',b:'done'};m.sch2=null;H.noKids();H.kid(7);H.partner();H.money(40000)}},
  {gen:2,age:33,turns:3,want:['LNS.again'],set(F,m,H){H.only();m.nm={w:'done',b:'done'};m.sch2=null;H.need(nmFam(F).ln,'the first life has nothing to remember');H.noKids();H.kid(7);H.money(40000)}}]},
/* ---- 37 your habit gets a face ---- */
{id:'habit',legs:[
  {gen:1,age:18,turns:2,want:['HFS.chip'],set(F,m,H){H.only();m.hf=null;m.once=null;H.money(2000)}},
  {gen:1,age:28,turns:5,want:['HFS.face','HFS.need','HFS.draw'],answers:['fine, honestly'],set(F,m,H){H.only();m.age=28;m.hf={chip:1,y:Array(8).fill('shift')};F.work='hustle';m.friend=onPals(m)[0].n;H.noKids();H.kid(1);H.money(9000)}},
  {gen:1,age:73,turns:2,want:['HFS.last'],set(F,m,H){H.only(1);H.need(m.hf&&m.hf.face,'no impression yet');m.hf.draw=m.hf.draw||40;m.hf.last=0;H.money(30000,200000)}}]},
/* ---- 38 Mum's chipped jar ---- */
{id:'jar',legs:[
  {gen:1,age:33,turns:2,want:['JRS.lid','JRS.smile'],set(F,m,H){H.only();F.jr={};H.noKids();H.kid(4);H.money(15000);jrOf(m).t.push({k:'boiler',a:m.age,n:m.name})}},
  {gen:2,age:33,turns:2,want:['JRS.come'],set(F,m,H){H.only();const J=jrOf(m);H.need(J.from,'nobody to hand it on');H.parentDied(-1);J.from.at=m.age+1;J.got=null;H.money(9000)}}]},
/* ---- 39 "Enough?" ---- */
{id:'enough',legs:[
  {gen:1,age:23,turns:2,want:['ENS.lid'],set(F,m,H){H.only();m.en=null;H.money(9000)}},
  {gen:1,age:38,turns:3,want:['ENS.forty','ENS.after'],set(F,m,H){H.only(1);H.need(m.en,'no number on the lid');m.en.n=Math.min(m.en.n,60000);m.en.past=0;m.en.at=0;H.noKids();H.kid(7);F.work='steady';H.money(20000,120000)}},
  {gen:1,age:68,turns:3,want:['ENS.visit'],set(F,m,H){H.only(1);H.need(m.en&&m.en.at,'nobody asked at forty');m.en.vis=0;H.noKids();H.kid(39);H.money(20000,150000)}},
  {gen:2,age:23,turns:2,want:['ENS.lid'],set(F,m,H){H.only();m.en=null;H.money(9000)}}]},
/* ---- 40 the baby's name and supper with your coats on ---- */
{id:'names-coats',legs:[
  {gen:1,age:23,turns:3,baby:1,want:['NCS.first','title:Somebody new'],set(F,m,H){H.only();F.nc={};H.noKids();H.partner();m.once=m.once.filter(o=>o.id!=='elder');H.money(9000);}},
  {gen:1,age:38,turns:3,want:['NCS.ask'],set(F,m,H){H.only(1);H.noKids();const k=H.kid(6);k.nk={k:'anc',of:'Ida',fs:4242,q:'Q'};F.nc.coat=1;H.money(9000)}},
  {gen:1,age:48,turns:2,want:['NCS.gran'],set(F,m,H){H.only(1);m.once=m.once.filter(o=>o.id!=='elder');F.nc={...F.nc,coat:1,gone:0};H.noKids();H.kid(12);H.money(9000)}},
  {gen:1,age:53,turns:3,want:['NCS.ring'],set(F,m,H){H.only(1);F.nc={...F.nc,coat:1,gone:1};delete F.nc.ring;H.noKids();H.kid(24);H.money(20000,60000)}},
  {gen:2,age:23,turns:3,want:['NCS.rung'],set(F,m,H){H.only();H.need(F.nc.ring,'nobody rang');m.child=true;m.orphan=false;H.parentDied(-20);F.nc.ring.by=m.anc[0].name;F.nc.ring.k=m.age+1;H.money(9000)}}]},
/* ---- 41 the tattoo, the harbour wall and the boat ---- */
{id:'tattoo',legs:[
  {gen:1,age:18,turns:2,want:['HLS.tat'],set(F,m,H){H.only(0,'hl');H.noKids();m.pt=null;m.age=18;m.lv.f=65;m.dr=(m.dr||[]).filter(d=>d.id!=='boat');m.reg='bright';m.friend=onPals(m)[0].n;H.money(4000)}},
  {gen:1,age:33,turns:2,want:['HLS.bea'],set(F,m,H){H.only(1,'hl');H.need(F.hl&&F.hl.k==='tat','no tattoo');H.noKids();H.kid(5);m.friend=F.hl.fr.n;H.money(9000)}},
  {gen:2,age:28,turns:2,want:['HLS.wake'],set(F,m,H){H.only(0,'hl');m.orphan=false;H.parentDied(0);H.money(9000)}},
  {gen:3,age:18,turns:3,want:['HLS.milo'],set(F,m,H){H.only(0,'hl');H.money(9000)}}]},
{id:'wall',legs:[
  {gen:1,age:33,turns:1,want:['HLS.job'],set(F,m,H){H.only(0,'hl');m.pt=null;H.partner(6);m.dr=(m.dr||[]).filter(d=>d.id!=='boat');m.reg='bright';H.noKids();H.kid(6);m.onOff=m.age;m.onOffS=0;m.onOut=0;H.money(9000)}},
  {gen:1,age:53,turns:2,want:['HLS.call'],set(F,m,H){H.only(1,'hl');H.need(F.hl&&F.hl.pt,'no wall');H.partner(20);F.hl.pt={n:m.pt.name,fs:m.pt.fs};H.noKids();H.kid(24);H.money(20000,60000)}},
  {gen:1,age:73,turns:1,want:['HLS.alone'],set(F,m,H){H.only(1,'hl');H.partner(30);F.hl.pt={n:m.pt.name,fs:m.pt.fs};Object.assign(m.pt,{on:false,end:'death',endAge:m.age-1});H.money(20000,60000)}},
  {gen:2,age:28,turns:1,want:['HLS.kit'],set(F,m,H){H.only(0,'hl');m.orphan=false;H.parentDied(-1);m.child=true;H.partner();H.money(9000)}},
  {gen:3,age:28,turns:3,baby:1,want:['HLS.noor'],set(F,m,H){H.only(0,'hl');m.orphan=false;m.child=true;H.noKids();H.partner();H.money(12000)}}]},
{id:'boat',legs:[
  {gen:1,age:33,turns:1,want:['HLS.shed'],set(F,m,H){H.only(0,'hl');m.reg='salt';m.drDo={};m.dr=(m.dr||[]).filter(d=>d.id!=='boat');H.noKids();H.money(12000)}},
  {gen:1,age:43,turns:1,want:['HLS.pencil'],set(F,m,H){H.only(1,'hl');H.need(F.hl&&F.hl.k==='boat','no boat');H.noKids();H.kid(6);H.money(12000)}},
  {gen:1,age:53,turns:3,want:['HLS.stop'],set(F,m,H){H.only(1,'hl');m.en=null;m.hf={y:[],chip:1};H.noKids();H.money(12000,50000)}},
  {gen:2,age:28,turns:3,want:['HLS.find','HLS.after'],answers:['finish','fix'],set(F,m,H){H.only(0,'hl');m.orphan=false;m.child=true;H.parentDied(0);H.money(12000)}},
  {gen:3,age:23,turns:2,want:['HLS.jonah'],set(F,m,H){H.only(0,'hl');m.orphan=false;m.child=true;H.parentDied(-20);H.money(9000)}}]},
{id:'baby-story',legs:[
  {gen:1,age:28,turns:2,baby:1,want:['HLS.baby'],set(F,m,H){H.only(0,'hl');m.reg='bright';m.dr=(m.dr||[]).filter(d=>d.id!=='boat');H.noKids();H.partner();H.money(9000)}}]},
/* ---- 42 the hall ---- */
{id:'hall-ring-round',legs:[
  {gen:1,age:28,want:['HDSC.eight'],set(F,m,H){H.only(0,'hall');H.money(9000)}},
  {gen:1,age:38,turns:3,want:['HDSC.key','HDSC.after','HDSC.first'],answers:['ring'],set(F,m,H){H.only(1,'hall');H.money(9000,20000)}},
  {gen:1,age:63,turns:2,want:['HDSC.back'],set(F,m,H){H.only(1,'hall');H.need(F.hall.k,'nobody was asked');H.money(20000,90000)}},
  {gen:2,age:28,turns:2,want:['HDSC.spoon'],set(F,m,H){H.only(0,'hall');m.orphan=false;m.child=true;H.parentDied(0);H.money(9000)}},
  {gen:3,age:33,want:['HDSC.bo'],set(F,m,H){H.only(0,'hall');H.noKids();H.kid(5);H.money(9000)}}]},
{id:'hall-take-key',legs:[{gen:1,age:38,turns:3,want:['HDSC.key','HDSC.after'],answers:['take','till Easter','yes'],set(F,m,H){H.only(0,'hall');H.money(9000,20000)}}]},
/* ---- 43 the neighbours' savings pot ---- */
{id:'pot',legs:[
  {gen:1,age:28,turns:3,want:['PTS.pot','PTS.msg'],answers:['third','last','join'],set(F,m,H){H.only(0,'pot');H.money(600)}},
  {gen:2,age:23,turns:3,want:['PTS.next'],set(F,m,H){H.only(0,'pot');H.need(F.pot&&F.pot.a,'no pot');m.orphan=false;m.child=true;const a=m.anc[0];a.age=a.age||80;/* the first life's January and this life's twenties, the usual thirty years apart */F.pot.a0=Math.round(a.age-(a.at-m.age)-22);H.money(3000)}}]},
{id:'pot-alone',legs:[{gen:2,age:28,turns:3,want:['PTS.pot','PTS.msg'],answers:['my own','alone','bank'],set(F,m,H){H.only(0,'pot');H.money(600)}}]},
/* ---- 50 the evening after ---- */
{id:'evening-after-mum',legs:[{gen:1,age:33,turns:2,want:['EAS.after0','EAS.after'],set(F,m,H){H.only(0,'ea');for(let i=0;i<200&&nHash(m.fs,441)%2;i++)m.fs+=2;H.partner();H.money(4000)}}]},
{id:'evening-after-parent',legs:[{gen:2,age:38,turns:2,want:['EAS.after0','EAS.after'],set(F,m,H){H.only(0,'ea');m.orphan=false;Object.assign(H.parentDied(-13),{age:88,care:null});H.partner();H.money(4000)}}]},
/* ---- 52 stopping work ---- */
{id:'stopping-work',legs:[
  {gen:1,age:58,turns:1,want:['title:.*'],set(F,m,H){H.only();m.rt=null;H.money(20000,250000);m.shel=300000}},
  {gen:1,age:68,turns:3,want:['RTS.calm'],set(F,m,H){H.only(1);F.work='stop';m.crg=null;H.money(30000,600000);m.shel=300000;m.d.mort=0;if(!m.rt||!m.rt.end)m.rt={...(m.rt||{}),look:58,end:66,way:'flex',sp:'same'};H.calmMarkets()}},
  {gen:1,age:78,turns:2,from:'new',want:['RTS.young'],set(F,m,H){H.only();F.work='stop';H.money(30000,500000);m.shel=300000;m.d.mort=0;m.rt={look:58,end:66,way:'flex',sp:'same',yng:0,old:0};H.calmMarkets()}}]},
{id:'money-runs-low',legs:[{gen:2,age:68,turns:3,want:['RTS.low','RTS.aft'],set(F,m,H){H.only();F.work='stop';H.money(5000,8000);m.shel=0;m.home=0;m.d.mort=0;m.rt={look:60,end:64,way:'flex',sp:'more'};F.ddX=3000}}]},
{id:'markets-fall-retired',legs:[{gen:3,age:68,turns:2,want:['RTS.fall'],set(F,m,H){H.only();F.work='stop';H.money(40000,300000);m.shel=300000;m.d.mort=0;m.rt={look:60,end:64,way:'flex',sp:'same',pv:900000,fall:{age:m.age+1,a:900000}};H.calmMarkets()}}]},
/* ---- 53 three knocks: the answers go by their small print, because the big print is only a name. Plenty put by, or a poor start on the markets means the money isn't safe and nobody knocks ---- */
...[['lantern','full:accounts at the Lantern'],['damp-street','full:Thursday evening, helping'],['childs-boat','full:holding the other end'],['keep-it','full:None of them|for as long as I']].map(([id,a],i)=>({id:'knocks-'+id,legs:[
  {gen:1,age:[48,53,48,48][i],turns:4,want:['KKS.knock','KKS.again'],answers:[a],set(F,m,H){H.only(0,'kk');H.noKids();H.kid(22);H.partner();H.money(60000,4500000);m.home=m.home||300000;m.d.mort=0}},
  ...(i<2?[{gen:1,age:78,turns:2,want:['KKS.ward'],set(F,m,H){H.only(1,'kk');H.need(F.kk&&F.kk.who,'nobody knocked');H.money(30000,900000)}},
  {gen:2,age:28,turns:3,want:['KKS.kin'],set(F,m,H){H.only(0,'kk');m.orphan=false;m.child=true;H.parentDied(0);H.money(9000)}}]:[])]})),
{id:'knocks-later',legs:[{gen:2,age:58,turns:4,want:['KKS.knock','KKS.late'],answers:['Nobody yet','None of them'],set(F,m,H){H.only(0,'kk');F.work='steady';jrOf(m).got=m.age-1;H.noKids();H.kid(22);H.partner();H.money(60000,3500000);m.d.mort=0}}]},
{id:'knocks-another-family',legs:[{gen:1,age:23,turns:2,want:['KKS.town'],set(F,m,H){H.only(0,'kk');H.money(6000);store.set('pie-town',[{k:'lan',nm:'Kornstad Row',w:'me',by:'Constance',bn:'',reg:m.reg||'bright',lv:2,g:77,f:'x',sg:'me'}])}}]},
/* ---- 55 what do you leave them ---- */
...[['coin-for-coin','coin'],['no-questions','just'],['stay-in-the-job','a month'],['nothing','finish']].map(([id,a],i)=>({id:'payday-'+id,legs:[
  {gen:1,age:48,want:['LTS.give'],answers:[a],set(F,m,H){H.only(0,'lt');H.noKids();H.kid(23);H.money(60000,300000)}},
  ...(i<3?[{gen:2,age:18,turns:3,want:['LTS.got'],answers:['yes please','learn something','take it'],set(F,m,H){H.only(0,'lt');H.clear();H.money(3000)}}]:[]),
  ...(i===0||i===2?/* a gift with no questions is over once it's used */[{gen:2,age:28,turns:3,want:['LTS.last'],set(F,m,H){H.only(0,'lt');H.need(m.lt&&m.lt.st!=='end','no was said, so there is nothing to look back on');H.money(5000)}}]:[])]})),
{id:'payday-last-life',legs:[{gen:3,age:48,turns:3,want:['LTS.give','LTS.after'],set(F,m,H){H.only(0,'lt');H.noKids();H.kid(23);H.money(60000,300000)}}]},
...[['start-again','start again'],['stay','stay'],['home','be home'],['hall','cook'],['nothing-yet','nothing']].map(([id,a],i)=>({id:'own-'+id,legs:[
  {gen:2+i%2,age:i===4?58:43,turns:3,want:i<2?['LTS.own']:['LTS.own','LTS.back'],/* a new job, or one they have left, is never asked about again */answers:[a],set(F,m,H){H.only(0,'lt');jrOf(m).got=m.age-1;H.parentDied(3);m.recv={share:1300000,inhAge:m.age-3,gifts:0,jisa:0,from:(m.anc[0]||{}).name||'Mum'};H.money(60000,2800000);m.d.mort=0}}]})),
/* ---- 17 a way back: when one slice is very low, the next card is a way out ---- */
...[['h','rs_h',38],['r','rs_r',38],['f','rs_f',38],['p','rs_p',38],['w','rs_w',43]].map(([k,c,age])=>({id:'way-back-'+k,legs:[{gen:1,age,turns:2,want:['card:'+c],set:`set(F,m,H){H.only();m.rsc={};m.lv={h:66,r:66,p:66,f:66};H.money(${k==='w'?200:30000});if('${k}'==='w'){m.shel=0;m.home=0;H.job('retail',0);m.d.card=15000}else m.lv.${k}=8}`}]})),
/* ---- 57 the foundation: with a little to spare, a lot, and after work has stopped ---- */
...[[48,60000,2800000],[53,400000,3500000],[68,90000,1400000]].map(([age,c,x],i)=>({id:'foundation-'+(i+1),legs:[
  {gen:1,age,turns:4,want:['TBS.start','TBS.let','TBS.five'],set:`set(F,m,H){H.only(0,'tb');H.noKids();H.kid(22);H.partner();m.home=m.home||300000;m.d.mort=0;H.money(${c},${x})}`}]})),
/* ---- 59 the family asks the tin: a cousin first, then a later life in trouble, who can put it back once safe ---- */
...[0,1].map(i=>({id:'family-asks-'+(i+1),legs:[
  {gen:1,age:[48,58][i],turns:4,want:['TBS.start','FTS.kin','FTS.after'],set(F,m,H){H.only(0,'tb');H.noKids();H.kid(22);H.partner();m.home=m.home||300000;m.d.mort=0;H.money(400000,3500000)}},
  {gen:2,age:[28,43][i],turns:2,want:['FTS.ask'],answers:['write to them'],set(F,m,H){H.only(0,'tb');H.need(F.fnd,'the first life left no foundation');F.fnd.len='ever';if(tbPot(F.fnd).pot<40000)tbAdd(F.fnd,60000);m.pt=null;H.noKids();H.money(0);m.d.card=9000}},
  {gen:2,age:[38,53][i],turns:3,want:['FTS.back'],set(F,m,H){H.only(1,'tb');H.need(m.ft&&m.ft.a>0,'nothing was asked for, so there is nothing to put back');H.money(90000,60000)}}]})),
/* ---- 60 the school roof: each way of voting, then what it left, then what came of the last answer; and a game that ends with the vote ---- */
...[['Keep the','children|Fridays back$'],['Replace','Paint'],['Ring|Look at','tin']].map((a,i)=>({id:'school-roof-'+(i+1),legs:[
  {gen:1,age:33,turns:2,want:['RFS.open'],set(F,m,H){H.only(0,'rf');H.noKids();H.kid(5);m.sch1='local';H.money(9000)}},
  {gen:2,age:33,turns:3,want:['RFS.vote'],answers:[a[0],'Fridays'],set(F,m,H){H.only(0,'rf');H.need(F.rf&&F.rf.first,'the school never opened');m.reg=F.rf.reg;H.noKids();H.kid(5);m.sch1='local';H.money(9000)}},
  {gen:3,age:38,turns:3,want:['RFS.bill'],answers:[a[1]],set(F,m,H){H.only(0,'rf');H.need(F.rf&&F.rf.v,'nobody voted');m.reg=F.rf.reg;H.noKids();H.kid(5);m.sch1='local';H.money(9000)}},
  {gen:3,age:68,turns:3,want:['RFS.end'],set(F,m,H){H.only(1,'rf');H.need(F.rf.last,'nothing was left');H.money(30000,200000)}}]})),
{id:'school-roof-last-life',legs:[
  {gen:2,age:38,turns:2,want:['RFS.open'],set(F,m,H){H.only(0,'rf');F.rf=undefined;H.noKids();H.kid(5);m.sch1='local';H.money(9000)}},
  {gen:3,age:38,turns:3,want:['RFS.vote'],set(F,m,H){H.only(0,'rf');H.need(F.rf&&F.rf.first,'the school never opened');m.reg=F.rf.reg;H.noKids();H.kid(5);m.sch1='local';H.money(9000)}},
  {gen:3,age:68,turns:3,want:['RFS.old'],set(F,m,H){H.only(1,'rf');H.need(F.rf.v,'nobody voted');H.money(30000,200000)}}]},
/* ---- 61 the empty chair: the second life is offered a seat at the tin, takes it or doesn't, and hears what came of it ---- */
...[['taken','take the'],['somebody-else','somebody else'],['no-thank-you','no, thank']].map(([id,a],i)=>({id:'chair-'+id,legs:[
  {gen:1,age:[48,53,58][i],turns:4,want:['TBS.start','TBS.let'],set(F,m,H){H.only(0,'tb');H.noKids();H.kid(22);H.partner();m.home=m.home||300000;m.d.mort=0;H.money(400000,3500000)}},
  {gen:2,age:[38,43,33][i],turns:i?3:4,want:i?['ECS.ask','ECS.pass']:['ECS.ask','ECS.vote','ECS.five'],answers:[a],set(F,m,H){H.only(0,'tb');H.need(F.fnd,'the first life left no foundation');H.parentDied(1);F.fnd.len='ever';F.fnd.reg=regOf(m);if(tbPot(F.fnd).pot<60000)tbAdd(F.fnd,90000);m.pt=null;H.noKids();H.kid(8);H.money(9000,20000)}}]})),
/* ---- 56 the card that remembers: the first life is told or not told, and the next two know what they were left ---- */
...[['Put in','What happened','Put in','Ask'],['Say no','present','Put in','Practise'],['Put in','What happened','fails','Tell her'],['Put in','present','Say no','Save up']].map((a,i)=>({id:'start-up-'+(i+1),legs:[
  {gen:1,age:28,turns:4,want:['SUS.ask','SUS.five'],answers:[a[0]],set(F,m,H){H.only(0,'su');H.noKids();H.money(9000)}},
  {gen:1,age:43,turns:3,want:['SUS.tell'],answers:[a[1]],set(F,m,H){H.only(1,'su');H.noKids();H.kid(9);H.money(9000)}},
  {gen:2,age:28,turns:4,want:['SUS.ask2','SUS.five2'],answers:[a[2],'Put in'],set(F,m,H){H.only(0,'su');H.parentDied(-10);H.money(9000)}},
  {gen:3,age:28,turns:4,want:['SUS.ask3','SUS.mend'],answers:[a[3],'Ask'],set(F,m,H){H.only(0,'su');H.parentDied(-10);H.money(9000)}}]})),
/* ---- 62 whose turn is it? ---- */
{id:'midwinter-toast',legs:[
  {gen:1,age:48,turns:2,want:['WTS.gone'],set(F,m,H){H.only(0,'wt');F.wt=undefined;F.pot={act:0,a0:m.age-1,a:'stop',w:'mar',u:50,d:{pot:m.age-1,msg:1},nm:{vi:'Vi',theo:'Theo',rosa:'Rosa',lin:'Lin',dev:'Dev',kath:'Kath',ok:'Mr Okoro'}};H.partner();H.noKids();H.kid(14);H.money(20000,20000)}},
  {gen:2,age:38,turns:2,want:['WTS.here'],set(F,m,H){H.only(0,'wt');m.orphan=false;m.child=true;H.need(m.anc[0].name,'nobody');Object.assign(H.parentDied(-13),{care:null});F.hall={k:'take',A:1,K:m.age-6,y:[],me:{n:m.name,fs:m.fs},d:{eight1:1,after1:m.age-1}};H.partner();H.money(20000,20000)}},
  {gen:3,age:63,turns:2,want:['WTS.ask'],set(F,m,H){H.only(0,'wt');m.orphan=false;m.child=true;H.need(m.anc[0].name,'nobody');H.parentDied(20);F.hall={k:'take',A:1,K:40,y:[],me:{n:m.anc[0].name,fs:m.anc[0].fs},d:{after1:45,bo2:1}};H.noKids();H.kid(40);newGrand(m);m.grand.born=m.age-5;m.rt={look:58,end:62,way:'flex',sp:'same',yng:m.age,old:0};F.work='stop';H.money(30000,300000)}}]},
/* ---- 66 all good ---- the letters or the loan, then the meeple's own bill years later, covered up or said out loud */
...[['Empty','Give me'],['Lend','do this one']].map(([a,b],i)=>({id:i?'all-good-lend':'all-good',legs:[
  {gen:1,age:28,turns:3,want:['AGS.fri','AGS.sea','AGS.oven'],answers:[a],set(F,m,H){H.only(0,'ag');F.ag=undefined;H.noKids();/* enough coming in that the bot isn't in debt before the friend is */H.job('office',2);H.money(6000)}},
  {gen:1,age:43,turns:2,want:['AGS.mine'],answers:[b],set(F,m,H){H.only(1,'ag');H.need(F.ag&&F.ag.o,'the oven never opened');m.brA=m.brNo=0;m.en=null;m.hf={y:[],chip:1};/* one modest wage, so the card can't simply be cleared */H.job('care',1);m.pt=null;H.noKids();H.money(150);m.d.card=7500}}]})),
/* ---- 63 Sol's hat ---- the boat bought or the money given, then what the next two lives do with the hat */
...[['Buy','Give it'],['Give the money','Take it']].map((a,i)=>({id:i?'sols-hat-gift':'sols-hat',legs:[
  {gen:1,age:28,turns:2,want:['HTS.buy'],answers:['Just buy'],set(F,m,H){H.only(0,'ht');F.hl=undefined;m.drDo={};H.noKids();H.partner();H.money(9000)}},
  {gen:1,age:33,turns:1,want:['HTS.leak'],set(F,m,H){H.only(1,'ht');H.need(htG(F),'no hat');H.noKids();H.kid(4);H.money(9000)}},
  {gen:1,age:38,turns:2,want:['HTS.school'],set(F,m,H){H.only(1,'ht');H.need(htG(F),'no hat');H.noKids();H.kid(10);H.money(9000)}},
  {gen:1,age:53,turns:2,want:['HTS.again'],answers:[a[0]],set(F,m,H){H.only(1,'ht');H.need(htG(F),'no hat');m.dep=0;m.drDo={};H.noKids();H.kid(24);H.money(70000)}},
  {gen:2,age:28,turns:2,want:['HTS.bye'],set(F,m,H){H.only(0,'ht');H.need(htG(F),'no hat');m.orphan=false;m.child=true;H.parentDied(0);H.money(9000)}},
  {gen:2,age:53,turns:2,want:['HTS.now'],answers:[a[1]],set(F,m,H){H.only(1,'ht');H.need(htG(F)&&F.hl.d.bye,'no farewell');H.noKids();H.kid(24);H.money(9000)}},
  {gen:3,age:33,turns:2,want:['HTS.wren'],set(F,m,H){H.only(0,'ht');H.need(htG(F)&&F.hl.d.bye,'no farewell');m.orphan=false;m.child=true;H.noKids();H.kid(4);H.money(9000)}}]})),
/* ---- 64 mind your head: the goat, then the boat; the second family's first life has no small child, so the second hears it wrong ---- */
...[['goat','off'],['boat','on']].map(([a,l],i)=>({id:'stairs-'+a,legs:[
  {gen:1,age:33,want:['RHS.mis'],answers:[a==='goat'?'The goat':'boat, love'],set(F,m,H){H.only(0,'rh');hlStart(F,'rhyme',{});H.noKids();H.kid(3);H.money(9000)}},
  {gen:2,age:33,want:['RHS.light'],answers:[l],set(F,m,H){H.only(0,'rh');H.need(F.hl&&F.hl.a&&m.child,'the first life never said it to its child');H.parentDied(-15);H.noKids();H.kid(3);H.money(9000)}},
  {gen:2,age:48,want:['RHS.arm'],set(F,m,H){H.only(0,'rh');H.need(F.hl&&F.hl.a&&m.child,'the first life never said it to its child');Object.assign(H.parentDied(-6),{age:84,care:null});H.money(9000)}},
  {gen:3,age:33,want:['RHS.end'],answers:[i?'Both':'for the goat'],set(F,m,H){H.only(0,'rh');H.need(F.hl&&F.hl.a&&m.child,'the rhyme got lost on the way');H.noKids();H.kid(3);H.money(9000)}}]})),
/* ---- 65 where the paint's gone: a mortgage that takes more than comes in, and what filled the gap ---- */
...[['shift','Clean','been washing'],['piano','Sell','Nothing']].map(([a,k,l])=>({id:'kitchen-'+a,legs:[
  {gen:1,age:33,want:['KTS.rise'],answers:[k,l],set(F,m,H){H.only(0,'kt');H.partner();H.noKids();H.kid(5);H.job('office',1);H.money(1500);m.homeType='family';m.homeFrom=null;m.home=m.basis.home=300000;m.hNo=1;m.rent=0;m.mfix=null;m.mortEnd=m.age+25;for(m.d.mort=60000;m.d.mort<900000;m.d.mort+=10000){const b=budget(F);if(b.Out-b.In>4500)break}}},
  {gen:1,age:53,want:['KTS.home'],set(F,m,H){H.only(1);H.need(F.kt&&F.kt.k,'nobody filled the gap');H.money(20000);H.need(m.kids[0]&&m.kids[0].fs===F.kt.kid.fs,'the child is not the eldest');m.home=m.home||300000;F.kt.mv=0;F.kt.hNo=m.hNo||0}},
  {gen:2,age:38,want:['KTS.find'],answers:['switch','sink','chair','mark','edge','round it','as it is'],set(F,m,H){H.only(1);H.need(F.kt&&F.kt.k&&m.child,'the first life never filled the gap');F.kt.d.find=0;F.kt.d.cold=0;H.parentDied(1);H.noKids();H.money(9000)}},
  {gen:2,age:48,want:['KTS.cold'],set(F,m,H){H.only(1);H.need(F.kt&&F.kt.d.find,'the first life never filled the gap');F.kt.d.cold=0;H.noKids();H.kid(5);H.money(9000)}}]})),
/* ---- 67 dream scenes: a dream that came true, and one that never did ---- */
{id:'dream-country',legs:[{gen:1,age:33,turns:1,want:['DSS.country'],set(F,m,H){H.only(0);H.money(30000);m.dr=[{id:'country',at:null,gone:0}];m.ctry={at:m.age-1,from:'kiln'};m.reg='hollow'}}]},
{id:'dream-country-never',legs:[{gen:1,age:73,turns:2,want:['DSS.countryNo'],set(F,m,H){H.only(0);H.money(30000,200000);m.dr=[{id:'country',at:null,gone:1}];m.ctry=null;m.dsS=null;m.rt={look:58,end:66,way:'flex',sp:'same',yng:m.age,old:0};F.work='stop'}}]},
/* ---- 68 the usual ---- */
{id:'the-usual',legs:[
  {gen:1,age:23,turns:2,want:['TUS.first'],set(F,m,H){H.only(0,'us');F.us=undefined;H.noKids();H.job('office',1);m.life=0;H.money(6000)}},
  {gen:1,age:33,turns:3,want:['TUS.known','TUS.look','TUS.year'],answers:['Put one thing back','The taxi'],set(F,m,H){H.only(1,'us');H.noKids();m.pt=null;H.job('office',3);F.us.w0=Math.min(F.us.w0,wage(m)/2);F.life='grow';m.life=4000;H.money(30000,10000)}}]},
{id:'still-warm',legs:[{gen:2,age:33,turns:1,want:['TUS.kept'],set(F,m,H){H.only(0,'us');H.noKids();F.life='hold';m.life=0;H.money(20000);F.us={act:1,a0:23,l0:0,w0:wage(m)*.6,lo:{n:'Lorna',fs:37121},d:{first:23}}}}]},
];
// Lives where the event cards can come. reach.js looks for each card's own condition (ok or due) in these, in the life asked for, and shows it there,
// so a new card needs a line here only when none of these lives fits it ("no life found" in the report).
module.exports.LIVES=[
  {n:'young and broke',age:18,set(F,m,H){H.clear();m.age=20;H.noKids();m.pt=null;H.money(300)}},
  {n:'young with savings',age:23,set(F,m,H){H.clear();H.noKids();m.pt=null;H.money(16000)}},
  {n:'couple with a baby',age:28,set(F,m,H){H.clear();H.noKids();H.partner(6);H.kid(1);m.ccw=undefined;m.sch1=null;m.sch2=null;H.money(12000,8000)}},
  {n:'one parent and a baby',age:28,set(F,m,H){H.clear();H.noKids();m.pt=null;H.kid(1);m.ccw=undefined;m.sch1='local';if((m.anc||[])[0]){m.anc[0].at=m.age+9;m.anc[0].age=78;m.orphan=false}H.money(12000)}},
  {n:'a baby and a big wage',age:33,set(F,m,H){H.clear();H.noKids();H.partner();H.kid(1);H.kid(3);m.sch1='local';H.job('office',3);F.ssac=0;m.wageX=1;m.raise=0;const w=wage(m);m.wageX=UK.taper*1.12/w;m.ccw={who:'me',d:5,g:0};H.money(20000)}},
  {n:'a child at school',age:38,set(F,m,H){H.clear();H.noKids();H.partner();const k=H.kid(8);m.sch1='local';m.sch2=null;k.mvAt=m.kmv=m.age-1;H.money(20000,5000)}},
  {n:'a child of nine',age:38,set(F,m,H){H.clear();H.noKids();H.partner();const k=H.kid(9);m.sch1='local';for(let i=0;i<300&&nHash(k.fs>>>0,6)%2!==1;i++)k.fs+=2;k.gs=1;H.money(20000,5000)}},
  {n:'a child who finds it hard',age:38,set(F,m,H){H.clear();H.noKids();const k=H.kid(9);m.sch1='local';for(let i=0;i<300&&nHash(k.fs>>>0,6)%2!==0;i++)k.fs+=2;H.money(20000,5000)}},
  ...[0,1,2].map(x=>({n:'a teenager '+(x+1),age:43,set:`set(F,m,H){H.clear();H.noKids();H.partner();const k=H.kid(15);for(let i=0;i<300&&nHash(k.fs>>>0,13)%3!==${x};i++)k.fs+=2;H.money(20000,20000)}`})),
  {n:'no big school yet',age:43,set(F,m,H){H.clear();H.noKids();H.kid(10);m.sch1='local';m.sch2=null;H.money(20000)}},
  {n:'leaving school',age:48,set(F,m,H){H.clear();H.noKids();H.partner();H.kid(17);H.kid(24);H.money(30000,30000)}},
  {n:'school fees too high',age:43,set(F,m,H){H.clear();H.noKids();H.kid(9);m.sch1='priv';m.tmp.push({a:22000,y:3,k:'school',d:0});H.money(100);m.d.card=9000}},
  {n:'card debt',age:33,set(F,m,H){H.clear();H.money(300);m.d.card=9000;m.brNo=0;m.brA=0;F.pcs=null;m.trH=null}},
  {n:'home owner',age:43,set(F,m,H){H.clear();m.home=300000;m.homeType='family';m.homeFrom='own';m.homeAge=m.age-8;m.d.mort=90000;m.mortEnd=m.age+15;H.money(260000*onG(),20000);m.flO=[];for(let i=0;i<300&&!flLuck(m,461,60);i++)m.fs+=2}},
  {n:'a tenant of nine years',age:53,set(F,m,H){H.clear();m.home=300000;m.homeType='family';m.homeFrom='own';m.d.mort=0;H.money(60000,20000);m.flat=m.basis.flat=190000;m.flO=[{age:m.age-9,a:'yes',v:180000}];for(let i=0;i<300&&!flLuck(m,467,50);i++)m.fs+=2;}},
  {n:'Billy',age:33,set(F,m,H){H.clear();m.pet={k:'dog',name:'Billy',born:m.age-4,life:9999,billy:1};m.bPaw=null;H.money(9000)}},
  {n:'Billy, better',age:33,set(F,m,H){H.clear();m.pet={k:'dog',name:'Billy',born:m.age-5,life:9999,billy:1};m.bPaw={at:m.age-1};H.money(9000)}},
  {n:'a parent who can\'t live alone',age:53,set(F,m,H){H.clear();m.pcDue=1;F.seenC.mum=0;H.parentDied(-6);H.money(20000,20000)}},
  ...['cliff','work','brk','sib'].map((e,i)=>({n:'caring, '+e,age:53,set:`set(F,m,H){H.clear();m.crg={on:1,who:'Mum',fs:77,lvl:${i?1:2},from:m.age,to:m.age+9,yrs:1,hi:2,ev:{${['','cliff:1',"cliff:1,work:1","cliff:1,work:1,brk:1"][i]}}};if('${e}'==='brk')m.lv.h=30;if('${e}'==='sib'&&!(m.sibs||[]).length)m.sibs=[{name:'Lena',fs:5,born:0}];H.money(9000)}`})),
  {n:'a brother in trouble',age:38,set(F,m,H){H.clear();m.sibs=[{name:'Lena',fs:5,off:-2,luck:.2}];H.money(30000,10000)}},
  {n:'pension gaps',age:58,set(F,m,H){H.clear();m.niQ=22;m.niGap=[1,2,3,4].map(i=>m.age-i);H.money(60000,60000)}},
  {n:'comfortable at sixty-five',age:63,set(F,m,H){H.clear();m.lv.h=60;m.wish=null;m.care=0;m.home=m.home||300000;H.money(60000,300000)}},
  {n:'after a fall',age:78,set(F,m,H){H.clear();m.care=1;m.careDue=1;F.work='stop';H.money(40000,100000)}},
  {n:'a yellow kitchen',age:33,set(F,m,H){H.clear();m.home=250000;m.homeType='family';m.homeFrom='own';m.trD={kn:['Ida','Tomas'],pet:'Biscuit',mum:'Rosa',hNo:m.hNo||0};H.money(9000)}},
  {n:'Hilda at number nine',age:33,set(F,m,H){H.clear();H.money(300);m.d.card=9000;m.brNo=0;m.brA=0;F.pcs=null;m.bkUntil=0;m.trH={n:'Rosa',ks:2,she:1,hd:['food','sold'],back:1}}},
  {n:'a partner with a dream',age:43,set(F,m,H){H.clear();H.partner(8);m.pt.drMet=0;m.pt.mrAsk=0;H.money(40000,40000)}},
  {n:'machines at work',age:38,set(F,m,H){H.clear();H.job('office',1);H.money(20000,20000)}},
];
