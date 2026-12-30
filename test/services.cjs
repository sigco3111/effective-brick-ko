'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,charter:C,rules:R,roam:A,layout:L}=S;
const assert=require('node:assert/strict'),{play,valid}=require('./charter.cjs');
const c=C.fresh(238994);
for(const n of [18,19,23,13,8,11,21,14]){
   C.act(c,'scan',n);assert(C.act(c,'build',n,0))
}
C.act(c,'event',0);
assert.deepEqual(C.reach(c,18),[8,13,14,18,19,23]);
assert(!C.reach(c,13).includes(23));
assert(C.reach(c,11).includes(13)); // through the C3 historic hub
const snapshot=C.save(c),base=C.audit(c);
assert(!C.act(c,'retro',18,3));
assert(!C.act(c,'retro',18,-1));
assert(!C.act(c,'retro',17,1));
for(const id of [0,1,2]){
   const probe=C.load(snapshot),before=C.save(probe),preview=C.preview(probe,'retro',18,id);
   assert.deepEqual(C.save(probe),before);
   assert(C.act(probe,'retro',18,id));
   assert(!C.act(probe,'retro',18,(id+1)%3));
   assert.equal(probe.cash,preview.balance);
   assert.equal(probe.trust,preview.confidence);
   assert.equal(probe.ideas,c.ideas+preview.a.ideas);
   const next=C.audit(probe);
   assert.equal(next.grid-base.grid,C.facilities[id].grid);
   assert.equal(next.cash-base.cash,id?-1:1);
   assert.equal(next.trust-base.trust,id===1?6:0);
   assert.equal(next.ideas-base.ideas,id===2?6:id===0?1:0);
   assert.equal(C.capacity(probe,18,17),id?3:6);
   valid(probe)
}
assert(C.act(c,'retro',18,1));assert(C.act(c,'retro',13,1));
const both=C.audit(c);
assert.equal(both.services[1][13],2);assert.equal(both.services[1][11],1);
assert.equal(both.trust-base.trust,both.services[1].filter(Boolean).length);
assert(C.act(c,'retro',14,2));
const cross=C.audit(c);
assert.equal(cross.services[1][18],2);assert.equal(cross.services[2][18],1);
assert.equal(cross.ideas-base.ideas,cross.services[2].filter(Boolean).length);
valid(c);
const saved=C.save(c);
const free=play(13991,1,false).c;assert(C.free(free));
const legacy=C.save(free);delete legacy.end.facility;
assert(C.free(C.load(legacy)));assert(C.act(free,'build',0,2));
for(const id of [0,1,2]){
   assert(C.act(free,'retro',0,id));valid(free);
   const test=C.save(free);test.end.facility[0]=99;assert.equal(C.load(test),null);
   test.end.facility=[];assert.equal(C.load(test),null)
}
const freeLibrary=C.save(free);
assert(C.act(free,'build',0,3));assert(!free.retro[0]);assert.equal(free.facility[0],0);valid(free);
let seen=0;
for(const [w,h] of [[1280,768],[390,844],[320,490],[460,714],[680,670],[1024,768],[1470,550]]){
  const {img,c:ctx}=E.init(w,h);
  const output=process.argv.includes('--render')&&(w===390||w===1280);
  const gpu=output?require('./lights-native.cjs')(w,h,{samples:0}):null;
  let time=0,g;
  const start=(run,n)=>{g=G.make({charter:run,charterOn:true,charterSite:n});frame()};
  const frame=name=>{
     G.draw(ctx,g,w,h,time+=.6,output&&name?(b,cam,m)=>{
        ctx.drawImage(gpu.draw(b.s,cam,time,m),0,0,w,h);gpu.check()
     }:()=>{});
     if(output&&name)E.png(img,'works-'+w+'-'+name);
     for(const a of g.hits)if(!['sheet','dismiss'].includes(a.id)){
        assert.ok(a.x>=-.01&&a.y>=-.01&&a.x+a.w<g.l.W+.01&&a.y+a.h<g.l.H+.01,[a.id,w,h])
     }
  };
  const tap=id=>{
     frame();
     const b=g.hits.find(a=>a.id===id&&!a.disabled);
     assert.ok(b,'No button '+[id,g.page,g.council?.page,w,h]);
     const x=b.x+b.w/2,y=b.y+b.h/2;
     assert.equal(L.find(g,x,y)?.id,id);
     G.down(g,x,y);G.up(g,x,y);seen++
  };
  try{
     start(snapshot,18);frame('lot');tap('cc.retro');frame('solar');
     tap('cc.tab.1');frame('clinic');tap('cc.tab.2');frame('library');
     tap('cc.install');frame();assert.equal(g.charter.facility[18],2);
     assert.deepEqual(C.save(g.charter),C.save(C.load(G.encode(g).charter)));
     start(saved,19);tap('cc.retro');tap('cc.tab.1');frame('shared');tap('back');
     tap('cc.lot.18');tap('cc.retro');frame('done');assert.equal(g.council.tab,1);tap('cc.back');
     start(freeLibrary,0);frame('utopia');tap('cc.retro');tap('cc.tab.1');tap('cc.install');
     assert.equal(g.charter.facility[0],1);
     if(output&&w===1280){
        start(saved,18);
        const a=S.emblems.works(g.s);assert(a.data.every(Number.isFinite));
        for(let i of [18,14]){
           const p=R.spots[i];
           const cam=S.street.camera(w,h,[p.x-.23,.374,p.z+5.054],Math.PI-.321,.261,i===14?1:2,1.54);
           E.png(gpu.draw(g.s,cam,20),'works-street-'+i);gpu.check()
        }
     }
  }finally{gpu?.dispose()}
}
console.log('Reached correct districts. Bridges, shared coverage, budgets, power, replay, post-utopia replacement and',seen,'UI taps verified.');
