'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam,D=S.drive,F=S.footpaths;
const rendering=process.argv.includes('--render');
function setup(s,w=1280,h=720,n=30){
   const g=G.make();g.s=s;
   G.frame(g,w,h,1);A.enter(g,n);
   const r=g.trip,{img,c}=E.init(w,h),sounds=[];
   g.wire.cue=t=>sounds.push(t);
   const tick=(steps,dt=1/60)=>{while(steps--){g.now+=dt;A.tick(g,g.now)}};
   const key=k=>assert.ok(A.key(g,k),'unhandled key '+k);
   const up=k=>A.keyUp(g,k);
   function draw(name){
      g.hits=[];
      if(name&&rendering)c.drawImage(S.street.render(g.s,A.camera(g,w,h),g.now,{}),0,0);
      c.save();c.scale(g.l.k,g.l.k);A.hud(c,g,g.l);c.restore();
      if(name&&rendering)E.png(img,'drive-'+name)
   }
   function touch(id,action,pointer=11){
      const b=g.hits.find(q=>q.id===id);assert.ok(b&&!b.disabled,id+' unavailable');
      const x=b.x+b.w*.5,y=b.y+b.h*.5;
      assert.equal(S.layout.find(g,x,y)?.id,id);
      A.input(g,action,pointer,x,y)
   }
   return {g,r,draw,key,up,tick,touch,sounds}
}
function valid(s,r){
   if(!Number.isFinite(r.x+r.y+r.z+r.yaw+r.pitch))throw Error('invalid camera');
   if(!F.canStand(s,r.x,r.z))throw Error('obstructed position '+JSON.stringify([r.x,r.y,r.z]));
   if(r.car){
     // Four corners, taking into account the footpath grid's pedestrian radius.
     const dx=Math.sin(r.yaw),dz=Math.cos(r.yaw);
     for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
       const x=r.x+dz*i*.042+dx*j*.096,z=r.z-dx*i*.042+dz*j*.096;
       if(!F.canStand(s,x,z))throw Error('insufficient body clearance '+JSON.stringify([x,z]))
     }
   }
   if(r.z>5.6&&r.z<14.4){
     const axis=[...S.world.bridgeHeights.keys()].find(x=>Math.abs(x-r.x)<.51);
     assert.notEqual(axis,undefined,'driver has left the bridge');
     assert.ok(r.y>S.world.deckY(axis,r.z)+.095,'driver is under the bridge')
   }
}
function interactive(){
   const {g,r,key,up,tick,draw,sounds}=setup(R.showcase());
   const original=JSON.stringify(g.s);
   key('c');tick(33);assert.ok(r.car);assert.ok(sounds.includes('door'));draw('bridge');
   assert.equal(A.camera(g,1280,720).vehicle.driving,true);
   const startZ=r.z;
   key('w');tick(30);assert.ok(r.z<startZ-.4);key('a');tick(1);up('a');tick(30);
   assert.ok(r.car.speed>3);assert.equal(r.car.signal,1);assert.ok(D.moving(r));
   key('v');const hold=r.z;tick(30);assert.equal(r.z,hold);key('v');key('w');tick(135);
   assert.ok(r.x<4.25,'left turn refused');assert.equal(r.car.signal,0);
   key('shift');tick(36);assert.ok(r.car.speed>4);up('shift');up('w');key(' ');tick(30);
   assert.equal(r.car.speed,0);up(' ');tick(15);
   const parkAtX=r.x;key('s');tick(50);assert.ok(r.car.speed<0&&r.x>parkAtX+.2);up('s');
   key('c');assert.ok(!r.car);assert.ok(r.park);valid(g.s,r);
   assert.equal(A.camera(g,1280,720).vehicle.player,true);assert.ok(D.nearby(g)?.player);tick(32);draw('get-out');
   const {x,y,z}=r.park;
   const [u,v]=A.camera(g,g.l.W,g.l.H).proj([x,y+.052,z]);
   assert.ok(D.pick(g,u,v));assert.ok(Math.hypot(x-r.x,z-r.z)<.002);
   assert.ok(sounds.filter(k=>k==='door').length>=3);
   key('w');tick(20);key('escape');assert.ok(!r.car&&r.park);valid(g.s,r);
   assert.equal(JSON.stringify(g.s),original,'a drive should leave the city unchanged');
   const p=S.network.parking(g.s).find(car=>Math.abs(car.y-.018)<.0001);
   assert.ok(p);r.x=p.x-Math.sin(p.yaw)*1.52;r.z=p.z-Math.cos(p.yaw)*1.52;r.y=.14;r.pitch=0;r.yaw=p.yaw;
   const [px,py]=A.camera(g,g.l.W,g.l.H).proj([p.x,p.y+.054,p.z]);
   assert.match(S.places.target(g,px,py).title,/^Drive /);assert.ok(!r.car);
   assert.ok(D.pick(g,px,py));assert.equal(r.car.vehicle.origin,p.origin);assert.equal(r.car.color,p.color);
   const view={test:(x,y,z)=>Math.hypot(x-p.x,z-p.z)<.03,eye:[p.x,.22,p.z-1],k:500};
   const occupied=S.network.animate(g.s,0,view);
   const empty=S.network.animate(g.s,0,{...view,vehicle:r.car.vehicle});
   assert.ok(occupied.length>empty.length,'selected car did not vacate its space');
   assert.ok(occupied.every(Number.isFinite));valid(g.s,r);
   key('c');tick(30);valid(g.s,r);
   console.log('Drive controls, pause, braking, reverse, boost, pickup, parking, retaking and state isolation passed.')
}
function mobile(){
   for(const [w,h] of [[420,844],[746,861],[940,630],[1668,764]]){
      const {g,r,key,draw,touch,tick}=setup(R.showcase(),w,h,12);
      key('c');tick(32);draw();
      touch('carGas','down',1);touch('carRight','down',2);touch('carRight','up',2);
      tick(14);assert.equal(r.car.signal,-1);assert.ok(r.car.speed>.7);
      const cam=A.camera(g,w,h);assert.ok(cam.vehicle.driving);
      const {W,H}=g.l;
      A.input(g,'down',4,W*.5,H*.5);A.input(g,'move',4,W*.45,H*.5);tick(1);
      assert.ok(Math.abs(r.yaw-r.car.heading)>.045);A.input(g,'up',4,W*.45,H*.5);
      tick(92);if(w===420)draw('mobile');
      touch('carGas','up',1);touch('carBrake','down',3);tick(74);assert.ok(r.car.speed<0);
      touch('carBrake','up',3);touch('drive','down');touch('drive','up');assert.ok(!r.car);valid(g.s,r);
   }
   console.log('Multi-touch, short turn tap, drag look, pedals and exit passed at four viewport sizes.')
}
function routes(s,label){
   const {g,r}=setup(s);
   D.enter(g);const car=r.car,edges=new Set([car.edge]);
   for(const edge of edges)for(const e of edge.b.to)if(e)edges.add(e);
   assert.equal([...edges].filter(e=>e.length===10).length,8,'bridge connectivity');
   let count=0,time=0,turns=0,exitCount=0;
   for(const edge of edges){
      Object.assign(car,{edge,curve:null,d:.72,speed:0,signal:0,held:0});
      for(let d=.72;d<=edge.length-.72;d+=.038){
         car.d=d;D.tick(g,time,0,()=>0);valid(s,r);count++
      }
      for(const sign of [-1,1])for(const signal of [-1,0,1]){
         Object.assign(car,{edge,curve:null,d:sign>0?edge.length-.721:.721,speed:sign*1.17,signal,held:0,reverse:null});
         for(let j=0;j<160&&car.edge===edge;j++){
            const x=r.x,z=r.z;
            time+=1/60;D.tick(g,time,1/60,k=>+(k===(sign>0?'w':'s')));valid(s,r);count++;
            if(j>0)assert.ok(Math.hypot(x-r.x,z-r.z)<.089,'camera discontinuity');
            if(j===13&&signal===1&&sign===1){
               const {x,y,z}=r;
               D.leave(g);valid(s,r);assert.ok(D.nearby(g)?.player,'cannot recover parked vehicle');
               D.enter(g,r.park);assert.ok(Math.hypot(x-r.x,z-r.z)<.002,'reenter moved the car');
               assert.ok(Math.abs(y-r.y)<.01);exitCount++;r.car=car
            }
         }
         assert.notEqual(car.edge,edge,'dead end');turns++;
      }
   }
   console.log(label,{segments:edges.size,positions:count,turns,exits:exitCount})
}
function bayfront(){
   const s=R.showcase(),wheel=S.scene.blocks(s).fx.find(e=>e.type==='wheel');
   const data=S.network.transit(s).data;
   for(let k=0;k<144;k++){
      const {x,y,z}=S.districts.gondola(wheel,k/144*2*Math.PI/.36);
      for(let h of [1,3,6,9,11,12,13]){
         const hit=S.places.trace(data,[x,y,z],[-x,h-y,-z],.25);
         assert.equal(hit,.25,'Skyrail pier blocked view of Beacon')
      }
   }
   console.log('Bayfront Wheel to Beacon clear on 1,008 rays.')
}
interactive();mobile();bayfront();routes(R.fresh(),'Fresh city');routes(R.showcase(),'Utopia');
const full=R.showcase();
for(let i=0;i<full.slots.length;i++)if(full.slots[i]<0)full.slots[i]=i%10;
routes(full,'Fully built city');
