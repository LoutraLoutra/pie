// Spending more must never bake less. Max put 436,000 into fun money at 93 and his Fun fell by 13: "the last slice is the hardest to bake" was taken off
// money that had already bought nothing. Same life, same turn, only the amount changes. Fails when more fun money, or one more paid activity, leaves a slice lower.
// Usage (repo root): node tools/more-fun-check.js   (HTML=... for another build)
const {chromium}=require('playwright'),path=require('path');const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
(async()=>{const b=await chromium.launch(),p=await b.newPage();let errs=0;p.on('pageerror',e=>{errs++;console.log('ERR page error | '+e.message)});
  await p.addInitScript(()=>localStorage.setItem('pie-intro','1'));await p.goto(HTML);await p.waitForTimeout(500);
  const r=await p.evaluate(async()=>{const out=[];let n=0;await startFromSeed('Stream · Pancake · Roll · Seal · Lotus · Pillow · 11');document.querySelector('#go').click();const F=S.fam.find(f=>f.human),base=JSON.stringify(F.m),acts=JSON.stringify(F.acts||{});
    const turn=(age,lv,fun,A)=>{const m=F.m=JSON.parse(base);Object.assign(m,{age,hunt:null,noJob:0,study:0,forced:false,kids:[],pt:null,lv:{h:lv,r:lv,p:lv,f:lv}});F.work=age>66?'stop':'steady';F.acts={...JSON.parse(acts),...A};F.cs=newCS(m);F.cs.lv0={...m.lv};F.cs.fun=fun;slices(F);return{...m.lv}};
    for(const age of[30,50,70,93])for(const lv of[20,45,60,75,90]){let was=null,top=0;for(const fun of[0,2000,10000,30000,100000,436000,2000000]){const v=turn(age,lv,fun,{});n++;if(was&&v.f<was.f-.01)out.push(`${fun} of fun money bakes less than ${top}: age ${age}, slices at ${lv}, Fun ${was.f.toFixed(1)} -> ${v.f.toFixed(1)}`);was=v;top=fun}
      /* paid activities, added one at a time in the order the plan lists them */
      const paid=ACTS.filter(x=>x.c!=null&&Object.values(x.fx||{}).every(v=>v>=0)&&!x.pt&&(!x.ok||x.ok(F.m))),on={};let w=turn(age,lv,10000,{});for(const x of paid){on[x.k]=1;const v=turn(age,lv,10000,on);n++;for(const k in x.fx)if(v[k]<w[k]-.01)out.push(`one more activity (${x.k}) bakes less: age ${age}, slices at ${lv}, ${k} ${w[k].toFixed(1)} -> ${v[k].toFixed(1)}`);w=v}}
    return{out,n}});
  for(const x of r.out){errs++;console.log('ERR '+x)}
  console.log(`games ${r.n} / ${r.n} errors ${errs}`);await b.close();process.exit(errs?1:0)})();
