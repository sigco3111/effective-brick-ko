'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam,F=S.footpaths,R=S.rules;
const assert=require('node:assert/strict'),{setup}=require('./gallery.cjs');
const render=process.argv.includes('--render');
function journey(steps,w=1024,h=576){
 const {g}=setup(steps,w,h,{staticCamera:false});
 const {c,img}=E.init(w,h),mem={};
 function draw(name){
   G.draw(c,g,w,h,g.now+.001,name&&render?(g,cam)=>{c.drawImage(S.street.render(g.s,cam,g.now,mem),0,0,w,h)}:null);
   if(name&&render)E.png(img,'ride-'+name)
 }
 const tick=n=>{for(let i=0;i<n;i++)G.frame(g,w,h,g.now+1/30)};
 function tap(id){
    draw();
    const q=g.hits.find(h=>h.id===id);
    assert.ok(q&&!q.disabled,id+' is not available');
    const [x,y]=[q.x+q.w/2,q.y+q.h/2];
    assert.equal(S.layout.find(g,x,y).id,id);
    if(g.trip){A.input(g,'down',21,x,y);A.input(g,'up',21,x,y)}
    else{G.down(g,x,y);G.up(g,x,y)}
 }
 const key=k=>{assert.ok(G.key(g,k),'key '+k);A.keyUp(g,k)};
 if(steps===18){tap('continue');tick(34)}
 const before=JSON.stringify(G.encode(g));
 key('r');tick(20);tap('travel');draw('map'+steps);
 if(steps===0){
   assert.equal(g.hits.find(h=>h.id==='ride'),undefined);
   tap('goLot30');if(g.trip.map)tap('jump');
   key('f');G.key(g,'e');tick(31);A.keyUp(g,'e');tick(12);
   assert.ok(g.trip.y>5,'Bridge takeoff is obstructed');
   key('v');tap('goLot18');tap('jump');tick(18);draw('plot');
   assert.equal(A.survey(g),18);
   tap('survey');tick(17);
   assert.equal(g.trip,null);assert.equal(g.manual,true);assert.equal(g.site,18);
   assert.deepEqual(G.encode(g).run,JSON.parse(before).run);
   assert.equal(G.make(G.encode(g)).site,18);
   key('ArrowRight');assert.equal(g.s.slots[18],6);
   console.log('Bridge takeoff, scouting and street-to-card workflow passed');return
 }
 const ut=steps===18;
 tap('ride');tick(16);draw(ut?'loop':'metro');
 const r=g.trip;assert.equal(r.ride.loop,ut);assert.equal(r.map,false);
 tap('pauseRide');assert.ok(r.ride.paused);
 const distance=r.ride.d;tick(40);assert.equal(r.ride.d,distance);
 key(' ');assert.equal(r.ride.paused,false);
 const initial=r.ride.d;
 const samples=ut?885:630;let last=null,obstacles=0;
 for(let j=0;j<samples;j++){
   tick(1);
   assert.ok(Number.isFinite(r.yaw));
   const cam=A.camera(g,w,h),p=S.network.railAt(ut,cam.rail);
   assert.ok(Math.hypot(p.x-r.x,p.z-r.z)<.002);
   if(j%3===0&&S.flight.blocked(g.s,r.x,r.y,r.z,.032))obstacles++;
   if(last)assert.ok(Math.hypot(r.x-last[0],r.z-last[1])<.18,'Discontinuous rail route');
   last=[r.x,r.z];
   if(render&&[92,151,257,407,550,610,783].includes(j))draw(steps+'-'+j)
 }
 console.log(A.lineName(g.s),'checked',samples,'frames. Camera intersections',obstacles);assert.equal(obstacles,0);
 if(ut){assert.ok(r.ride.d>=initial&&r.ride.d<initial+10);assert.ok(!r.ride.done)}
 else{assert.ok(r.ride.done);tap('pauseRide');assert.ok(!r.ride.paused)}
 key('v');tick(46);const frozen=r.ride.d;tick(60);assert.equal(r.ride.d,frozen);key('Escape');
 tap('ride');assert.equal(r.ride,null);assert.ok(F.canStand(g.s,r.x,r.z));
 key('x');tick(4);assert.ok(r.ride);key('f');tick(8);
 assert.ok(r.fly&&!r.ride);key('f');assert.ok(F.canStand(g.s,r.x,r.z));
 key('Escape');tick(8);assert.equal(JSON.stringify(G.encode(g)),before);
 console.log('Ride, pause, fly, disembark and unchanged run passed for '+steps)
}
journey(0,390,844);journey(9);journey(18);
{
 const {g}=setup(1,1280,720,{staticCamera:false});
 G.perform(g,'site15');G.frame(g,1280,720,g.now+1);
 const ref=JSON.stringify(G.encode(g)),original=g.s;
 G.perform(g,'menu');assert.ok(G.perform(g,'tour'));
 assert.ok(g.trip.home===original&&g.trip.ride.loop&&g.s.win.progress===106);
 assert.equal(g.s.slots[1],3);
 assert.equal(JSON.stringify(G.encode(g)),ref);
 G.key(g,'x');G.key(g,'v');G.perform(g,'goLot0');if(g.trip.map)G.perform(g,'jump');
 assert.equal(A.survey(g),-1);
 G.key(g,'b');assert.equal(A.locate(g.trip),0);assert.equal(g.trip.home,original);
 G.frame(g,360,740,g.now+1.49);
 G.key(g,'y');G.frame(g,360,740,g.now+.23);
 assert.equal(g.trip,null);assert.equal(g.s,original);assert.equal(g.page,null);
 assert.equal(JSON.stringify(G.encode(g)),ref);
 G.key(g,'y');G.key(g,'Escape');
 assert.equal(JSON.stringify(G.encode(g)),ref);
 console.log('Visiting the finished city preserves the original run, stats and selected site')
}

