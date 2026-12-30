'use strict';
Sky.canvas=(w,h)=>new OffscreenCanvas(w,h);
const streetCache={};
self.onmessage=({data})=>{
 const {id,q}=data;
 try{
   if(q.type==='plates'){
     const image=Sky.surveyor.engrave().transferToImageBitmap();
     self.postMessage({id,image},[image]);return
   }
   if(q.type==='sketch'){
     const image=Sky.pencil.take(q.id).transferToImageBitmap();
     self.postMessage({id,image},[image]);return
   }
   if(q.type==='outfit'){
     const mesh=Sky.dotModel.transfer(q.id,q.level);
     self.postMessage({id,mesh},[mesh.buffer]);return
   }
   if(q.type==='walk'){
     const cam=Sky.street.camera(q.w,q.h,q.eye,q.yaw,q.pitch,q.light,q.zoom,q.rail,q.vehicle,q.room,q.social);
     cam.craft=q.craft;cam.finch=q.finch;cam.directions=q.directions;cam.gates=q.gates;cam.garland=q.garland;cam.pier=q.pier;cam.mates=q.mates;cam.pilot=q.pilot;cam.avatar=q.avatar;cam.journey=q.journey;cam.cabin=q.cabin;cam.festival=q.festival;cam.hedge=q.hedge;cam.lyre=q.lyre;cam.chimes=q.chimes;cam.tram=q.tram;cam.air=q.air;
     const frame=Sky.street.render(q.s,cam,q.t,streetCache,q.fast);
     const image=frame.transferToImageBitmap();
     self.postMessage({id,image},[image]);return
   }
   const {canvas,z,fx}=Sky.scene.render(q);
   const image=canvas.transferToImageBitmap();
   if(q.type==='print')self.postMessage({id,image},[image]);
   else self.postMessage({id,image,z,fx},[image,z.buffer])
 }catch(e){self.postMessage({id,error:String(e)})}
};
