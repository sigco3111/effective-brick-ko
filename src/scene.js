'use strict';
// Shared geometry and orthographic cameras for the GPU, software canvas and postcards.
Sky.scene=(()=>{
 const R=Sky.rules,{sin,cos,tau}=Sky.mesh;
 const air=[[180,217,232],[253,204,160],[101,133,184],[154,230,237]];
 function style(stage,haze=true){return {air:air[stage],stage,haze}}
 function camera(v,w,h){
   return Sky.raster.view(w,h,v.span,v.yaw,v.pitch,[v.x,v.y??.725,v.z],[v.ax??.5,v.ay??.5])
 }
 function cameraForPrint(id,w,h,part,yaw=.58,pitch=.538,border=.035){
    // Fit the silhouette of the actual architecture, including tall antennae.
    const cam=Sky.raster.view(w,h,1,yaw,pitch);
    const {x,y}=cam,t=part.data;
    let west=1e3,east=-1e3,top=1e3,foot=-1e3;
    for(let i=0;i<t.length;i+=10)for(let j=i;j<i+9;j+=3){
        const u=t[j]*x[0]+t[j+1]*x[1]+t[j+2]*x[2],v=t[j]*y[0]+t[j+1]*y[1]+t[j+2]*y[2];
        if(u<west)west=u;if(u>east)east=u;if(v<top)top=v;if(v>foot)foot=v
    }
    const span=Math.max(east-west,(foot-top)*w/h)*(1+2*border);
    return Sky.raster.view(w,h,span,yaw,pitch,[0,0,0],[.5-(east+west)/2/span,.5-(foot+top)/2/span*w/h])
 }
 function key(s){return s.stage+'~'+s.slots.join('.')+(s.quay?'~pier'+s.quay:'')+(s.parcels?'~post'+s.parcels:'')+(s.opening?'~stall'+s.opening.k+'.'+s.opening.n:'')+(s.charter?'~'+Sky.emblems.signature(s.charter)+'~'+Sky.gondola.signature(s.charter):'')}
 let recentKey='',recent;
 function blocks(s){
   const signature=key(s);if(signature===recentKey)return recent;
   const parts=Sky.world.block(s),rail=Sky.network.transit(s);
   if(rail)parts.push(rail);
   if(s.quay)Sky.quay.parts(s,parts);
   if(s.opening)parts.push(Sky.opening.display(s.opening));
   if(s.charter){
      parts.push(Sky.emblems.works(s),...Sky.gondola.routes(s.charter));
      if(s.charter.goal>=0)parts.push(Sky.marvels.monument(s.charter.goal))
   }
   const fx=[];for(const p of parts)for(const v of p.fx)fx.push({...v,site:p.n});
   recent={parts,fx,key:signature,stage:s.stage};recentKey=signature;
   return recent
 }
 const plates=new WeakMap();
 function blueplate(s,n){
    // The software renderer has no fragment shader. Derive a tinted copy
    // of the same triangles and let the normal depth pass hide the backs.
    const src=Sky.world.district(s.deck[0],n,R.openCity(s)).data;
    if(plates.has(src))return plates.get(src);
    const tint=src.slice();
    for(let i=9;i<tint.length;i+=10){
       const rgb=src[i]<0?~src[i]:src[i];
       const light=.26*(rgb>>16&255)+.62*(rgb>>8&255)+.12*(rgb&255);
       const a=20+Math.round(light*.66),b=Math.min(255,119+Math.round(light*.67)),c=Math.min(255,143+Math.round(light*.5));
       tint[i]=(a<<16)|(b<<8)|c
    }
    plates.set(src,tint);return tint
 }
 function render(q){
    if(q.type==='print'){
       const part=Sky.world.district(q.id,0,false,true);
       const cam=cameraForPrint(q.id,q.w,q.h,part,q.yaw??.598,q.pitch??.558,q.pad??.022);
       const tri=rotors(part.fx,q.time??2.4);
       const img=Sky.raster.make(cam,[part.data,...tri],{shadow:q.fast?0:Math.min(1200,Math.max(428,q.w*1.7|0)),ao:!q.fast,focus:[0,.726,0],lightSpan:16.3,style:style(0,false)});
       return {...img,fx:part.fx}
    }
    const s=q.s,city=blocks(s),v=q.v,camera1=camera(v,q.w,q.h);
    const project=Number.isInteger(q.project)&&q.project>=0?q.project:-99;
    const parts=city.parts.map(p=>p.n===project?blueplate(s,project):p.data);
    const config={shadow:q.fast?0:Math.min(2688,Math.max(q.w*1.467|0,1088)),lightSpan:Math.max(v.span*1.26,v.span*q.h/q.w*1.378,26),focus:[v.x,0,v.z],ao:!q.fast,night:s.stage===2?.791:0,style:style(s.stage)};
    const sc=Sky.raster.make(camera1,parts,config);
    return {...sc,fx:project<0?city.fx:city.fx.filter(p=>p.site!==project)}
 }
 function rotors(fx,t,omit=-99){
    const a=[];
    for(const ev of fx)if(ev.site!==omit){
      if(ev.type==='wheel')a.push(Sky.districts.wheel(ev,t));
      if(ev.type==='rotor')a.push(Sky.models.sails(ev,t));
    }
    return a
 }
 function transient(s,fx,t,cam,omit=-99){
    const flock=Sky.abbey.swifts(t,cam);
    const result=[Sky.network.animate(s,t,cam),...rotors(fx,t,omit)];
    if(cam.craft&&!cam.craft.inside)Sky.boatyard.render(result,cam.craft,t);
    Sky.bay?.moving(result,cam,t);
    if(s.quay)Sky.quay.animate(s,result,cam,t);
    if(s.opening)Sky.opening.animate(s.opening,result,cam,t);
    if(cam.finch||cam.gates||cam.garland)Sky.signal.live(result,s,cam,t);
    if(cam.directions?.length)result.push(cam.directions);
    if(flock)result.push(flock);
    const bells=Sky.belfry.bells(cam);if(bells)result.push(bells);
    if(cam.festival)result.push(Sky.lanterns.live(cam));
    if(s.levels[8]&&Sky.airways)Sky.airways.aircraft(fx,t,s,cam,omit,result);
   if(s.charter){
      const flags=Sky.emblems.standards(fx,t,cam,omit),sky=Sky.marvels.live(s,t,cam);
      const cabins=Sky.gondola.move(s,t,cam);
      if(cabins)result.push(cabins);
      if(flags)result.push(flags);
      if(sky)result.push(sky)
   }
   return result
 }
 function draw(c,s,im,w,h,t,cache={},omit=-99){
    c.drawImage(im.canvas,0,0,w,h);
    if(im.z){
      const dyn=transient(s,im.fx,t,im.camera,omit);
      dyn.push(...Sky.dots.software(s,im.camera,t,omit));
      const a=Sky.raster.animate(im,dyn,cache);c.drawImage(a,0,0,w,h)
    }
 }
 function unproject(cam,x,y,height=0){
     const a=x-cam.a,b=y-cam.b,d=(height*cam.k-b*cam.y[1])/cam.f[1];
     return [(a*cam.x[0]+b*cam.y[0]+d*cam.f[0])/cam.k,(a*cam.x[2]+b*cam.y[2]+d*cam.f[2])/cam.k]
 }
 function fit(s,aspect,site,opts={}){
    const pts=R.spots.filter(p=>s.slots[p.n]!==-1||site===p.n||opts.all&&p.core<0&&R.sites(s).some(e=>e.n===p.n));
    const yaw=opts.yaw??.549,pitch=opts.pitch??.607;
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    const cam=Sky.raster.view(1,1,1,yaw,pitch);
    for(let p of pts)for(const a of [-1,1])for(const b of [-1,1]){
       const u=p.x+a*4.72,v=p.z+b*4.72;
       const [x,y]=cam.proj([u,0,v]);
       const top=s.slots[p.n]===10&&R.openCity(s)?14.7:s.slots[p.n]===10||s.slots[p.n]===6?7.8:3.411;
       const d=cam.proj([p.x+a*3.5,top,p.z+b*3.5])[1];
       xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,d);ymax=Math.max(ymax,y)
    }
    const u=(xmin+xmax)/2,v=(ymin+ymax)/2;
    const [x,z]=unproject(cam,u,v,.725);
    const span=Math.max((xmax-xmin)*(opts.margin??1.064),(ymax-ymin)*aspect*(opts.margin??1.064));
    return {x,z,span,yaw,pitch,ax:.5,ay:.5}
 }
 return {style,air,key,camera,cameraForPrint,blocks,render,rotors,transient,draw,unproject,fit}
})();
