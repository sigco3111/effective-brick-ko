'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam,C=S.charter;
const assert=require('node:assert/strict'),{play}=require('./charter.cjs');
const w=1024,h=622,native=process.argv.includes('--render')?require('./lights-native.cjs')(w,h,{samples:0}):null;
try{
 let visits=0;
 for(let id=0;id<3;id++){
    const {c}=play(13991,id,false);
    assert(C.free(c));assert.equal(c.goal,id);
    const g=G.make({charter:C.save(c),charterOn:true});
    G.frame(g,w,h,5);assert(g.homeBoard);
    const before=JSON.stringify(G.encode(g));
    assert(S.chamber.click(g,'cc.vista'));assert(g.trip?.vista&&g.trip.fly);
    const model=S.marvels.monument(id);
    assert(model.data.every(Number.isFinite));assert(model.data.length>20000);
    const a=S.emblems.works(g.s);assert(a.data.length&&a.data.every(Number.isFinite));
    const draw=(name,cam,t)=>{
       if(!native)return;
       E.png(native.draw(g.s,cam,t),'wonder-'+name);
       native.check()
    };
    const r=g.trip;
    draw(id+'-0',A.camera(g,w,h),7);
    const rest=r.light;
    for(let j=0;j<2400;j++){
       G.frame(g,w,h,g.now+1/30);
       if(j%15===0){
          const lens=A.camera(g,w,h);
          const p=lens.proj(S.marvels.origin);
          assert(p[0]>w*.48&&p[0]<w*.52&&p[1]>h*.43&&p[1]<h*.58);
          assert(!S.flight.blocked(g.s,r.x,r.y,r.z,.122),'camera intersects '+id+' at '+r.vista.time);
          assert(S.marvels.live(g.s,g.now,lens).every(Number.isFinite));
          visits++
       }
       if([222,778].includes(j)){
          r.light=j===222?0:2;
          draw(id+'-'+j,A.camera(g,w,h),g.now);r.light=rest
       }
    }
    assert(G.key(g,'w'));G.frame(g,w,h,g.now+.037);assert(!r.vista);
    A.keyUp(g,'w');G.key(g,'r');assert(!g.trip&&g.homeBoard);
    assert.equal(JSON.stringify(G.encode(g)),before);
    console.log(C.goals[id].name,model.data.length/10,'triangles')
 }
 console.log(visits,'collision and mesh checks passed')
}finally{native?.dispose()}
