'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,roam:A,charter:C,rules:R}=S;
const assert=require('node:assert/strict'),os=require('node:os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
let count=0;
for(const [w,h] of [[1280,720],[390,844],[960,490],[427,681],[1990,800],[556,663],[324,480]]){
   const {img,c}=E.init(w,h);
   const render=process.argv.includes('--render')&&(w===1280||w===390);
   let g=G.make(null,{ask:()=>{}}),t=1;
   function draw(id){
      G.draw(c,g,w,h,t+=.983,()=>{});
      if(id&&render)E.png(img,'intro-'+w+'-'+id);
      for(const a of g.hits)if(!['sheet','dismiss'].includes(a.id))assert(a.x>=-.02&&a.y>=-.02&&a.x+a.w<=g.l.W+.02&&a.y+a.h<=g.l.H+.02,[a.id,w,h])
   }
   function tap(id){
      draw();const e=g.hits.find(e=>e.id===id&&!e.disabled);
      assert(e,[id,g.page,g.council?.page,w,h]);
      const x=e.x+e.w*.5,y=e.y+e.h*.5;
      assert.equal(L.find(g,x,y)?.id,id);
      G.down(g,x,y);G.up(g,x,y);count++
   }
   draw();const base=G.encode(g).run;
   tap('help');draw('cards');tap('guide1');draw('visit');tap('passes');tap('back');
   tap('help');G.key(g,'3');draw('charter');tap('charter');tap('cc.start.0');tap('cc.build');draw();
   const before=G.encode(g);
   for(const id of [1,3,2,0,1]){
      g=G.make(before,{ask:()=>{}});draw();
      G.perform(g,'passes');assert.equal(g.page,'passes');
      tap('back');assert.equal(g.page,'charter');assert.deepEqual(G.encode(g),before);
      G.perform(g,'passes');tap('daypass'+id);
      assert(g.trip?.home);draw();
      assert.deepEqual(g.trip.home,S.charter.city(g.charter));assert.deepEqual(G.encode(g).run,base);
      G.key(g,'y');draw();assert(!g.trip);assert.equal(g.page,'charter');assert.deepEqual(G.encode(g).charter,before.charter)
   }
}
console.log('Field guide and visit passes over a live Charter, seven sizes and',count,'taps checked.')
