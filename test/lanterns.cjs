'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,roam:A,rules:R}=S;
const assert=require('node:assert/strict'),os=require('node:os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
let taps=0,peak=0,poses=0;
for(const [w,h] of [[1280,720],[390,844],[960,490],[427,681],[1990,800],[556,663],[324,480]]){
   const {img,c}=E.init(w,h);
   const render=process.argv.includes('--render')&&(w===1280||w===390);
   const gpu=render?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   const shots=[],wire={ask:()=>{},cue:k=>{if(k.startsWith('sky'))shots.push(k)}};
   let g=G.make(null,wire),t=1;
   function draw(id,dt=.457){
      G.draw(c,g,w,h,t+=dt,(_,cam,motion)=>{
         if(id&&render)c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h)
      });
      if(id&&render){gpu.check();E.png(img,'night-'+w+'-'+id)}
      for(const a of g.hits)if(!['sheet','dismiss'].includes(a.id)){
         assert(a.x>=-.021&&a.y>=-.021&&a.x+a.w<=g.l.W+.021&&a.y+a.h<=g.l.H+.021,[a.id,w,h]);
         if(a.id.startsWith('night.')){
            const x=a.x+a.w/2,y=a.y+a.h/2;
            assert.equal(L.find(g,x,y)?.id,a.id,a.id+' hidden at '+w);
         }
      }
   }
   function tap(id,shot){
      draw(shot);
      const e=g.hits.find(e=>e.id===id&&!e.disabled);
      assert(e,[id,g.page,g.overlay?.detail,w,h,g.notebook.lantern]);
      const x=e.x+e.w*.5,y=e.y+e.h*.5;
      assert.equal(L.find(g,x,y)?.id,id,'No hit on '+id);
      if(g.trip&&!g.overlay){A.input(g,'down',66,x,y);A.input(g,'up',66,x,y)}
      else{G.down(g,x,y);G.up(g,x,y)}
      taps++
   }
   try{
      draw();const base=G.encode(g).run;
      tap('notes');tap('jn.page.4');tap('jn.zoom','invite');tap('jn.book');
      tap('jn.startNight');tap('night.play','abbey');
      assert.equal(g.notebook.lantern,1);
      tap('night.visit','call');tap('night.key8','piano');tap('night.key2');tap('night.key6');
      tap('night.key4');tap('night.key3');
      assert.equal(g.notebook.lantern,2);
      tap('night.book');tap('jn.pauseNight');assert(!S.night.active(g));
      g=G.make(G.encode(g),wire);draw();
      tap('notes');tap('jn.page.4');tap('jn.startNight');draw('map');
      assert.equal(g.trip.room.id,10);
      tap(g.hits.some(q=>q.id==='night.pin')?'night.pin':'night.choose');
      draw();assert.equal(A.locate(g.trip),22);assert.equal(g.notebook.lantern,3);
      tap('night.play','bay');assert.equal(g.notebook.lantern,4);
      let j=0;
      while(g.trip.celebration){
         G.frame(g,w,h,t+=1/30);
         if(!g.cam.festival)break;
         if(j%3===0&&w===1280||j%24===0){
            const a=S.lanterns.live(g.cam);assert(a.every(Number.isFinite));
            peak=Math.max(peak,a.length/10);poses++
         }
         if([69,117,169,217,298,356,449,641,826,911].includes(j)&&render)draw(j,0);
         if(j===169){
            assert(S.lens.open(g));const cam=S.lens.camera(g,1024,1024,true);
            assert.deepEqual(cam.festival,g.overlay.base.festival);assert(cam.festival.time>4);
            S.lens.click(g,'lens.close')
         }
         j++;assert(j<1200);
      }
      assert.equal(new Set(shots).size,S.lanterns.stars.length);
      assert.equal(shots.length,S.lanterns.stars.length);
      assert(!g.trip.celebration&&g.trip.wheel);
      A.leave(g);draw();
      assert.deepEqual(G.encode(g).run,base);
      tap('notes');tap('jn.page.4');tap('jn.startNight','again');assert(g.trip.celebration);
      g.still=true;
      for(let j=0;j<210;j++)G.frame(g,w,h,t+=1/30);
      assert(g.cam.festival.still);assert.equal(shots.length,S.lanterns.stars.length);
      A.leave(g);draw();tap('notes');tap('jn.page.4');tap('jn.resetNight');assert.equal(g.notebook.lantern,0);assert(g.trip.room.id===11)
   }finally{gpu?.dispose()}
}
assert(peak<4000);
console.log('Lantern Night · 7 playthroughs ·',poses,'sky samples ·',peak,'peak triangles ·',taps,'taps · includes pause, save, resume, repeat, photo and reduced motion');
