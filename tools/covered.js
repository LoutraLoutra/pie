// Runs in the page: buttons that float over the screen (the ticker's ⚙, "Skip to the end…", the settings sheet) and have another floating thing on top.
// A person can scroll the page out from under a floating button, but never move one floating button off another.
// Added in v72.30: on an iPhone the notes button lay over the ticker's ⚙ (Loutra), and bots had been told to look past both.
module.exports=function covered(){
  const float=e=>{for(;e&&e!==document.body;e=e.parentElement)if(getComputedStyle(e).position==='fixed')return e;return null},out=[];
  const name=e=>(e.getAttribute('aria-label')||e.textContent||e.id||e.className).trim().replace(/\s+/g,' ').slice(0,40);
  for(const e of document.querySelectorAll('button,a[href],input,select,label,[role=button]')){
    if(e.disabled||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const f=float(e);if(!f||f.matches('.mo,#tutov,.filmo'))continue;
    const r=e.getBoundingClientRect(),R=f.getBoundingClientRect();if(!r.width||!r.height)continue;const by=new Map;let n=0;
    for(const x of[.15,.5,.85])for(const y of[.2,.5,.8]){const px=r.x+r.width*x,py=r.y+r.height*y;if(f.scrollHeight>f.clientHeight+1&&(py<R.top||py>R.bottom))continue;/* scrolled out of its own sheet */const h=document.elementFromPoint(px,py);if(!h||e.contains(h)||h.contains(e))continue;const g=float(h);
      if(!g||g===f||g.matches('.mo,.sts,[role=dialog],#tutov,.filmo,.notestoast'))continue;/* a pop-up on top is on purpose */n++;by.set(g,1)}
    if(n)out.push(`"${name(e)}" is under "${[...by.keys()].map(name).join('", "')}" (${n} of 9 points)`)}
  return out};
