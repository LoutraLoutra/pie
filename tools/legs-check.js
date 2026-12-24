// Legs check (v72.58). Loutra, 24 Dec: "Fix Billy walkies animation." His legs swung about a point far above his
// back, so they slid out from under him. The scene check runs in jsdom, which plays no animation, so nobody saw it.
// Steps every moving pet through its stride in Chromium and fails if
//  1. a leg's top leaves the body, or a dog's paw comes off its leg;
//  2. a dog has fewer than four legs, or a leg that never moves (Billy's run used to be a frozen pose);
//  3. in the park, a paw on the grass skates: it must go back at about the speed the trees go by.
// Usage: node tools/legs-check.js   (HTML=/path/to/index.html to check another build)
const {chromium}=require('playwright'),path=require('path');
const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
const billy={k:'dog',name:'Billy',billy:1},rex={k:'dog',name:'Rex'};
const CASES=[['Billy in the park','park',billy],['rescue dog in the park','park',rex],['Billy runs across','cross',billy,.1],['Billy carries a stick across','cross',billy,.9],['rescue dog runs across','cross',rex],
  ['cat runs across','cross',{k:'cat',name:'Tib'}],['hens cross','cross',{k:'hens',name:'Dot'}],['pony crosses','cross',{k:'pony',name:'Clover'}],['pony ride','ride',{k:'pony',name:'Clover'}]];
let errs=0,done=0;const bad=[];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:700}});p.on('pageerror',e=>{errs++;console.log('  page error: '+e.message)});
  await p.addInitScript(()=>{localStorage.setItem('pie-plays','9');localStorage.setItem('pie-intro','1')});
  await p.goto(HTML);await p.waitForSelector('.hw');await p.evaluate(()=>{if(typeof FRESH!=='undefined')store.set('pie-show',{id:FRESH.id,n:FRESH.n});startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11')});
  for(const[name,scene,pet,rnd]of CASES){const r=await p.evaluate(([scene,pet,rnd])=>{
      document.querySelectorAll('.mo,#tutov,.pwalk,.pcross').forEach(e=>e.remove());const m=petM(),out=[];m.age=34;m.pet={...pet,born:30,life:99};
      const R=Math.random;if(rnd)Math.random=()=>rnd;try{scene==='park'?petWalk(m):scene==='ride'?petRide(m):petCross()}finally{Math.random=R}
      const root=document.querySelector(scene==='cross'?'.pcross':'.pwpark');if(!root)return['no scene on screen'];
      const an=document.getAnimations().filter(a=>root.contains(a.effect.target)),at=t=>an.forEach(a=>{a.pause();a.currentTime=t});
      const pt=(e,x,y)=>new DOMPoint(x,y).matrixTransform(e.getScreenCTM());
      const legs=[...root.querySelectorAll('.dl1,.leg')],dog=pet.k==='dog';if(!legs.length)return['no legs that move'];if(dog&&legs.length!==4)out.push(`${legs.length} moving legs, not 4`);
      /* the body: the widest filled shape in the pet's own drawing */
      const body=l=>[...l.closest('svg').querySelectorAll('path,ellipse')].filter(e=>!e.closest('.dl1,.leg')&&e.getAttribute('fill')!=='none').map(e=>[e.getBBox().width,e]).sort((a,b)=>b[0]-a[0])[0][1];
      const seen=legs.map(()=>new Set()),track=legs.map(()=>[]),tree=root.querySelector('.tr'),tr=[],u=l=>l.closest('svg').getScreenCTM().a;let loose=0,off=0;
      for(let i=0;i<60;i++){const t=1000+i*20;at(t);if(tree)tr.push([t,tree.getBoundingClientRect().left]);
        legs.forEach((l,j)=>{const B=body(l).getBoundingClientRect(),k=u(l),bb=l.getBBox(),top=l.matches('.dl1')?pt(l,0,0):pt(l,bb.x+bb.width/2,bb.y);/* a small overlap is fine: hips sit just inside the body, or just under it on a hen */
          loose=Math.max(loose,(B.left-top.x)/k,(top.x-B.right)/k,(B.top-top.y)/k,(top.y-B.bottom)/k);seen[j].add(Math.round(l.getScreenCTM().b*20));
          const paw=l.matches('.dl1')&&l.querySelector('ellipse');if(paw){const q=pt(paw,+paw.getAttribute('cx'),+paw.getAttribute('cy')),L2=l.querySelector('.dl2'),e=pt(L2,0,8.4),s=Math.hypot(L2.getScreenCTM().a,L2.getScreenCTM().b);off=Math.max(off,Math.hypot(q.x-e.x,q.y-e.y)/s);track[j].push([t,q.x,q.y])}})}
      if(loose>1.5)out.push(`a leg's top is ${loose.toFixed(1)} units outside the body`);if(off>2.5)out.push('a paw comes off its leg');
      const still=seen.filter(s=>s.size<3).length;if(still)out.push(`${still} leg(s) never move`);
      if(scene==='park'&&track[0].length){const v=(tr[59][1]-tr[0][1])/(tr[59][0]-tr[0][0])*1000;/* trees, px a second */
        track.forEach((T,j)=>{const low=Math.max(...T.map(a=>a[2])),k=u(legs[j]),d=[];for(let i=1;i<T.length;i++)if(T[i][2]>low-1.1*k&&T[i-1][2]>low-1.1*k)d.push((T[i][1]-T[i-1][1])/(T[i][0]-T[i-1][0])*1000);
          d.sort((a,b)=>a-b);const w=d[d.length>>1];if(!(Math.abs(w-v)<Math.abs(v)*.35))out.push(`leg ${j+1} skates: paw ${w&&w.toFixed(0)}, ground ${v.toFixed(0)} px a second`)})}
      return out},[scene,pet,rnd]);
    done++;console.log(r.length?`  ✗ ${name}`:`ok ${name}`);r.forEach(x=>bad.push(`${name}: ${x}`))}
  await b.close();bad.forEach(x=>console.log('1 x '+x));console.log(`games ${done} / ${CASES.length} errors ${errs}`)})().catch(e=>{console.log(e);process.exit(1)});
