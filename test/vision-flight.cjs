'use strict';
// Validate camera exits around solid landmarks and orientation changes.
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam;
const assert=require('node:assert/strict');
const {setup}=require('./gallery.cjs');
const {g}=setup(1,1280,720,{staticCamera:false});
let w=1280,h=720;
function hold(sec,...keys){
  for(const key of keys)G.key(g,key);
  for(let t=0;t<sec;t+=1/60)G.frame(g,w,h,g.now+1/60);
  for(const key of keys)A.keyUp(g,key);
}
G.key(g,'r');G.key(g,'f');hold(1);hold(.427,'a');hold(.35);hold(1.203,'w');hold(.36);
const r=g.trip;
const cam=S.roam.camera(g,720,405);
console.log('Flight',cam.eye,cam.yaw,cam.pitch,A.description(g));
assert.ok(r.z>=1.88||r.y>2.32,'Entering D4 office walls instead of flying above');
if(process.argv.includes('--render')){
  const img=S.street.render(g.s,cam,g.now);E.png(img,'vision-finance-flight');
}
hold(1.77,'e');hold(1.22,'w');hold(.35);
console.log('Roof clearance',r.x,r.y,r.z);
assert.ok(r.y>6&&r.z<1);
if(process.argv.includes('--render')){
  const img=S.street.render(g.s,S.roam.camera(g,720,405),g.now);E.png(img,'vision-finance-above');
}
G.key(g,'f');
console.log('Landing',r.x,r.z,A.description(g),S.footpaths.canStand(g.s,r.x,r.z));
assert.ok(S.footpaths.canStand(g.s,r.x,r.z));
G.key(g,'0');hold(.3);
w=320;h=576;
G.frame(g,w,h,g.now+.1);G.key(g,'Escape');hold(.2);
const p=S.rules.spots[g.site];
const xy=g.cam.proj([p.x,0,p.z]);
console.log('Portrait after leaving at',xy[0],xy[1],'viewport',g.l.W,g.l.top,g.l.cardY-65);
G.key(g,'0');hold(1);
console.log('Correct position via Focus',g.cam.proj([p.x,0,p.z]));
