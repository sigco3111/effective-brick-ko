'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,roam:A,rules:R,places:P}=S;
const assert=require('node:assert/strict');
const render=process.argv.includes('--render');
const w=1280,h=720,native=render?require('./lights-native.cjs')(w,h,{samples:0}):null;
native?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
const g=G.make();G.frame(g,w,h,1);
let picks=0,largest=0,parts=0,actors=0;
const full=R.showcase();
for(let p of R.spots)if(p.core<0)full.slots[p.n]=[0,1,2,3,4,5,6,7,8,9][(9*p.n+3)%10];
const boards=[R.fresh(R.SEED,2),R.showcase(),full];
try{
 for(const [j,s] of boards.entries()){
    g.s=s;A.enter(g,17);P.enter(g,17);
    const r=g.trip,top=S.rooms.scene(s,r.room);
    const mesh=top.parts[0].data;
    largest=Math.max(largest,mesh.length/10);
    assert.equal(mesh.length%10,0);assert(mesh.every(Number.isFinite));
    assert(mesh.length>98000);
    const shot=(name,t=3.16)=>{
       const cam=A.camera(g,w,h);
       if(native){E.png(native.draw(s,cam,t),'model-'+j+'-'+name);native.check()}
    }
    shot('entrance');
    for(const a of [false,true]){
       r.room.active=a;
       const p=S.rooms.dynamic(s,r.room,5.23);
       assert(p.every(Number.isFinite));assert(p.length>=5000&&p.length<193000,p.length);
       parts+=p.length/10
    }
    r.room.active=false;
    Object.assign(r,{x:0,y:2.013,z:4.193,yaw:Math.PI,pitch:-.334,zoom:.959});
    shot('bayfront');
    for(let i=0;i<4;i++){
       const cam=A.camera(g,g.l.W,g.l.H),[x,y]=cam.proj([0,.704+i*.032,20*.094-.637]);
       const hit=P.target(g,x,y);if(hit?.title?.startsWith('C5'))actors++
    }
    Object.assign(r,{x:-.877,y:1.638,z:3.174,yaw:Math.PI-.1,pitch:-.301,zoom:1.718});
    shot('close');
    Object.assign(r,{x:3.23,y:2.631,z:2.27,yaw:Math.PI+.796,pitch:-.447,zoom:1.102});
    shot('angle');r.room.active=true;shot('active');r.room.active=false;
    // Look vertically through each pin. This also detects city geometry
    // accidentally left in exterior coordinates inside the room.
    for(const p of R.spots){
       if(p.n===17)continue;
       const x=p.x*.094,z=p.z*.094-.637;
       Object.assign(r,{x,y:4.3,z:z+.016,yaw:Math.PI,pitch:-1.518,zoom:1});
       const cam=A.camera(g,g.l.W,g.l.H),[u,v]=cam.proj([x,.675,z]);
       const hit=P.target(g,u,v);
       assert(hit?.title?.startsWith(p.name),[p.name,j,hit?.title]);picks++
    }
    P.exit(g);A.leave(g)
 }
 assert(largest<160000,largest);assert(actors>5,actors);
 console.log({picks,largest,parts,actors})
}finally{native?.dispose()}
