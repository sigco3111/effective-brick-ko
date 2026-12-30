'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,gondola:K,layout:L}=S;
const assert=require('node:assert/strict');
const n=200,w=1064,h=625,legs=[],native=process.argv.includes('--render')?require('./lights-native.cjs')(w,h,{samples:0}):null;
const sample={hits:0,rays:0,total:0,visible:0,invalid:0,peak:0};
for(const p of R.spots)for(let j of p.neighbors)if(j>p.n)legs.push([p.n,j]);
try{
 for(let stage of [1,3]){
    const g=G.make();g.s=R.showcase();g.s.stage=stage;
    g.s.progress=stage===1?50:100;
    for(let p of R.spots)if(p.core<0)g.s.slots[p.n]=(p.n*7+3)%10;
    const s=g.s;
    s.charter={lines:[[],[]],owner:Array(30).fill(0),retro:Array(30).fill(true),allies:[false,false],strain:[18],shortage:1,goal:stage===3?0:-1};
    let count=0;
    for(let [a,b] of legs){
       const codes=[[a,b],[b,a]];s.charter.lines=codes;
       for(let i=0;i<2;i++){
          const line=K.path(i,codes[i]),start=line.total/2;
          let prev;
          for(let j=0;j<=n;j++){
             const t=j/n*(start-1.673)+1.673,p=K.motion(line,t),lens=[p.x,p.y-.173,p.z];
             if(prev){
                const speed=Math.hypot(...prev.map((x,k)=>x-lens[k]))*n/(start-1.673);
                sample.peak=Math.max(sample.peak,speed)
             }
             prev=lens;
             if(S.flight.blocked(s,...lens,.127)){
                if(sample.hits<6)console.log('Blocked',stage,a,b,i,j,lens);
                sample.hits++
             }
             sample.total++
          }
          const body=K.motion(line,3.6);
          if(!Number.isFinite(body.x)||!Number.isFinite(body.sway))sample.invalid++
       }
       count++
    }
    if(stage===1){
       s.charter.lines=[[16,17,22],[17,18,23]];
       for(let i=0;i<2;i++){
          const t=3.8,p=K.motion(K.path(i,s.charter.lines[i]),t);
          const dir=[-Math.sin(p.yaw+.939),.181,-Math.cos(p.yaw+.939)];
          const start=[p.x-dir[0]*.891,p.y-.187-dir[1]*.891,p.z-dir[2]*.891];
          const cam=S.street.camera(w,h,start,p.yaw+.939+Math.PI,.181,1,1.087);
          const key=i?'B':'A';
          g.now=t;g.trip={};const hit=K.target(g,cam,dir);sample.rays++;
          assert.equal(hit.title,'Ride the '+K.label(i));sample.visible++;
          if(native)E.png(native.draw(s,cam,t),'gondola-'+key)
       }
    }
 }
}finally{native?.dispose()}
console.log('Gondola legs',legs.length,sample);
assert.equal(sample.hits,0);assert.equal(sample.invalid,0);assert(sample.peak<2.69)
