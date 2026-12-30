'use strict';
// Optional street chase camera. The visitor uses the same coordinate system
// and rig as the neighbours. Orbiting never moves the collision body.
Sky.follow=(()=>{
 const {sin,cos}=Sky.mesh,{clamp}=Sky.world;
 const turn=a=>Math.atan2(sin(a),cos(a));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
 const enabled=g=>{
    const r=g.trip;
    return !!(g.settings?.follow&&r&&!r.craft&&!r.room&&!r.fly&&!r.ride&&!r.meet&&!r.wheel&&!r.hedge&&!r.vista)
 };
 function rig(g){
    const r=g.trip;
    let a=r.scout;
    if(!a||a.car!==!!r.car){
       if(!r.car&&!r.moved)r.pitch=Math.min(.458,r.pitch);
       a=r.scout={car:!!r.car,facing:r.yaw,phase:0,walk:0,cruise:0,board:0,bank:0,began:g.now,
          arm:Infinity,view:r.yaw,then:g.now,wave:-20,lastX:r.x,lastZ:r.z}
    }
    return a
 }
 function switchView(g){
    const r=g.trip;
    g.settings.follow=1-g.settings.follow;r.scout=null;
    r.pullback=g.settings.follow&&enabled(g)?g.now:null;
    Sky.options.refresh(g);
    if(r.guide){r.guide=false;Sky.roam.clear(g)}
    r.first=g.now;r.hint=true;
    if(!g.settings.follow||!enabled(g))Sky.game.note(g,g.settings.follow?'Follow on foot and in cars':'First person','camera');
    Sky.game.cue(g,'gear');return true
 }
 // A tap or slow stick gives precise footsteps. Sustained movement deploys
 // the folding board, so a whole district still takes seconds to cross.
 function toggleBike(g){
    const r=g.trip;
    if(!r||r.car||r.craft||r.room||r.ride||r.wheel||r.fly||r.meet||r.hedge||r.vista)return false;
    g.settings.bike=g.settings.follow?1-g.settings.bike:1;g.settings.follow=1;
    r.scout=null;r.guide=false;r.first=g.now;r.hint=true;r.pullback=g.now;
    Sky.roam.clear(g);Sky.options.refresh(g);Sky.game.cue(g,'bell');
    return true
 }
 function speed(g,force,turbo,dt,top){
    const a=rig(g);
    a.cruise=force>.48?Math.min(1,a.cruise+dt):0;
    if(g.settings.bike)return .296+(Math.min(2.84,top)-.296)*smooth(a.cruise*1.87);
    const v=turbo?1:smooth((a.cruise-.51)*2.4);
    return .149+(top-.149)*v
 }
 function step(g,x,z,dt){
    const r=g.trip,a=rig(g);
    const dx=r.x-x,dz=r.z-z,d=Math.hypot(dx,dz),v=d/dt;
    const q=g.still?1:1-Math.exp(-dt*17);
    const sail=smooth((v-.17)*3.42);
    a.distance=(a.distance||0)+d;
    a.board+=(sail-a.board)*q;
    if(a.board<.003)a.board=0;
    const f=d>.00003?turn(Math.atan2(dx,dz)-a.facing):0;
    a.facing+=f*q;
    a.walk+=(clamp(v/.132)*(1-a.board)-a.walk)*q;
    if(a.walk<.004){a.walk=0;if(v<.002)a.cruise=0}
    a.phase=(a.phase+Math.min(d,dt*.177)/.068)%1;
    a.bank+=(clamp(f,-.29,.29)*a.board-a.bank)*q;
    a.lastX=r.x;a.lastZ=r.z
 }
 function wave(g){
    const a=rig(g);
    if(g.now-a.wave>.31){a.wave=g.now;Sky.game.cue(g,'tap')}
    return true
 }
 function actor(g,a){
    const r=g.trip,F=Sky.footpaths;
    const x=r.x,z=r.z,y=F.ground(g.s,x,z)+.0017;
    const u=sin(a.facing)*.024,v=cos(a.facing)*.024;
    const slope=clamp(Math.atan((F.ground(g.s,x+u,z+v)-F.ground(g.s,x-u,z-v))/.048),-.224,.224);
    const since=g.now-Math.max(a.wave,r.hello?.at??-20);
    const hi=clamp(since*5)*clamp((1.82-since)*3);
    const d=turn(r.yaw+Math.PI-a.facing);
    const gaze=clamp(1.7-Math.abs(d))*(1-a.walk);
    const deck=a.board*(.0215+(g.still?0:.0021*sin(g.now*9.84)));
    if(g.settings.bike){
       return {id:14,player:true,seed:100103,scale:.061,x,y:y+Sky.bicycle.seat,z,yaw:a.facing,slope,n:-15,
          phase:a.phase,walk:0,bank:a.bank*.22,ground:y,bike:Sky.bicycle.motion(a.distance||0,a.bank),
          wave:hi,since,turn:clamp(d,-.54,.54)*gaze,tilt:-.118,look:gaze}
    }
    return {id:14,player:true,seed:100103,scale:.061,x,y:y+deck,z,yaw:a.facing,slope,n:-15,
       phase:a.phase,walk:a.walk,stride:1.115,bank:a.bank,board:a.board,ground:y,
       wave:hi,since,turn:clamp(d,-.586,.586)*gaze,tilt:-.18*gaze-.044*a.board,look:gaze}
 }
 function frame(g,w,h,zoom){
    const r=g.trip,a=rig(g),v=r.car;
    const dt=clamp(g.now-a.then,0,.089);a.then=g.now;
    const baseY=r.y+(v?.bus?.077:v?-.013:.003)+(v||g.still||!g.settings.shake?0:r.roll*.153);
    // Let the car lead the camera a little on tight bends. Orbit input
    // stays direct, and the spring is independent of the drawing rate.
    const damp=!!(v&&!g.still&&g.settings.shake&&!r.lens&&Math.abs(v.speed)>.05);
    const drift=turn(r.yaw-a.view);
    a.view=r.yaw-(damp?clamp(drift*Math.exp(-dt*11.8),-.31,.31):0);
    const yaw=a.view+(v?.mirror||0);
    const speed=v&&!g.still&&g.settings.shake?clamp(Math.abs(v.speed)/4.72):0;
    // Decide how much to pull the arm in as the viewport narrows. The far
    // end stays above the street, even while looking straight up at a tower.
    const aspect=w/h,portrait=clamp((1-aspect)*1.899);
    const ease=r.pullback==null||g.still?1:smooth((g.now-r.pullback)*3.12);
    const size=(v?.bus?1.31:v?.739:g.settings.bike?.523:.435)*(1-.223*portrait)*(1+.46*(zoom-1))*(1+.061*speed)*(.681+.319*ease);
    const angle=clamp((v?.383:.409)-r.pitch*.737,.051,1.341);
    const up=sin(angle),back=cos(angle),dx=-sin(yaw)*back,dz=-cos(yaw)*back;
    const limit=Sky.flight.boom(g.s,r.x,baseY,r.z,dx,up,dz,size);
    a.arm=Math.min(limit,g.still?size:a.arm+(size-Math.min(size,a.arm))*(1-Math.exp(-dt*9.84)));
    const arm=a.arm;
    const transition=smooth((arm-(v?.175:.112))/(v?.234:.151));
    const pitch=((v?.135:.102)+.041*portrait)/Math.max(1,zoom)-angle+Math.max(0,r.pitch-.487)*1.28;
    const eye=[r.x+arm*dx,baseY+arm*up,r.z+arm*dz];
    const body=arm>(v?.bus?.42:v?.286:.19)*Math.min(1.28,Math.max(.9,zoom));
    const car=v&&body?{...v.vehicle,chase:true,x:r.x,z:r.z,y:v.surface,yaw:v.heading,pitch:-v.grade,
       color:v.color,kit:v.kit,steer:v.steer||0,spin:(v.hub||0)%(Math.PI*.4),
       lift:g.still?0:v.lift,roll:g.still?0:v.sway,dive:g.still?0:v.dive,signal:g.still||sin(g.now*10.5)>.04?v.signal||v.curve?.bend||0:0,
       brake:v.braking,reverse:v.speed<-.01}:v?.vehicle||r.park;
    const cam=Sky.street.camera(w,h,eye,yaw,r.pitch+(pitch-r.pitch)*transition,r.light,
       zoom*(.9+.1*transition)*(1-.076*speed),null,car,null,r.hello);
    if(!v&&body)cam.avatar=actor(g,a);
    if(v)cam.lampOrigin=[r.x,r.y,r.z];
    return cam
 }
 function target(g,c,dir){
    const o=c.avatar;if(!o)return false;
    const e=c.eye,a=o.x-e[0],b=o.y+o.scale*1.21-e[1],d=o.z-e[2],p=(a*dir[0]+b*dir[1]+d*dir[2])/Sky.mesh.dot(dir,dir);
    if(p<0||(a-p*dir[0])**2+(b-p*dir[1])**2+(d-p*dir[2])**2>(.862*o.scale)**2)return false;
    return {title:'Wave as Scout',run:()=>wave(g)}
 }
 return {enabled,speed,step,switchView,toggleBike,frame,wave,target}
})();
