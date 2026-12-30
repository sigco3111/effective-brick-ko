'use strict';
// Character appearance, geometry, click targets, save isolation and HUD layout.
const assert=require('node:assert/strict'),E=require('../render/env.cjs'),S=E.Sky;
const {rules:R,game:G,roam:A,dots:D,meet:M,dotModel:rig,places:P,layout:L}=S;
const counters={poses:0,hosts:0,indoors:0,walkers:0,hits:0,swipes:0};
const finite=arr=>assert.ok(arr.every(Number.isFinite));
const close=(a,b,epsilon=1e-4)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
const fresh=R.fresh(R.SEED,2),city=R.showcase();
assert.equal(rig.cast.length,14);
assert.equal(new Set(rig.cast.map(a=>a.name)).size,14);
assert.ok(D.population(fresh)>150);
assert.ok(D.population(city)>600);
for(const {id} of rig.cast){
  let previous=0;
  for(const level of [1,2,3]){
     const a=rig.build(id,level);finite(a);
     assert(a.length>previous&&a.length%30===0);
     for(let j=0;j<a.length;j+=10){
        assert(a[j+3]>=0&&a[j+3]<15);
        assert(a[j+7]>=0&&a[j+7]<=1.2);
     }
     previous=a.length;
     const actor={x:0,y:.04,z:0,phase:.721,scale:1/17,yaw:2.716,seed:4,look:1,walk:1,wave:.44,id};
     rig.bones(actor,2.576).forEach(finite);
     finite(rig.raw(actor,2.576,level));counters.poses++
  }
  assert(S.audio.cues('dot'+id).length>=2)
}
const inst=E.init(1280,720);
function draw(g,w,h,dt=.58){
   G.draw(inst.c,g,w,h,g.now+dt);
   for(const b of g.hits){
      if(b.id==='stick')continue;
      const {id,x,y,w:a,h:q}=b;
      // A round map pin has a seven-pixel invisible touch allowance.
      const pad=b.shape==='round'?8:1;
      assert(x>=-pad&&y>=-pad&&x+a<=g.l.W+pad&&y+q<=g.l.H+pad,'Outside '+id+' @ '+w+'x'+h);
      assert.equal(L.find(g,x+a/2,y+q/2)?.id,id,'Hidden '+id+' @ '+w+'x'+h);
      counters.hits++
   }
}
function click(g,id){
   const b=g.hits.find(o=>o.id===id);
   assert(b&&!b.disabled,id);
   const x=b.x+b.w/2,y=b.y+b.h/2;
   if(g.trip){
     A.input(g,'down',42,x,y);A.input(g,'up',42,x,y)
   }else{G.down(g,x,y);G.up(g,x,y)}
}
function swipe(g,left=true){
   const x=g.l.W*.5,y=g.l.H*.421;
   A.input(g,'down',73,x,y);A.input(g,'move',73,x+(left?-88:88),y);
   A.input(g,'up',73,x+(left?-111:111),y);counters.swipes++
}
const viewports=[[1280,720],[1024,768],[915,412],[390,844],[320,568],[390,613],[740,1024],[640,640]];
for(const [w,h] of viewports){
   const g=G.make();draw(g,w,h);
   const before=JSON.stringify(G.encode(g));
   click(g,'meetDots');assert.equal(g.trip.meet.id,10);
   const sites=g.trip.meet.sites;
   assert.equal(sites.length,4);draw(g,w,h);
   click(g,'waveDot');assert.equal(g.trip.meet.said,1);
   draw(g,w,h,.232);click(g,'waveDot');assert.match(M.description(g),/Would that brick have been laid anyway/);
   draw(g,w,h);swipe(g);assert.equal(g.trip.meet.i,1);
   draw(g,w,h);swipe(g,false);assert.equal(g.trip.meet.i,0);
   click(g,'closeMeet');assert(!g.trip);
   assert.equal(JSON.stringify(G.encode(g)),before);
   G.frame(g,w,h,g.now+.35);
   assert(G.perform(g,'build'));draw(g,w,h,2);
   const citySave=G.encode(g);
   assert(G.key(g,'g'));draw(g,w,h);assert.equal(g.trip.meet.id,6);
   assert(G.key(g,'e'));assert.match(M.description(g),/10% of my coffee/);draw(g,w,h,.346);
   G.key(g,'ArrowRight');draw(g,w,h);
   G.key(g,'ArrowLeft');assert.equal(g.trip.meet.id,6);
   assert(G.key(g,'w'));assert(!g.trip.meet);draw(g,w,h);
   assert.equal(A.locate(g.trip),g.s.lastSite);
   assert(S.footpaths.canStand(g.s,g.trip.x,g.trip.z));
   assert(G.key(g,'Enter'));assert.equal(g.trip.room.id,6);draw(g,w,h);
   const stay=[g.trip.x,g.trip.z,g.trip.yaw,g.trip.room.key];
   assert(G.key(g,'g'));draw(g,w,h);assert(G.key(g,'Escape'));
   assert.deepEqual([g.trip.x,g.trip.z,g.trip.yaw,g.trip.room.key],stay);
   assert(G.key(g,'r'));assert(!g.trip);citySave.notebook.visits|=1<<6;
   assert.deepEqual(G.encode(g),citySave,'visiting the exchange only adds its passport stamp')
}
const g=G.make(),w=1280,h=720;g.s=city;G.frame(g,w,h,3);
const saved=JSON.stringify(city);
const enter=n=>{A.enter(g,n);A.visit(g,n);G.frame(g,w,h,g.now+.32)};
function confirmHost(n,room=false){
   const o=D.home(g.s,n,room),cam=A.camera(g,g.l.W,g.l.H);
   const [x,y,d]=cam.proj([o.x,o.y+1.39*o.scale,o.z]);
   assert(d>0&&x>0&&x<g.l.W&&y>0&&y<g.l.H,'Outside host '+o.name+' '+room);
   const hit=P.target(g,x,y);
   assert.equal(hit?.title,'Wave to '+o.name,'Tap '+o.name+' in '+(room?'room':'street')+' returns '+hit?.title);
   const count=g.trip.room?.count;hit.run();assert.equal(g.trip.room?.count,count);
   G.frame(g,w,h,g.now+.53);
   const frame=D.visible(g.s,A.camera(g,w,h),g.now),actor=frame.near.find(a=>a.host);
   assert(actor?.wave>.93,'missed '+o.name);
   if(room)counters.indoors++;else counters.hosts++
}
for(const {id} of rig.cast){
    const n=city.slots.indexOf(id);enter(n);
    assert(G.key(g,'g'));const m=g.trip.meet;
    assert.equal(m.id,id);assert.equal(m.sites.length,14);
    draw(g,w,h);
    const cam=A.camera(g,w,h),host=D.home(city,n);
    const actor=D.visible(city,cam,g.now).near.find(p=>p.host&&p.n===n);
    assert.equal(actor.level,3);
    close(host.x,actor.x);close(host.z,actor.z);
    const [x,y]=cam.proj([actor.x,actor.y+1.356*actor.scale,actor.z]);
    close(x,w/2,.2);assert(y>.263*h&&y<.587*h);
    const tap=g.hits.find(b=>b.id==='hello');assert(tap);
    click(g,'hello');assert.equal(m.said,1);
    assert(G.key(g,'w'));G.frame(g,w,h,g.now+.435);
    confirmHost(n);
    for(let q=0;q<12;q++){
       const cp=A.camera(g,g.l.W,g.l.H);
       const walk=D.visible(city,cp,g.now).near.filter(o=>o.walk&&o.size>26);
       for(const a of walk){
          const [x,y]=cp.proj([a.x,a.y+1.39*a.scale,a.z]);
          if(x<30||y<40||x>g.l.W-30||y>g.l.H-66)continue;
          const pick=P.target(g,x,y);
          if(!pick||pick.title!=='Wave to '+a.name)continue;
          pick.run();const next=A.camera(g,g.l.W,g.l.H);
          const later=D.visible(city,next,g.now+.67).near.find(o=>o.seed===a.seed);
          if(later){
             assert.equal(later.walk,0);assert(later.wave>.85);
             assert(Math.hypot(later.x-a.x,later.z-a.z)<.02);
             const back=D.visible(city,next,g.now+6),reference=D.visible(city,cp,g.now+6);
             const aft=[...back.near,...back.far].find(o=>o.seed===a.seed);
             const orig=[...reference.near,...reference.far].find(o=>o.seed===a.seed);
             if(orig&&aft){close(aft.x,orig.x);close(aft.z,orig.z)}
             counters.walkers++;q=99;break
          }
       }
       G.frame(g,w,h,g.now+.671)
    }
    assert(P.enter(g,n));G.frame(g,w,h,g.now+.72);
    if(id<13){
       confirmHost(n,true);
       const cam=A.camera(g,640,360);
       for(const arr of D.software(city,cam,g.now))finite(arr)
    }else assert(g.trip.wheel);
    A.leave(g);G.frame(g,w,h,g.now+.531)
}
assert(counters.walkers>=4);
assert.equal(JSON.stringify(city),saved);
// The tour opens on a train. Meeting all fourteen hosts must leave the
// train at the same point and never write the sample city into a save.
const tour=G.make();G.frame(tour,1280,720,3);
const original=JSON.stringify(G.encode(tour));
assert(G.key(tour,'y'));G.frame(tour,1280,720,4);
const cabin=tour.trip.ride.d;
assert(G.key(tour,'g'));assert.equal(tour.trip.meet.sites.length,14);
for(let j=0;j<14;j++){
   G.frame(tour,1280,720,5+j);assert(G.key(tour,'ArrowRight'));
   assert.equal(JSON.stringify(G.encode(tour)),original)
}
assert(G.key(tour,'Escape'));close(tour.trip.ride.d,cabin);
assert(G.key(tour,'y'));assert(!tour.trip);assert.equal(JSON.stringify(G.encode(tour)),original);
console.log('Residents',D.population(fresh),D.population(city),counters);

