'use strict';
// Movement, boarding, picking through open windows and station platform timing.
const ok=require('node:assert/strict'),E=require('../render/env.cjs'),S=E.Sky;
const render=process.argv.includes('--render'),{game:G,roam:A,places:P,halls:H}=S;
const w=1100,h=654,native=render?require('./lights-native.cjs')(w,h,{samples:4}):null;
const g=G.make();g.s=S.rules.showcase();G.frame(g,w,h,4.1);
let positions=0,maxRate=0,vis=0;
function photo(name,dt=0){
   if(!native)return;
   const img=native.draw(g.s,A.camera(g,w,h),g.now+dt);native.check();
   console.log(name,native.gpu.stats.triangles,'triangles');E.png(img,'halls-'+name)
}
try{
   for(const id of [3,9,12,4]){
      const n=g.s.slots.indexOf(id);ok(n>=0);
      if(!g.trip)A.enter(g,n);else A.visit(g,n);
      ok(P.enter(g,n));
      const r=g.trip,cam=A.camera(g,w,h);
      ok.equal(cam.room.id,id);
      ok(H.ceiling(id));
      ok.equal(cam.room.arrival,g.now);
      photo('entry-'+id);
      r.z=4.55;r.x=-3.136;r.yaw=Math.PI-.344;r.pitch=.695;r.zoom=.96;
      photo('vault-'+id,4);
      if(id!==4){P.exit(g);continue}
      Object.assign(r,{x:0,y:1.682,z:.788,pitch:.092,yaw:Math.PI,zoom:.841});
      photo('clock');photo('doors',8.72);photo('leaving',10.46);photo('empty',11.933);photo('returns',14);
      let prior=H.schedule(g.now,r.room);
      for(let k=1;k<60*48;k++){
         const q=H.schedule(g.now+k/60,r.room);
         ok(q.doors>=0&&q.doors<=1);ok(Math.abs(q.doors-prior.doors)<.029);
         if(Math.abs(q.x)>.0001)ok.equal(q.doors,0);
         if(Math.abs(q.x-prior.x)>1)ok(Math.min(Math.abs(q.x),Math.abs(prior.x))>13.9);
         else maxRate=Math.max(maxRate,Math.abs(q.x-prior.x)*60);
         prior=q;positions++
      }
      ok(maxRate<10.344);ok.equal(H.schedule(g.now+11,{...r.room,still:true}).x,0);
      const view=A.camera(g,w,h);
      const center=view.proj([0,1.74,-5.786]);ok.equal(P.target(g,...center.slice(0,2))?.title,'Board train');
      for(let dt=0;dt<16;dt+=.5){
         const q=H.schedule(g.now+dt,r.room),v=S.dots.visible(g.s,view,g.now+dt);
         const actors=v.near.concat(v.far).filter(a=>a.role==='train');
         ok(actors.length<=3);
         for(const o of actors){
            const lead=[-2.624,2.624,5.248];ok(lead.some(u=>Math.abs(o.x-q.x-u)<.001));
            ok(Math.abs(o.x)<6.35);vis++
         }
      }
      ok(vis>=42);ok(P.pick(g,...center.slice(0,2)));
      ok(!r.room);ok(r.ride)
   }
}finally{native?.dispose()}
console.log(positions,'position samples,',vis,'passenger sightings. Max',maxRate.toFixed(2),'m/s. All halls OK.');
