'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,{game:G,roam:A,duet:D,mesh:M}=S;
const keys='12345678',sounds=[],tiles=S.rules.showcase().slots;
const w=1280,h=720,n=tiles.indexOf(12);
let g=G.make(null,{cue:s=>sounds.push(s)}),cases=0,positions=0,hits=0;
function frame(t){G.frame(g,w,h,g.now+t)}
function key(k){assert.ok(G.key(g,k),'key '+k)}
frame(.25);A.enter(g,n);assert.ok(S.places.enter(g,n));key('z');
const d=g.trip.duet;
assert.ok(d&&g.trip.room.id===12);
const before=G.encode(g);
const pitch=m=>36+12*Math.floor(m/7)+[0,2,4,5,7,9,11][m%7];
const c=Math.cos(-.217),s=Math.sin(-.217);
for(const first of keys)for(const second of keys)for(const third of keys)for(const last of keys){
   const seq=first+second+third+last;
   const score=S.audio.cues('pianoDuet'+seq);
   const calls=score.filter(a=>a[5]>0);
   assert.equal(calls.length,4);assert.equal(score.length,8);
   assert.ok(score.every(([time,key,d,voice,vol])=>time>=0&&time<1.81&&key>=36&&key<=72&&d>1&&voice==='felt'&&vol>0&&vol<.21));
   d.start=g.now;d.phrase=seq;
   for(let i=0;i<4;i++){
      const [off,m]=calls[i],t=d.start+off+.044,pose=D.pose(d,t);
      assert.equal(pose.live,i);
      assert.equal(pose.high,+seq[i]+13);
      assert.equal(pitch(pose.high),m);
      if(i!==1)assert.equal(pitch(pose.low),score.filter(a=>a[5]<0)[i>0?i-1:i][1]);
      else assert.equal(pose.low,-1);
      assert.ok(Math.abs(pose.hi-pose.high)<.001);
      if(cases%13===1||cases<17||cases>4078){
         g.now=t;
         const cam=A.camera(g,w,h),o=cam.mates[0],bones=S.dotModel.bones(o,t);
         assert.equal(cam.room.high,pose.high);assert.equal(cam.room.low,pose.low);
         for(const hand of [0,1]){
            const u=hand?1:-1;
            const local=[u*.824,.583,.203];
            const palm=M.pos(bones[hand+10],...local);
            const sleeve=M.pos(bones[hand+4],...local);
            assert.ok(Math.hypot(...sleeve.map((v,i)=>v-palm[i]))<1e-5,'hand separated from sleeve');
            const x=palm[0]*c-(palm[2]+.782)*s,z=palm[0]*s+(palm[2]+.782)*c;
            const at=hand?pose.lo:pose.hi;
            assert.ok(Math.abs(x-(at-17)*.098)<.003);
            assert.ok(z>.691&&z<.84,'missed the white keys');
            assert.ok(palm[1]<(hand&&i===1?1.32:1.218)&&palm[1]>1.184,'wrist height');
            positions++
         }
         for(const mat of bones)assert.ok(mat.every(Number.isFinite));
         g.now=d.start
      }
   }
   cases++
}
d.phrase='';d.start=-25;
for(const k of '5316'){frame(.29);key(k)}
assert.equal(d.phrase,'5316');assert.equal(sounds.at(-1),'pianoAnswer5316');
assert.deepEqual(G.encode(g),before,'Only Keep tune should write a memory');
key('s');assert.equal(g.tune,'5316');frame(2.45);
key('Backspace');assert.equal(d.phrase,'');key('r');assert.equal(d.phrase,'5316');
key('Escape');assert.equal(g.trip.duet,null);assert.equal(g.trip.room.id,12);
const saved=G.encode(g),exported=S.vault.archive(g);
assert.equal(S.vault.read(exported).tune,'5316');
for(const tune of [null,'','123','9817','12122',1234,{},['4','7','7','6'],'1234junk'])assert.equal(G.make({...saved,tune}).tune,'');
assert.deepEqual(saved.run,before.run);
g=G.make(saved,{cue:s=>sounds.push(s)});frame(.31);
G.start(g,5791,2);frame(.51);assert.equal(g.tune,'5316');
const ordinary=G.make({run:S.rules.save(require('./gallery.cjs').setup(9,w,h).g.s),tune:g.tune});
G.frame(ordinary,w,h,1);A.enter(ordinary);assert.ok(G.key(ordinary,'x'));
assert.equal(ordinary.trip.ride.guest,12,'Echo boards a new Metro for a saved tune even before her first postcard');
const base=G.encode(g);
assert.ok(G.perform(g,'tour'));assert.ok(S.carriage.lastTrain(g));
const ride=g.trip.ride;
for(const k of '1212'){frame(.29);key(k)}
assert.equal(sounds.at(-1),'pianoAnswer5316');
assert.match(g.toast.text,/our tune/);
key('z');frame(.23);assert.ok(g.trip.duet);assert.equal(g.trip.duet.phrase,'5316');
const stop=ride.d;
const sizes=[[320,480],[375,667],[390,844],[412,915],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]];
for(const [width,height] of sizes){
   const {c}=E.init(width,height);
   const draw=(dt=.131)=>{
      G.draw(c,g,width,height,g.now+dt);
      for(const p of g.hits){
         assert.ok(p.x>=0&&p.y>=0&&p.x+p.w<g.l.W+.01&&p.y+p.h<g.l.H+.01,p.id+' bounds');
         assert.equal(S.layout.find(g,p.x+p.w/2,p.y+p.h/2).id,p.id);hits++
      }
   };
   const coords=id=>{const p=g.hits.find(v=>v.id===id);assert.ok(p&&!p.disabled,id);return [p.x+p.w*.5,p.y+p.h*.5]};
   const tap=id=>{const x=coords(id);A.input(g,'down',1,...x);A.input(g,'up',1,...x);draw()};
   draw(2.63);
   tap('duet.clear');
   for(const k of '6675')tap('duet.'+k);
   assert.equal(g.trip.duet.phrase,'6675');
   assert.equal(g.tune,'5316');
   draw(2.63);tap('duet.again');draw(2.61);
   tap('duet.clear');
   for(const k of '1234')A.input(g,k==='1'?'down':'move',3,...coords('duet.'+k));
   A.input(g,'up',3,...coords('duet.4'));
   assert.equal(g.trip.duet.phrase,'1234');
   assert.equal(g.trip.touch.size,0);
   assert.equal(ride.d,stop)
}
assert.equal(g.trip.ride,ride);
key('m');assert.ok(g.mute);const z=sounds.length;
key('Escape');for(const k of '1212')key(k);
assert.equal(sounds.length,z,'Muted train must stay quiet');
key('m');key('y');frame(.44);
assert.deepEqual(G.encode(g),base,'Duet preview cannot replace a city');
console.log('Echo duet.',cases,'four-note phrases,',positions,'wrist targets,',hits,'controls. Recall, street, tour, new city, save, restore and mute passed.');
