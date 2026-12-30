'use strict';
// The street graph is derived from the built districts. The inset streets are narrower
// than the avenues and are added as soon as their district opens.
Sky.drive=(()=>{
 const R=Sky.rules,W=Sky.world,F=Sky.footpaths,{clamp,H}=W;
 const {sin,cos}=Sky.mesh,pi=Math.PI,DX=[0,1,0,-1],DZ=[1,0,-1,0],cut=.72;
 const delta=a=>Math.atan2(sin(a),cos(a));
 const ease=u=>u*u*(3-2*u);
 function roads(s){
   const points=new Map(),edges=[];
   function node(x,z){
     const key=(z+40)*100+x;
     if(!points.has(key))points.set(key,{x,z,to:[]});
     return points.get(key)
   }
   function connect(x,z,i,length=5,small=false){
     const a=node(x,z),b=node(x+DX[i]*length,z+DZ[i]*length);
     for(let j=0;j<2;j++){
       const start=j?b:a,end=j?a:b,dir=(i+j*2)&3;
       // Stay on the landward side of the quay where the side rails begin.
       // Allow a mirror's clearance from the elevated rail's center piers.
       const off=small?0:i&1&&(z===5||z===15)?(z===5?.168:-.168)*DX[dir]:.168;
       const edge={a:start,b:end,i:dir,length,off,small};
       start.to[dir]=edge;edges.push(edge)
     }
   }
   for(let x=-25;x<=25;x+=10)for(let z=-35;z<35;z+=5){
     if(z===10||z===5&&!W.bridgeHeights.has(x))continue;
     connect(x,z,0,z===5?10:5)
   }
   for(let z=-35;z<=35;z+=10)for(let x=-25;x<25;x+=5)connect(x,z,1);
   for(const {x,z,n} of R.spots){
     const id=s.slots[n];
     if(id<0||id===10&&R.openCity(s))continue;
     for(let i=0;i<4;i++)connect(x,z,i,5,true)
   }
   return edges
 }
 function nearby(g){
   const s=g.s,r=g.trip;
   if(!r||r.ride||r.fly||r.car||r.room||r.wheel)return null;
   let nearest=null,range=.918;
   function check(p){
     if(!p)return;
     const d=Math.hypot(r.x-p.x,r.z-p.z);
     if(d<range){range=d;nearest={...p,name:p.name||W.carName(p.color),distance:d}}
   }
   check(r.park);
   // C always reclaims the car we just left at this curb. Choosing another
   // parked car by clicking its model still takes priority.
   if(nearest)return nearest;
   const n=F.siteAt(r.x,r.z);
   if(n>=0&&s.slots[n]>=0)for(const p of W.district(s.slots[n],n,R.openCity(s)).cars){
     if(p.origin!==r.park?.origin)check(p)
   }
   return nearest
 }
 // A click on the physical car works even a little beyond the walk-up prompt.
 // First discard off-screen/distant candidates, then trace their actual surfaces.
 function carAt(g,x,y){
   const r=g.trip;
   if(!r||r.map||r.guide||r.room||r.car||r.fly||r.ride||r.wheel)return false;
   const {W:width,H:height,mobile}=g.l,cam=Sky.roam.camera(g,width,height),eye=cam.eye;
   const dir=cam.f.map((f,i)=>f+(cam.x[i]*(x-width*.5)+cam.y[i]*(y-height*.5))/cam.k);
   let best=4.45,selected=null;
   function inspect(p){
      if(!p||Math.hypot(p.x-eye[0],p.z-eye[2])>4.45)return;
      const [u,v,z]=cam.proj([p.x,p.y+.054,p.z]),d=Math.hypot(x-u,y-v);
      if(z<.045||z>best+.17||d>Math.max(mobile?23:13,cam.k*.195/z))return;
      const m=new Sky.mesh.Mesh();
      m.at(p.x,p.y,p.z,p.yaw,1,()=>W.car(m,0,0,0,p.color,false,2,0,p.kit),0,p.pitch||0);
      let hit=Sky.places.trace(m.data,eye,dir,best);
      if(hit===best&&d<Math.max(mobile?23:13,cam.k*.059/z))hit=z;
      if(hit<best){best=hit;selected=p}
   }
   inspect(r.park);
   for(const p of Sky.network.parking(g.s))if(p.origin!==r.park?.origin)inspect(p);
   if(!selected)return false;
   for(const part of Sky.scene.blocks(g.s).parts){
      if(part.n>=0&&(Math.abs(part.x-r.x)>9.6||Math.abs(part.z-r.z)>9.6))continue;
      if(Sky.places.trace(part.data,eye,dir,best-.018)<best-.018)return false
   }
   return selected
 }
 function pick(g,x,y){
   const selected=carAt(g,x,y);if(!selected)return false;
   enter(g,selected);return true
 }
 function onRoad(edges,p){
   let best=Infinity,placement;
   for(const edge of edges){
     const {a,i,off,length}=edge,x=p.x-a.x,z=p.z-a.z;
     const d=clamp(x*DX[i]+z*DZ[i],cut,length-cut);
     const rank=Math.hypot(x-DX[i]*d-DZ[i]*off,z-DZ[i]*d+DX[i]*off)-.62*cos(p.yaw-i*H);
     if(rank<best){placement={edge,d};best=rank}
   }
   return placement
 }
 // A route is made of the same directed lanes as manual driving. Choose a
 // drop-off before searching. Interior streets reach the heart of a block.
 // Gardens and the central monument need an approach from a boundary road.
 function berth(s,n,e){
   if(n===30)return e.a.x===5&&e.length===10?5:null;
   const p=R.spots[n],id=s.slots[n];
   const x=e.a.x-p.x,z=e.a.z-p.z;
   if(id>=0){
     const [bx,bz]=F.approach(s,id),along=Math.abs(bx)>Math.abs(bz);
     if(Math.abs(bz)>4.6){
        if(e.small||e.length!==5||z!==Math.sign(bz)*5||e.b.z!==e.a.z||Math.min(Math.abs(x),Math.abs(e.b.x-p.x))!==0)return null;
        if(id===13&&Math.max(e.a.x,e.b.x)>p.x)return null;
        return !x?.817:4.183
     }
     if(!e.small)return null;
     const target=along?bx:bz;
     // Park just behind the arrival camera. The car stays by the visitor
     // without obscuring the architecture or filling the camera's near plane.
     const offset=Math.sign(target)*clamp(Math.abs(target)+.417,1.09,4.244);
     const u=(along?offset:0)-x,v=(along?0:offset)-z;
     const d=u*DX[e.i]+v*DZ[e.i];
     return d>cut&&d<e.length-cut&&Math.abs(u*DZ[e.i]-v*DX[e.i])<.001?d:null
   }
   if(e.small||e.length>5)return null;
   const side=Math.abs(x*DZ[e.i]-z*DX[e.i]),dot=-x*DX[e.i]-z*DZ[e.i];
   if(side!==5||dot!==0&&dot!==5)return null;
   return dot===0?1.65:3.35
 }
 function route(g,n){
   const r=g.trip,a=r?.car;
   if(!a||!Number.isInteger(n)||n<0||n>30)return false;
   const first=a.curve?.b||a.edge,offset=a.curve?cut:a.d;
   const todo=[{lane:first,cost:-offset,prev:null}],best=new Map([[first,-offset]]);
   let end=null,stop=0,score=Infinity;
   // A small penalty for turns favours long avenues and uninterrupted views.
   while(todo.length){
      let idx=0;
      for(let i=1;i<todo.length;i++)if(todo[i].cost<todo[idx].cost)idx=i;
      const cur=todo[idx],e=cur.lane;
      todo[idx]=todo[todo.length-1];todo.pop();
      if(cur.cost>=score)break;
      if(cur.cost!==best.get(e))continue;
      const d=berth(g.s,n,e);
      if(d!=null&&(e!==first||d>=offset)&&cur.cost+d<score){
         end=cur;stop=d;score=cur.cost+d
      }
      for(const lane of e.b.to){
         if(!lane||lane.i===((e.i+2)&3))continue;
         const cost=cur.cost+e.length+(lane.i===e.i?0:1.73);
         if(cost>=score||cost>=(best.get(lane)??Infinity))continue;
         best.set(lane,cost);todo.push({lane,cost,prev:cur})
      }
   }
   if(!end){Sky.game.note(g,'No road to this site','info');return false}
   const lanes=[];
   for(let q=end;q;q=q.prev)lanes.push(q.lane);
   lanes.reverse();
   const dest=point(end.lane,stop);
   const path=[[r.x,r.z],...lanes.map(e=>[e.b.x,e.b.z]).slice(0,-1),[dest.x,dest.z]];
   a.guide={n,lanes,stop,index:0,path,at:g.now,name:Sky.roam.mapName(g.s,n)};
   a.speed=Math.max(0,a.speed);a.held=a.signal=0;a.pulse={};
   r.map=r.guide=false;r.hint=false;g.toast=g.focus=null;
   Sky.roam.clear(g);r.then=g.now;
   return true
 }
 function arrive(g,guidance){
   const r=g.trip,n=guidance.n;
   const p=R.spots[n],id=g.s.slots[n];
   if(r.car.bus||g.shift?.job?.id===4){
      const a=r.car;
      a.guide=null;a.speed=0;a.signal=a.held=0;a.door=1;a.braking=true;
      a.stop=n;a.passengers=r.errand===1&&g.post?.active===1?1:g.shift?.job?.onboard||0;r.at=r.selected=n;r.hint=false;r.arrived=n;
      Sky.roam.clear(g);Sky.game.cue(g,'bell');Sky.game.note(g,(a.bus?'Line 88':'Checkmate')+'   /   '+guidance.name,a.bus?'bus':'car');return
   }
   leave(g);
   const a=r.park;
   // Get out on the destination side of the street, within walking distance
   // of the car. Look into the district instead of down at the bonnet.
   if(p&&id>=0){
      Object.assign(r,F.spawn(g.s,n))
   }else if(p){
      const dx=a.x-p.x,dz=a.z-p.z;
      const x=p.x+clamp(dx,-4.59,4.59),z=p.z+clamp(dz,-4.59,4.59);
      [r.x,r.z]=F.walk(g.s,x,z);
      r.yaw=Math.atan2(p.x-r.x,p.z-r.z);
      r.pitch=.1
   }else{r.x=5.456;r.z=10;r.yaw=Math.PI+.26;r.pitch=.277}
   r.y=F.ground(g.s,r.x,r.z)+.122;r.at=r.selected=n;r.hint=false;
   Sky.game.note(g,'Arrived   /   '+guidance.name,'pin')
 }
 function steer(edge,back,turn){
   // When reversing, traverse a curve facing the original way.
   const node=back?edge.a:edge.b,i=(edge.i+(back?2:0))&3;
   let next=turn&&node.to[(i+(back?-turn:turn))&3];
   const manual=!!next;
   if(!next)next=node.to[i]||node.to[(i+1)&3]||node.to[(i+3)&3];
   return {next:back?next.b.to[(next.i+2)&3]:next,manual}
 }
 function point(e,d){
   const x=DX[e.i],z=DZ[e.i];
   return {x:e.a.x+x*d+z*e.off,z:e.a.z+z*d-x*e.off,yaw:e.i*H}
 }
 function corner(a,b){
   const p=point(a,a.length-cut),q=point(b,cut);
   const v=a.i===b.i?{x:(p.x+q.x)/2,z:(p.z+q.z)/2}:{
       x:a.b.x+DZ[a.i]*a.off+DZ[b.i]*b.off,z:a.b.z-DX[a.i]*a.off-DX[b.i]*b.off
   };
   const bend=((b.i-a.i+1)&3)-1;
   const length=bend?Math.hypot(v.x-p.x,v.z-p.z,q.x-v.x,q.z-v.z)*1.145:cut*2;
   return {p,q,v,bend,length,a,b}
 }
 function pose(car){
   const t=car.curve;
   if(!t)return point(car.edge,car.d);
   const {p,q,v}=t,k=clamp(car.d/t.length),h=1-k;
   const x1=p.x*h+v.x*k,x2=v.x*h+q.x*k,z1=p.z*h+v.z*k,z2=v.z*h+q.z*k;
   return {x:h*x1+k*x2,z:h*z1+k*z2,yaw:Math.atan2(x2-x1,z2-z1)}
 }
 function advance(car,step){
   car.d+=step;
   const e=car.edge,t=car.curve;
   if(t){
      if(car.d>=0&&car.d<=t.length)return;
      const back=car.d<0;
      car.edge=back?t.a:t.b;
      car.d+=back?t.a.length-cut:cut-t.length;car.curve=null;
      return
   }
   if(car.d>=cut&&car.d<=e.length-cut)return;
   const back=car.d<cut,{next,manual}=steer(e,back,car.signal);
   if(manual)car.signal=0;
   car.curve=back?corner(next,e):corner(e,next);
   car.d+=back?car.curve.length-cut:cut-e.length
 }
 // Sample the road on either side of the eye for continuous grades, even across
 // the transition from an avenue into a turn on a sloped bridge approach.
 function surface(x,z){
   const axle=Math.round((x-5)/10)*10+5;
   if(!W.bridgeHeights.has(axle)||Math.abs(x-axle)>.54||z<4.82||z>15.18)return .014;
   return .014+ease(clamp((5.18-Math.abs(10-z))/.29))*(W.deckY(axle,z)+.007)
 }
 function position(r,dt,held,still){
   const a=r.car,p=pose(a),speed=Math.abs(a.speed),dx=sin(p.yaw),dz=cos(p.yaw);
   const yaw=a.heading+delta(p.yaw-a.heading);
   const eye=.115,h=surface(p.x,p.z);
   const grade=Math.atan2(surface(p.x+dx*.41,p.z+dz*.41)-surface(p.x-dx*.41,p.z-dz*.41),.82);
   const turn=held('j')+held(',')-held('l')-held('.'),tilt=held('i')-held('o');
   const look=r.lens||turn||tilt||speed<.03;
   const k=dt===0?0:look?1:Math.exp(-dt*5.9);
   const shift=held('q')-held('e');
   const offset=delta(r.yaw-a.heading)*k+(turn*2.31+shift*7.5)*dt;
   r.yaw=yaw+clamp(offset,-3.1,3.1);
   const incline=grade+.034;
   const pitch=incline+(r.pitch-a.incline)*k+tilt*dt*1.34;
   r.pitch=clamp(pitch,-1.1,1.16);
   const lean=still?0:(a.curve?.bend||0)*Math.min(speed*.005,.009);
   r.roll+=(lean-r.roll)*(1-Math.exp(-dt*8));
   r.x=p.x;r.z=p.z;r.y=h+eye;
   a.heading=yaw;a.incline=incline;a.surface=h;a.grade=grade
 }
 function enter(g,selected=null){
   const r=g.trip;if(!r||r.car)return;
   const near=selected||nearby(g),spawn=near||r;
   const base=near?.player&&r.parkRoute?r.parkRoute:onRoad(roads(g.s),spawn);
   const color=near?.color??(R.openCity(g.s)?Sky.mesh.shine(0x87fff3):0xf6943c);
   Sky.roam.clear(g);
   r.parkRoute=r.park=r.ride=r.tilt=g.toast=g.focus=null;
   r.map=r.guide=r.fly=r.moved=false;r.zoom=1;r.roll=0;r.hint=true;
   r.flash=r.first=r.then=g.now;
   r.car={curve:null,...base,color,kit:near?.kit,name:near?.kit?.model||W.carName(color),speed:0,signal:0,held:0,heading:base.edge.i*H,
     vehicle:{driving:true,origin:near?.origin},
     incline:0,steer:0,pulse:{},meters:0,braking:false,hub:0,sway:0,dive:0,lift:0};
   position(r,0,()=>0,g.still);
   Sky.game.cue(g,'door')
 }
 function leave(g){
   const r=g.trip,a=r?.car;if(!a)return;
   const {x,z}=r,yaw=a.heading;
   r.park={x,y:a.surface,z,yaw,pitch:-a.grade,color:a.color,kit:a.kit,name:a.name,origin:a.vehicle.origin,player:true};
   r.parkRoute={edge:a.edge,curve:a.curve,d:a.d};
   if(a.bus){r.park=null;r.parkRoute=null}
   const sign=a.edge.small?-1:1;
   [r.x,r.z]=F.walk(g.s,x+cos(yaw)*.33*sign-sin(yaw)*.332,z-sin(yaw)*.33*sign-cos(yaw)*.332);
   r.y=F.ground(g.s,r.x,r.z)+.122;r.yaw=Math.atan2(x-r.x,z-r.z);r.pitch=-.073;
   r.car=null;r.roll=0;r.map=r.guide=r.moved=false;r.zoom=1;
   r.flash=r.first=r.then=g.now;g.toast=g.focus=null;
   Sky.roam.clear(g);Sky.game.cue(g,'door')
 }
 function tap(g,id){
   const a=g.trip?.car;
   if(a)a.pulse[id]=g.now+.126
 }
 function pressed(r,id){
   if(r.car.pulse[id]>r.then)return true;
   for(const p of r.touch.values())if(p.id===id)return true;
   return false
 }
 function tick(g,t,dt,held){
   const r=g.trip,a=r.car;
   let gas=!!(held('w')||held('arrowup')||pressed(r,'carGas'));
   const brake=!!(held('s')||held('arrowdown')||pressed(r,'carBrake'));
   const left=!!(held('a')||held('arrowleft')||pressed(r,'carLeft'));
   const right=!!(held('d')||held('arrowright')||pressed(r,'carRight'));
   const steerKey=left-right;
   if(a.guide&&(gas||brake||left||right||held(' '))){
     a.guide=null;a.held=a.signal=0
   }
   if(a.dwell&&Sky.concourse.update(g,dt))return;
   const u=a.guide;
   let remain=Infinity;
   if(u){
     gas=true;
     if(!a.curve){
       if(a.edge!==u.lanes[u.index])u.index++;
       const next=u.lanes[u.index+1];
       if(!next)remain=u.stop-a.d;
       a.signal=next?((next.i-a.edge.i+5)&3)-1:0
     }
   }
   if(steerKey&&steerKey!==a.held){
      a.signal=a.signal===steerKey?0:steerKey;
      Sky.game.cue(g,'tap')
   }
   a.held=steerKey;
   const stop=held(' ')||gas&&brake;
   if(stop)a.signal=0;
   if(gas||brake||steerKey||stop)r.moved=true;
   const back=a.speed<0||a.speed===0&&brake;
   const e=a.edge,d=back?a.d-cut:e.length-cut-a.d;
   const bend=a.curve?a.curve.bend:steer(e,back,a.signal).next.i!==e.i;
   // Guided driving keeps one predictable timetable. Manual driving uses
   // each model's actual acceleration, brake force and cornering limit.
   const model=u?null:Sky.coach?.models.find(m=>m.name===(a.kit?.model||a.name));
   const speed=Math.min(a.bus?held('shift')?3.36:2.37:held('shift')?(model?.boost??4.72):3.25,Math.sqrt(Math.max(0,8.82*remain)));
   const limit=bend?Math.min(speed,(a.bus?.804:(model?.corner??1.17))+Math.max(0,a.curve?0:d)*1.7):speed;
   let target=stop?0:gas?limit:brake?-Math.min(1.48,limit):0;
   if(brake&&a.speed>0)a.reverse=t+.226;
   if(brake&&a.reverse>t)target=0;
   const opposing=gas&&a.speed<0||brake&&a.speed>0;
   const rate=stop?12:opposing?(model?.brake??8.9):gas?(model?.gas??4.9):brake?3.5:1.423;
   if(!a.bus&&a.stop!=null&&(gas||brake)){a.stop=r.arrived=null}
   if(a.bus){
      a.door+=((!gas&&!brake&&Math.abs(a.speed)<.05?1:0)-a.door)*(1-Math.exp(-dt*8.3));
      if(a.door>.33)target=0;
      if(gas||brake){r.arrived=null;a.stop=null}
   }
   const prior=a.speed;
   a.speed=clamp(prior+clamp(target-prior,-rate*dt,rate*dt),-limit,limit);
   a.braking=!!(stop||brake||a.speed<prior-.025);
   const step=Math.min(remain,(a.speed+prior)*dt*.5);
   if(step){advance(a,step);a.meters+=Math.abs(step)*17;a.hub+=step/.022}
   const dive=clamp((prior-a.speed)/Math.max(.001,dt)*.0032,-.024,.033);
   const lean=clamp((a.curve?.bend||0)*a.speed*a.speed*.034,-.052,.052);
   a.dive+=(dive-a.dive)*(1-Math.exp(-12.87*dt));
   a.sway+=(lean-a.sway)*(1-Math.exp(-8.33*dt));
   a.lift+=((a.braking&&Math.abs(prior)>.24?1:0)-a.lift)*(1-Math.exp(-10*dt));
   const aim=a.curve?.bend||steerKey*.3;
   a.steer+=(aim-a.steer)*(1-Math.exp(-dt*9));
   a.adjusting=Math.abs(aim-a.steer)>.002;
   if(!a.adjusting)a.steer=aim;
   position(r,dt,held,g.still);
   if(u&&remain-step<.002)arrive(g,u)
 }
 function moving(r){
   const a=r.car;
   return !!a&&(a.dwell||a.guide||a.speed!==0||a.adjusting||Object.values(a.pulse).some(t=>t>r.then))
 }
 const {line,grad,poly,disk,text,icon,rect,colors:P}=Sky.ink,L=Sky.layout;
 function arc(c,x,y,r,start,end,stroke,width){
   c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
 }
 function cockpit(c,g,l){
   if(g.settings?.follow){if(!g.wire.splitHud)needles(c,g,l);return}
   const {W,H,mobile}=l,r=g.trip,a=r.car;
   const paint='#'+(a.color&0xffffff).toString(16).padStart(6,'0');
   const night=r.light===2;
   const half=W*.5,k=mobile?Math.min(.81,W/718):Math.min(1.08,W/1448,H/881);
   const top=H-(mobile?150:187*k);
   const hood=grad(c,0,top-28,0,top+62,[[0,night?'#a5c4ef':'#eafeff'],[.31,paint],[1,'#102234']]);
   c.save();
   // Sculpted bonnet, windshield seal and two slivers of reflected sky.
   c.beginPath();c.moveTo(-4,H);c.lineTo(-4,top-32);
   c.bezierCurveTo(W*.15,top-15,W*.14,top+4,half,top+2);
   c.bezierCurveTo(W*.86,top+4,W*.85,top-15,W+4,top-32);
   c.lineTo(W+4,H);c.closePath();c.fillStyle=hood;c.fill();
   c.lineWidth=2;c.strokeStyle='#f3fbffbf';c.stroke();
   for(const side of [-1,1]){
      c.save();c.translate(half,top);c.scale(side,1);
      poly(c,[[half,-28],[half*.718,2],[half*.385,12],[half*.782,7]],'#ffffff4a');
      poly(c,[[half*.729,-1],[half*.58,28],[half*.342,35]],'#07244269');
      // A-pillars follow the outer edge of the glass.
      poly(c,[[half,H-top],[half,-H*.337],[half*.966,-82],[half*.91,-17],[half*.77,17]],'#101f31');
      line(c,[[half*.772,16],[half*.915,-16],[half*.967,-81],[half,-H*.337]],'#071421',5);
      line(c,[[half*.793,14],[half*.921,-13],[half*.976,-77]],'#637482',2.2);
      c.restore()
   }
   const deck=grad(c,0,top,0,H,[[0,'#4a6173'],[.12,'#263a4e'],[.42,'#15263b'],[1,'#071222']]);
   c.beginPath();c.moveTo(0,top-15);c.quadraticCurveTo(half,top+62,W,top-15);c.lineTo(W,H);
   c.lineTo(0,H);c.closePath();c.fillStyle=deck;c.fill();c.strokeStyle='#071421';c.lineWidth=9;c.stroke();
   for(const sign of [-1,1]){
      c.save();c.translate(half,top);c.scale(sign,1);
      const bar=mobile?half*.38:197*k;
      poly(c,[[bar,58],[half*.66,39],[half,10],[half,44],[half*.71,72],[bar,98]],'#0a1829');
      line(c,[[bar,57],[half*.66,38],[half,10]],'#6d8294',3.2);
      line(c,[[bar,57],[half*.66,38],[half,10]],'#c3d1dd',1.07);
      line(c,[[bar,90],[half*.71,65],[half,37]],night?P.mint:paint,2.6);
      if(!mobile){
         const edge=half-40,start=Math.max(bar+47,half*.545);
         for(let i=0;i<3;i++)line(c,[[start,56+i*6],[edge,21+i*6]],'#324559',2.63);
         for(let i=0;i<8;i++)line(c,[[start+5+i*8,50],[start+3+i*8,72]],'#16293a',2)
      }
      c.restore()
   }
   // Digital binnacle sits behind the rotating wheel, keeping the readout level.
   c.translate(half,H);c.scale(k,k);
   const inset=mobile?-24:0;
   c.translate(0,inset);
   const shell=grad(c,0,-157,0,17,[[0,'#657c89'],[.078,'#344659'],[.24,'#14283b'],[1,'#06101e']]);
   poly(c,[[-278,45],[-237,-87],[-155,-139],[-84,-157],[84,-157],[155,-139],[237,-87],[278,45]],shell,'#0b172a',4);
   poly(c,[[-209,41],[-174,-78],[-107,-127],[107,-127],[174,-78],[209,41]],'#06101c','#26394b',3);
   c.restore();
   if(!g.wire.splitHud)needles(c,g,l)
 }
 function chaseDials(c,g,l){
    const {W,H,mobile}=l,a=g.trip.car,span=mobile?164:278;
    const x=W*.5,y=H-(mobile?124:59);
    const kph=Math.round(Math.abs(a.speed)*61.2);
    const direction=a.signal||a.curve?.bend||0;
    c.save();
    rect(c,x-span/2,y-26,span,52,16,'#08192ef0','#e6f4ff63',1.2);
    const left=x-span/2+19;
    text(c,a.speed<-.01?'R':a.braking?'P':a.speed>.01?'D':'N',left+2,y-3,18,a.braking?P.coral:P.mint,'number','center');
    text(c,kph,left+66,y-5,27.3,'white','number','right');
    text(c,'KM/H',left+71,y-2,12.2,P.paper,'number');
    if(!mobile)text(c,a.meters>999?(a.meters/1e3).toFixed(2)+' km':Math.floor(a.meters)+' m',x+79,y-3,17,'#bad9eb','number','right');
    if(direction)icon(c,direction>0?'left':'right',x+span/2-23,y-3,21,g.still||sin(g.now*10.5)>.04?P.lime:'#6c8d84');
    line(c,[[left,y+15],[left+span-38,y+15]],'#31465a',3.37);
    if(kph>1)line(c,[[left,y+15],[left+(span-38)*clamp(kph/285),y+15]],kph>224?P.coral:P.lime,3.37);
    c.restore()
 }
 function needles(c,g,l){
   if(g.settings?.follow)return chaseDials(c,g,l);
   const {W,H,mobile}=l,r=g.trip,a=r.car;
   const paint='#'+(a.color&0xffffff).toString(16).padStart(6,'0');
   const k=mobile?Math.min(.81,W/718):Math.min(1.08,W/1448,H/881);
   const speed=Math.round(Math.abs(a.speed)*61.2);
   c.save();
   if(mobile){
      const gap=10+Math.min(82,Math.max(61,(W-181)/4))*2+8;
      c.beginPath();c.rect(0,0,W,H-92);c.rect(gap,H-92,W-gap*2,92);c.clip()
   }
   if(!mobile){
      const distance=a.meters>999?(a.meters/1e3).toFixed(2)+' km':Math.floor(a.meters)+' m';
      const offset=Math.min(424,W*.229);
      text(c,distance,W*.5+offset,H-53,16.5,'#95b7d0','number','center',110,.7)
   }
   c.translate(W*.5,H);c.scale(k,k);c.translate(0,mobile?-24:0);
   const pace=clamp(speed/285);
   for(let i=0;i<31;i++){
     const x=(i-15)*5.13,y=-109+x*x*.0014;
     const lit=i/31<pace,fill=lit?(i>25?P.coral:i>19?P.lime:P.mint):'#345167';
     line(c,[[x-1,y+6],[x+.5,y-1]],fill,3.67)
   }
   text(c,speed,0,-68,mobile?56:53,'#f5fbff','number','center',104,-1.6);
   text(c,'KM/H',0,-34,mobile?17:14.5,'#b2cfdf','number','center',88,1.65);
   const gear=a.speed<-.01?'R':a.speed>.01?'D':a.braking?'P':'N';
   rect(c,-96,-82,29,32,6,'#142534','#708a96',1.5);
   text(c,gear,-81.5,-66,21,a.speed<0?P.coral:P.lime,'number','center');
   const flashing=g.still||Math.sin(g.now*10.5)>.04;
   const dir=a.signal||(a.curve?.bend||0);
   if(dir)icon(c,dir>0?'left':'right',82,-66,27,flashing?P.lime:'#708d5a');
   else{
      for(let i=0;i<3;i++){
        const light=i===2&&a.braking?P.coral:i===0?'#67cee7':'#39536b';
        rect(c,66+10*i,-73,7,14,3,light)
      }
   }
   // Leather rim with a brushed alloy lower spoke. The painted alignment band
   // and stitching follow the steering angle.
   c.save();c.translate(0,82);
   const rim=241;
   const ring=grad(c,-rim,-rim,rim*.55,rim*.74,['#172b40','#33495b','#0d1b2a','#29394c']);
   arc(c,0,0,rim,0,pi*2,'#020c18',42);
   arc(c,0,0,rim,0,pi*2,ring,34);
   arc(c,0,0,rim+13,pi,2*pi,'#8494a155',3.4);
   arc(c,0,0,rim-11,pi,2*pi,'#061222',5.4);
   c.rotate(-a.steer*.59);
   c.setLineDash([4,4.7]);arc(c,0,0,rim-7,pi*.6,pi*2.4,'#96adbc88',1.4);c.setLineDash([]);
   const ang=pi*1.5;
   c.lineCap='butt';
   arc(c,0,0,rim,ang-.036,ang+.036,'#061224',36);
   arc(c,0,0,rim,ang-.021,ang+.021,paint,32);
   arc(c,0,0,rim,ang-.015,ang+.015,'#f2ffe287',22);
   c.lineCap='round';
   for(const side of [-1,1]){
      c.save();c.scale(side,1);
      poly(c,[[30,64],[218,8],[231,-72],[202,-86],[166,-70],[91,-59],[45,-64]],'#07101c','#08111c',7);
      poly(c,[[39,32],[211,1],[217,-52],[97,-45]],'#526471','#9cabb6',3);
      poly(c,[[62,-5],[217,-18],[219,-72],[136,-56],[49,-54]],'#182b3f','#152235',3);
      for(let i=0;i<3;i++)rect(c,124+22*i,-48-i*3,18,15,4,'#31455b','#617587',1);
      c.restore()
   }
   disk(c,0,12,96,grad(c,0,-84,0,102,['#253b51','#081725']),'#020c15',5);
   c.restore();c.restore()
 }
 function control(c,g,l,id,key,label,x,y,w,h,direction=0){
   const r=g.trip,a=r.car;
   const active=pressed(r,id)||r.keys.has(key.toLowerCase())||
      r.keys.has('arrow'+({W:'up',S:'down',A:'left',D:'right'}[key]));
   const hot=L.hover(g,id),accent=key==='S'?P.coral:P.lime;
   const lit=active||direction&&direction===a.signal;
   const fill=lit?accent:hot?'#254461':'#12273cf2',ink=lit?P.navy:P.paper;
   const top=y+(active?3:0),mid=top+h/2;
   rect(c,x,y+5,w,h,15,'#030b16');
   rect(c,x,top,w,h,15,fill,lit?accent:hot?P.mint:'#8294a9',1.6);
   if(l.mobile||g.touchDevice){
      if(direction)icon(c,direction>0?'left':'right',x+w/2,mid,34,ink);
      else{
         const center=x+w/2;
         for(let j=-1;j<=1;j++)line(c,[[center+j*7-1,mid-5],[center+j*7+2,mid-19]],active?ink:accent,3.5);
         text(c,key==='S'?'Brake':'Gas',center,mid+13,16.2,ink,'bold','center',w-6)
      }
   }else{
      rect(c,x+12,mid-16,34,32,8,lit?'#07173129':'#f4fcff1e',lit?'#0c243c5e':'#bacbd469',1);
      text(c,key,x+29,mid,19,ink,'number','center');
      if(direction)icon(c,direction>0?'left':'right',x+70,mid,24,ink);
      else text(c,key==='S'?'Brake':'Gas',x+w*.694,mid,18.4,lit?ink:accent,'bold','center')
   }
   L.hit(g,id,x,y,w,h+4,label)
 }
 function approaching(a){
   const back=a.speed<0;
   let e=a.curve?(back?a.curve.a:a.curve.b):a.edge;
   let remain=a.curve?(back?a.d:a.curve.length-a.d)+e.length-cut:back?a.d:e.length-a.d;
   for(let j=0;j<13;j++){
      const next=steer(e,back,a.signal);
      if(next.manual)return Math.max(1,Math.round(remain*17));
      e=next.next;remain+=e.length
   }
   return 0
 }
 function hud(c,g,l){
   const {W,H,mobile}=l,a=g.trip.car,touch=mobile||g.touchDevice;
   const edge=mobile?13:25,top=mobile?94:103,width=mobile?147:167;
   cockpit(c,g,l);
   L.button(c,g,'drive',W-width-edge,top,width,48,'Get out','lime','walk',19);
   L.button(c,g,'travel',W-width-edge,top+57,width,48,'Travel map','navy','map',mobile?17.5:18.9);
   L.button(c,g,'garage',W-width-edge,top+114,width,48,a.bus?'Other rides':touch?'Garage':'Garage   B','navy',a.bus?'rail':'car',18.4,false,a.bus?'Choose another ride (B)':'Open the garage (B)');
   const gap=mobile?8:12;
   const steerW=mobile?clamp((W-181)/4,61,82):touch?90:99;
   const pedalW=mobile?steerW:touch?95:122;
   const h=mobile?69:touch?80:59,y=H-h-(mobile?21:26),left=mobile?10:31;
   control(c,g,l,'carLeft','A','Turn left at the next junction',left,y,steerW,h,1);
   control(c,g,l,'carRight','D','Turn right at the next junction',left+steerW+gap,y,steerW,h,-1);
   control(c,g,l,'carBrake','S','Brake and hold to reverse',W-left-pedalW*2-gap,y,pedalW,h);
   control(c,g,l,'carGas','W','Accelerate',W-left-pedalW,y,pedalW,h);
   if(!mobile){
      const subY=y-19;
      rect(c,left-2,subY-13,steerW*2+gap+4,26,8,'#091627f7');
      rect(c,W-left-pedalW*2-gap-2,subY-13,pedalW*2+gap+4,26,8,'#091627f7');
      text(c,'TURN AT NEXT JUNCTION',left+steerW+gap*.5,subY,13.3,P.paper,'number','center',steerW*2+gap,1.05);
      const sub=touch?'HOLD BRAKE TO REVERSE':'SPACE  Park      SHIFT  Boost';
      text(c,sub,W-left-pedalW-gap*.5,subY,touch?13.1:15.5,P.paper,'number','center',pedalW*2+gap,.5);
      const offset=Math.min(424,W*.229);
      if(!g.settings?.follow)text(c,a.name.toUpperCase(),W*.5-offset,H-53,16.5,'#95b7d0','number','center',110,2.6)
   }
   const reverse=a.speed<-.01;
   const distance=a.signal&&!a.guide&&approaching(a);
   const hint=a.guide?'Auto drive   /   '+a.guide.name:a.signal?(distance?(a.signal>0?'Left':'Right')+' in '+distance+' m':'Turn queued'):
      reverse?'Reverse · drag to look around':g.now-g.trip.first<6.5?
      (touch?'Tap an arrow to queue a turn':'Hold W to drive   ·   Tap A or D to queue a turn'):'';
   if(hint&&!g.shift?.job&&!Sky.letters?.driving(g)?.auto){
      const y=H-(g.settings?.follow?mobile?182:119:mobile?189:234),w=a.guide?316:a.signal?165:touch?288:420;
      rect(c,(W-w)*.5,y-21,w,42,21,'#06162ce3',a.signal||a.guide?P.lime:'#dfedf75c',1.25);
      if(a.signal||a.guide)icon(c,a.signal?a.signal>0?'left':'right':'pin',W*.5-w/2+27.5,y,22,P.lime);
      text(c,hint,W*.5+(a.signal||a.guide?13:0),y,mobile?16.7:18,a.signal||a.guide?P.lime:P.paper,'bold','center',w-(a.signal||a.guide?54:18))
   }
 }
 return {enter,leave,tick,tap,moving,hud,nearby,carAt,pick,needles,approaching,route}
})();
