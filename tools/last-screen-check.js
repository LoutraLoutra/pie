// The last screen of a life (49-last-screen.js, Loutra's Gabe notes 24 to 27). Builds many different endings and reads the page. Fails when:
//  - the two money bars don't add up to what was given in life and what was left (estate, life cover, the jar), or their tax isn't the tax the game took;
//  - the headline ("75p in every coin") or the seven-year note says another figure than the game's own tax sums;
//  - the heir's line shows more or less money than the heir's life starts with and is still due, or labels sit on top of each other;
//  - the money panels, the money table, "Everyone's life pie" or the echoes are back, or the scores show twice, unranked, or leak in a secret game;
//  - the pie at the top is the heir's and not the late meeple's (it was, up to v72.69);
//  - the letter tells of another life that never happened;
//  - broken words, or a page wider than the screen.
// Usage (repo root): node tools/last-screen-check.js   (HTML=... for another build)
const {chromium}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
let errs=0,n=0;const bad=(k,x)=>{errs++;if(errs<=30)console.log(`ERR ${k} | ${x??''}`)};
(async()=>{const b=await chromium.launch();
for(const[w,h]of[[1280,900],[375,700]]){const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>bad('page error',e.message));
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{const out=[];let n=0,seen={};const $q=q=>document.querySelector(q),$a=q=>[...document.querySelectorAll(q)],vis=q=>$a(q).some(e=>e.offsetParent),near=(a,b)=>Math.abs(a-b)<=2+Math.abs(b)*1e-6;
    await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');$q('#go').click();$a('.mo').forEach(e=>e.remove());window.drainMo=async()=>{};S.lived=0;S.first=null;S.gens=3;S.cur=S.fam.findIndex(f=>f.human);const base=pack(S);let R=7;const rnd=()=>(R=R*16807%2147483647)/2147483647,one=L=>L[Math.floor(rnd()*L.length)];
    for(let i=0;i<70;i++){n++;const o={kids:one([0,1,1,2,3]),will:one([0,1,1]),leg:one([0,0,1]),cash:one([0,3e4,4e5,9e5,3e6,1.3e7]),home:one([0,4e5,1.2e6]),cg:one([0,0,5e4,3e6]),g:one([0,1,3,8]),late:one([0,1]),dep:one([0,3e4]),jar:one([0,0,5e4]),gk:one([0,0,9e3]),old:one([0,2e5]),mar:one([0,1]),early:one([0,0,0,1]),men:one([0,1,2]),last:one([0,0,0,1]),secret:one([0,0,0,0,1]),wg:one([0,2e4])},broke=i%14===5;if(broke)Object.assign(o,{cash:0,home:0,g:0,dep:0,jar:0,cg:0,gk:0,wg:0,old:0,early:0});const tag=JSON.stringify(o),no=(k,x)=>out.push([k,(x??'')+' '+tag]);
      try{S=unpack(base);S.su.gens=S.gens=o.last?1:3;S.secret=S.su.secret=!!o.secret;S.ch=CPA-1;S.phase='recap';S.handDone=-1;const F=S.fam.find(f=>f.human),m=F.m,d=o.early?55:one([80,88,99]);
        S.fam.forEach((f,j)=>{const x=f.m;Object.assign(x,{age:70+j*4,dAge:70+j*4,freeAge:one([0,40,55,70]),panic:one([0,1]),shows:one([0,1,3,5]),showSpent:0,maxCard:one([0,2e3,2e4]),alive:false,end:'peaceful'});x.showSpent=x.shows*6000;for(const k in x.hist)if(Array.isArray(x.hist[k])&&!x.hist[k].length)x.hist[k]=[50,50,50]});
        for(const[k]of POTS){m[k]=0;m.basis[k]=0}for(const k in m.d)m.d[k]=0;if(broke)m.d.card=35000;
        Object.assign(m,{age:d,dAge:d,end:o.early?'early':'peaceful',home:o.home,cash:o.cash,will:o.will,legacy:o.leg,gl:[],g7:[],pend:[],cg:0,cgK:null,selfMo:1,reelDone:1,pt:o.mar?{name:'Bo',fs:77,mar:1,on:false,end:'death',endAge:60,off:0,off0:0}:null,mentee:null,grand:null,gkInfo:null,jisaInfo:null,seedL:[]});F.ins.life=o.early&&o.cash>0?1:0;
        m.kids=Array.from({length:o.kids},(_,j)=>({name:['Ada','Ben','Cy'][j],fs:9+j,born:28+j*2,tie:70,tieN:1,lean:{}}));if(!o.kids&&o.men)m.mentee={name:'Odd',fs:31,born:32,...(o.men===2?{rel:'niece',par:'Una',parW:'sister',parD:95}:{})};
        const heir=m.kids[0]||m.mentee;if(heir){for(let j=0;j<o.g;j++){const a=d-(o.late?1:9)-j*5;if(a-heir.born<18)break;m.g7.push({a:1e5,age:a});m.gl.push({a:1e5,k:'gift',ka:a-heir.born});m.heir+=1e5}if(o.dep)m.gl.push({a:o.dep,k:'dep',ka:24});m.heir+=o.jar}
        if(o.kids&&o.wg){m.kids[0].wgOut=o.wg;m.kids[0].wgP=o.wg*.6}if(o.kids&&o.gk){m.grand={name:'Hattie',fs:88};if(o.old){m.gk=o.old;m.basis.gk=3e4;m.gkInfo={by:'Viggo',put:3e4,for:'Ada',fs:9}}addA(m,'gk',o.gk);gkOwn(m)}
        if(o.cg){m.cg=o.cg;m.cgK={kids:o.cg*.8,sea:o.cg*.2}}
        const givenK=m.gl.reduce((a,g)=>a+g.a,0)+(o.kids&&o.wg?o.wg*.6:0),lateM=m;
        handover();S.hq=[S.cur];const r=S.hand.rows.find(x=>x.F===F);renderAll&&render();$a('.mo').forEach(e=>e.remove());const D=lsMoney(r,F),sum=(A,k)=>A.filter(x=>!k||x.k===k).reduce((a,x)=>a+x.v,0);
        /* the bars */
        const G=givenK+o.cg+(o.kids&&o.gk?o.gk:0),L=Math.max(0,r.est)+r.lifePay+(r.jar||0);if(!near(D.g,G))no('given in life',`${D.g} should be ${G}`);if(!near(D.l,L))no('left at the end',`${D.l} should be ${L}`);
        if(!near(D.tax,r.tax+r.g7))no('the tax',`${D.tax} should be ${r.tax+r.g7}`);if(!near(D.to('fee'),r.fee))no('the paperwork',`${D.to('fee')} should be ${r.fee}`);if(!near(D.to('kid'),givenK+r.net+(r.jar||0)-r.g7))no('what the heirs got',`${D.to('kid')} should be ${givenK+r.net+(r.jar||0)-r.g7}`);
        const pg=$q('#lsmoney'),t=pg.textContent,sh=Math.round((1-(r.tax+r.g7+r.fee)/(G+L))*100),hp=(/(\d+)p in every/.exec(pg.querySelector('h3').textContent)||[])[1];if(G+L>=1&&r.tax+r.g7+r.fee>1&&sh<100&&+hp!==sh)no('the headline',`${pg.querySelector('h3').textContent} should be ${sh}p`);if(G+L<1&&!/no money/.test(t))no('nothing left, but the page says otherwise',t.slice(0,80));if(G+L<1&&/still owed/.test(t)!==(nw(lateM)<=-1))no('what was owed is told wrong',t.slice(0,160));
        const sv=(/given before (\d+), instead.*?saved the family ◕([\d,.km]+)/.exec(t)||[]);if(sv[1]){seen.seven=1;const tx=e=>legOf(lateM,e,estBand(lateM,e)).tax;if(+sv[1]!==d-7||C(tx(r.est)-tx(r.est-1e5)).slice(1)!==sv[2].replace(/\.$/,''))no('the seven-year note',sv[0])}else if(r.tax>5e4)no('a big tax bill and no word about seven years',t.slice(-160));
        /* the heir's line */
        if(r.h){const H=r.h,X=lsLine(r).reduce((a,g)=>a+g.a,0),Y=H.pend.reduce((a,g)=>a+g.a,0)+H.fam+H.idx+H.inh;if(!near(X,Y))no('the line',`${Math.round(X)}, but the heir's life holds ${Math.round(Y)}`)}else if($q('#lsnext'))no('a next life after the last one');
        $a('.lgl').forEach(l=>{['.lgt','.lga'].forEach(q=>{const B=[...l.querySelectorAll(q)].map(e=>e.getBoundingClientRect()).sort((a,b)=>a.left-b.left);B.forEach((b,j)=>{if(j&&b.left<B[j-1].right-1)no('labels on the line overlap',l.textContent)})})});
        /* what is on the page */
        for(const q of['#meeple','#tbl','#pies','#lb','#chart'])if(q!=='#chart'&&vis(q))no('back on the last screen',q);const plan=$q('#plan').textContent;if(/Echoes from|timelines:/.test(plan))no('the echoes are back');if(/undefined|NaN|null|\[object/.test(plan))no('broken words',(/.{30}(undefined|NaN|null|\[object).{20}/.exec(plan)||[])[0]);
        const TR=$a('#lstab tbody tr'),fam=TR.map(e=>e.querySelectorAll('td')[3].textContent);if(TR.length!==S.fam.length)no('families in the table',TR.length);if($a('#plan table').filter(e=>/life/i.test(e.textContent)&&!e.closest('.will')&&!e.closest('details')).length!==1)no('more than one score table');
        if(o.secret){if(fam.filter(x=>x==='?').length!==S.fam.length-1)no('a secret score shows',fam.join());if(TR.map(e=>e.querySelector('b').textContent).join()!==S.hand.rows.map(x=>x.F.name).join())no('the order gives the secret away')}else if(fam.some((x,j)=>j&&+x>+fam[j-1]))no('not ranked',fam.join());if(TR.some(e=>!/Thriving|Content|Worried|Struggling/.test(e.textContent)))no('a family with no mood');
        if($a('#plan [data-lsd]').some(e=>!e.dataset.lsd||/undefined|NaN/.test(e.dataset.lsd)||e.closest('.lsb')&&/<\/b> $/.test(e.dataset.lsd)))no('a colour that says nothing',$a('#plan [data-lsd]').map(e=>e.dataset.lsd).join(' / '));
        const pt=F.gens[F.gens.length-1].pts,raw=$a('#sl .raw').map(e=>parseInt(e.textContent)),want=SL.map(([k])=>Math.round(pt[k]));if(raw.join()!==want.join())no("the pie isn't the late meeple's",raw+' should be '+want);
        if(document.documentElement.scrollWidth>innerWidth+1&&document.documentElement.scrollWidth>screen.width+1)no('wider than the screen',document.documentElement.scrollWidth);
        /* the lives they didn't have */
        const O=S.hand.rows.filter(x=>x!==r),LT=lsOther(r),lt=letterHTML(r,F);LT.forEach(x=>{seen[x.slice(0,22)]=1;const a=/(\w+) times over, and spent (◕[\d,k.m]+)/.exec(x),s=/In one I was (\d+) before|stopped work at (\d+)/.exec(x),cd=/got up to (◕[\d,k.m]+)/.exec(x);if(!lt.includes(x))no('the letter leaves out a life',x);
          if(a&&!O.some(y=>nWord(y.m.shows)===a[1]&&C(y.m.showSpent)===a[2]))no('a life that never happened',x);if(s&&!O.some(y=>y.m.freeAge===+(s[1]||s[2])))no('a life that never happened',x);if(cd&&!O.some(y=>C(y.m.maxCard)===cd[1].replace(/,$/,'')))no('a life that never happened',x);if(/no (Ada|Ben|Cy)\./.test(x)&&!O.some(y=>!y.m.kids.length))no('a life that never happened',x)});
        /* a tap tells how */
        const bt=$q('.lsb button');if(bt){bt.click();if(!$q('#lsmoney .lstip').textContent.includes(C(D.G[0]?D.G[0].v:D.E[0].v)))no('a tap says nothing',$q('#lsmoney .lstip').textContent)}
        if(r.h&&i%4===0){S.phase='heirMeet';render();const t=$q('#plan').textContent;if(/undefined|NaN/.test(t))no('broken words at the start of the next life');if(lsLine(r).length>2&&!r.h.orphan&&(!$q('.lgl')||/arriving at age/.test($q('#plan p').textContent)))no('the next life still opens with a list of gifts');if(document.body.classList.contains('lastpg'))no('the next life still wears the last screen')}
      }catch(e){no('stopped',e.stack.split('\n').slice(0,3).join(' '))}}
    for(const k of['seven','In one I kept up with ','In one I sold everythi','In one there was no Ad'])if(!seen[k])out.push(['never tried in 70 lives',k]);return{out,n}});
  n+=r.n;r.out.forEach(([k,x])=>bad(`${w} ${k}`,x));await c.close()}
await b.close();console.log(`games ${n} / ${n} errors ${errs}`);process.exit(errs?1:0)})();
