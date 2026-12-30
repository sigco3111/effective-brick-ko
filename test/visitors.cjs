'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,airways:K,layout:L}=S;
const assert=require('node:assert/strict');
let entries=0;
for(const [w,h] of [[1344,778],[390,844],[320,490],[458,714],[644,360],[817,1145],[1824,544]]){
   const {img,c}=E.init(w,h);
   let t=3,cache=null;
   const g=G.make(null,{save:v=>cache=v});
   const native=process.argv.includes('--render')&&(w===1344||w===390)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   const draw=name=>{
      G.draw(c,g,w,h,t+=.57,name&&native?(g,cam,m)=>c.drawImage(native.draw(g.s,cam,t,m),0,0,w,h):()=>{});
      if(name&&native){native.check();E.png(img,'pass-'+w+'-'+name)}
      for(const b of g.hits){
         if(['sheet','stick','dismiss'].includes(b.id))continue;
         assert(b.x>=-1&&b.y>=-1&&b.x+b.w<g.l.W+1&&b.y+b.h<g.l.H+1,'Offscreen '+[w,h,b.id,b.x,b.y,b.w,b.h]);
      }
   };
   const tap=id=>{
     draw();
     const a=g.hits.find(a=>a.id===id&&!a.disabled);
     assert.ok(a,'Missing '+id);
     const x=a.x+a.w/2,y=a.y+a.h/2;
     assert.equal(L.find(g,x,y)?.id,id);
     if(g.trip){A.input(g,'down',7,x,y);A.input(g,'up',7,x,y)}
     else{G.down(g,x,y);G.up(g,x,y)}
   };
   try{
      draw('home');tap('passes');draw('select');tap('back');
      tap('build');draw();draw();
      const saved=G.encode(g),start=g.s;
      for(let i=0;i<4;i++){
         if(i===1)tap('menu');tap('passes');tap('daypass'+i);
         draw();
         assert(g.trip?.home===start&&R.openCity(g.s));
         assert([g.trip.ride?.air,g.trip.ride?.loop,g.trip.car?.guide,g.trip.room?.id===11][i]);
         for(let j=0;j<[294,122,103,35][i];j++)G.frame(g,w,h,t+=1/20);
         draw('mode'+i);assert.equal(g.trip.light,[1,0,2,0][i]);
         G.save(g);assert.deepEqual(cache.run,saved.run);assert.equal(cache.charter,saved.charter);
         tap('closeWalk');draw();
         assert(g.s===start&&!g.trip);
         assert.deepEqual(G.encode(g).run,saved.run);entries++
      }
      assert(G.key(g,'t'));draw();assert(G.key(g,'1'));assert(g.trip?.ride.air);draw();assert(G.key(g,'y'));
   }finally{native?.dispose()}
}
console.log(entries,'day passes over seven screen sizes. Clock, active site and player-built districts preserved.');
