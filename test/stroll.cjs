'use strict';
// Run Scout over actual walkable surfaces. The full run sends the avatar from
// every stop to every other stop, across two cities with different buildings.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {game:G,roam:A,stroll:S,rules:R,footpaths:F,layout:L}=E.Sky;
const full=process.argv.includes('--all');
const stats={sizes:0,targets:0,routes:0,legs:0,steps:0,recoveries:0};
E.init(600,600);
for(const s of [R.fresh(R.SEED,2),R.showcase()]){
   const g=G.make();g.s=s;
   G.frame(g,600,600,1);A.enter(g,16);
   const clean=R.save(s);
   for(let i=0;i<33;i++)for(let j=0;j<33;j++){
      if(i===j||!full&&i!==30&&i!==31&&j!==32)continue;
      const key=i+' to '+j;
      g.settings.follow=(i+j)%2;g.settings.bike=i%2;
      A.visit(g,i);const r=g.trip;
      r.map=true;r.selected=j;
      const dt=[1/60,1/24,.082,1/37][(i+j)%4];
      const p=S.destination(s,j),from={x:r.x,z:r.z};
      assert(S.start(g),key);
      assert.equal(r.x,from.x);assert.equal(r.z,from.z);
      const v=S.current(g);assert(v&&v.auto&&v.total>0,key);
      for(let k=1;k<v.path.length;k++){
         assert(S.clear(s,v.path[k-1],v.path[k]),key+' segment '+k);stats.legs++
      }
      const speed=g.settings.follow&&g.settings.bike?2.83:1.89;
      let count=0,retried=false;
      while(g.shift.walk?.auto&&count<4800){
         const x=r.x,z=r.z;g.now+=dt;A.tick(g,g.now);
         assert(F.canStand(s,r.x,r.z),key+' ground');
         assert(Math.hypot(r.x-x,r.z-z)<=speed*dt+.0001,key+' overshoot');
         if(g.shift.walk?.retried)retried=true;
         count++
      }
      assert(count<4800&&count>0,key);
      assert(Math.hypot(r.x-p.x,r.z-p.z)<.033,key);
      assert.equal(g.shift.walk,null,key);assert.equal(g.shift.pin,null,key);
      assert.equal(r.map,false);assert(!r.car&&!r.craft&&!r.fly);
      stats.steps+=count;stats.routes++;stats.recoveries+=Number(retried)
   }
   assert.deepEqual(R.save(g.s),clean);
   A.leave(g);assert(!S.current(g))
}
if(full)assert.equal(stats.routes,2112);
for(const [w,h] of [[320,480],[320,568],[390,844],[430,932],[744,966],[900,900],[844,390],[1024,758],[1280,720],[1366,768],[1920,1080],[2048,790]]){
   const {c}=E.init(w,h),g=G.make();g.s=R.showcase();g.settings.follow=1;
   const draw=(dt=.04)=>{
      G.draw(c,g,w,h,g.now+dt);
      for(const p of g.hits){
         if(p.disabled||p.aliasOf)continue;
         const desc=w+'x'+h+' '+p.id+' '+g.now;
         assert(p.x>=-.1&&p.y>=-.1&&p.x+p.w<=g.l.W+.1&&p.y+p.h<=g.l.H+.1,desc);
         assert.equal(L.find(g,p.x+p.w/2,p.y+p.h/2)?.id,p.id,desc);stats.targets++
      }
   };
   const tap=id=>{
      draw();
      const p=g.hits.find(q=>q.id===id&&!q.disabled);
      assert(p,w+'x'+h+' '+id);
      const x=p.x+p.w/2,y=p.y+p.h/2;
      A.input(g,'down',1,x,y);A.input(g,'up',1,x,y)
   };
   const key=k=>{assert(G.key(g,k),k);A.keyUp(g,k)};
   const tick=()=>G.frame(g,w,h,g.now+.05);
   draw();A.enter(g,16);draw(.86);tap('travel');draw();
   assert.equal(g.hits.filter(v=>v.id.startsWith('goLot')).length,33);
   tap('goLot31');tap('directions');draw();
   const r=g.trip;
   assert(S.current(g)?.auto&&g.cam.directions instanceof Float32Array);
   assert(g.cam.directions.length<=560&&g.cam.directions.every(Number.isFinite));
   for(let i=0;i<18;i++)tick();
   assert(S.current(g).distance<S.current(g).total-.4);
   tap('duty.auto');assert(!S.current(g).auto);
   const x=r.x,z=r.z;for(let j=0;j<6;j++)tick();
   assert.equal(x,r.x);assert.equal(z,r.z);
   key('z');tick();assert(S.current(g).auto);
   G.key(g,'w');tick();assert(!S.current(g).auto);A.keyUp(g,'w');
   for(let j=0;j<10;j++)tick();
   tap('duty.clear');draw();assert(!S.current(g)&&!g.cam.directions);
   key('v');key('i');draw();tap('goLot32');key('p');tick();assert(S.current(g)?.auto);
   key('v');tick();assert(!g.cam.directions);key('Escape');tick();assert(g.cam.directions);
   key('c');tick();assert(!S.current(g)&&!g.shift.pin&&!g.cam.directions);
   A.leave(g);stats.sizes++
}
console.log('Guided walks, short cuts, player overrides and map hit targets passed.',stats);
