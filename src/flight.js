'use strict';
// Camera collisions use the original triangles. A moving lens is a small sphere.
// Nearby triangles are grouped into half-unit columns, independently per mesh.
Sky.flight=(()=>{
 const buckets=new WeakMap(),width=.5,jump=.048;
 const {clamp}=Sky.world;
 const radius=.126;
 const cell=(x,z)=>x+z*384;
 function index(a){
    const old=buckets.get(a);if(old)return old;
    const table=new Map();
    for(let i=0;i<a.length;i+=10){
       const up=Math.max(a[i+1],a[i+4],a[i+7]),low=Math.min(a[i+1],a[i+4],a[i+7]);
       if(up<.089||low>20.1)continue;
       const x0=Math.max(-69,Math.floor((Math.min(a[i],a[i+3],a[i+6])-radius)/width));
       const x1=Math.min(69,Math.floor((Math.max(a[i],a[i+3],a[i+6])+radius)/width));
       const z0=Math.max(-80,Math.floor((Math.min(a[i+2],a[i+5],a[i+8])-radius)/width));
       const z1=Math.min(80,Math.floor((Math.max(a[i+2],a[i+5],a[i+8])+radius)/width));
       if(x1<x0||z1<z0)continue;
       for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
          const k=cell(x,z);let row=table.get(k);
          if(!row)table.set(k,row=[]);
          row.push(i,low,up)
       }
    }
    buckets.set(a,table);return table
 }
 function edge(x,y,z,u,v,w){
    const t=clamp((x*u+y*v+z*w)/(u*u+v*v+w*w||1));
    return (x-u*t)**2+(y-v*t)**2+(z-w*t)**2
 }
 function nearFace(a,i,x,y,z,r2){
    const px=x-a[i],py=y-a[i+1],pz=z-a[i+2];
    const u=a[i+3]-a[i],v=a[i+4]-a[i+1],w=a[i+5]-a[i+2];
    const h=a[i+6]-a[i],k=a[i+7]-a[i+1],l=a[i+8]-a[i+2];
    const aa=u*u+v*v+w*w,ab=u*h+v*k+w*l,bb=h*h+k*k+l*l;
    const au=u*px+v*py+w*pz,bu=h*px+k*py+l*pz;
    const t=aa*bb-ab*ab;
    if(t>1e-12){
       const m=(au*bb-ab*bu)/t,n=(aa*bu-ab*au)/t;
       if(m>=0&&n>=0&&m+n<=1)return px*px+py*py+pz*pz-m*au-n*bu<r2
    }
    return edge(px,py,pz,u,v,w)<r2||edge(px,py,pz,h,k,l)<r2||edge(px-u,py-v,pz-w,h-u,k-v,l-w)<r2
 }
 function around(s,x,z,reach=8.55){
    const b=Sky.scene.blocks(s),tables=[];
    for(const p of b.parts){
        if(p.n>=0&&(Math.abs(p.x-x)>reach||Math.abs(p.z-z)>reach))continue;
        tables.push([p.data,index(p.data)]);
        if(p.n>=0&&s.slots[p.n]!==-1){
           const t=Sky.streetlife.block(s,p.n).data;tables.push([t,index(t)])
        }
    }
    return tables
 }
 function touch(tables,x,y,z,r){
   const k=cell(Math.floor(x/width),Math.floor(z/width));
   for(const [a,grid] of tables){
     const list=grid.get(k);if(!list)continue;
     for(let j=0;j<list.length;j+=3){
        if(list[j+1]>y+r||list[j+2]<y-r)continue;
        if(nearFace(a,list[j],x,y,z,r*r))return true
     }
   }
   return false
 }
 function clearance(s,r,dx,dz){
   const speed=Math.hypot(dx,dz);
   if(speed<.647)return 0;
   const tables=around(s,r.x,r.z);
   let target=0;
   // A short look ahead lets a moving camera rise to roof height smoothly.
   // Open space beneath an elevated rail or a skybridge stays navigable.
   for(let j=.278;j<Math.min(3.37,.875+speed*.503);j+=.301){
      const x=r.x+j*dx/speed,z=r.z+j*dz/speed;
      const key=cell(Math.floor(x/width),Math.floor(z/width));
      let peak=0,obstructed=false;
      for(let [a,grid] of tables){
         const row=grid.get(key);if(!row)continue;
         for(let i=0;i<row.length;i+=3){
            if(row[i+2]<r.y-.041)continue;
            peak=Math.max(peak,row[i+2]);
            if(row[i+1]<r.y+.253)obstructed=true
         }
      }
      if(obstructed&&peak>.49)target=Math.max(target,peak+.561)
   }
   return target
 }
 function move(s,r,dx,dy,dz){
   const max=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz));
   if(max<.00001)return false;
   const tables=around(s,r.x,r.z);
   let n=Math.ceil(max/jump),stopped=false;
   dx/=n;dy/=n;dz/=n;
   for(let i=0;i<n;i++){
      const x=clamp(r.x+dx,-33.7,33.7),z=clamp(r.z+dz,-39,39);
      const y=clamp(r.y+dy,.065,20);
      // Some walking arrivals are close to signs or the ground. Expand clearance
      // after takeoff, leaving enough space to lift away from tight corners.
      const d=Math.min(radius,Math.max(.033,r.y*.183));
      const rad=touch(tables,r.x,r.y,r.z,d)?(touch(tables,r.x,r.y,r.z,.067)?.032:.067):d;
      if(!touch(tables,x,y,z,rad)){r.x=x;r.y=y;r.z=z;continue}
      if(dy!==0&&!touch(tables,r.x,y,r.z,rad))r.y=y;else if(dy!==0)r.height=r.y;
      if(dx!==0&&!touch(tables,x,r.y,r.z,rad))r.x=x;else if(dx!==0)stopped=true;
      if(dz!==0&&!touch(tables,r.x,r.y,z,rad))r.z=z;else if(dz!==0)stopped=true
   }
   return stopped
 }
 function blocked(s,x,y,z,rad=.055){return touch(around(s,x,z),x,y,z,rad)}
 // Sweep a small sphere along the eye arm. The step is deliberately
 // shorter than its radius. Release is eased by the controller, while
 // contraction is immediate so that a wall never lies between body and eye.
 function boom(s,x,y,z,u,v,w,d){
    const tables=around(s,x,z,6.28),r=.044;
    for(let j=0;j<d+.036;j+=.036){
       const t=Math.min(j,d);
       if(!touch(tables,x+u*t,y+v*t,z+w*t,r))continue;
       if(t===0)return 0;
       let p=Math.max(0,j-.036),q=t;
       for(let i=0;i<4;i++){
          const a=(p+q)/2;
          if(touch(tables,x+u*a,y+v*a,z+w*a,r))q=a;else p=a
       }
       return p
    }
    return d
 }
 return {move,blocked,clearance,boom}
})();
