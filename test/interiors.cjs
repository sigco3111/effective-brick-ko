'use strict';
const assert=require('node:assert/strict');
const {Sky:S,init}=require('../render/env.cjs'),R=S.rules,G=S.game,A=S.roam,P=S.places;
const stats={visits:0,walks:0,exhibits:0,views:0,buttons:0,taps:0,rides:0};
function test(w,h){
 const g=G.make();g.s=R.showcase();
 const {c}=init(w,h);
 const draw=(after=.42)=>{
   G.draw(c,g,w,h,g.now+after);
   const l=g.l;
   for(const b of g.hits){
      if(b.id==='stick')continue;
      assert.ok([b.x,b.w,b.y,b.h].every(Number.isFinite));
      assert.ok(b.x>=-2&&b.y>=-2&&b.x+b.w<l.W+2&&b.y+b.h<l.H+2,[b.id,b.x,b.y,b.w,b.h,l.W,l.H].join(','));
      assert.ok(S.layout.find(g,b.x+b.w/2,b.y+b.h/2)?.id===b.id,'occluded '+b.id);
      stats.buttons++
   }
   stats.views++
 };
 const tap=k=>{
    const b=g.hits.find(b=>b.id===k);assert.ok(b,k+' on '+P.name(g.trip.room?.id??10));
    const x=b.x+b.w*.5,y=b.y+b.h*.5;
    A.input(g,'down',0,x,y);A.input(g,'up',0,x,y);
    stats.taps++
 };
 G.frame(g,w,h,1);
 const before=G.encode(g);
 const t=JSON.stringify(g.s);
 A.enter(g,17);
 for(let id=0;id<=13;id++){
    const n=g.s.slots.indexOf(id);assert.ok(n>=0);
    A.visit(g,n);draw();
    const r=g.trip;assert.equal(A.locate(r),n,'arrival for '+id);
    const old=[r.x,r.y,r.z,r.yaw,r.pitch,r.zoom];
    tap('venue');draw();stats.visits++;
    if(id===13){
       const p=r.wheel;assert.ok(p);
       for(let i=0;i<230;i++){
          G.frame(g,w,h,g.now+.081);
          const cabin=S.districts.gondola(p.event,g.now,p.j);
          for(let k of ['x','y','z'])assert.ok(Math.abs(r[k]-cabin[k])<1e-6);
          stats.rides++
       }
    }else{
       assert.equal(r.room.id,id);
       const room=P.view(g),cam=A.camera(g,w,h),city=S.street.sceneParts(g.s,cam);
       assert.deepEqual(room,cam.room);assert.deepEqual(room,JSON.parse(JSON.stringify(room)));
       const data=city.parts[0].data;assert.ok(data.length>20000&&data.length%10===0&&data.every(Number.isFinite));
       const moving=S.street.moving(g.s,g.now,cam,city.fx)[0];
       assert.ok(moving.length>0&&moving.every(Number.isFinite));
       assert(!city.bounds.some(b=>r.x>b[0]&&r.z>b[1]&&r.x<b[2]&&r.z<b[3]),'non-clear '+id);
       const method=P.label(room),light=r.light;
       tap('interact');stats.exhibits++;
       if(id===4){assert.ok(r.ride);assert.equal(r.room,null);A.toggle(g,'ride');continue}
       if(id===8){assert.ok(r.fly);assert.ok(r.height>=8);assert.equal(r.room,null);A.toggle(g,'fly');continue}
       if(id===11)assert.notEqual(r.light,light);
       if(id!==11&&id!==12)assert.notEqual(P.label(r.room),method);
       draw(1.2);
       assert.equal(r.room.count,1);
       for(let j=0;j<120;j++){
          const keys=['w','a','s','d','w','d'];
          if(j%20===0){A.clear(g);G.key(g,keys[j/20]);G.key(g,'Shift')}
          G.frame(g,w,h,g.now+.057);
          assert.ok(id===11?Math.abs(r.x)<=6.991&&r.z>=-15.12&&r.z<=15.09:Math.abs(r.x)<=5.911&&r.z>=-5.71&&r.z<=5.81);
          assert(!city.bounds.some(b=>r.x>b[0]&&r.z>b[1]&&r.x<b[2]&&r.z<b[3]));
          stats.walks++
       }
       A.clear(g);G.key(g,'e');draw();
       assert.equal(r.room.count,2);
       assert.ok(g.hits.some(h=>h.id==='interact'))
    }
    G.key(g,'Escape');draw();
    assert.ok(!r.room&&!r.wheel);
    assert.deepEqual([r.x,r.y,r.z,r.yaw,r.pitch,r.zoom],old,'return pose in '+id);
    assert.equal(JSON.stringify(g.s),t)
 }
 A.visit(g,17);G.key(g,'Enter');draw();G.key(g,'v');draw();G.key(g,'Escape');draw();assert.equal(g.trip.room.id,10);
 G.key(g,'f');assert.ok(g.trip.fly&&!g.trip.room);
 G.key(g,'c');draw();assert.ok(g.trip.car&&!g.trip.fly);
 tap('drive');draw();assert.ok(g.trip.park&&!g.trip.car);
 A.visit(g,22);G.key(g,'Enter');G.key(g,'f');draw();assert.ok(g.trip.fly&&!g.trip.wheel);
 A.visit(g,1);G.key(g,'Enter');draw();tap('closeWalk');assert.equal(g.trip,null);
 before.notebook.visits=16383;
 assert.deepEqual(before,G.encode(g),'all fourteen stamps, no change to the run');
}
for(let size of [[1320,769],[390,844],[768,1024],[812,375]])test(...size);
{
 const g=G.make();G.frame(g,1280,720,1);
 const steps=[6,3,4,9,7];
 for(const [i,id] of steps.entries()){
    assert.equal(g.s.deck[0],id);assert.ok(G.key(g,'ArrowRight'));
    G.frame(g,1280,720,g.now+.173);
    if(i<4)assert.equal(g.page,null)
 }
 assert.equal(g.page,'victory');assert.ok(g.s.win);
 G.frame(g,1280,720,g.now+.392);G.key(g,'r');A.visit(g,18);G.frame(g,1280,720,g.now+.662);
 assert.equal(P.target(g,g.l.W*.262,g.l.H*.399).title,'Enter The Exchange');assert.ok(!g.trip.room);
 assert.ok(P.pick(g,g.l.W*.262,g.l.H*.399));assert.equal(g.trip.room.id,6);
 assert.equal(P.target(g,g.l.W*.5,g.l.H*.5).title,'Ring bell');assert.ok(!g.trip.room.active);
 assert.ok(P.pick(g,g.l.W*.5,g.l.H*.5));assert.ok(g.trip.room.active);
 A.toggle(g,'drive');G.key(g,'Escape');A.visit(g,22);A.toggle(g,'venue');G.key(g,'r');assert.equal(g.page,'victory');
 assert.deepEqual(G.make(G.encode(g)).s,g.s)
}
{
 const perf=S.performance.pacer();let time=1;
 function frames(count,active,dt,s='drive'){
    for(let i=0;i<count;i++)perf.sample(time+=dt,active,s)
 }
 frames(500,false,98);assert.equal(perf.level,2);
 frames(55,true,43);assert.equal(perf.level,0);
 frames(72,true,16.68);assert.equal(perf.level,0);
 frames(290,true,16.68);assert.equal(perf.level,2);
 frames(4,true,131,'loading');assert.equal(perf.level,2);
 const A=S.performance.presenter({hide(){},paint(){}},perf);
 const {c}=init(390,850);
 const g=G.make();g.wire.present=A;g.s=R.showcase();
 G.frame(g,390,850,1);S.roam.enter(g,18);S.drive.enter(g);
 G.draw(c,g,390,850,2);const hits=g.hits;
 G.draw(c,g,390,850,2.0281);assert.equal(hits,g.hits);
 G.key(g,'c');G.draw(c,g,390,850,2.051);
 assert.notEqual(hits,g.hits);assert(g.hits.some(h=>h.id==='venue'))
}
console.log('Interiors, exhibit actions, wheel, fast opening, HUD retention, adaptive resolution and state round trips passed.',stats);
