/* v72.96 (Loutra, 26 Dec): "Family choices this turn" in a few groups. The choices themselves are still made in 16-plan-ui.js (famO) and drawn by optB; this file only decides where each one stands.
   What can't wait, or has never been offered in this life before, stands in the open; everything else is one tap away in its group. Check: tools/family-groups-check.js */
/* group, its title, and its choices: key and the words for it on the closed group. A choice that is not listed here fails the check */
const FCG=[
 ['love','Love',{ptc:'moving in',marry:'marry',ptdr:'their dream',date:'meet somebody',couns:'counselling',ptsep:''/* there, but not advertised */}],
 ['kids','Children',{baby:'a baby',eggs:'freeze eggs',adopt:'adopt',mentor:'mentor'}],
 ['help','Money for the family',{uni:'university fees',dep:'house deposit',wg:'Junior ISA',gift:'gifts',gk:'a grandchild\'s JISA',seed:'seed money',seedwg:'seed money',seedkeep:'seed money',none1:'schools and deposits'}],
 ['pets','Pets',{pet:''}],
 ['dream','Dreams and treats',{dream:'a dream in reach',none:'a dream to save for',book:'write the book',there:'part-time for school years',hob:'a role',keep:'a promise',show:'keep up with the street',boil:'the boiler'}],
 ['will','Wills and giving',{wills:'a will',legacy:'a gift in the will',plpa:'power of attorney',found:'donate',visit:'visit a grave',bye:'time together'}]];
const FCPET={billy:'Billy',dog:'dog',cat:'cat',parrot:'parrot',hens:'hens',pony:'pony'};
/* new choices worth showing in the open, most welcome first. Never separating, donating or changing a will: those are there when somebody goes looking */
const FCNEW=['baby','marry','ptdr','dream','uni','dep','date','gk','seedwg','seed','there','hob','wg','eggs','gift','wills','plpa','adopt','visit','book'],FCMAX=3;
const fcKey=o=>o[0]==='none'&&o[1]===1?'none1':o[0],fcId=o=>['pet','dream','keep'].includes(o[0])?o[0]+':'+o[1]:fcKey(o);
/* what can't wait: somebody is dying, somebody has asked, a promise falls due, the boiler is on its last legs, Billy is only here now and then, and the last turn university fees can be paid */
function fcNow(m,o){const k=o[0];return k==='bye'||k==='ptc'||k==='keep'||k==='boil'||k==='pet'&&o[1]==='billy'||k==='uni'&&!!m.kids[0]&&kidAge(m,m.kids[0])+YPC>22}
/* the choices this life has never been offered before. Worked out once a turn, so nothing jumps about while the player decides. A first plan, or a game saved before v72.96, starts with everything known */
function fcFresh(m,O){const ids=[...new Set(O.map(fcId))];if(!m.fcS)m.fcS={a:m.age,s:ids,n:[]};else if(m.fcS.a!==m.age){const s=m.fcS.s,n=ids.filter(i=>!s.includes(i));m.fcS={a:m.age,s:[...s,...n],n}}return m.fcS.n}
/* in a turn when somebody is dying, that and promises are all that stands in the open */
function fcSplit(F,O){const m=F.m,n=fcFresh(m,O),bye=O.some(o=>o[0]==='bye'),now=O.filter(o=>bye?o[0]==='bye'||o[0]==='keep':fcNow(m,o)),K=[];if(!bye)for(const k of FCNEW)for(const o of O)if(K.length<FCMAX&&o[0]===k&&n.includes(fcId(o))&&!now.includes(o)&&!K.includes(fcId(o)))K.push(fcId(o));
 const fresh=K.map(i=>O.filter(o=>fcId(o)===i)),out=new Set([...now,...fresh.flat()]);return{now,fresh,rest:O.filter(o=>!out.has(o)),n}}
function fcHTML(F,O){if(!O.length)return'';const m=F.m,D=F.dec||{},X=fcSplit(F,O),dr=L=>L.map((o,i)=>optB(D,o,i,O)).join(''),on=o=>o[0]!=='none'&&D[o[0]]===o[1],fo=F._fo&&F._fo.a===m.age?F._fo:{},
  pn=D.pet&&!m.pet?`<label class="mut" style="display:block;margin:4px 0">Name your ${D.pet==='hens'?'lead hen':D.pet==='billy'?'dog':D.pet}: <input id="petn" maxlength="20" value="${esc(D.petName||'')}" placeholder="leave blank to pick one"></label>`:'',has=L=>L.some(o=>o[0]==='pet'&&on(o));
 const open=[...X.now,...X.fresh.flat()];
 return`<div class="grp fcg"><h3>Family choices this turn</h3>${open.length?`<div class="opt fcs">${dr(X.now)}${X.fresh.map(L=>`<div class="fcn"><span>New</span>${dr(L)}</div>`).join('')}${has(open)?pn:''}</div>`:''}<div class="fcr">${FCG.map(([g,t,W],gi)=>{
  const L=X.rest.filter(o=>fcKey(o)in W||gi===4&&!FCG.some(x=>fcKey(o)in x[2]));if(!L.length)return'';const id='fc-'+g,c=L.filter(on).length,w=[...new Set(L.map(o=>o[0]==='pet'?FCPET[o[1]]:W[fcKey(o)]).filter(Boolean))].join(', ');
  return`<details class="fold" data-fold="${id}"${(id in fo?fo[id]:c)?' open':''}><summary><span class="fh">${t}</span><small>${c?`✓ ${c} chosen`:w}</small></summary><div class="opt">${g==='pets'&&has(L)?pn:''}${dr(L)}</div></details>`}).join('')}</div></div>`}
