'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),{Sky:S}=E;
const {game:G,rules:R,roam:A,places:P,belfry:B,layout:L}=S;
const record=process.argv.includes('--render');
let picks=0,calls=0,poses=0,taps=0;
const frames=new Set();
for(const [w,h] of [[1280,720],[390,844],[320,497],[432,691],[810,714],[540,951],[1702,615]]){
   const {img,c}=E.init(w,h),audio=[];
   let t=2;
   const g=G.make({run:R.save(R.showcase())},{cue:id=>audio.push(id)});
   const gpu=record&&[1280,390].includes(w)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   const draw=(tag,dt=.55)=>{
      G.draw(c,g,w,h,t+=dt,tag&&gpu?(_,cam,motion)=>c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h):()=>{});
      if(tag&&gpu){gpu.check();E.png(img,'bells-'+w+'-'+tag)}
      for(const v of g.hits){
         assert(v.x>=-.02&&v.y>=-.02&&v.x+v.w<=g.l.W+.02&&v.y+v.h<=g.l.H+.02,[w,h,v.id]);
         if(!['stick','sheet','dismiss'].includes(v.id))assert.equal(L.find(g,v.x+v.w*.5,v.y+v.h*.5)?.id,v.id,'Covered '+v.id+' '+w)
      }
   };
   const tap=(id)=>{
      const a=g.hits.find(v=>v.id===id);
      assert(a,[w,h,id,g.hits.map(h=>h.id)]);const x=a.x+a.w*.5,y=a.y+a.h*.5;
      A.input(g,'down',1,x,y);A.input(g,'up',1,x,y);taps++
   };
   try{
      G.frame(g,w,h,t);A.enter(g,16);P.enter(g,16);const r=g.trip;
      r.light=0;draw();
      assert(G.key(g,'z')&&!r.ride);
      assert(!g.hits.find(v=>v.id==='spire'));
      for(let i=0;i<3;i++){tap('interact');draw()}
      assert(g.notebook.secrets&2);
      const old=[r.x,r.y,r.z,r.room,r.yaw,r.pitch];
      draw('nave',2.3);tap('spire');draw('loft');assert(r.ride.tower&&r.ride.stop===16&&g.cam.rail==null);
      const s=S.scene.blocks(g.s).parts.find(p=>p.n===16);
      for(let i=0;i<5;i++){
         const [x,rad,y]=B.rack[i];
         const [u,v,d]=g.cam.proj([B.X+x*Math.cos(B.A),B.Y+y-rad,B.Z-x*Math.sin(B.A)]);
         assert(d>0&&u>0&&v>0&&u<g.l.W&&v<g.l.H,[w,h,i,u,v]);
         assert(!L.find(g,u,v),'Projection covered '+[u,v,w,h]);
         const hit=P.target(g,u,v);assert.equal(hit?.title,'Ring bell '+(i+1));
         A.input(g,'down',1,u,v);A.input(g,'up',1,u,v);
         draw(i===1?'swing':null,.217);
         assert.equal(r.ride.last,i);picks++;
         assert(G.key(g,String(i+1)));draw();
         tap('chime'+i);draw();
         const list=audio.filter(a=>a==='chime'+i);assert.equal(list.length,3);calls+=list.length;
         const notes=S.audio.cues('chime'+i);assert.equal(notes[0][1],58+B.keys[i])
      }
      assert(G.key(g,'u'));draw();assert(g.overlay?.base?.chimes);assert(S.lens.camera(g,w,h,true).chimes);G.key(g,'Escape');draw();
      const move=()=>{
        for(let i=0;i<117;i++){
           G.frame(g,w,h,t+=1/60);
           const [x,y,z]=g.cam.eye;
           assert([x,y,z].every(Number.isFinite));
           assert.equal(S.flight.blocked(g.s,x,y,z,.032),false,[w,h,i,x,y,z]);
           const radius=Math.hypot(x-B.X,z-B.Z);assert(Math.abs(radius-.338)<.001);
           poses++
        }
      };
      r.light=1;tap('pauseRide');move();draw('sunset');
      assert(r.ride.paused&&r.ride.window);
      r.light=2;draw('view');
      assert(G.key(g,' '));move();draw('midnight');assert(!r.ride.window);
      tap('ride');draw();assert.deepEqual([r.x,r.y,r.z,r.room,r.yaw,r.pitch],old);
      assert(G.key(g,'z'));draw();assert(G.key(g,'Escape'));draw();assert.equal(r.room.id,11);
      assert(G.key(g,'z'));draw();assert(G.key(g,'c'));draw();assert(r.car&&!r.room&&!r.ride);
      A.visit(g,16);P.enter(g,16);draw();assert(G.key(g,'z'));draw();assert(G.key(g,'f'));draw();assert(r.fly&&!r.ride&&!r.room);
      A.visit(g,16);P.enter(g,16);g.still=true;draw();tap('spire');draw();tap('pauseRide');draw();assert(r.ride.paused&&r.ride.window);
      const save=G.encode(g);assert.equal(G.make(save).notebook.secrets&2,2);
      assert.deepEqual(save.run,R.save(R.showcase()));
      assert(s.data.every(Number.isFinite));
      frames.add(s.data.length/10)
   }finally{gpu?.dispose();global.gc?.()}
}
const rest=B.bells(S.street.camera(1280,720,[B.X-.2,B.Y+.14,B.Z-.21],B.A,.17));
assert(rest&&rest.every(Number.isFinite)&&rest.length<38000);
console.log({poses,picks,taps,calls,port:frames,bells:rest.length/10})
