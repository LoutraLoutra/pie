// Light and dark: the player's choice wins, whatever the device and the app around the game are set to; "Follow device" follows the app, then the device.
// Max's dark mode didn't stick on the PC (26 Dec): the Claude app writes data-theme on the page too, and the game used the same name for its own choice.
// Usage (repo root): node tools/theme-check.js   (HTML=... for another build)
const {chromium}=require('playwright'),path=require('path');const HTML='file://'+path.resolve(process.env.HTML||path.join(__dirname,'..','prototype','index.html'));
(async()=>{const b=await chromium.launch();let n=0,errs=0;
  for(const os of['light','dark']){const c=await b.newContext({colorScheme:os}),p=await c.newPage();p.on('pageerror',e=>{errs++;console.log('ERR page error | '+e.message)});
    for(const pick of['auto','light','dark'])for(const app of[null,'light','dark'])for(const first of[true,false]){
      /* the app speaks before the game loads, or while it is open */
      await p.addInitScript(()=>{const h=sessionStorage.getItem('app');if(h)new MutationObserver((r,o)=>{if(document.documentElement){document.documentElement.setAttribute('data-theme',h);o.disconnect()}}).observe(document,{childList:true})});
      await p.goto(HTML);await p.evaluate(([t,h])=>{localStorage.setItem('pie-theme',t);h?sessionStorage.setItem('app',h):sessionStorage.removeItem('app')},[pick,first?app:null]);await p.reload();await p.waitForTimeout(80);
      if(!first&&app)await p.evaluate(h=>document.documentElement.setAttribute('data-theme',h),app);
      const got=await p.evaluate(()=>{const v=getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);return v[0]+v[1]+v[2]>380?'light':'dark'}),want=pick==='auto'?app||os:pick;n++;
      if(got!==want){errs++;console.log(`ERR ${got}, not ${want} | device ${os}, app ${app||'silent'} (${first?'before the game':'later'}), player picked ${pick}`)}}
    await c.close()}
  console.log(`games ${n} / ${n} errors ${errs}`);await b.close();process.exit(errs?1:0)})();
