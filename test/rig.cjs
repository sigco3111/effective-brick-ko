'use strict';
const E=require('../render/env.cjs'),{dotModel:M,mesh}=E.Sky;
const assert=require('node:assert/strict');
const check=(a,b)=>{const d=Math.hypot(...a.map((x,j)=>x-b[j]));assert(d<1e-6,d+' metres')};
const ext={gait:0,stance:0,wrists:0,maxSpeed:0};
const samples=200;
for(const {id} of M.cast.concat({id:14})){
   const parts=new Set();
   const model=M.build(id,3);
   for(let i=0;i<model.length;i+=10)parts.add(model[i+3]);
   for(const k of [1,2,3,4,5,6,7,8,9,10,11,13,14])assert(parts.has(k),id+' : '+k);
   let last=[];
   const stride=1.02+(id*.017)% .13;
   for(let i=0;i<samples*2+1;i++){
      const phase=i/samples;
      const actor={id,x:0,y:0,z:phase*stride,yaw:0,scale:1,seed:15+id,stride,walk:1,phase:phase%1,look:.9,wave:.7,since:phase};
      const pose=M.bones(actor,phase);
      assert.equal(pose.length,15);
      for(const p of pose)assert(p.every(Number.isFinite));
      for(let j=0;j<2;j++){
         const sign=j?1:-1,x=sign*.237,carry=j&&[0,6,10].includes(id);
         const joint=carry?[sign*.801,.682,.327]:[sign*.824,.583,.203];
         const wrist=k=>mesh.pos(pose[k+j],...joint);
         const knee=k=>mesh.pos(pose[k+j],x,.287,.016);
         const ankle=k=>mesh.pos(pose[k+j],x,.147,.021);
         check(wrist(4),wrist(10));check(knee(6),knee(13));check(ankle(13),ankle(8));ext.wrists++;
         const pos=ankle(8),u=phase+j*.5,q=u%1;
         if(q<=.529){
            check(pos,[x,.147,.021+(Math.floor(u)-j*.5+.2645)*stride]);ext.stance++
         }
         if(last[j])ext.maxSpeed=Math.max(ext.maxSpeed,Math.hypot(...pos.map((x,k)=>x-last[j][k]))*samples);
         last[j]=pos;
         const tip=mesh.pos(pose[8+j],x,.004,.296);
         const heel=mesh.pos(pose[8+j],x,.004,-.158);
         assert(Math.min(tip[1],heel[1])>=-.001);
         ext.gait++
      }
   }
}
assert(ext.maxSpeed<4.1);
console.log(ext);
