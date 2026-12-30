'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{roam:A,game:G,layout:L,footpaths:F,rules:R}=S;
const assert=require('node:assert/strict');
const output=process.argv.includes('--render');
let views=0,compressed=0,blind=0,routes=0,yields=0,ground=0,actors=0;
const g0=G.make();g0.s=R.showcase();G.frame(g0,1280,720,1);
assert.equal(g0.settings.follow,0);
assert.equal(S.optics.normal({follow:-1}).follow,0);
for(const [w,h] of [[1280,720],[390,844],[960,490],[427,681],[1990,800],[556,663],[324,480]]){
   const g=G.make(null,{save:v=>{g.last=v}});g.s=R.showcase();
   const {img,c}=E.init(w,h),render=output&&(w===1280||w===390);
   const gpu=render?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   let t=3;
   const draw=(tag,dt=.017)=>{
      G.draw(c,g,w,h,t+=dt,(_,cam,motion)=>{
         if(tag&&gpu)c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h)
      });
      if(tag&&gpu){gpu.check();E.png(img,'follow-'+w+'-'+tag)}
      for(const v of g.hits){
         assert(v.x>=-.02&&v.y>=-.02&&v.x+v.w<=g.l.W+.02&&v.y+v.h<=g.l.H+.02,[w,h,v.id]);
         if(!['stick','sheet','dismiss'].includes(v.id))assert.equal(L.find(g,v.x+v.w*.5,v.y+v.h*.5)?.id,v.id,'Covered '+v.id+' '+w)
      }
   };
   const tap=id=>{
      const v=g.hits.find(h=>h.id===id);assert(v,id);
      const x=v.x+v.w*.5,y=v.y+v.h*.5;A.input(g,'down',1,x,y);A.input(g,'up',1,x,y)
   };
   const go=n=>{A.visit(g,n);g.trip.light=0;t+=.6};
   const advance=(count,dt=1/60)=>{for(let i=0;i<count;i++)G.frame(g,w,h,t+=dt)};
   const key=k=>assert(G.key(g,k),'missing '+k),up=k=>A.keyUp(g,k);
   try{
      G.frame(g,w,h,t);A.enter(g,30);const r=g.trip;
      draw();assert(!g.cam.avatar);
      key('h');draw('help');tap('follow');assert(!r.guide&&g.settings.follow);
      assert.equal(G.make(g.last).settings.follow,1);assert(!g.cam.avatar);
      go(30);draw('bridge');assert(g.cam.avatar);
      const hero=g.cam.avatar,v=g.cam.proj([hero.x,hero.y+.069,hero.z]);
      assert.equal(S.places.target(g,v[0],v[1]).title,'Wave as Scout');
      assert(S.places.pick(g,v[0],v[1]));r.yaw+=Math.PI;r.pitch=.02;
      draw('hello',.53);assert(g.cam.avatar.wave>.8);
      key('u');assert(g.overlay.base.avatar.wave>.8);draw('portrait');
      assert(S.lens.camera(g,1080,1920,true).avatar);key('Escape');
      for(let i=0;i<31;i++){
         go(i);advance(2);const e=g.cam.avatar;
         assert(e,[w,i,'no avatar']);
         const p=g.cam.proj([r.x,e.y+.064,r.z]);
         assert(p[1]<g.l.H*.88&&p[1]>g.l.H*.44,[w,i,p]);
         if(i===16)draw('abbey');
      }
      go(16);key('Enter');assert(r.room);draw();assert(!g.cam.avatar);key('Escape');
      go(30);r.yaw=Math.PI;r.pitch=.155;key('w');advance(23);draw('jog');assert(g.cam.avatar.walk>.7);
      advance(47);draw('board');assert(g.cam.avatar.board>.8);up('w');advance(33);
      assert(g.cam.avatar.board<.01);
      key('f');draw();assert(r.fly&&!g.cam.avatar);
      go(30);r.light=1;key('c');advance(31);draw('chase');assert(g.cam.vehicle.chase);
      key('w');key('a');advance(38);r.light=2;draw('night');assert(g.cam.vehicle.chase&&g.cam.lampOrigin);up('a');up('w');
      key('p');draw();assert(!g.cam.vehicle.chase&&g.cam.vehicle.driving);
      key('p');draw();assert(g.cam.vehicle.chase);key('c');
      key('v');draw();assert(r.map);key('v');key('p');draw();assert(!g.cam.avatar&&!g.settings.follow);
      key('p');
      // Trace a full 3D orbit at each plot including bridge approaches.
      if(w===1280||w===390){
         for(let i=0;i<=30;i++){
            go(i);
            for(let k=0;k<90;k++){
               r.yaw=k*Math.PI/45;r.pitch=.08+.517*Math.sin(.274*k);
               advance(1);checkView(g);const fly=g.cam.avatar;
               if(fly){assert(S.dotModel.bones(fly,t).flat().every(Number.isFinite));actors++}
            }
         }
         for(let i=0;i<8;i++){
            go((i*7)%31);key('c');key('v');r.selected=(i*11+9)%31;key('d');assert(r.car?.guide);
            let elapsed=0;
            while(r.car){
               advance(1,.05);checkView(g);assert(++elapsed<1320);
               if(g.cam.vehicle?.chase)yields++;
            }
            assert.equal(A.locate(r),(i*11+9)%31);routes++;
         }
         for(let i=0;i<8;i++){
            go(i*2);r.pitch=.122;
            r.yaw=i*1.257;key('w');key('j');
            for(let k=0;k<93;k++){
               advance(1,.0333);checkView(g);
               if(g.cam.avatar)ground++;
               assert(F.canStand(g.s,r.x,r.z))
            }
            up('w');up('j')
         }
      }
   }finally{gpu?.dispose();global.gc?.()}
}
function checkView(g){
   const r=g.trip,cam=g.cam;views++;
   assert([...cam.eye,...cam.f,cam.pitch,cam.yaw].every(Number.isFinite));
   if(!r.scout||!S.follow.enabled(g))return;
   if(r.scout.arm<.29)compressed++;
   if(r.scout.arm<.001)blind++;
   else assert(!S.flight.blocked(g.s,...cam.eye,.035),[views,...cam.eye])
}
assert(yields>1777&&actors>2680&&ground>358);
console.log({views,compressed,blind,routes,yields,ground,actors});
