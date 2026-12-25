// Presses everything on the plan, once each: every button, tick box and slider (both ends and the middle), with every fold opened, and shuts whatever
// opens. Then the top bar. A player finds the odd corner in the end; the player types in journey.js mostly don't. Used by reach.js --controls.
// Reports broken text, a plan with an impossible number in it, a pop-up that won't shut, and a control that takes the player off the plan.
const BAD=/.{0,40}(\bNaN\b|\bundefined\b|\[object [A-Z]\w*\]|\bInfinity\b|\$\{|◕\s*-\d).{0,40}/;
module.exports=async function sweep(p,issue,max=+(process.env.MAXC||260)){
  const done=new Set(),names=[];let last='';
  const shut=async after=>{for(let i=0;i<40;i++){const s=await p.evaluate(()=>{const vis=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true}),d=[...document.querySelectorAll('.mo,[role=dialog],[aria-modal=true],.tutcard')].filter(vis).filter(e=>!e.closest('#notesp,#notesfab')).at(-1);if(!d)return null;
        const B=[...d.querySelectorAll('button,[data-c]')].filter(e=>vis(e)&&!e.disabled&&!/\bstl\b/.test(e.className)),b=B.find(e=>/^(close|cancel|back|not now|never mind|keep|done|ok|go on|×|✕)/i.test(e.textContent.trim()))||B.at(-1),t=(d.innerText||'').slice(0,1500);if(b)b.click();else d.remove();return{t,b:!!b}}).catch(()=>null);
      if(!s)return;const m=s.t.match(BAD);if(m)await issue('broken text on screen: '+m[1],`${after}: ${m[0].replace(/\s+/g,' ')}`);if(!s.b)await issue('a pop-up with no way out',`${after}: ${s.t.slice(0,100)}`);await p.waitForTimeout(40)}
    await issue('stuck: a pop-up that never shuts',after)};
  await shut('opening the plan');
  for(let n=0;n<max;n++){
    const c=await p.evaluate(D=>{const S=__pie.S;if(S.phase!=='plan')return{off:S.phase};const P=document.querySelector('#plan');if(!P)return{off:'no plan'};P.querySelectorAll('details').forEach(d=>d.open=true);const T=new Set(D);
      for(const e of P.querySelectorAll('button,input,select,[data-c]')){if(e.disabled||e.id==='live'||e.id==='go'||!e.checkVisibility())continue;
        const k=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+[...e.attributes].filter(a=>a.name.startsWith('data-')&&!/^data-(tip|j[bt])$/.test(a.name)).map(a=>`[${a.name}=${a.value.slice(0,24)}]`).join('')||e.className;
        const key=k==='button'||k==='input'?k+(e.textContent||e.name||'').trim().slice(0,30):k;if(T.has(key))continue;
        const f=(v,t)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));if(e.isConnected)e.dispatchEvent(new Event('change',{bubbles:true}))};
        const say=(e.closest('label')||e).textContent.trim().replace(/\s+/g,' ').slice(0,50);
        if(e.type==='range'||e.type==='number'){const a=+e.min||0,b=+e.max||100,sel=e.id?'#'+CSS.escape(e.id):null;for(const v of[b,a,Math.round((a+b)/2)]){const x=e.isConnected?e:sel&&document.querySelector(sel);if(!x)break;x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));if(x.isConnected)x.dispatchEvent(new Event('change',{bubbles:true}))}}
        else if(e.tagName==='SELECT'){f(e.options[e.options.length-1].value)}else if(e.type==='text')f('Seaview');else e.click();
        return{key,say}}
      return{end:1}},[...done]).catch(e=>({err:e.message}));
    if(c.err){await p.waitForTimeout(150);continue}if(c.end)break;if(c.off){await issue('a tap on the plan left the plan',`${last}: now in ${c.off}`);break}
    done.add(c.key);last=`“${c.say}” ${c.key}`;names.push(last);await p.waitForTimeout(25);await shut(last);
    const bad=await p.evaluate(()=>{const F=__pie.S.fam.find(f=>f.human),m=F.m,o=[];for(const k in F.plan){const v=F.plan[k];if(typeof v==='number'&&(!isFinite(v)||v<-.01))o.push(`plan.${k} is ${v}`)}try{const b=budget(F);for(const k of['In','Out'])if(!isFinite(b[k]))o.push(`budget ${k} is ${b[k]}`)}catch(e){o.push('budget() fails: '+e.message)}for(const[k]of POTS)if(!isFinite(m[k])||m[k]<-.5)o.push(`${k} is ${m[k]}`);for(const k in m.d)if(!isFinite(m.d[k])||m.d[k]<-.5)o.push(`debt ${k} is ${m.d[k]}`);return{o,t:document.body.innerText}}).catch(()=>null);
    if(bad){for(const x of bad.o)await issue('the plan holds an impossible number',`after ${last}: ${x}`);const m=bad.t.match(BAD);if(m)await issue('broken text on screen: '+m[1],`after ${last}: ${m[0].replace(/\s+/g,' ')}`)}}
  // the top bar and the folds below the plan. Never New game, Restart or anything that sends
  for(const id of['album','howto','thm','devb','snd','snd','notesb','tsmore']){const ok=await p.evaluate(i=>{const e=document.getElementById(i)||document.querySelector('.'+i);if(!e||!e.checkVisibility())return 0;(e.matches('details')?e.querySelector('summary'):e).click();return 1},id).catch(()=>0);if(!ok)continue;names.push(id);await p.waitForTimeout(120);
    const t=await p.evaluate(()=>document.body.innerText).catch(()=>''),m=id!=='devb'&&t.match(BAD);/* the notes there talk about old faults, by name */if(m)await issue('broken text on screen: '+m[1],`after ${id}: ${m[0].replace(/\s+/g,' ')}`);
    await p.keyboard.press('Escape');if(id==='notesb')await p.evaluate(()=>{const n=document.querySelector('#notesp');if(n&&n.checkVisibility())document.getElementById('notesb').click()});await p.waitForTimeout(60);await shut(id)}
  return names};
