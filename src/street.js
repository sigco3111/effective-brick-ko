'use strict';
// The on-foot and aerial renderers share one set of roads, parcels and buildings.
// A walk camera looks toward +Z at yaw 0. North is yaw PI, looking down -Z.
Sky.street=(()=>{
 const R=Sky.rules,{sin,cos,dot,cross,tau,sun}=Sky.mesh;
 const near=.018,far=154,deg=tau/360;
 function camera(w,h,eye,yaw,pitch,light=0,scale=1,rail=null,vehicle=null,room=null,social=null){
   const cp=cos(pitch),f=[sin(yaw)*cp,sin(pitch),cos(yaw)*cp];
   const x=[-cos(yaw),0,sin(yaw)],y=cross(f,x);
   const k=Math.min(.5*h/Math.tan(deg*30.5),.5*w/Math.tan(deg*32.5))*scale;
   const a=-dot(eye,x),b=-dot(eye,y),d=-dot(eye,f);
   const sx=w*.5/k,sy=h*.5/k,ix=Math.hypot(1,sx),iy=Math.hypot(1,sy);
   const test=(u,v,z,r=1)=>{
      const depth=f[0]*u+f[1]*v+f[2]*z+d;
      if(depth+r<near||depth-r>far)return false;
      if(Math.abs(x[0]*u+x[2]*z+a)>sx*depth+ix*r)return false;
      return Math.abs(y[0]*u+y[1]*v+y[2]*z+b)<=sy*depth+iy*r
   };
   const proj=p=>{
      const z=dot(p,f)+d;
      return [w*.5+(dot(p,x)+a)*k/z,h*.5+(dot(p,y)+b)*k/z,z]
   };
   return {w,h,eye,yaw,pitch,light,scale,rail,vehicle,room,social,k,x,y,f,a,b,d,sx,sy,ix,iy,test,proj,near,far,street:true}
 }
 function sceneParts(s,cam){
   if(cam.room)return Sky.rooms.scene(s,cam.room);
   const all=Sky.scene.blocks(s),parts=all.parts.slice();
   const eye=cam.eye;
   if(Sky.streetlife)for(let p of R.spots){
      if(Math.abs(eye[0]-p.x)>15.5||Math.abs(eye[2]-p.z)>15.5)continue;
      if(s.slots[p.n]>=0)parts.push(Sky.streetlife.block(s,p.n));
      if(eye[1]<8.8&&Math.max(Math.abs(eye[0]-p.x),Math.abs(eye[2]-p.z))<10.6&&cam.test(p.x,1.12,p.z,6.72)){
         const fine=Sky.atelier.nearby(Sky.world.district(s.slots[p.n],p.n,R.openCity(s)));
         if(fine)parts.push(fine)
      }
   }
   return {parts,fx:all.fx}
 }
 function moving(s,t,cam,fx,gpu=false,contacts=null){
   const list=cam.room?[Sky.rooms.dynamic(s,cam.room,t)]:Sky.scene.transient(s,fx,t,cam);
   if(!gpu)list.push(...Sky.dots.software(s,cam,t,-99,contacts));
   return list
 }
 function visible(part,cam){
   if(part.n<0)return true;
   return cam.test(part.x,2.9,part.z,7.91)
 }
 // The perspective clip plane is at 30cm in city coordinates. Clip crossing
 // geometry before projection so a facade doesn't pop off as you turn.
 function project(cam,arrays,buf){
    const {x,y,f,a,b,d,w,h,k,near,sx,sy}=cam;
    const X=w*.5,Y=h*.5;
    const write=Sky.raster.draw;
    const A=new Float32Array(120000);let n=0;
    function add(x1,y1,z1,x2,y2,z2,x3,y3,z3,c){
      const i=1/z1,j=1/z2,l=1/z3;
      A[n++]=X+x1*i*k;A[n++]=Y+y1*i*k;A[n++]=i;
      A[n++]=X+x2*j*k;A[n++]=Y+y2*j*k;A[n++]=j;
      A[n++]=X+x3*l*k;A[n++]=Y+y3*l*k;A[n++]=l;
      A[n++]=c;if(n===A.length){write(buf,A);n=0}
    }
    for(const data of arrays)for(let j=0;j<data.length;j+=10){
       const x0=data[j],y0=data[j+1],z0=data[j+2];
       const x1=data[j+3],y1=data[j+4],z1=data[j+5];
       const x2=data[j+6],y2=data[j+7],z2=data[j+8];
       const da=x0*f[0]+y0*f[1]+z0*f[2]+d,db=x1*f[0]+y1*f[1]+z1*f[2]+d,dc=x2*f[0]+y2*f[1]+z2*f[2]+d;
       if(da<near&&db<near&&dc<near)continue;
       const u0=x0*x[0]+z0*x[2]+a,u1=x1*x[0]+z1*x[2]+a,u2=x2*x[0]+z2*x[2]+a;
       if(u0>da*sx&&u1>db*sx&&u2>dc*sx||-u0>da*sx&&-u1>db*sx&&-u2>dc*sx)continue;
       const v0=x0*y[0]+y0*y[1]+z0*y[2]+b,v1=x1*y[0]+y1*y[1]+z1*y[2]+b,v2=x2*y[0]+y2*y[1]+z2*y[2]+b;
       if(v0>da*sy&&v1>db*sy&&v2>dc*sy||-v0>da*sy&&-v1>db*sy&&-v2>dc*sy)continue;
       const col=data[j+9];
       if(da>=near&&db>=near&&dc>=near)add(u0,v0,da,u1,v1,db,u2,v2,dc,col);
       else{
          const p=[[u0,v0,da],[u1,v1,db],[u2,v2,dc]],q=[];
          for(let i=0;i<3;i++){
             const e=p[i],r=p[(i+1)%3];
             if(e[2]>=near)q.push(e);
             if((r[2]>=near)!==(e[2]>=near)){
                const t=(near-e[2])/(r[2]-e[2]);
                q.push([e[0]+t*(r[0]-e[0]),e[1]+t*(r[1]-e[1]),near])
             }
          }
          for(let i=2;i<q.length;i++)add(...q[0],...q[i-1],...q[i],col)
       }
    }
    if(n)write(buf,A.subarray(0,n))
 }
 const horizon=[[203,232,243],[255,203,145],[63,96,157],[190,248,242]];
 const zenith=[[47,142,215],[108,121,192],[18,30,76],[28,145,209]];
 function lightMap(parts,cam,mem,stamp,res){
   const cx=Math.round(cam.eye[0]/5)*5,cz=Math.round(cam.eye[2]/5)*5;
   const key=stamp+'m'+[cx,cz,res].join(',');
   if(mem.shadow===key)return mem.light;
   const light=Sky.raster.buffer(Sky.raster.view(res,res,37,Math.atan2(sun[0],sun[2]),Math.asin(sun[1]),[cx,0,cz]),false);
   for(let part of parts)Sky.raster.draw(light,part.data);
   mem.shadow=key;mem.light=light;
   return light
 }
 function render(s,cam,t,mem={},fast=false){
   const {w,h,x,y,f,k,eye,light:stage}=cam;
   const {parts,fx}=sceneParts(s,cam);
   const light=lightMap(parts,cam,mem,cam.room?.key||Sky.scene.key(s),fast?832:2048),l=light.camera;
   const data=parts.filter(p=>visible(p,cam)).map(p=>p.data);
   const contacts=[];
   data.push(...moving(s,t,cam,fx,false,contacts));
   if(!mem.buf||mem.w!==w||mem.h!==h){
     mem.w=w;mem.h=h;
     mem.canvas=Sky.canvas(w,h);mem.ctx=mem.canvas.getContext('2d');
     mem.buf=Sky.raster.buffer({w,h,x:[1,0,0],y:[0,1,0],f:[0,0,1],k:1,a:0,b:0,d:0});
     mem.image=mem.ctx.createImageData(w,h)
   }
   const buf=mem.buf,pix=mem.image.data;
   buf.z.fill(-1e6);
   project(cam,data,buf);
   Sky.dots.shadow(cam,contacts,buf);
   const dusk=stage===2,warm=stage===1;
   // The worker receives the rail distance with each interior frame. Keep
   // light in carriage space so passing towers never shade the passenger.
   const train=cam.cabin&&!cam.cabin.outside?Sky.rail.at(cam.cabin.loop,cam.cabin.d):null;
   const ca=train?cos(train.a):0,sa=train?sin(train.a):0,offset=(train?.bend||0)*.073;
   // Precompute the light-space axes once for the whole frame.
   const D=light.z,size=l.w,max=size-1;
   const lx0=l.x[0]*l.k,lx2=l.x[2]*l.k,ly0=l.y[0]*l.k,ly1=l.y[1]*l.k,ly2=l.y[2]*l.k;
   const lz0=l.f[0]*l.k,lz1=l.f[1]*l.k,lz2=l.f[2]*l.k,bias=l.d+1.983;
   const low=horizon[stage],high=zenith[stage];
   for(let j=0;j<h;j++){
     const v=(j-h/2)/k;
     const ry=f[1]+v*y[1],ax=f[0]+v*y[0],az=f[2]+v*y[2];
     for(let i=0,o=j*w;i<w;i++,o++){
       const u=(i-w/2)/k,rx=ax+u*x[0],rz=az+u*x[2];
       const iz=buf.z[o];
       let r,g,b;
       if(iz<0){
          const inv=1/Math.sqrt(1+u*u+v*v);
          const e=Math.max(0,Math.min(1,ry*inv)),q=Math.sqrt(e);
          const dot=(rx*sun[0]+ry*sun[1]+rz*sun[2])*inv;
          let shine=dot>.999?209:dot>.851?33*Math.exp((dot-1)*19):0;
          if(!fast&&e>.036){
             const a=rx/ry*3.1+.008*t,b0=rz/ry*3.7;
             const c=Math.sin(a+Math.sin(b0*1.63))*.585+Math.sin(b0+.377*Math.sin(a*2.9))*.39+.184*Math.sin(5.1*a+3.56*b0);
             shine+=Math.max(0,c-.472)*Math.min(1,e*5)*(dusk?19:96);
          }
          r=low[0]+q*(high[0]-low[0])+shine;
          g=low[1]+q*(high[1]-low[1])+shine*.916;
          b=low[2]+q*(high[2]-low[2])+shine*.776
       }else{
          const col=buf.col[o],z=1/iz,X=rx*z+eye[0],Y=ry*z+eye[1],Z=rz*z+eye[2];
          const hot=col>0xffffff;
          r=col>>16&255;g=col>>8&255;b=col&255;
          const nearCar=train&&!hot&&z<1.27;
          const height=nearCar?Y-train.y:0;
          const side=nearCar?(X-train.x)*ca-(Z-train.z)*sa+offset:0;
          const along=nearCar?(X-train.x)*sa+(Z-train.z)*ca:0;
          if(height>.055&&height<.317&&Math.abs(side)<.185&&Math.abs(along)<.54){
             // Warm ceiling panels repeat at the same interval as the model.
             const d=.29-height,p=along-Math.round(along/.134)*.134;
             const pool=.517/(1+31*(side*side+d*d+p*p));
             const floor=Math.max(0,.159-height);
             // Falloff around the seat keeps the passenger grounded.
             const du=(side-.071)*18,dv=(along-.131)*15,dy=(height-.122)*29;
             const contact=Math.max(0,1-du*du-dv*dv-dy*dy);
             const shade=(1-floor*(height<.084&&Math.abs(side)>.065?6.8:3))*(1-.58*contact);
             r=shade*(r*(.879+pool)+13*pool);
             g=shade*(g*(.865+.754*pool)+9*pool);
             b=shade*(b*(.821+.462*pool)+5*pool)
          }else if(col===0x1017ff0){
             const q=Math.sin(X*3+15*Z+t*2)*Math.sin(Z*81+X*2.52+t*.526);
             r=20+q*20;g=141+q*22;b=171+q*19;if(dusk){g*=.56;b*=.69}
          }else if(!hot){
             // A short ramp at contact keeps thin awnings from flickering.
             // Interpolate visibility after comparing the four depths so
             // foreground walls cannot smear across the street behind them.
             const fx=X*lx0+Z*lx2+l.a,fy=X*ly0+Y*ly1+Z*ly2+l.b;
             if(fx>=0&&fy>=0&&fx<max&&fy<max){
                const left=fx|0,top=fy|0,q=left+size*top,wx=fx-left,wy=fy-top;
                const depth=X*lz0+Y*lz1+Z*lz2+bias;
                const A=Math.max(0,Math.min(1,(D[q]-depth)*.32)),B=Math.max(0,Math.min(1,(D[q+1]-depth)*.32));
                const C=Math.max(0,Math.min(1,(D[q+size]-depth)*.32)),E=Math.max(0,Math.min(1,(D[q+size+1]-depth)*.32));
                const shade=(A+(B-A)*wx)*(1-wy)+(C+(E-C)*wx)*wy;
                r*=1-.39*shade;g*=1-.279*shade;b*=1-.111*shade
             }
             if(b>r*1.275&&b>g*.98&&Y>.167){
                const q=.681+.319*Math.sin(X*1.21+Y*2.2+Z*.841);
                r+=q*10;g+=q*22;b+=q*24
             }
             if(warm){r=r*1.11+4;g*=.986;b*=.94}
             if(dusk){r=r*.528+7;g=g*.669+6;b=b*.831+22}
          }
          const q=Math.min(.978,1-1/(1+z*z*(cam.room?.000135:.000872)));
          r+=(low[0]-r)*q;g+=(low[1]-g)*q;b+=(low[2]-b)*q
       }
       pix[o*4]=r;pix[o*4+1]=g;pix[o*4+2]=b;pix[o*4+3]=255
     }
   }
   mem.ctx.putImageData(mem.image,0,0);return mem.canvas
 }
 return {camera,render,sceneParts,moving,visible,near,far,horizon,zenith}
})();
