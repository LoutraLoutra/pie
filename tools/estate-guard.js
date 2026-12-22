// Watches every handover in an audit game: an estate may hold only what the meeple owned at death
// (plus family money already due by then), never money still on its way from someone living.
// Added in v72.08. The older 'pending money lost at death' line in the audits asked the opposite: that such money
// leaves the list at death. It still passes, because the list is emptied either way.
module.exports=function estateGuard(w,add){
  const E=s=>w.eval(s),nw=E('nw'),DA=E('DA'),orig=w.handover;
  w.handover=function(){
    const S=w.__pie.S,snap=S.fam.map(F=>{const m=F.m,da=DA(m),P=m.pend||[];
      return{m,da,own:nw(m)+(m.d.student||0)+P.filter(g=>g.age<=da).reduce((a,g)=>a+g.a,0),late:P.filter(g=>g.age>da)}});
    const h0=S.hand,out=orig.apply(this,arguments);
    if(S.hand&&S.hand!==h0)S.hand.rows.forEach(r=>{const x=snap.find(q=>q.m===r.m);if(!x)return;
      /* v72.23: seed money that no letter offers in time (or its growth before a letter comes) is still the late meeple's */const sd=r.slet?r.slet.L.reduce((a,l)=>a+l.v-(w.eval('seedGiven')(r.slet.E,l)?w.eval('seedCost')(r.slet.E,l):0),0):(r.m.seed||0);
      const exp=Math.max(0,x.own+sd);
      if(Math.abs(r.est-exp)>Math.max(2,exp*1e-6))add('money on its way counted in an estate',`${x.m.name} died ${x.da}: estate ${Math.round(r.est)}, owned ${Math.round(exp)}, still to come ${JSON.stringify(x.late.map(g=>[g.k,g.age,Math.round(g.a)]))}`)});
    return out};
};
