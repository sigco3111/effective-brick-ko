'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,roam:A,footpaths:F,hedge:M,trail:T,rules:R}=S;
const assert=require('node:assert/strict'),os=require('node:os');
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL);
const output=process.argv.includes('--render'),s=R.showcase();
let samples=0,frames=0,actions=0,motions=0;
const world=id=>{const [x,z]=M.cell(id);return [M.park.x+x,M.park.z+z]};
for(let i=0;i<M.N*M.N;i++){
   const [x,z]=world(i);
   assert.equal(M.locate(x,z),i);assert(M.path(M.source,i).length);
   assert(F.canStand(s,x,z),'standing '+i);
   for(const j of M.neighbors(i)){
      const [u,v]=world(j);assert(M.neighbors(j).includes(i));
      for(let k=0;k<101;k++){
         assert(F.canStand(s,x+(u-x)*k/100,z+(v-z)*k/100),'link '+i+' to '+j+' at '+k);samples++
      }
   }
}
for(let [x,z,n,a] of M.walls){
    const u=a?0:M.D,v=a?M.D:0;
    for(let i=0;i<n;i++){
       assert(!F.canStand(s,x+M.park.x+u*(i-(n-1)*.5),z+M.park.z+v*(i-(n-1)*.5)));
       samples++
    }
}
for(let p of R.spots){
   const d=S.world.district(-1,p.n,true);
   assert(d.data.every(Number.isFinite));
   for(let i=0;i<d.data.length;i+=10)for(let k=0;k<3;k++){
      assert.ok(Math.abs(d.data[i+3*k]-p.x)<4.65&&Math.abs(d.data[i+3*k+2]-p.z)<4.65,'lot '+p.n+' at '+i)
   }
}
for(const [w,h] of [[1280,724],[390,844],[360,636],[821,886],[960,490],[320,490],[1700,709]]){
   const render=output&&(w===1280||w===390);
   const gpu=render?require('./lights-native.cjs')(w,h):null;
   const {img,c}=E.init(w,h);
   const notes=[];
   const g=G.make(null,{cue:id=>{if(id.startsWith('key'))notes.push(id)}});
   let t=1;
   const draw=(tag,dt=.015)=>{
      t+=dt;frames++;
      G.draw(c,g,w,h,t,tag&&gpu?(b,cam,m)=>{c.drawImage(gpu.draw(b.s,cam,t,m),0,0,w,h);gpu.check()}:()=>{});
      if(tag&&gpu)E.png(img,'parks-'+w+'-'+tag);
      for(const a of g.hits)if(!['sheet','dismiss'].includes(a.id))assert(a.x>=-.01&&a.y>=-.01&&a.x+a.w<=g.l.W+.01&&a.y+a.h<=g.l.H+.01,[w,h,a.id])
   };
   const tap=(id)=>{
      draw();const b=g.hits.find(e=>e.id===id&&!e.disabled);
      assert(b,[w,h,id]);const x=b.x+b.w/2,y=b.y+b.h/2;assert.equal(L.find(g,x,y)?.id,id);
      A.input(g,'down',75,x,y);A.input(g,'up',75,x,y);actions++
   };
   try{
      draw();const old=G.encode(g).run;
      G.perform(g,'tour');draw();
      A.visit(g,19);draw('stage');assert.equal(S.parklife.place(g),19);
      const camera=A.camera(g,g.l.W,g.l.H),pad=camera.proj([20,.046,3.39]);
      assert(S.places.pick(g,pad[0],pad[1]));assert.equal(notes.pop(),'key48');
      assert(G.key(g,'w'));
      for(let i=0;i<175;i++)G.frame(g,w,h,t+=1/60);
      A.keyUp(g,'w');draw('play');
      assert.deepEqual(notes.slice(0,8),['key48','key51','key53','key55','key58','key60','key63','key65']);
      for(let i=1;i<=8;i++)assert(G.key(g,String(i)));
      draw('echo');
      if(!g.trip.map)A.toggle(g,'travel');
      tap('goLot28');draw('map');tap('maze');draw('start');
      const r=g.trip,p=r.hedge;assert(p);
      assert.equal(p.time,0);assert.deepEqual(T.advice(p),[76,67,58]);
      tap('mazeHelp');assert.equal(p.cost,5);
      G.key(g,'h');assert.equal(p.cost,5);draw('help');
      const still=w%3===0;g.still=still;
      const step=(i)=>{
         const [x,z]=world(i);
         assert(G.key(g,'w'));
         for(let k=0;k<180;k++){
            const dx=x-r.x,dz=z-r.z;
            if(Math.hypot(dx,dz)<.083||r.hedge.done)break;
            r.yaw=Math.atan2(dx,dz);G.frame(g,w,h,t+=1/60);motions++;
            assert(k<179,[i,r.x,r.z,x,z]);assert(F.canStand(s,r.x,r.z))
         }
         A.keyUp(g,'w');
         for(let k=0;k<8;k++)G.frame(g,w,h,t+=1/60)
      };
      for(let round=0;round<4;round++){
         const path=T.advice(p);
         assert(path.length>0);
         for(let i of path.slice(1)){step(i);if(p.done)break}
         draw('step'+round);
         if(p.done)break
      }
      assert(p.done);assert.equal(p.found,7);assert.equal(g.notebook.mazeBest,p.score);
      draw('finished');assert.deepEqual(G.encode(g).run,old);
      tap('mazeAgain');draw('restart');tap('mazeExit');draw('street');assert(!r.hedge);
      assert(G.key(g,'z'));draw();assert(r.hedge);
      assert(G.key(g,'Escape'));assert(!r.hedge);G.key(g,'y');
      assert(!g.trip);assert.deepEqual(G.encode(g).run,old);
      const f=G.make(G.encode(g));assert.equal(f.notebook.mazeWins,1);
      if(render&&w===1280){
        const p=R.showcase(),list=[15,19,24,20,21,26,28];
        for(let n of list){
           const a=R.spots[n],u={x:a.x,y:.71,z:a.z,ax:.5,ay:.5,yaw:.473,pitch:.611,span:16.744};
           const cam=S.scene.camera(u,w,h);
           E.png(gpu.draw(p,cam,10),'park-'+n);gpu.check();
           const pose=F.spawn(p,n),eye=[pose.x,F.ground(p,pose.x,pose.z)+.122,pose.z];
           const lens=S.street.camera(w,h,eye,pose.yaw,pose.pitch,1,1);
           E.png(gpu.draw(p,lens,4.77),'park-foot-'+n);gpu.check()
        }
      }
   }finally{gpu?.dispose();global.gc?.()}
}
console.log('All seven garden typologies,',samples,'collision samples,',motions,'real walking steps,',frames,'frames and',actions,'taps. Seven full hedge runs and local scores verified.');
