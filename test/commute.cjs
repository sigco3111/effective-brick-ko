'use strict';
const assert=require('node:assert/strict'),E=require('../render/env.cjs'),S=E.Sky;
const {game:G,roam:A,layout:L,charter:C,commute:T,rules:R,footpaths:F}=S;
const {play}=require('./charter.cjs'),render=process.argv.includes('--render');
let probes=0,streets=0,lines=0,bicycle=0,taps=0,frames=0,body=0;
function sample(s,e){
   const path=T.street(e);
   for(let i=0;i<=Math.ceil(path.duration*60);i++){
      const p=T.rider(s,{path},Math.min(i/60,path.duration));probes++;
      assert(F.canStand(s,p.x,p.z),[s.phase,e.a,e.via,e.b,i,p.x,p.z]);
      assert([p.x,p.y,p.z,p.heading,p.d,p.slope].every(Number.isFinite));
      assert(p.d>=0&&p.d<=path.total+.001)
   }
   streets++
}
function exercise(s){
   const world={owner:new Array(30).fill(0),lines:[[],[]]};
   for(const a of R.spots)for(const b of R.spots){
      if(a===b||a.core>=0||b.core>=0)continue;
      const e=C.commuter(world,a.n,b.n);
      if(e)sample(s,{a:a.n,b:b.n,via:e.via})
   }
}
const last=play(R.SEED,0,true,true).c;assert(C.free(last));
for(let i=0;i<30;i++)if(R.spots[i].core<0)assert(C.act(last,'build',i,i%10));
for(let i=0;i<30;i++)if(last.zones[i])assert(C.act(last,'zone',i,0));
const f=R.fresh(R.SEED,2);for(const p of R.spots)if(p.core<0)f.slots[p.n]=p.n%10;
exercise(f);exercise(C.city(last));
const itinerary=[[5,6,7,8,9],[18,23,28,27,26,25]];
for(const [j,p] of itinerary.entries()){
   assert(C.act(last,'line',j,C.encodeLine(p)));
   for(let a of p)for(let b of p)if(a!==b){
      const path=T.cable(last,{a,b,line:j});let previous=-1;
      for(let i=0;i<=192;i++){
         const pose=T.passenger({path,t:path.duration*i/192});
         assert(pose.d>=previous-.00001&&pose.d<=path.total+.00001,[a,b,i,pose.d,previous,path.total]);
         previous=pose.d;
         if(i===0)assert.equal(pose.station,a);
         if(i===192)assert.equal(pose.station,b)
      }
      lines++
   }
}
assert(C.act(last,'line',1,C.encodeLine([15,20])));
for(const [n,id] of [[5,1],[9,2],[18,1],[23,3],[0,2],[1,1]])assert(C.act(last,'zone',n,id));
const payload=C.save(last),board=C.load(payload);assert(board);
const work=T.entries(C.city(board));assert(work.some(e=>e.link.line===0)&&work.some(e=>e.link.a===18&&e.link.b===23));
for(let n=0;n<257;n++){
   const o={id:n%15,seed:54,scale:.058,x:.4,y:.029,z:1.22,yaw:n*.17,ground:.003,slope:.11*Math.cos(n*.1),bike:S.bicycle.motion(n*.019,(n-128)*.003)};
   const bones=S.dotModel.bones(o,n/60);
   for(const m of bones)assert(m.every(Number.isFinite));
   for(let j=0;j<2;j++){
      const q=S.mesh.pos(bones[8+j],j?.237:-.237,.147,.021);
      const pedal=S.bicycle.pedal(o.bike.angle,j);
      const real=S.mesh.matrix(o.x,o.ground,o.z,o.yaw,1,0,-o.slope);
      const target=S.mesh.pos(real,...pedal);
      if(!(j&&[0,6,10].includes(o.id))){
         const sign=j?1:-1;
         const u=S.mesh.unit([sign*(.824-.546),.583-.778,.203-.034]);
         const palm=S.mesh.pos(bones[10+j],...[sign*.824,.583,.203].map((v,k)=>v+.119*u[k]));
         const bar=S.mesh.pos(real,...S.bicycle.bar(o.bike.steer,j));
         assert(Math.hypot(...palm.map((v,k)=>v-bar[k]))<1e-7)
      }
      assert(Math.abs(Math.hypot(...q.map((v,i)=>v-target[i]))-.0099)<.00033)
   }
   const m=new S.mesh.Mesh();S.bicycle.draw(m,o);
   assert(m.data.every(Number.isFinite));body=Math.max(body,m.data.length/10);bicycle++
}
assert(body<1700);
console.log('Road surfaces, pedals and passenger motion passed',{streets,probes,lines,bicycle,body});
if(!process.argv.includes('--paths'))for(const [w,h] of [[1280,720],[390,844],[333,559],[412,710],[950,580],[1800,1020],[788,932]]){
   const {img,c}=E.init(w,h),gpu=render&&(w===1280||w===390)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   let t=1,g=G.make({charter:payload,charterOn:true,charterSite:18});
   const draw=(tag,dt=.06)=>{
      G.draw(c,g,w,h,t+=dt,(_,cam,motion)=>{if(gpu&&tag)c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h)});
      if(tag&&gpu){E.png(img,'commute-'+w+'-'+tag);gpu.check()}
      for(const h of g.hits)if(h.id.startsWith('job.')||h.id.startsWith('cc.zone')||h.id==='bike'){
         assert(h.x>=0&&h.y>=0&&h.x+h.w<=g.l.W+.12&&h.y+h.h<=g.l.H+.12,[w,h.id]);
         assert.equal(L.find(g,h.x+h.w/2,h.y+h.h/2)?.id,h.id)
      }
   };
   function tap(id){
      const b=g.hits.find(q=>q.id===id&&!q.disabled);assert(b,id);
      const x=b.x+b.w*.5,y=b.y+b.h*.5;
      if(g.trip){A.input(g,'down',78,x,y);A.input(g,'up',78,x,y)}
      else{G.down(g,x,y);G.up(g,x,y)}
      taps++
   }
   const advance=(n,dt=1/30)=>{
      while(n-->0){
         G.frame(g,w,h,t+=dt);frames++;
         if(g.trip)assert(g.cam.eye.every(Number.isFinite));
         if(g.trip?.commute?.rail===false)assert(F.canStand(g.s,g.trip.x,g.trip.z))
      }
   };
   const key=k=>assert(G.key(g,k),k),up=k=>A.keyUp(g,k);
   try{
      draw();const old=G.encode(g);
      key('d');draw('menu');tap('cc.zoneRoute');assert(!g.trip.commute.rail);
      const v=g.trip.commute;
      advance(37);draw('departure');
      tap('job.play');const hold=v.t;advance(16);assert.equal(hold,v.t);
      key(' ');advance(235);draw('bridge');
      const x=g.l.W*.54,y=g.l.H*.47;A.input(g,'down',42,x,y);A.input(g,'move',42,x-137,y+20);A.input(g,'up',42,x-137,y+20);
      advance(92);draw('side');
      key('s');assert.equal(v.rate,2);advance(367);assert(v.done);
      draw('arrive');tap('job.play');assert(g.trip.commute!==v);tap('job.next');advance(9);
      key('Escape');draw(null,.285);assert.equal(g.council.page,'zones');assert.deepEqual(G.encode(g),old);
      tap('cc.zoneLot.5');draw('rail-menu');key('c');assert(g.trip.commute.rail);
      advance(49);draw('start');advance(73);draw('mid');advance(94);draw('stop');
      key('t');key(' ');draw('night');tap('job.explore');assert(!g.trip.commute);assert(!g.trip.ride);
      key('r');draw(null,.3);assert.deepEqual(G.encode(g),old);
      g=G.make();g.s=R.showcase();G.frame(g,w,h,t);
      A.enter(g,30);key('h');draw('help');tap('bike');assert(g.settings.follow&&g.settings.bike);
      assert.equal(G.make(G.encode(g)).settings.bike,1);
      const r=g.trip;r.light=0;r.pitch=.084;advance(31);draw('bike');
      assert(g.cam.avatar?.bike);
      assert.match(A.description(g),/^Cycling /);
      key('w');advance(29);up('w');draw('cycle');
      advance(11);r.yaw+=Math.PI*.728;draw('profile');
      key(' ');advance(14);draw('hello');key('u');assert(g.overlay.base.avatar.bike);key('Escape');
      key('9');advance(28);assert(!g.settings.bike&&g.settings.follow);assert(!g.cam.avatar?.bike);
      assert.match(A.description(g),/^On foot /);
      key('p');assert(!g.settings.follow)
   }finally{gpu?.dispose();global.gc?.()}
}
console.log('Ride to work, paused view, access, street camera and save checks passed',{taps,frames});
