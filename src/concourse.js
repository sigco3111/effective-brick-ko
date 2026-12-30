'use strict';
// Platform choreography. Keep a car in the lane while its doors are
// moving. Riders travel in the car's local frame even on graded streets.
Sky.concourse=(()=>{
 const {matrix,pos,sin,cos}=Sky.mesh,{clamp}=Sky.world;
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function cast(id,seed,x,y,z,yaw,scale=.051){
    return {id,seed,x,y,z,yaw,scale,n:-24,sit:false,level:2,walk:0,slope:0,bank:0,phase:0,wave:0,
       look:0,turn:0,tilt:0,ground:y}
 }
 const castIds=[4,2,9,6,12,1,8];
 function board(g,before,after,id){
    const r=g.trip,a=r.car,leave=before>after,count=Math.abs(before-after);
    if(!a||!count)return;
    const start=leave?after:before;
    const span=leave?.172:.221;
    a.dwell={age:0,count,start,leave,id,span,limit:.86+(count-1)*span,side:a.edge?.off<0?-1:1};
    a.mirror=0;
    a.door=1;a.speed=0;a.held=a.signal=0;
    Sky.game.cue(g,a.bus?'board':'door')
 }
 function update(g,dt){
    const r=g.trip,a=r.car,w=a.dwell;
    if(!w)return false;
    w.age+=dt;
    const ending=w.age>=w.limit;
    if(ending){a.dwell=null;a.mirror=0;return false}
    a.speed=0;a.braking=true;a.door=1;
    // The boom is collision-limited in the normal chase camera. Leave a
    // player who has turned to look out a window in control of their view.
    const free=Math.abs(Math.atan2(sin(r.yaw-a.heading),cos(r.yaw-a.heading)))<.265;
    if(!g.still&&free&&!r.lens){
       const phase=ease(w.age*2.72)*ease((w.limit-w.age)*2.64);
       a.mirror=-w.side*phase*(a.bus?.861:.587)
    }else a.mirror=0;
    return true
 }
 function age(g,dt){
    const m=g.shift;
    if(!m?.arrival)return;
    if(g.overlay)return;
    const r=g.trip;
    if(!r?.car||r.room||r.map||r.meet){m.arrival=false;return}
    if(!r.car.dwell){m.arrival=false;Sky.radio.open(g,2,true)}
 }
 function queue(g,cam){
    const r=g.trip,a=r.car,w=a?.dwell,j=g.shift?.job;
    if(!a||!j&&!w)return;
    const preview=!w&&a.bus&&j?.id===0&&j.near&&j.done<3&&Math.abs(a.speed)<.046;
    if(!preview&&!w)return;
    const leave=w&&w.leave,side=w?.side??(a.edge?.off<0?-1:1);
    const n=w?.count??(j?.done?4:3),start=w?.start??j?.onboard;
    const tr=matrix(r.x,a.surface,r.z,a.heading,1,0,-a.grade);
    const dt=w?.age||0;
    let boarded=0;
    for(let i=0;i<n;i++){
       const seq=leave?n-1-i:i,idx=start+seq;
       const u=w?clamp((dt-.018-i*w.span)/.71):0;
       const t=leave?u:1-u;
       const f=t*(1.31-.31*t);
       const x=side*((a.bus?.091:.069)+f*(leave?.317+.147*(i%2):.223+.052*(i%2)));
       const dx=(a.bus?.049:-.043);
       const dz=(leave?i===0?-.316:i%2?.166+(i-1)*.068:-.16+(i-2)*.076:-.042-i*.133)*f;
       const local=dx+dz,stair=1-ease(t*3.41);
       const [px,py,pz]=pos(tr,x,.034*stair,local);
       const fwd=leave?1:-1;
       const id=w?.id==='echo'?12:a.bus?castIds[idx]:[12,6][idx%2];
       const p=cast(id,30127+id,px,Math.max(py,Sky.footpaths.ground(g.s,px,pz)),pz,
          a.heading+Math.atan2(side*fwd*.241,fwd*(dz||-.035)),.0503);
       p.walk=clamp(9*t)*clamp(9*(1.02-t));p.phase=(u*(3.24+i*.71)+.206*i)%1;
       if(t<.097){
          if(!leave)boarded++;
          continue
       }
       if(leave&&u>.792){
          p.yaw=a.heading+Math.PI*-.5*side;p.wave=Math.sin(clamp((u-.792)*4.8)*2.031)
       }
       if(preview){p.yaw=a.heading-Math.PI*.5*side;p.wave=i===0?.93:0}
       if(!cam.test(px,p.y+.05,pz,.141))continue;
       (cam.mates??=[]).push(p)
    }
    if(cam.craft?.kind==='bus'){
       if(leave)cam.craft.riders=Math.max(0,n-Math.floor(Math.max(0,dt-.02)/(w?.span||.14))-1);
       else cam.craft.riders=start+boarded
    }
 }
 function patrons(g,cam){
    const e=cam.eye;if(!e||e[2]<4.48||e[2]>19.64||e[1]>5.12||Math.abs(e[0])<24)return;
    const t=g.still?0:g.now;
    function add(id,x,y,z,yaw,scale=.053,sit=false){
       const d=Math.hypot(x-e[0],z-e[2],y+.051-e[1]);
       if(d>8.37||d<.099||!cam.test(x,y+.057,z,.129))return;
       const p=cast(id,4100+id,x,y,z,yaw,scale);p.sit=sit;
       p.level=d<1.13?2:1;
       p.look=sin(t*.734+id)*.18;
       if(!sit&&d<1.61)p.wave=Math.max(0,sin(t*1.523+id))*.99;
       (cam.mates??=[]).push(p)
    }
    if(e[0]<0){
       const X=Sky.bay.west;
       // A few pairs leave seats open on every row for the camera.
       for(const [id,i,j] of [[0,-1,0],[2,-2,0],[8,3,0],[5,4,0],[7,-4,1],[9,1,1],[10,2,1],[1,-1,2]]){
          const x=X+Math.sign(i)*(.138+Math.abs(i)*.165);
          add(id,x,.091,Sky.bay.screen[2]-.865-j*.224,-i*.034,.057,true)
       }
       add(13,X+2.134,.383,13.052,Math.PI,.079);
       add(6,X-2.134,.383,13.052,Math.PI,.073)
    }else{
       add(11,30.797,.046,7.84,-1.041,.062);
       add(8,32.663,.047,7.693,-.628,.058)
    }
 }
 return {board,age,queue,update,patrons}
})();
