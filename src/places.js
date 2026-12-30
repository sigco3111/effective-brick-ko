'use strict';
Sky.places=(()=>{
 const A=Sky.roam,{sin,cos,tau}=Sky.mesh,{clamp}=Sky.world;
 // A district has one visitable interior. The city clock and the deck never move on a visit.
 const venues=[
    ['Mill House','Start mill','Stop mill'],['The Foundry','Light forge','Cool forge'],
    ['Silk Arcade','Light lanterns','Dim lanterns'],['Great Hall','Light hearth','Bank fire'],
    ['Central Station','Board train','Board train'],['Glasshouse','Open blooms','Fold blooms'],
    ['The Exchange','Ring bell','Close market'],['Sun Chamber','Ignite core','Cool core'],
    ['Flight Deck','Take off','Take off'],['Orbital Lab','Spin up','Slow orbit'],
    ['Map Room','See utopia','See city'],['Tideglass Abbey','Wind clock','Wind clock'],
    ['Piano Lounge','Play piano','Play again'],['Bayfront Wheel','Ride wheel','Get off']
 ];
 const name=id=>venues[id][0],label=room=>venues[room.id][room.active?2:1];
 function enter(g,n){
    const r=g.trip,s=g.s,id=s.slots[n];
    if(!r||r.room||r.ride||r.wheel||r.car||id==null||id<0)return false;
    r.outside={};
    for(const field of ['x','y','z','yaw','pitch','fly','height','tilt','zoom','at','selected'])r.outside[field]=r[field];
    r.stride=r.roll=0;r.tilt=g.toast=g.focus=null;
    r.first=r.flash=r.then=g.now;r.map=r.guide=r.moved=r.fly=false;r.hint=true;r.zoom=.917;
    A.clear(g);
    if(id===13){
       const event=Sky.scene.blocks(s).fx.find(e=>e.type==='wheel'&&e.site===n);
       if(!event){Object.assign(r,r.outside);return false}
       // Board an ascending cabin beside the promenade.
       const j=Math.round((.605-g.now*.36/tau)*18);
       r.wheel={event,j};r.pitch=.084;r.yaw=Math.PI-.185;
       wheelTick(g,g.now);
       if(r.invitation)Sky.night.show(g);
       Sky.game.cue(g,'pick')
    }else{
       r.switches??={};
       r.room={n,id,arrival:g.now,active:!!r.switches[n],at:g.now-2,count:0,key:'room/'+n+'/'+id+'/'+(id===10?Sky.scene.key(s):'')};
       r.x=id===12?-1.987:id===8?.788:0;r.z=id===10?5.46:4.94;r.y=id===10?2.013:1.62;r.yaw=Math.PI+Math.atan2(r.x,6.4);r.pitch=[.012,.001,.013,.239,.238,.08,.067,.117,.115,.179,-.134,.117,.037][id];
       if(id===10){r.x=.348;r.y=2.417;r.z=4.714;r.pitch=-.321;r.yaw=Math.PI+.057}
       if(id===11){r.z=12.92;r.y=1.672;r.pitch=.178;r.zoom=1.115}
       Sky.game.cue(g,'door')
    }
    Sky.journal?.visit(g,id);
    return true
 }
 function view(g){
    const a=g.trip.room;
    return {key:a.key,id:a.id,n:a.n,arrival:a.arrival,still:g.still,active:a.active,at:a.at,count:a.count,note:a.note??-1,noteAt:a.noteAt??-5}
 }
 function step(g,dx,dz){
    const r=g.trip;if(Math.abs(dx)+Math.abs(dz)<.00001)return;
    const bounds=Sky.rooms.scene(g.s,r.room).bounds;
    const a=Sky.dots.home(g.s,r.room.n,true);
    const valid=(x,z)=>Math.hypot(x-a.x,z-a.z)>.93&&!bounds.some(b=>x>b[0]&&z>b[1]&&x<b[2]&&z<b[3]);
    const ox=r.x,oz=r.z;
    const steps=Math.ceil(Math.hypot(dx,dz)/.081);
    for(let i=0;i<steps;i++){
       const abbey=r.room.id===11;
       const x=clamp(r.x+dx/steps,abbey?-6.99:-5.91,abbey?6.99:5.91),z=clamp(r.z+dz/steps,abbey?-15.12:-5.71,abbey?15.09:5.81);
       if(valid(x,r.z))r.x=x;if(valid(r.x,z))r.z=z
    }
    r.stride+=Math.hypot(ox-r.x,oz-r.z)*3.4;
    r.roll=g.still?0:.016*Math.sin(r.stride)
 }
 function wheelTick(g,t){
    const r=g.trip,{event,j}=r.wheel;
    Object.assign(r,Sky.districts.gondola(event,t,j))
 }
 function exit(g){
    const r=g.trip;if(!r?.room&&!r?.wheel)return;
    Object.assign(r,r.outside);r.outside=r.wheel=r.room=null;
    r.roll=r.stride=0;r.flash=r.then=g.now;r.hint=false;
    r.map=r.guide=false;g.toast=g.focus=null;A.clear(g)
 }
 function activate(g){
    const r=g.trip,room=r.room;if(!room)return;
    const id=room.id;
    if(id===4){
       exit(g);A.toggle(g,'ride');Sky.letters?.room(g,room);
       if(g.delivery?.k===0&&Sky.carriage.works(r.ride))Sky.carriage.lastTrain(g);
       return
    }
    if(id===8){
       exit(g);if(!r.fly)A.toggle(g,'fly');
       r.height=Math.max(8.3,r.height);r.tilt=-.354;
       if(g.still){r.y=r.height;r.pitch=r.tilt;r.tilt=null}
       Sky.game.cue(g,'launch');Sky.letters?.room(g,room);return
    }
    if(id===11){A.toggle(g,'daylight');if(r.invitation)Sky.night.clock(g)}
    room.at=g.now;room.count++;room.note=-1;
    room.active=r.switches[room.n]=id===11||id===12||!room.active;
    r.hint=false;r.moved=true;
    Sky.letters?.room(g,room);
    Sky.game.cue(g,id===12?'piano'+room.count%3:id===11?'tower':id===6&&room.active?'bell':!room.active?'door':id===1||id===3?'flame':id===0?'gear':'pick')
 }
 function piano(g,index,sharp=false){
    const r=g.trip,room=r?.room;
    if(!room||room.id!==12||index<0||index>34)return false;
    const pitch=36+12*Math.floor(index/7)+[0,2,4,5,7,9,11][index%7]+Number(sharp);
    room.note=index*2+Number(sharp);room.noteAt=g.now;room.at=g.now;room.count=0;
    room.active=true;r.moved=true;
    Sky.game.cue(g,'key'+pitch);
    if(r.invitation)Sky.night.note(g,index,sharp);
    return true
 }
 function pianoPick(g,eye,dir,t){
    // Convert the hit into the rotated keyboard's frame, then resolve the
    // black keys first so a semitone can be played between two white keys.
    const y=eye[1]+dir[1]*t;if(y<1.01||y>1.215)return false;
    const u=eye[0]+dir[0]*t,v=eye[2]+dir[2]*t+.782;
    const x=u*cos(-.217)-v*sin(-.217),z=u*sin(-.217)+v*cos(-.217);
    if(Math.abs(x)>1.716||z<.36||z>.861)return false;
    const f=x/.098+17,j=Math.floor(f);
    const sharp=y>1.151&&z<.687&&j>=0&&j<34&&![2,6].includes(j%7);
    const index=sharp?j:Math.round(f);
    if(index<0||index>34)return false;
    return {title:'Play '+('CDEFGAB'[index%7])+(sharp?'♯':'')+(2+Math.floor(index/7)),run:()=>piano(g,index,sharp)}
 }
 // Two-sided ray/triangle intersection on demand. Ordinary look and walking
 // bypass picking. Interactions use the same facade geometry as the renderer.
 function trace(data,eye,dir,far,minY=-1){
    const [x,y,z]=eye,[u,v,w]=dir;
    let best=far;
    for(let i=0;i<data.length;i+=10){
       const ax=data[i],ay=data[i+1],az=data[i+2];
       if(ay<minY&&data[i+4]<minY&&data[i+7]<minY)continue;
       const bx=data[i+3]-ax,by=data[i+4]-ay,bz=data[i+5]-az;
       const cx=data[i+6]-ax,cy=data[i+7]-ay,cz=data[i+8]-az;
       const m=v*cz-w*cy,h=w*cx-u*cz,k=u*cy-v*cx;
       const det=bx*m+by*h+bz*k;if(Math.abs(det)<1e-10)continue;
       const tx=x-ax,ty=y-ay,tz=z-az;
       const b=(m*tx+h*ty+k*tz)/det;if(b<0||b>1)continue;
       const qx=ty*bz-tz*by,qy=tz*bx-tx*bz,qz=tx*by-ty*bx;
       const c=(u*qx+v*qy+w*qz)/det;if(c<0||b+c>1)continue;
       const t=(cx*qx+cy*qy+cz*qz)/det;
       if(t>.014&&t<best&&y+v*t>=minY)best=t
    }
    return best
 }
 // Hover and click use an identical ray. Only a click executes the result.
 function target(g,x,y){
    const r=g.trip;if(!r||r.map||r.guide||r.wheel||r.ride&&!r.ride.tower&&!Sky.carriage.inside(r.ride)||r.car)return false;
    if(r.meet)return false;
    const {W,H}=g.l,cam=A.camera(g,W,H),eye=cam.eye;
    const dir=cam.f.map((f,i)=>f+(cam.x[i]*(x-W/2)+cam.y[i]*(y-H/2))/cam.k);
    if(Sky.carriage.inside(r.ride))return Sky.carriage.target(g,cam,dir);
    if(r.ride?.tower)return Sky.chimes.target(g,cam,dir);
    if(r.ride?.pier)return false;
    const gift=Sky.musicbox?.target(g,cam,dir);if(gift)return gift;
    const messenger=Sky.finch?.target(g,cam,dir);if(messenger)return messenger;
    const self=Sky.follow.target(g,cam,dir);if(self)return self;
    const dot=Sky.meet.target(g,cam,dir);
    if(dot)return dot;
    if(!r.room&&!r.fly&&A.locate(r)>30){
       const n=A.locate(r);return {title:Sky.shores.label(n),run:()=>Sky.shores.enter(g,n)}
    }
    const tone=Sky.parklife.target(g,eye,dir);if(tone)return tone;
    if(r.room){
       const k=Sky.rooms.scene(g.s,r.room);
       const range=r.room.id===11?34:18,t=trace(k.parts[0].data,eye,dir,range);
       const d=trace(Sky.rooms.dynamic(g.s,r.room,g.now),eye,dir,t+.02);
       const cx=eye[0]+dir[0]*t,cz=eye[2]+dir[2]*t;
       if(r.room.id===12){
          const key=pianoPick(g,eye,dir,Math.min(d,t));if(key)return key
       }
       if(r.room.id===10&&eye[1]+dir[1]*t>=.675-.012&&eye[1]+dir[1]*t<2.16){
          const site=Sky.rules.spots.find(p=>Math.abs(cx-.094*p.x)<.445&&Math.abs(cz+.637-.094*p.z)<.445);
          if(site&&site.n!==r.room.n){
             return {title:site.name+'   /   '+A.mapName(g.s,site.n),run:()=>{
                if(r.invitation)Sky.night.model(g,site.n);
                exit(g);A.visit(g,site.n);Sky.game.cue(g,'pick')
             }}
          }
       }
       if(Sky.journal&&r.room.id===11&&cz<-14&&Math.hypot(cx,eye[1]+dir[1]*t-9.18)<3.32&&t<range)
          return {title:'Play Rose Light',run:()=>Sky.journal.play(g,0)};
       if(r.room.id===11&&cz<-12.15&&Math.abs(cx)<3.51&&t<range)return {title:'Wind the tide clock',run:()=>activate(g)};
       if(d<t+.02||t<18&&Math.abs(cx)<3.3&&cz<1.77&&eye[1]+dir[1]*t>.08)
          return {title:label(r.room),run:()=>activate(g)};
       if(t<18&&cz>5.9&&Math.abs(cx)<1.44)return {title:'Go outside',run:()=>exit(g)};
       return false
    }
    if(g.s.charter){const cabin=Sky.gondola.target(g,cam,dir);if(cabin)return cabin}
    const car=Sky.drive.carAt(g,x,y);
    if(car)return {title:'Drive '+(car.name||Sky.world.carName(car.color)),run:()=>Sky.drive.enter(g,car)};
    let n=-1,stall=false,best=r.fly?32:14.6;
    for(const part of Sky.scene.blocks(g.s).parts){
       if(part.n<0||g.s.slots[part.n]<0||!cam.test(part.x,4,part.z,8.8))continue;
       if(Math.hypot(eye[0]-part.x,eye[2]-part.z)>best*Math.hypot(dir[0],dir[2])+7.6)continue;
       const d=trace(part.data,eye,dir,best,part.stall?.059:.149);
       if(d<best){n=part.n;best=d;stall=part.stall}
    }
    if(n<0)return false;
    if(stall)return {title:'Meet '+Sky.postbag.person(g.s.opening.k>>1),run:()=>Sky.meet.open(g,n,true)};
    const id=g.s.slots[n];
    return {title:(id===13?'Ride ':'Enter ')+name(id),run:()=>enter(g,n)}
 }
 function pick(g,x,y){
    const hit=target(g,x,y);if(!hit)return false;
    return hit.run()!==false
 }
 return {name,label,enter,exit,activate,step,wheelTick,pick,target,view,trace,piano}
})();
