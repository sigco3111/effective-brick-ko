'use strict';
// Matched opening moves. Compare renderer submissions, not frame rate.
// Run on Windows with Node 26, GCC and OpenGL. No frame captures required.
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),{game:G,rules:R}=E.Sky;
const w=1280,h=720,native=require('./lights-native.cjs')(w,h,{samples:0});
const g=G.make(),{c}=E.init(w,h);
const total={frames:0,draws:0,shadows:0,triangles:0};
const sequence=[['Finance Row',18],['Castle Ward',13],['Metro Hub',14],['Quantum Labs',8]];
function paint(t){
  let called=false;
  G.draw(c,g,w,h,t,(_,cam,motion)=>{
    native.render(g.s,cam,t,motion);native.check();called=true
  });
  assert(called,'Expected a 3D planning frame');
  return native.gpu.stats
}
try{
  for(let j=0;j<sequence.length;j++){
    const start=1+3*j,q=R.quote(g.s,g.s.deck[0],g.site);
    assert.deepEqual([q.c.name,q.n],sequence[j]);
    paint(start);
    assert(G.perform(g,'build'));
    let shadowPasses=0;
    for(let k=0;k<30;k++){
      const {drawCalls,shadowDraws,triangles}=paint(start+k/30);
      assert(drawCalls>0&&triangles>0);
      if(shadowDraws>0)shadowPasses++;
      total.draws+=drawCalls;
      total.shadows+=shadowDraws;
      total.triangles+=triangles;
      total.frames++
    }
    // A newly placed building needs its own shadow. The reveal should
    // never rebuild the shadow map on every step of the rising animation.
    assert.equal(shadowPasses,1,'Shadow updates during '+q.c.name)
  }
  assert.equal(total.frames,120);
  // Measured 3.3.0 on these 120 frames with the same driver and settings.
  // Allow headroom for street props while preserving the core improvement.
  assert(total.draws<8328*.85,'Opening draws exceed budget');
  assert(total.shadows<1728*.25,'Shadow draws exceed budget');
  console.log('Four opening builds at 1280 x 720, 30 samples per build.',total)
}finally{native.dispose()}
