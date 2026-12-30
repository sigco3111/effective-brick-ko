'use strict';
const E=require('../render/env.cjs'),S=E.Sky,assert=require('node:assert/strict'),R=S.rules;
const w=868,h=488,gpu=require('../test/lights-native.cjs')(w,h,{samples:0}),s=R.showcase();
const prep=(eye,light=2,offsetY=0,k=1)=>{
 const [x,y,z]=S.bay.lamp,dx=x-eye[0],dy=y-eye[1],dz=z-eye[2];
 return S.street.camera(w,h,eye,Math.atan2(dx,dz),Math.atan2(dy,Math.hypot(dx,dz))+offsetY,light,k)
};
try{
 let i=0;
 for(const [eye,t,light,offset,k] of [
    [[24.24,1.23,11.62],1.032,2,-.091,1.07],
    [[24.24,1.23,11.62],.19,2,-.091,1.07],
    [[31.7,.4,10.82],1.62,2,-.211,1],
    [[34.1,5.65,14.38],2.17,2,-.051,1.16],
    [[30.47,3.64,11.86],1.44,1,-.087,1.2],
    [[26.21,.51,11.65],1.29,0,-.061,1.22]
 ]){
   const cam=prep(eye,light,offset,k);
   let prev;
   for(const beams of [0,1]){
      gpu.gpu.configure({...S.optics.normal(),sunbeams:beams});
      const img=gpu.draw(s,cam,t);gpu.check();
      const data=Buffer.from(img.data());
      if(beams){
        let total=0,changed=0,hi=0;
        for(let j=0;j<data.length;j+=4){let d=Math.abs(prev[j]-data[j]);total+=d;if(d>4)changed++;hi=Math.max(hi,d)}
        console.log(i,light,total,changed,hi);
        if(light)assert(changed>10);else assert(total<200);
        E.png(img,'wick-'+i++)
      }else prev=data
   }
 }
}finally{gpu.dispose()}
