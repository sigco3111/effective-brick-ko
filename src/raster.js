'use strict';
// A small orthographic renderer for the tabletop. Light and camera use the same
// triangle routine. Geometry, light maps and depth buffers are built at runtime.
Sky.raster = (()=>{
const {dot,cross,unit,sun}=Sky.mesh;
const far=-1e6;
function view(w,h,span,yaw,pitch,target=[0,0,0],origin=[.5,.5]) {
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),u=Math.sin(pitch);
  const f=[s*v,u,c*v],x=[c,0,-s],y=cross(x,f);
  const k=w/span;
  const a=w*origin[0]-k*dot(x,target),b=h*origin[1]-k*dot(y,target),d=-k*dot(f,target);
  const proj=p=>[dot(x,p)*k+a,dot(y,p)*k+b,dot(f,p)*k+d];
  return {w,h,x,y,f,k,a,b,d,proj};
}
function buffer(camera,color=true) {
  const {w,h}=camera;
  return {camera,z:new Float32Array(w*h).fill(far),col:color?new Int32Array(w*h):null};
}
function draw(buf,tris,check=null){
 const {camera,z,col}=buf,{w,h,x,y,f,k,a,b,d}=camera;
 const xx=k*x[0],xy=k*x[1],xz=k*x[2],yx=k*y[0],yy=k*y[1],yz=k*y[2],zx=k*f[0],zy=k*f[1],zz=k*f[2];
 for(let i=0,n=tris.length;i<n;i+=10){
   const x0=tris[i],y0=tris[i+1],z0=tris[i+2],x1=tris[i+3],y1=tris[i+4],z1=tris[i+5],x2=tris[i+6],y2=tris[i+7],z2=tris[i+8];
   const ax=a+xx*x0+xy*y0+xz*z0,bx=a+xx*x1+xy*y1+xz*z1,cx=a+xx*x2+xy*y2+xz*z2;
   const ay=b+yx*x0+yy*y0+yz*z0,by=b+yx*x1+yy*y1+yz*z1,cy=b+yx*x2+yy*y2+yz*z2;
   const loX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),hiX=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
   const loY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),hiY=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
   if(loX>hiX||loY>hiY)continue;
   const u=bx-ax,v=by-ay,s=cx-ax,t=cy-ay,det=u*t-v*s;
   if(det<.00001&&det>-.00001)continue;
   const az=d+zx*x0+zy*y0+zz*z0;
   const dz1=d+zx*x1+zy*y1+zz*z1-az,dz2=d+zx*x2+zy*y2+zz*z2-az;
   const dx1=t/det,dy1=-s/det,dx2=-v/det,dy2=u/det;
   const raw=tris[i+9],color=raw<0?(~raw)|0x1000000:raw;
   for(let j=loY;j<=hiY;j++){
     let p=(loX-ax)*dx1+(j-ay)*dy1,q=(loX-ax)*dx2+(j-ay)*dy2;
     for(let l=loX,off=j*w+loX;l<=hiX;l++,off++,p+=dx1,q+=dx2){
       if(p<-.00001||q<-.00001||p+q>1.00001)continue;
       const depth=az+p*dz1+q*dz2;
       if(depth>z[off]&&(!check||depth>=check[off]-.007)){
         if(buf.mark&&z[off]===far)buf.mark[buf.count++]=off;
         z[off]=depth;if(col)col[off]=color
       }
     }
   }
 }
}
function lightMatrix(cam,l) {
 const k=l.k/cam.k;
 return [l.x,l.y,l.f].map((p,i)=>{
   const x=k*dot(cam.x,p),y=k*dot(cam.y,p),z=k*dot(cam.f,p);
   return [x,y,z,[l.a,l.b,l.d][i]-x*cam.a-y*cam.b-z*cam.d];
 });
}
function finish(out,buf,light,amb,night,style=null) {
 const {camera:c,z,col}=buf,{w,h,k}=c;
 const look=light?lightMatrix(c,light.camera):null,sz=light?light.camera.w:0,D=light?light.z:null;
 const x=look&&look[0],y=look&&look[1],v=look&&look[2];
 const step=Math.max(1,Math.round(k*.04)),step2=Math.max(2,Math.round(k*.115));
 const aoSamples=[step,step*w,step2*(w+1),step2*(w-1),step2*3,step2*3*w];
 const radii=[step,step,step2*1.41,step2*1.41,step2*3,step2*3];
 const limit=Math.max(3,k*.55);
 for(let j=0;j<h;j++)for(let i=0,o=j*w;i<w;i++,o++) {
   const depth=z[o]; if(depth===far)continue;
   const color=col[o],hot=color&0x1000000;
   let oc=0,sh=0;
   if(amb&&!hot){
     for(let m=0;m<6;m++){
       const r=aoSamples[m],a=z[o-r]-depth,b=z[o+r]-depth,rad=radii[m];
       const A=a>-limit*1.6&&a<limit*3?a/(rad+Math.abs(a)):0;
       const B=b>-limit*1.6&&b<limit*3?b/(rad+Math.abs(b)):0;
       if(A+B>.04)oc+=Math.min(A+B,.98)*(m<2?.066:m<4?.051:.036);
     }
   }
   if(light&&!hot){
     const fx=i*x[0]+j*x[1]+depth*x[2]+x[3],fy=i*y[0]+j*y[1]+depth*y[2]+y[3];
     const l=fx|0,t=fy|0;
     if(l>=1&&l<sz-2&&t>=1&&t<sz-2){
       const dz=i*v[0]+j*v[1]+depth*v[2]+v[3]+1.5;
       const q=l+t*sz,wx=fx-l,wy=fy-t;
       const a=D[q]>dz?1:0,b=D[q+1]>dz?1:0,h0=D[q+sz]>dz?1:0,h1=D[q+sz+1]>dz?1:0;
       sh=((a*(1-wx)+b*wx)*(1-wy)+(h0*(1-wx)+h1*wx)*wy)*.8+
          .05*((D[q-sz]>dz+1)+(D[q+2]>dz+1)+(D[q+2*sz]>dz+1)+(D[q-1]>dz+1));
     }
   }
   const p=o*4,intensity=1-oc;
   let r=color>>16&255,g=color>>8&255,b=color&255;
   if(style&&color===0x1017ff0){
     const wx=((i-c.a)*c.x[0]+(j-c.b)*c.y[0]+(depth-c.d)*c.f[0])/k;
     const wz=((i-c.a)*c.x[2]+(j-c.b)*c.y[2]+(depth-c.d)*c.f[2])/k;
     const band=(Math.sin(wx*7+wz*51+Math.sin(wx*8))*Math.sin(wz*24+wx*2)+Math.sin(wz*78+wx*2.71)*.52);
     const edge=Math.max(0,(Math.abs(wz-10)-2.56)*.646);
     const sparkle=band>1.119?42:band*8.7;
     r=13+edge*24+sparkle;g=132+edge*49+sparkle;b=170+edge*22+sparkle;
     if(style.stage===3){g+=40;b+=16}
     if(night>.1){r+=8;g*=.5;b*=.741}
   }else if(!hot){
     r=r*intensity*(1-.36*sh)*(1-night*.33)+5*sh+6*night;
     g=g*intensity*(1-.25*sh)*(1-night*.25)+4*sh+3*night;
     b=b*intensity*(1-.075*sh)+13*sh+9*night;
   }
   if(style){
     const y0=((j-c.b)*c.y[1]+(depth-c.d)*c.f[1])/k;
     if(style.stage===1){r=r*1.061+3;g=g*.987;b=b*.918+1}
     if(style.stage===2&&!hot){r*=.826;g*=.92;b=b*.98+11}
     if(style.stage===3&&g>r&&g>b){b+=14;g+=9}
     if(!hot&&b>r*1.29&&b>g*.98&&y0>.25){const h=Math.min(1,y0*.21);r+=13*h;g+=21*h;b+=17*h}
     if(style.haze){
       const dist=Math.max(0,-depth/k-.8*y0);
       const t=Math.min(.756,dist*dist*.00047);
       r+=(style.air[0]-r)*t;g+=(style.air[1]-g)*t;b+=(style.air[2]-b)*t
     }
   }
   out[p]=r;out[p+1]=g;out[p+2]=b;out[p+3]=255;
 }
}
function make(camera,parts,config={}){
 const {w,h}=camera,b=buffer(camera),resolution=config.shadow??Math.min(1536,Math.max(384,w));
 const canvas=Sky.canvas(w,h),ctx=canvas.getContext('2d');
 const yaw=Math.atan2(sun[0],sun[2]),pitch=Math.asin(sun[1]);
 const light=resolution?buffer(view(resolution,resolution,config.lightSpan||w/camera.k,yaw,pitch,config.focus||[0,0,0]),false):null;
 for(const part of parts){draw(b,part);if(light)draw(light,part)}
 const im=ctx.createImageData(w,h);
 finish(im.data,b,light,config.ao!==false,config.night||0,config.style);
 ctx.putImageData(im,0,0);
 return {canvas,camera,z:b.z};
}
// Re-project only the volume swept by a moving part, testing against the still scenery.
function patch(scene,tri,center,radius,night=0,mem={}){
 const {camera:c}=scene,p=c.proj(center),r=Math.ceil(radius*c.k)+3;
 const left=Math.max(0,Math.floor(p[0]-r)),top=Math.max(0,Math.floor(p[1]-r));
 const w=Math.min(2*r+1,c.w-left),h=Math.min(2*r+1,c.h-top);
 if(w<1||h<1)return;
 const v={...c,w,h,a:c.a-left,b:c.b-top};
 if(mem.w!==w||mem.h!==h){
   mem.w=w;mem.h=h;mem.b=buffer(v);mem.dep=new Float32Array(w*h);mem.canvas=Sky.canvas(w,h);
   mem.ctx=mem.canvas.getContext('2d');mem.im=mem.ctx.createImageData(w,h)
 }
 const {b,dep,canvas,ctx,im}=mem;b.camera=v;b.z.fill(far);im.data.fill(0);
 for(let i=0,j=top*c.w+left;i<h;i++,j+=c.w)dep.set(scene.z.subarray(j,j+w),i*w);
 draw(b,tri,dep);
 finish(im.data,b,null,false,night);ctx.putImageData(im,0,0);
 return {canvas,left,top};
}
// Dynamic geometry is depth-tested against the stationary city. Touch only
// the pixels actually covered by wheels, cars, trains, sails and ferries.
function animate(scene,tris,store={}){
 const {camera:c,z}=scene,{w,h}=c;
 if(!store.b||store.b.camera.w!==w||store.b.camera.h!==h){
   const b=store.b=buffer(c);b.mark=new Uint32Array(w*h);b.count=0;
   store.canvas=Sky.canvas(w,h);store.ctx=store.canvas.getContext('2d');
   store.im=store.ctx.createImageData(w,h);store.d=new Uint32Array(store.im.data.buffer)
 }
 const {b,ctx,im,canvas,d}=store;b.camera=c;
 for(let i=0;i<b.count;i++){let j=b.mark[i];d[j]=0;b.z[j]=far}b.count=0;
 for(const t of tris)draw(b,t,z);
 for(let i=0;i<b.count;i++){
   const j=b.mark[i],v=b.col[j];d[j]=0xff000000|((v&255)<<16)|(v&65280)|(v>>16&255)
 }
 ctx.putImageData(im,0,0);return canvas
}
return {view,make,patch,animate,buffer,draw};
})();
