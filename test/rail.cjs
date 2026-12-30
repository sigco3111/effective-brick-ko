'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam;
const assert=require('node:assert/strict');
const w=900,h=540,N=S.network;
let last=N.railAt(true,0),error=0,min=2,max=0;
for(let i=1;i<=12000;i++){
    const p=N.railAt(true,i/100),angle=p.a-last.a;
    const d=Math.hypot(p.x-last.x,p.z-last.z);
    min=Math.min(min,d);max=Math.max(max,d);
    assert(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<.0101);
    const dot=(p.x-last.x)*Math.sin(last.a)+(p.z-last.z)*Math.cos(last.a);
    error=Math.max(error,Math.abs(1-dot/d));last=p
}
assert(error<.0001);
assert(max-min<.00001);console.log('Continuous loop, step',min,max,'alignment error',error);
if(process.argv.includes('--render')){
 const native=require('./lights-native.cjs')(w,h,{samples:0});
 const g=G.make();
 G.frame(g,w,h,3.4);
 const draw=(tag,eye,aim,t)=>{
    const d=eye.map((v,j)=>aim[j]-v);
    const cam=S.street.camera(w,h,eye,Math.atan2(d[0],d[2]),Math.atan2(d[1],Math.hypot(d[0],d[2])),0,1.114);
    E.png(native.draw(g.s,cam,t),'track-'+tag);native.check()
 };
 try{
    g.s.levels[4]=1;
    draw('train',[.92,1.684,-4.118],[0,1.31,-5],22/N.railSpeed(false));
    draw('corner',[5.175,.152,-4.256],[5.415,.296,-5],8.71);
    draw('traffic',[4.209,.19,-5.422],[5.525,.109,-5.112],19.83);
    g.s=R.showcase();
    draw('station',[11.5,5.64,-12.774],[14.65,4.672,-14.82],19.808/N.railSpeed(true));
    draw('sky',[15.841,5.006,-19.474],[15,4.7,-15],18.947/N.railSpeed(true));
 }finally{native.dispose()}
}
