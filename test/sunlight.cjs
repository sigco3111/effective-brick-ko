'use strict';
// Same camera, same clock, same city. The image difference comes only from
// the sun volume, including at a silhouette seen from the opposite bank.
const E=require('../render/env.cjs'),S=E.Sky,assert=require('node:assert/strict');
const w=874,h=492,gl=require('./lights-native.cjs')(w,h,{samples:0}),gpu=gl.gpu;
const board=S.rules.showcase();
const samples=[
   [[4.56,.156,4.71],2.69,.089,1],
   [[21.64,.231,-4.79],-1.057,.187,1],
   [[6.358,.221,-4.87],-.94,.184,1],
   [[14.754,.234,-11.482],-.778,.207,1],
   [[-3.843,.172,4.683],-.954,.165,1],
   [[5.422,.67,15.02],-1.26,.257,2],
   [[5.398,.16,12.58],1.69,.467,0],
   [[3.2,8.32,8.5],Math.PI,-.29,1]
];
function read(cam,tag,level,cfg){
   gpu.setQuality(level);gpu.configure({...S.optics.presets[2],aa:1,adaptive:1,...cfg});
   const img=gl.draw(board,cam,10.038);gl.check();
   assert(gpu.stats.post);
   if(tag&&process.argv.includes('--render'))E.png(img,'shafts-'+tag);
   return img.getContext('2d').getImageData(0,0,w,h).data
}
let mean=0,peak=0;
try{
   for(const [i,[eye,yaw,pitch,phase]] of samples.entries()){
      const cam=S.street.camera(w,h,eye,yaw,pitch,phase);
      const a=read(cam,i+'-off',2,{sunbeams:1,bloom:i%3});
      assert.equal(gpu.stats.airSamples,0);
      const b=read(cam,i+'-on',2,{sunbeams:2,bloom:i%3});
      assert.equal(gpu.stats.airSamples,24);
      let d=0,mx=0;
      for(let j=0;j<b.length;j+=4){
         const k=Math.abs(b[j]-a[j]);d+=k;mx=Math.max(mx,k)
      }
      d*=4/b.length;
      assert(d<33&&mx<135,[i,d,mx]);mean+=d;peak=Math.max(peak,mx);
      console.log(i,d.toFixed(3),mx);
      if(i===0){
         read(cam,null,0,{sunbeams:2});assert.equal(gpu.stats.airSamples,0);
         read(cam,null,2,{sunbeams:2,shadows:0,bloom:0});assert.equal(gpu.stats.airSamples,0)
      }
   }
   assert(mean>4&&peak>8);
   const city=S.scene.camera({x:3,z:1,pitch:.89,yaw:.65,span:43},w,h);
   read(city,null,2,{sunbeams:2});assert.equal(gpu.stats.airSamples,0);
   console.log('All volumes verified. Mean change '+(mean/samples.length).toFixed(2)+' on a 255 level scale.')
}finally{gl.dispose()}
