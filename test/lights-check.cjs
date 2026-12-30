'use strict';
// Real GPU regression tests for map, ground-level rendering and room transitions.
const assert=require('node:assert/strict'),E=require('../render/env.cjs'),S=E.Sky;
const w=1000,h=626,native=require('./lights-native.cjs')(w,h),{gpu}=native;
const g=S.game.make(),s=g.s=S.rules.showcase();
S.game.frame(g,w,h,0);
const stats=gpu.stats;
let now=18;
function run(cam,show,options={}){
 const result=native.draw(s,cam,now+=.051,options);
 if(show)E.png(result,'lights-check-'+show);
 assert(stats.drawCalls>0&&stats.triangles>0&&Number.isFinite(stats.msCpu));
 return {...stats}
}
const aerial=S.scene.camera({x:1,z:3,span:44,yaw:.594,pitch:.622},w,h);
const initial=run(aerial,'city');
assert(initial.traceDraws>0&&initial.shadowDraws>0);
const warm=run(aerial);
assert.equal(warm.traceDraws+warm.shadowDraws,0);
const close=run(S.scene.camera({x:1,z:3,span:13,yaw:.594,pitch:.622},w,h),'close');
assert(close.triangles<warm.triangles);
console.log('Aerial',warm.triangles,'close',close.triangles,'GPU buffers',warm.staticBytes);
for(let q of [2,1,0]){
 gpu.setQuality(q);
 const cam=S.street.camera(w,h,[.92,.21,11.97],Math.PI-.247,.107,q);
 const outer=run(cam,'bay-'+q);assert.equal(outer.traceSteps,[5,9,15][q]);
 assert.equal(outer.traceDraws,0);
 const next=run(cam);assert.equal(next.shadowDraws,0);
 console.log('Quality',q,next.drawCalls,'draws',next.triangles,'triangles')
}
const output=E.createCanvas(1600,1000);
assert(gpu.photo(s,S.scene.camera({x:1,z:3,span:44,yaw:.594,pitch:.622},1600,1000),14,output));
native.check();assert.equal(stats.quality,0);gpu.setQuality(2);
S.roam.enter(g,17);
const base=run(S.roam.camera(g,w,h)).staticBytes;
let total=0;
for(let pass=0;pass<2;pass++)for(let id=0;id<13;id++){
 const n=s.slots.indexOf(id);
 if(n<0)continue;
 S.roam.visit(g,n);assert(S.places.enter(g,n));
 const cam=S.roam.camera(g,w,h);
 const inRoom=run(cam,!pass?'room-'+id:null);
 assert(inRoom.shadowDraws>0);assert.equal(inRoom.traceDraws,0);
 const expected=S.rooms.scene(s,cam.room).parts.reduce((a,v)=>a+v.data.length/10*48,0);
 assert.equal(inRoom.staticBytes,base+expected);
 g.trip.room.active=true;
 const after=run(S.roam.camera(g,w,h),pass?'active-'+id:null);
 assert.equal(after.traceDraws+after.shadowDraws,0);assert.equal(inRoom.staticBytes,after.staticBytes);
 S.places.exit(g);total++
}
const leaving=run(aerial);
assert.equal(leaving.traceDraws,0);assert.equal(leaving.staticBytes,base);
console.log('Room transitions',total,'retained room bytes',leaving.staticBytes-base);
native.dispose();assert.equal(stats.staticBytes,0);console.log('OK');
