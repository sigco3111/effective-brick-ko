'use strict';
// Personal transport. The street grid is only used by the taxi and bus.
// Scooter, launch and aircraft steer continuously in the actual city.
Sky.helm=(()=>{
 const {sin,cos,tau,matrix,pos}=Sky.mesh,{clamp}=Sky.world;
 const R=Sky.rules,F=Sky.footpaths,pi=Math.PI,half=pi/2;
 const ease=t=>{const u=clamp(t);return u*u*(3-2*u)};
 const turn=a=>Math.atan2(sin(a),cos(a)),soft=(n,v,k,dt)=>v+(n-v)*Math.exp(-dt*k);
 const fleet=[
    {kind:'scooter',name:'Roman Spring',label:'Scooter',color:0x35c3ae,icon:'bike',speed:2.35,boost:3.33,blurb:'Lean round corners. Follow the pavement or cut through a square.'},
    {kind:'boat',name:'Amity Belle',label:'Motorboat',color:0x0c879a,icon:'boat',speed:3.64,boost:5.73,blurb:'Take the helm on the strait. Skim under four bridges and pull up at the piers.'},
    {kind:'plane',name:'Crimson Tern',label:'Floatplane',color:0xe64232,icon:'fly',speed:5.73,boost:9.04,blurb:'Tilt the rotors, skim the rooftops or set a course across the bay.'},
    {kind:'bus',name:'Line 88',label:'City bus',color:0x13a291,icon:'rail',speed:2.37,boost:3.36,blurb:'Choose your own turns or pick a stop on the map. You stay aboard between stops.'},
    {kind:'car',name:'Checkmate',label:'Taxi',color:0xffb32c,icon:'car',speed:3.25,boost:4.56,blurb:'Take the wheel of a city cab. Pick a destination on the map for automatic driving.'},
    {kind:'bike',name:'Moon Basket',label:'Bicycle',color:0x17a798,icon:'bike',speed:2.84,boost:2.84,blurb:'Change direction in an instant. Ride the quayside or cross the gardens.'}
 ];
 const byKind=Object.fromEntries(fleet.map(v=>[v.kind,v]));
 const current=g=>g.trip?.craft?.kind||(g.trip?.car?.bus?'bus':g.trip?.car?'car':g.trip?.ride?'train':g.settings?.bike&&Sky.follow.enabled(g)?'bike':'walk');
 // A low resolution height field comes from the actual triangles of this
 // layout. No ray casts in the flight loop and no invisible building types.
 let roofs=null,version=null;
 const stride=320,unit=4,field=(x,z)=>Math.floor(x*unit+160)+stride*Math.floor(z*unit+160);
 function bake(s){
    const data=Sky.scene.blocks(s);
    if(version===data.key&&roofs)return;
    roofs=new Float32Array(stride*stride);version=data.key;
    for(const p of data.parts){
       const a=p.data;
       for(let i=0;i<a.length;i+=10){
          const y=Math.max(a[i+1],a[i+4],a[i+7]);
          if(y<.15)continue;
          const x0=Math.max(0,Math.floor(160+unit*(Math.min(a[i],a[i+3],a[i+6])-.394)));
          const x1=Math.min(stride-1,Math.floor(160+unit*(Math.max(a[i],a[i+3],a[i+6])+.394)));
          const z0=Math.max(0,Math.floor(160+unit*(Math.min(a[i+2],a[i+5],a[i+8])-.394)));
          const z1=Math.min(stride-1,Math.floor(160+unit*(Math.max(a[i+2],a[i+5],a[i+8])+.394)));
          for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
             const j=x+stride*z;if(y>roofs[j])roofs[j]=y
          }
       }
    }
 }
 function floor(x,z){
    const ph=roofs?.[field(x,z)]||0;
    return Math.max(ph+.274,z>6&&z<14?.54:1.065)
 }
 // Timber pontoon ends and bridge piers from the quay mesh, in city units.
 const north=[-20.1,-9.56,-3.7,1.18,10.316,17.51,22.08],
       south=[-18.522,-9.89,1.5,8.88,19.135];
 const spans=[-25,-15,5,25];
 function aperture(x){
    return Math.min(Math.abs(x-5)-1.34,Math.abs(x+15)-1.19,Math.abs(x+25)-1.22,Math.abs(x-25)-1.22)
 }
 function water(s,x,z){
    if(Math.abs(x)>34.83||z<6.504||z>13.496)return false;
    if(aperture(x)<0&&Math.abs(z-10)>(Math.abs(x-5)<1.36?1.13:.481))return false;
    if(z<8.42&&north.some(u=>Math.abs(x-u)<1.293)||z>11.58&&south.some(u=>Math.abs(x-u)<1.293))return false;
    if(x< -26.34&&z<7.867)return false;
    if(x< -28.91&&z>11.41||x>28.9&&z<8.61)return false;
    const piers=s.charter?.piers;
    if(piers)for(let n of piers)if(n>=0){
       const p=Sky.harbor.berth(n);
       if(Math.abs(x-p.x)<1.672&&Math.abs(z-p.z)<3.186)return false
    }
    return true
 }
 const safeBank=(s,x,z)=>{
    if(water(s,x,z))return z;
    let a=10,b=z;
    for(let j=0;j<9;j++){const q=.5*(a+b);if(water(s,x,q))a=q;else b=q}
    return a
 };
 function mooring(x,z){
    // Always land on one of the two walkable quays, clear of a lamp or pylon.
    let u=clamp(x,-23.9,23.9);
    for(let p of spans)if(Math.abs(u-p)<1.047)u=p+(u<p?-1.08:1.08);
    return [u,z>10?14.567:5.433]
 }
 function shore(g){
    const r=g.trip;
    if(!r?.craft)return false;
    const a=r.craft;
    const landing=Sky.bay?.port(r.x,r.z)??-1;
    if(landing>30&&a.kind!=='scooter'&&r.z>4.54&&r.z<15.46){
       Sky.roam.visit(g,landing);r.hint=true;r.first=g.now;Sky.game.cue(g,'door');return true
    }
    const [sx,sz]=a.kind==='boat'||r.z>5.73&&r.z<14.27?mooring(r.x,r.z):[r.x,r.z];
    [r.x,r.z]=F.walk(g.s,sx,sz);
    if(a.kind==='boat')r.yaw=r.z>10?pi:0;
    else r.yaw=a.heading;
    r.craft=null;
    r.at=r.selected=Sky.roam.locate(r);if(r.at<0)r.at=r.selected=30;
    r.y=F.ground(g.s,r.x,r.z)+.122;r.pitch=.102;r.zoom=1;r.roll=0;r.tilt=null;
    r.map=r.guide=r.fly=r.moved=false;r.scout=null;g.focus=g.toast=null;
    r.then=r.first=r.flash=g.now;r.hint=true;Sky.roam.clear(g);Sky.game.cue(g,'door');
    return true
 }
 function street(g){
    let r=g.trip;const A=Sky.roam;
    if(!r){A.enter(g);r=g.trip}
    if(r.meet){const n=r.meet.n;A.visit(g,n)}
    if(r.guide||r.map)r.guide=r.map=false;
    if(r.ride)A.toggle(g,'ride');
    if(r.room||r.wheel)Sky.places.exit(g);
    if(r.car)Sky.drive.leave(g);
    if(r.fly)A.toggle(g,'fly');
    if(r.craft)shore(g);
    r.vista=null;r.scout=null;r.pullback=null;r.moved=false;r.hint=true;r.guide=r.map=false;
    g.toast=g.focus=null;A.clear(g);r.first=r.flash=r.then=g.now;
    return r
 }
 function take(g,kind,at=null){
    const spec=byKind[kind];
    if((kind!=='walk'&&!spec)||g.trip?.hedge||g.trip?.commute)return false;
    const old=g.trip;
    const x=old?.x,z=old?.z;
    const over=old?.craft?.kind==='plane'||old?.craft?.kind==='boat';
    const r=street(g);
    if(at!=null&&Number.isInteger(at)&&at>=0&&at<=32)Sky.roam.visit(g,at);
    if(kind==='bike'||kind==='walk'){
       if(kind==='bike')g.settings.follow=1;
       g.settings.bike=kind==='bike'?1:0;
       Sky.options.refresh(g);Sky.game.cue(g,kind==='bike'?'bell':'tap');return true
    }
    if(kind==='bus'||kind==='car'){
       const color=spec.color;
       Sky.drive.enter(g,{x:r.x,z:r.z,yaw:r.yaw,color,kit:{model:'Sprint',trim:kind==='car'?2:0}});
       if(kind==='bus'){r.car.name=spec.name;r.car.bus=true;r.car.door=1;r.car.passengers=0}
       else r.car.name=spec.name;
       if(g.shift?.job)r.car.passengers=g.shift.job.onboard;
       if(!g.settings.follow){g.settings.follow=1;Sky.options.refresh(g)}
       return true
    }
    const a=r.craft={kind,heading:r.yaw,color:spec.color,steer:0,spin:0,roll:0,pitch:0,speed:0,lift:0,
       distance:0,lean:0,vy:0,u:0,v:0,arm:Infinity,inside:false,splash:0,guide:null,elapsed:0,
       idle:0,braking:false,held:{},pause:0,repel:0,throttle:0,prev:0,body:0,maybe:0};
    r.roll=0;r.zoom=1;r.tilt=null;r.yaw=turn(r.yaw);r.pitch=0;
    if(over&&at==null){r.x=x;r.z=z}
    if(kind==='boat'){
       r.x=clamp(r.x,-32.9,32.9);r.z=10;
       if(aperture(r.x)<.91)r.x+=r.x>0?-2.26:2.26;
       r.y=-.341;r.yaw=a.heading=r.x>0?-half:half
    }else if(kind==='plane'){
       bake(g.s);
       r.x=clamp(r.x,-34.9,34.9);r.z=clamp(r.z,-37.5,37.5);
       r.y=Math.max(floor(r.x,r.z)+.657,3.47);
       a.high=r.y;
       r.yaw=a.heading=turn(Math.atan2(-r.x,1-r.z))
    }else{
       [r.x,r.z]=F.walk(g.s,r.x,r.z);
       r.y=F.ground(g.s,r.x,r.z)+.002
    }
    Sky.game.cue(g,'gear');return true
 }
 function position(s,n,kind){
    if(n>=31)return {...Sky.bay.destination(n,kind==='boat'),name:Sky.cinema.name(n)};
    const p=R.spots[n]||{x:5,z:10};
    if(kind==='boat'){
       let x=clamp(p.x,-33,33);
       if(aperture(x)<.6)x+=1.99;
       const z=safeBank(s,x,p.z>10?11.56:8.44);
       return {x,z,name:n===30?'Meridian Bridge':(p.z>10?'South':'North')+' pier · '+(R.spots[n%5+(p.z>10?20:15)]?.name||'')}
    }
    if(n===30)return {x:5.31,z:10,name:'Meridian Bridge'};
    const pt=F.spawn(s,n);
    return {x:pt.x,z:pt.z,name:Sky.roam.mapName(s,n)}
 }
 function route(g,n){
    const r=g.trip,a=r?.craft;
    if(!a||a.kind==='scooter'||!Number.isInteger(n)||n<0||n>32)return false;
    a.ferry=null;r.errand=null;
    return aim(g,{...position(g.s,n,a.kind),n})
 }
 function aim(g,goal){
    const r=g.trip,a=r?.craft;
    if(!a||a.kind==='scooter'||!Number.isFinite(goal?.x+goal?.z))return false;
    r.map=r.guide=false;r.hint=false;g.focus=g.toast=null;Sky.roam.clear(g);
    a.guide={...goal};r.then=g.now;return true
 }
 function pilot(g,a,h,w,brake,dt){
    const r=g.trip,plane=a.kind==='plane',boat=a.kind==='boat';
    const stick=r.stick;
    let steer=h('a')+h('arrowleft')-h('d')-h('arrowright')-(stick?.x||0);
    let drive=h('w')+h('arrowup')-h('s')-h('arrowdown')-(stick?.y||0);
    const stop=brake||h(' ');
    const turbo=!!(h('shift')||stick?.boost||w('boost'));
    const base=byKind[a.kind];
    const cap=a.guide&&a.ferry?1.14:(turbo?base.boost:base.speed)*(g.service?.perks&1?1.118:1);
    let target=cap*clamp(drive,-.458,1);
    let lift=plane?h('e')-h('q')+w('climb')-w('descend'):0;
    if(stop||Math.abs(drive)+Math.abs(steer)>.031||Math.abs(lift)>.029)a.guide=null;
    if(a.guide){
       const q=a.guide;
       let dx=q.x-r.x,dz=q.z-r.z;
       const length=Math.hypot(dx,dz);
       if(boat){
          // Leave the quay perpendicular to the bank, then run down the
          // deep channel. This path is also safe past the commercial piers.
          if(Math.abs(dx)>.48)dz=10-r.z;
          if(Math.abs(dz)>.41&&Math.abs(dx)>1.17&&Math.abs(10-r.z)>.7)dx=clamp(dx,-.31,.31)
       }
       const angle=turn(Math.atan2(dx,dz)-a.heading);
       steer=clamp(angle*1.32,-1,1);
       target=Math.min(cap,length*2.44)*clamp((cos(angle)-.118)/.882);
       if(length<.41){
          a.guide=null;steer=target=0;a.speed=a.u=a.v=0;
          Sky.game.note(g,'Arrived   /   '+q.name,'pin');Sky.game.cue(g,'bell')
       }
    }
    const reverse=a.speed<-.263&&!a.guide&&drive<=0;
    a.throttle=stop?0:drive;a.braking=!!stop;
    a.steer=soft(a.steer,clamp(steer,-1,1),plane?7.18:boat?9.43:13.91,dt);
    const old=a.heading;
    const rate=(plane?1.683:boat?2.07:2.91)/(1+Math.abs(a.speed)*.055);
    a.heading+=a.steer*dt*rate*(reverse&&boat?-.759:1);
    let t=stop?0:target;
    const quick=stop||target*a.speed<0;
    const acc=quick?4.86:Math.abs(t)>.01?1.65:boat?.936:1.44;
    a.speed+=clamp(t-a.speed,-acc*dt*base.speed,acc*dt*base.speed);
    const loss=quick?23:boat?(a.guide?11.3:5.4):plane?8.847:21;
    a.u=soft(a.u,a.speed*sin(a.heading),loss,dt);
    a.v=soft(a.v,a.speed*cos(a.heading),loss,dt);
    a.lift=soft(a.lift,clamp(lift,-1,1),12,dt);
    const view=h('j')+h(',')-h('l')-h('.');
    const tilt=h('i')-h('o');
    const da=turn(r.yaw-old);
    const steady=r.lens||view||tilt||Math.abs(a.speed)<.13;
    const q=steady?1:Math.exp(-dt*(a.inside?7:3.5));
    r.yaw=a.heading+turn(da*q+view*2.28*dt);
    r.pitch=clamp(r.pitch*q+tilt*1.37*dt,-1.034,1.145);
    a.heading=turn(a.heading);
    if(Math.abs(steer)+Math.abs(target)+Math.abs(lift)>.01)r.moved=true
 }
 function glide(g,r,a,dt){
    const dx=a.u*dt,dz=a.v*dt;
    const x=clamp(r.x+dx,-35.5,35.5),z=clamp(r.z+dz,-37.68,37.68);
    a.high=clamp(a.high+a.lift*dt*6.4,.5,23);
    const need=floor(x,z);
    // An anticipatory climb starts well before the rotor disk reaches a wall.
    // A last-resort velocity limit protects against a hard turn next to a spire.
    let target=Math.max(need,a.high);
    const d=Math.hypot(a.u,a.v);
    if(d>.06)for(let j=.134;j<1.27*d+.32;j+=.249){
       const v=floor(x+j*a.u/d,z+j*a.v/d);
       if(v>target)target=Math.max(target,v-Math.max(0,j-.32)*.676)
    }
    const desired=clamp((target-r.y)*5.89,-7.36,14.5);
    a.vy=soft(a.vy,desired,11,dt);
    r.y=Math.max(floor(r.x,r.z),r.y+a.vy*dt);
    if(r.y>=need-.016){
       r.x=x;r.z=z;r.y=Math.max(r.y,need)
    }else if(a.vy<.05)a.vy=1.69;
    if(r.y>target&&a.vy>0)a.vy*=Math.exp(-18*dt)
 }
 function steerWater(g,r,a,dt){
    const speed=Math.abs(a.speed),steps=Math.max(1,Math.ceil(speed*dt/.038)),d=dt/steps;
    const guided=!!a.guide;
    for(let i=0;i<steps;i++){
       const u=clamp(r.x+a.u*d,-34.81,34.81);
       let v=r.z+a.v*d;
       const gap=aperture(r.x);
       const moving=aperture(u)<gap&&Math.abs(a.u)>.19;
       // Give narrow piers a wide berth without locking the steering.
       if(moving&&gap<2.16){
          const aim=10+clamp(v-10,-.342,.342);
          const ease=1-Math.exp(-(2.47-gap)*d*(.65+Math.abs(a.u))*2.1);
          v+=(aim-v)*ease
       }
       if(water(g.s,u,v)){r.x=u;r.z=v;continue}
       if(water(g.s,u,r.z)){r.x=u;a.v*=.88}
       else if(water(g.s,r.x,v)){r.z=v;a.u*=.932}
       else{a.speed*=.868;a.u*=.473;a.v*=.473}
       if(guided&&Math.abs(a.u)>.081)r.z=soft(r.z,10,8.17,d);
       a.repel=.22
    }
    r.y=-.346+(g.still?0:.008*sin(a.elapsed*3.91+r.x*.176)+.0034*sin(r.z*.754+a.elapsed*6.68));
    r.y+=.021*clamp(speed/3.5)
 }
 function road(g,r,a,dt){
    const dx=a.u*dt,dz=a.v*dt;
    const [x,z]=F.walk(g.s,r.x,r.z,dx,dz);
    const actual=Math.hypot(x-r.x,z-r.z);
    if(actual<Math.hypot(dx,dz)*.135&&Math.abs(a.speed)>.26){
       a.speed*=.313;a.u*=.184;a.v*=.184;a.repel=.182
    }
    const sign=Math.sign(a.speed);
    a.spin=(a.spin+sign*actual/.0175)%tau;
    r.x=x;r.z=z;r.y=F.ground(g.s,x,z)+.0018;
    const u=sin(a.heading)*.038,v=cos(a.heading)*.038;
    a.grade=Math.atan((F.ground(g.s,x+u,z+v)-F.ground(g.s,x-u,z-v))/.076)
 }
 // Give the launch its own lane when a ferry is passing. A narrow
 // arch can constrain BOTH sides at once. Preserve the ship's direction
 // there so opposing hulls never trade places beneath the bridge.
 function passing(g,a,dt,t){
    const r=g.trip,cross=Math.abs(cos(a.heading));
    const half=.124+.285*cross;
    const first=!a.avoid;
    a.avoid??=Array(10).fill(0);a.side??=Array(10).fill(0);
    for(let j=0;j<10;j++){
       const p=Sky.harbor.position(j,g.still?0:t),ahead=Math.abs(p.x-r.x);
       if(ahead>6.55){a.side[j]=0;a.avoid[j]=0;continue}
       const lane=-p.dir,side=lane*(r.z-10),near=ahead<1.39;
       // The player can put the bow on either bank. Ships should then
       // pass in deep water, without crowding the opposite convoy.
       if(!a.side[j])a.side[j]=side>1.34?-lane:lane;
       if(side>1.36&&(!near||side>1.66))a.side[j]=-lane;
       if(side<.75&&!near||side<.31)a.side[j]=lane;
       const d=a.side[j],weight=ease((6.45-ahead)/4.47);
       const wide=Math.abs(p.x-5)<3.41;
       const span=wide?1.044:.486;
       const max=span+(1.974-span)*p.open;
       const clearance=.46+half;
       const offset=d*Math.max(0,clearance-d*(p.z-r.z))*weight;
       const chosen=clamp(p.z+offset,10-max,10+max)-p.z;
       let move=first?chosen:soft(a.avoid[j],chosen,13.74,dt);
       // Limit the final step as well as the target. A fast turn at
       // the quay must not sweep the bow through a freighter's beam.
       if(near){
          const miss=half+.261-d*(p.z+move-r.z);
          if(miss>0)move+=d*miss
       }
       a.avoid[j]=clamp(p.z+move,10-max,10+max)-p.z
    }
 }
 function tick(g,t,dt,h){
    const r=g.trip,a=r.craft;
    const w=id=>{
       for(const p of r.touch.values())if(p.id==='helm.'+id)return 1;
       return a.held[id]>t?1:0
    };
    const x=r.x,z=r.z,y=r.y;
    const plane=a.kind==='plane',boat=a.kind==='boat';
    const n=Math.ceil(dt*75),step=dt/n;
    for(let i=0;i<n;i++){
       a.repel=Math.max(0,a.repel-step);
       a.elapsed+=step;
       pilot(g,a,h,w,w('brake'),step);
       if(plane)glide(g,r,a,step);
       else if(boat)steerWater(g,r,a,step);
       else road(g,r,a,step)
    }
    if(boat)passing(g,a,dt,t);
    if(plane)a.spin=(a.spin+(24+Math.abs(a.speed)*1.675)*dt)%tau;
    const move=Math.hypot(x-r.x,z-r.z);
    const accel=clamp((a.speed-a.prev)/dt,-13,13);a.prev=a.speed;
    a.distance+=move*17;
    const bank=a.steer*clamp(a.speed/(plane?5.49:boat?3.82:1.88),-1,1);
    const pitch=plane?-.046*a.vy+.015*a.speed:boat?-.012*a.speed-.013*sin(a.elapsed*3.267):-(a.grade||0);
    a.pitch=g.still?plane?0:pitch:soft(a.pitch,clamp(pitch+(plane?.008:boat?-.008:.002)*accel,-.33,.33),6.75,dt);
    a.roll=g.still?0:soft(a.roll,-bank*(plane?.414:boat?.182:.172)+(boat?.017*sin(a.elapsed*4.51):0),8,dt);
    const sliding=move>.00018||Math.abs(y-r.y)>.0025||Math.abs(a.steer)>.002;
    a.idle=sliding?0:a.idle+dt;
    if(Math.abs(r.yaw)>tau*4)r.yaw=turn(r.yaw)
 }
 function matter(g,r,a){
    return {kind:a.kind,x:r.x,y:r.y,z:r.z,yaw:a.heading,roll:a.roll,pitch:a.pitch,spin:a.spin,
       speed:a.speed,color:a.color,avoid:a.avoid,steer:a.steer,lift:a.lift,inside:a.inside,brake:a.braking}
 }
 function seated(id,o,x,y,z,level=2){
    const m=matrix(o.x,o.y,o.z,o.yaw,1,o.roll,o.pitch);
    const p=pos(m,x,y,z),scale=.052;
    return {id,seed:9016+id,x:p[0],y:p[1],z:p[2],yaw:o.yaw,scale,n:-18,player:id===14,sit:true,level,walk:0,
       slope:-o.pitch,bank:o.roll,phase:0,wave:0,look:0,turn:0,tilt:0,ground:o.y}
 }
 function view(g,w,h,k){
    const r=g.trip,a=r.craft,plane=a.kind==='plane',boat=a.kind==='boat';
    const portrait=clamp(1.05-w/h),v=clamp(Math.abs(a.speed)/(plane?7:boat?4:2.45)),p=matter(g,r,a);
    const yaw=r.yaw;
    let x=r.x,y=r.y,z=r.z,angle=r.pitch;
    let inside=a.inside;
    const gap=boat?ease((aperture(x)-.4)*.603):1;
    const target=y+(plane?.099:boat?.142:.083);
    let arm=(plane?1.92:boat?1.64:.502)*(1+.21*portrait)*(.96+.13*v);
    if(!inside){
       const offset=clamp((plane?.377:boat?.31*gap+.042:.396)-.85*angle,.016,1.315);
       const dx=-sin(yaw)*cos(offset),dz=-cos(yaw)*cos(offset),dy=sin(offset);
       let limit=arm;
       if(plane){
          for(let j=.26;j<=arm+.05;j+=.056){
             if(floor(x+j*dx,z+j*dz)>target+j*dy+.198){limit=Math.max(.31,j-.086);break}
          }
       }else if(boat){
          for(let j=.13;j<arm;j+=.054){
             const px=x+j*dx,pz=z+j*dz;
             if(!water(g.s,px,pz)||aperture(px)<.138&&target+j*dy>.014){limit=Math.max(.27,j-.061);break}
          }
       }else limit=Sky.flight.boom(g.s,x,target,z,dx,dy,dz,arm);
       const dt=clamp(g.now-(a.viewAt??g.now),0,.09);a.viewAt=g.now;
       a.arm=Math.min(limit,g.still?arm:soft(Math.min(a.arm,arm),arm,8.42,dt));
       arm=a.arm;
       if(arm<(plane?.67:boat?.528:.203))inside=true;
       else{
          x+=arm*dx;z+=arm*dz;y=target+arm*dy;
          angle=-offset+(boat?.049+.044*gap:plane?.102:.096)+.059*portrait+Math.max(0,r.pitch-.38)*.846
       }
    }
    if(inside){
       y=target+(boat?.079:plane?.103:.052);angle=r.pitch+(plane?-.165:boat?-.012:.031);
       if(!g.still&&g.settings?.shake)y+=a.roll*.02
    }
    const cam=Sky.street.camera(w,h,[x,y,z],yaw,angle,r.light,k*(1-.084*v)*(plane?.907:boat?.934:1),null,r.park,null,r.hello);
    p.inside=inside;p.ferry=!!a.ferry;cam.craft=p;
    if(!inside&&boat){
       cam.mates=[seated(14,p,.036,.061,-.085,3)];
       const host=a.ferry?Sky.postbag.host(a.ferry.from):r.errand===3&&g.post?.active===3?0:Sky.jobs?.passenger(g);
       if(host!=null)cam.mates.push(seated(host,p,-.041,.06,-.091))
    }
    if(!inside&&a.kind==='scooter'){
       cam.avatar={id:14,seed:100103,scale:.061,x:r.x,y:r.y+.026,z:r.z,yaw:a.heading,slope:-a.pitch,n:-16,
           player:true,phase:0,walk:0,bank:a.roll,ground:r.y,tilt:-.074,bike:{angle:0,stand:true},wave:0,look:0,turn:0}
    }
    cam.clock=r.liveSky&&!g.still;return cam
 }
 function decorate(g,cam){
    const r=g.trip,a=r.car;
    if(a?.bus&&cam.vehicle){
       const v=cam.vehicle,f=!!v.chase;
       if(f){
          cam.craft={kind:'bus',x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:v.pitch||0,roll:v.roll||0,color:a.color,
             spin:(a.hub||0)*.647,steer:v.steer||0,door:a.door||0,brake:v.brake,blink:v.signal,riders:a.passengers||0,echo:r.errand===1&&g.post?.active===1,side:a.edge?.off<0?-1:1}
       }
       cam.vehicle={...v,chase:false,bus:true}
    }
    return cam
 }
 function message(g){
    const r=g.trip,a=r.craft;
    const where=Sky.roam.mapName(g.s,Sky.roam.locate(r));
    return (a.ferry?'Night ferry':byKind[a.kind].name)+', '+byKind[a.kind].label+' near '+where+'. '+(a.guide?'Course set for '+a.guide.name+'. ':'')+'L for rides and radio. Enter to get off.'
 }
 function click(g,id){
    const r=g.trip,a=r?.craft;
    if(!a)return false;
    if(id==='helm.stop'){return a.ferry&&Sky.letters.driving(g)?.near?Sky.letters.drive(g):shore(g)}
    if(id==='helm.view'){a.inside=!a.inside;r.pitch=0;r.yaw=a.heading;Sky.game.cue(g,'tap');return true}
    if(id==='helm.route')return route(g,r.selected);
    if(id==='helm.cancel'){a.guide=null;a.speed=a.u=a.v=0;return true}
    if(id.startsWith('helm.')){a.held[id.slice(5)]=g.now+.156;return true}
    return false
 }
 function key(g,k){
    const r=g.trip,a=r.craft;
    if(r.guide)return null;
    if(r.map){if(k==='d')return route(g,r.selected);return null}
    if(k==='p')return click(g,'helm.view');
    if(k==='enter'&&!g.focus||k==='escape')return click(g,'helm.stop');
    if(k==='x'||k==='c'||k==='f'||k==='9'||k==='0'){shore(g);return null}
    if(k==='b')return Sky.radio.open(g,0);
    if(k===' '&&!g.focus){r.keys.add(k);return true}
    if(k==='z')return false;
    return null
 }
 return {fleet,byKind,take,current,shore,tick,view,decorate,message,click,key,water,mooring,aperture,floor,bake,aim,position,route}
})();
