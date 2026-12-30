'use strict';
const {Sky:S,init,png}=require('../render/env.cjs'),assert=require('node:assert/strict');
const {game:G,layout:L,performance:F,optics:O}=S;
const render=process.argv.includes('--render');
let runs=0,callbacks=0,taps=0;
for(const hz of [24,30,48,50,59.94,60,75,90,100,120,144,165,240]){
   for(const target of [...F.rates,10,15,24]){
      const due=F.cadence(),t0=15,every=[],interval=1000/hz;
      const seconds=45;
      for(let t=t0;t<t0+seconds*1000;t+=interval){
         if(due(t,target))every.push(t);
         callbacks++
      }
      const ideal=Math.min(hz,target||hz);
      assert(Math.abs(every.length-ideal*seconds)<=1.5,[hz,target,every.length,ideal*seconds]);
      for(let i=1;i<every.length;i++){
         const gap=every[i]-every[i-1];
         assert(gap<=Math.ceil(hz/ideal-.00001)*interval+.035,[hz,target,gap]);
         assert(gap>=Math.floor(hz/ideal+.00001)*interval-.035,[hz,target,gap])
      }
      runs++
   }
}
for(const [fps,step,expect] of [[30,33.33,2],[30,40.3,0],[60,33.33,0],[0,16.67,2],[120,16.67,2],[90,27,0]]){
    const p=F.pacer();
    for(let j=0;j<140;j++)p.sample(1+step*j,true,'board',fps);
    assert.equal(p.level,expect,[fps,step]);
    for(let j=0;j<470;j++)p.sample(6000+j*16.66,true,'board',fps);
    assert.equal(p.level,2)
}
const gate=F.cadence();
assert(gate(3,24));assert(!gate(12,24));assert(gate(12,24,true));
assert(gate(16,60));assert(gate(55183,60));assert(!gate(55188,60));assert(gate(55202,60));
assert.equal(O.normal({}).rate,1);assert.equal(O.normal({rate:-5}).rate,0);assert.equal(O.normal({rate:8}).rate,4);
for(const [w,h] of [[1280,720],[390,844],[324,480],[960,490],[1600,960],[403,650],[820,1180]]){
  const {img,c}=init(w,h);
  const g=G.make(null,{ask:()=>{},status:()=>({gpu:true,level:2})});
  let t=1;
  function frame(){
     G.draw(c,g,w,h,t+=.116,()=>{});
     if(!g.overlay)return;
     for(const q of g.hits)if(!['sheet','dismiss'].includes(q.id)){
       assert(q.x>=-.01&&q.y>=-.01&&q.x+q.w<=g.l.W+.02&&q.y+q.h<=g.l.H+.02,q.id);
       assert.equal(L.find(g,q.x+q.w*.5,q.y+q.h*.5)?.id,q.id)
     }
  }
  function tap(id){
     frame();
     const v=g.hits.find(q=>q.id===id);assert(v&&!v.disabled,id);
     const x=v.x+v.w/2,y=v.y+v.h/2;
     G.down(g,x,y);G.up(g,x,y);taps++
  }
  frame();assert(G.key(g,'o'));frame();
  const id=S.options.rows[0].findIndex(v=>v[0]==='rate');
  for(const i of [2,3,4,0,1]){
     tap('opt.inc.'+id);assert.equal(g.settings.rate,i);
     assert.equal(G.make(G.encode(g)).settings.rate,i)
  }
  tap('opt.dec.'+id);assert.equal(g.settings.rate,0);frame();
  if(render&&(w===1280||w===390))png(img,'cadence-'+w);
  tap('opt.preset.2');assert.equal(g.settings.rate,0);
  tap('opt.reset');assert.equal(g.settings.rate,1);
  tap('opt.done');assert.equal(g.overlay,null);
  global.gc?.()
}
console.log(runs,'refresh and frame cap combinations,',callbacks,'callbacks,',taps,'control tests, stable through stalls.');
