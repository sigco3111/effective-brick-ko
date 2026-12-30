'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,R=S.rules,G=S.game,A=S.roam,F=S.footpaths;
const {setup}=require('./gallery.cjs');
const report={commands:0,ticks:0,taps:0,arrivals:0,overlaps:[]};
const wtest=process.argv.includes('--render');
function checkpoint(g){
  return JSON.stringify([g.s,g.site,g.manual,g.stats,g.v,g.page]);
}
function run(steps,w,h,extra={}){
  const {g}=setup(steps,w,h,{staticCamera:false,...extra});
  const {img,c}=E.init(w,h);const memory={};
  function draw(tag){
    c.clearRect(0,0,w,h);
    G.draw(c,g,w,h,g.now+.001,tag&&wtest?(gt,cam)=>{
      if(!g.trip)return;
      const shot=S.street.render(g.s,cam,g.now,memory,false);
      c.drawImage(shot,0,0);
    }:null);
    if(tag&&wtest)E.png(img,'vision-'+tag);
  }
  const frame=(dt=1/60)=>{G.frame(g,w,h,g.now+dt);report.ticks++};
  function hold(sec,...keys){
     for(const key of keys)assert.ok(G.key(g,key),key);
     for(let t=0;t<sec-1e-5;t+=1/60)frame(Math.min(sec-t,1/60));
     for(const key of keys)A.keyUp(g,key);
  }
  function key(k){assert.ok(G.key(g,k),'Unknown key '+k);report.commands++}
  function op(k){assert.ok(G.perform(g,k),'Unknown control '+k);report.commands++}
  function tap(k){
     draw();
     const hit=g.hits.find(q=>q.id===k);
     assert.ok(hit,k+' control missing');
     const x=hit.x+hit.w*.5,y=hit.y+hit.h*.5;
     const under=S.layout.find(g,x,y);
     assert.equal(k,under.id);
     assert.ok(x>0&&y>0&&x<g.l.W&&y<g.l.H,k+' out of frame');
     if(g.trip){A.input(g,'down',1,x,y);A.input(g,'up',1,x,y)}
     else{G.down(g,x,y);G.up(g,x,y)}
     report.taps++;
  }
  function check(n){
     assert.equal(A.locate(g.trip),n,A.description(g));
     assert.equal(g.trip.at,n);
     assert.ok(F.canStand(g.s,g.trip.x,g.trip.z));
     assert.ok([g.trip.x,g.trip.y,g.trip.z,g.trip.pitch,g.trip.yaw].every(Number.isFinite));
     report.arrivals++;
  }
  return {g,draw,frame,hold,key,op,tap,check}
}
function tour(){
  const {g,draw,frame,hold,key,op,tap,check}=run(0,1280,720);
  let original=checkpoint(g);
  tap('roam');check(30);hold(.5);draw('arrival');
  key('Escape');hold(.21);assert.equal(checkpoint(g),original);
  key('ArrowRight');hold(1.25);
  assert.deepEqual([g.s.deck[0],g.s.budget,g.s.days,g.s.lastSite],[5,7,6,18]);
  original=checkpoint(g);
  tap('roam');check(18);hold(.46);draw('d4');
  const r=g.trip;
  // The landing faces north, so back up to the waterfront and strafe west.
  function go(k,seconds,x,z){
    hold(seconds,k);hold(.35);
    console.log(k,r.x.toFixed(3),r.z.toFixed(3),A.description(g));
    assert.ok(Math.hypot(r.x-x,r.z-z)<.076,k+' off route');
  }
  go('s',.980,10,5);
  go('a',3.980,5,5);
  go('s',4,5,10);
  draw('crossing');assert.ok(r.y>.8);
  go('s',4.11,5,15.15);
  key('0');check(18);
  hold(.43,'arrowright','w');assert.ok(r.yaw<Math.PI-.51);hold(.37);
  hold(.46,'i');assert.ok(r.pitch>.7);hold(.37);
  for(let i=0;i<3;i++){key('t');assert.equal(r.light,(i+1)%3)}
  key('f');hold(.9,'e');assert.ok(r.y>4);key('f');check(A.locate(r));
  key('h');assert.ok(r.guide);tap('recover');assert.ok(!r.guide);
  key('v');assert.ok(r.map);key('ArrowRight');key('Enter');check(22);
  key('0');check(22);
  tap('closeWalk');hold(.15);
  assert.equal(checkpoint(g),original,'Roaming changed the run');
  key('c');hold(1);original=checkpoint(g);tap('roam');hold(.43);key('Escape');hold(.4);assert.equal(checkpoint(g),original);
  console.log('First minute passed');
}
function screen(){
  const {g,draw,frame,hold,key,op,tap,check}=run(1,320,576);
  const before=checkpoint(g);tap('roam');hold(.48);draw('compact');
  const stick=g.hits.find(h=>h.id==='stick'),r=g.trip;
  const u=stick.x+stick.w/2,v=stick.y+stick.h/2;
  A.input(g,'down',11,u,v);A.input(g,'move',11,u,v-69);
  A.input(g,'down',12,295,290);A.input(g,'move',12,348,255);
  hold(.61);assert.ok(r.z<3.4&&r.yaw<Math.PI-.1&&r.pitch>.497);
  A.input(g,'up',11,u,v-69);A.input(g,'up',12,348,255);
  hold(.4);assert.equal(r.touch.size,0);
  let vz=r.vz,vx=r.vx;assert.ok(Math.hypot(vx,vz)<.001);
  tap('walkHelp');draw('compact-help');tap('recover');check(18);
  tap('fly');hold(.46);draw('compact-fly');
  const up=g.hits.find(h=>h.id==='climb'),a=up.x+up.w*.5,b=up.y+up.h*.5;
  A.input(g,'down',3,a,b);hold(1.1);A.input(g,'up',3,a,b);
  assert.ok(r.y>5);
  A.input(g,'down',11,u,v);A.input(g,'move',11,u,v-110);hold(.25);
  A.clear(g);hold(.5);assert.equal(r.vx,0);assert.equal(r.vz,0);
  tap('fly');assert.ok(F.canStand(g.s,r.x,r.z));
  tap('travelHere');draw('compact-map');tap('goLot30');tap('jump');check(30);
  tap('closeWalk');hold(.3);assert.equal(checkpoint(g),before);
  console.log('Two-thumb and recovery tests passed');
}
function destinations(){
  const {g,draw,hold,key,op,tap,check}=run(18,390,844);
  let before=checkpoint(g);tap('roam');check(17);hold(.5);draw('new-generations');
  for(let n=0;n<31;n++){
     op('travel');op('goLot'+n);if(g.trip.map)op('jump');
     check(n);
  }
  for(let i=0;i<4;i++){key('t');assert.equal(g.trip.light,i)}
  key('v');draw('won-map');
  assert.ok(g.trip.map);tap('goLot17');tap('jump');check(17);hold(.42);draw('utopia');
  tap('closeWalk');hold(.3);assert.equal(checkpoint(g),before);
  op('continue');hold(.8);op('book');op('pickCard3');hold(.85);op('site18');hold(.78);op('build');hold(1.5);
  assert.equal(g.s.slots[18],3);assert.ok(R.openCity(g.s));before=checkpoint(g);
  key('r');check(18);assert.ok(A.description(g).includes('Castle Ward'));hold(.48);draw('replaced');
  key('Escape');assert.equal(checkpoint(g),before);
  const other=G.make(G.encode(g));G.frame(other,1100,780,3);G.key(other,'r');
  assert.equal(A.locate(other.trip),18);assert.ok(A.description(other).includes('Castle Ward'));assert.ok(R.openCity(other.s));
  console.log('Utopia and save/load passed');
}
function loss(){
  const {g,draw,hold,key,op,tap,check}=run(0,360,734);
  for(let j=0;j<8;j++){key('ArrowLeft');hold(.51)}
  hold(2);assert.equal(g.page,'lost');const before=checkpoint(g);tap('roam');check(30);key('Escape');assert.equal(checkpoint(g),before);console.log('Loss screen passed');
}
function overlaps(){
 const {g,draw,hold,key}=run(0,390,844);
 key('r');hold(.49);
 const {c}=E.init(1000,900);
 const sizes=[[320,576],[390,844],[640,720],[700,800],[768,860],[810,840],[844,390],[1024,768],[1920,1080],[1366,768]];
 for(const [w,h] of sizes){
   G.draw(c,g,w,h,g.now+.11,null);
   assert.equal(g.hits.length,new Set(g.hits.map(q=>q.id)).size,'Duplicate roam IDs');
   for(let i=0;i<g.hits.length;i++)for(let j=i+1;j<g.hits.length;j++){
      const a=g.hits[i],b=g.hits[j];
      const dx=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),dy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
      if(Math.min(dx,dy)>2)report.overlaps.push([w,h,a.id,b.id,+dx.toFixed(2),+dy.toFixed(2)])
   }
 }
}
tour();screen();destinations();loss();overlaps();
console.log(report);
assert.deepEqual(report.overlaps,[]);
