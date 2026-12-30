'use strict';
// Board by playing the story and by visiting the jukebox. No transport
// programming, memory or reaction is injected into a save.
const E=require('../render/env.cjs'),S=E.Sky,{game:G,carriage:C,roam:A,layout:L}=S;
const assert=require('node:assert/strict');
const shapes=[[320,480],[320,568],[375,667],[390,844],[412,915],[768,1024],[900,900],[640,360],[844,390],[1024,768],[1280,720],[1920,1080]];
let frames=0,checks=0,notes=0;
const key=(g,k)=>assert.ok(G.key(g,k),'key '+k);
for(const [w,h] of shapes){
   const sounds=[],wire={cue:s=>sounds.push(s)};
   const g=G.make(null,wire),{c}=E.init(w,h);
   const draw=()=>{
      G.draw(c,g,w,h,g.now+.217);frames++;
      for(const f of g.hits){
         if(f.disabled||['dismiss','stick','sheet'].includes(f.id)||f.aliasOf)continue;
         const p=L.find(g,f.x+f.w/2,f.y+f.h/2);
         assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=g.l.W+.01&&f.y+f.h<=g.l.H+.01,f.id+' bounds at '+w);
         assert.equal(p?.id,f.id,f.id+' at '+w);checks++
      }
   };
   const tap=k=>{
      draw();const p=g.hits.find(q=>q.id===k);assert.ok(p,k);
      const x=p.x+p.w/2,y=p.y+p.h/2;
      if(g.trip){A.input(g,'down',5,x,y);A.input(g,'up',5,x,y)}
      else{G.down(g,x,y);G.up(g,x,y)}
   };
   G.frame(g,w,h,.1);
   const start=JSON.stringify(G.encode(g)),city=g.s;
   assert.ok(S.club.open(g,true));assert.ok(S.club.jukebox(g));
   if(w%2)key(g,'x');else tap('room.track.train');
   assert.ok(g.trip.home===city);assert.equal(g.overlay,null);
   const r=g.trip,b=r.ride;
   assert.ok(C.inside(b));assert.equal(b.guest,12);assert.equal(r.light,2);
   draw();
   let cam=A.camera(g,g.l.W,g.l.H);
   const o=cam.mates[0],q=cam.proj([o.x,o.y+.078,o.z]);
   assert.ok(q[0]>.16*g.l.W&&q[0]<.65*g.l.W&&q[1]>.29*g.l.H&&q[1]<.71*g.l.H);
   assert.match(S.places.target(g,q[0],q[1]).title,/Echo/);
   A.input(g,'down',5,q[0],q[1]);A.input(g,'up',5,q[0],q[1]);
   assert.equal(b.wave,g.now);assert.match(g.toast.text,/Echo/);
   tap('pauseRide');const still=b.d;assert.ok(b.paused);
   key(g,'2');key(g,'1');key(g,'1');assert.ok(!b.solved);
   for(let i=0;i<4;i++)tap('rail.'+(1+i%2));
   assert.ok(b.solved);assert.equal(sounds.filter(f=>f==='pianoTrain').length,1);
   assert.equal(b.d,still);notes++;
   assert.match(A.description(g),/Encore/);
   tap('rail.view');assert.ok(A.camera(g,w,h).cabin.outside);
   key(g,'p');draw();assert.ok(!A.camera(g,w,h).cabin);
   key(g,'p');draw();assert.ok(C.inside(b)&&b.solved);
   key(g,' ');assert.ok(!b.paused);
   assert.equal(JSON.stringify(G.encode(g)),start);
   key(g,'y');draw();assert.equal(g.overlay.page,'jukebox');assert.ok(g.s===city);
   assert.equal(JSON.stringify(G.encode(g)),start)
}
// Check both track curves with the actual camera matrix. The seated
// rider and passenger stay in their seats, right through the route seam.
for(const steps of [9,18]){
   const {g}=require('./gallery.cjs').setup(steps,1280,720,{staticCamera:false});
   if(g.page==='victory'){assert.ok(G.perform(g,'continue'));G.frame(g,1280,720,g.now+1)}
   A.enter(g);key(g,'x');
   const r=g.trip,b=r.ride;
   assert.equal(b.guest,4);
   for(let k=0;k<3;k++){
      let last=null;
      for(let j=0;j<=(b.loop?1200:610);j++){
         b.d=j/10;A.tick(g,g.now);
         const cam=A.camera(g,1280,720);
         assert.ok(cam.eye.every(Number.isFinite));
         if(C.works(b)&&b.mode>0)assert.ok(!S.flight.blocked(g.s,...cam.eye,.022),'Obstruction '+steps+' '+j+' '+b.mode);
         if(C.inside(b)){
            const p=cam.mates[0],v=cam.proj([p.x,p.y+.078,p.z]);
            if(last)assert.ok(Math.hypot(last[0]-v[0],last[1]-v[1])<4,'Camera discontinuity at '+steps+'/'+j+' '+last+' -> '+v);
            last=v
         }
         frames++
      }
      key(g,'p')
   }
}
const g=G.make();
const advance=t=>{const stop=g.now+t;while(g.now<stop)G.frame(g,1280,720,g.now+1/30)};
advance(.16);key(g,'v');key(g,'1');
for(let i=0;i<3;i++){assert.ok(G.perform(g,'build'));advance(.43)}
key(g,'v');key(g,'1');assert.ok(A.camera(g,1280,720).midnight);key(g,'e');advance(.45);
assert.ok(g.post.marks[0]&&C.inside(g.trip.ride));
assert.equal(g.trip.ride.guest,12);assert.equal(g.post.unread,0);
advance(2.9);assert.equal(g.overlay.screen,'reply');key(g,'Escape');key(g,'r');advance(.42);
const copy=G.make(G.encode(g));G.frame(copy,1280,720,1);A.enter(copy);key(copy,'x');
assert.equal(A.camera(copy,1280,720).midnight,false);
assert.ok(C.inside(copy.trip.ride));assert.equal(copy.trip.ride.guest,12);
assert.ok(S.audio.cues('pianoTrain').every(a=>a[3]==='felt'&&a[2]>1));
const cam=A.camera(copy,346,275),raster=S.street.render(copy.s,cam,copy.now,{},true);
assert.equal(raster.width,346);
console.log('Rail journey OK.',frames,'frames,',checks,'hit checks,',notes,'bell replies. Actual Echo route, save and reboard, plus software rendering.');
