'use strict';
// Finch is a local courier agent. It scores alternate assignments against the
// rider's remaining trip and searches the real skyline for a clear flight.
Sky.finch=(()=>{
 const R=Sky.rules,H=Sky.helm,F=Sky.footpaths,J=Sky.jobs,C=Sky.cinema;
 const {sin,cos}=Sky.mesh,{clamp}=Sky.world;
 const norm=a=>Math.atan2(sin(a),cos(a));
 const length=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
 const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0));
 const point=(x,y,z)=>({x,y,z});
 const speed=g=>(g.service.perks&2)?7.26:4.4;
 function memory(g){
    const a=g.shift??={};
    a.chat??=[];a.stack??=[];a.where??=null;
    return a
 }
 function address(g,n){
    const p=R.spots[n],v=p?F.spawn(g.s,n):null;
    return p?{x:v.x,z:v.z,cx:p.x,cz:p.z,y:.298,n,name:p.name+' · '+Sky.roam.mapName(g.s,n),street:C.name(n)}:
       n===31||n===32?{x:n===31?-30.41:30.17,y:1.5,z:10,n,name:C.name(n)}:
       {x:5.43,y:1.41,z:10,n:30,name:C.name(30)}
 }
 function bearing(r,p){
    const dx=p.x-r.x,dz=p.z-r.z;
    return ['north','northeast','east','southeast','south','southwest','west','northwest'][(Math.round(Math.atan2(dx,-dz)*4/Math.PI)+8)%8]
 }
 // A* on a lattice in city units. Every edge samples the swept
 // corridor, including the diagonal. Climbing and changing direction cost
 // time, which lets a longer flat path beat a straight crossing over a spire.
 function path(s,from,to){
    H.bake(s);
    const N=80,ix=(x,z)=>Math.round(clamp(x,-37,37))+39+(Math.round(clamp(z,-38,38))+39)*N;
    const grid=(x,z)=>point(x,Math.max(1.13,H.floor(x,z)+.287),z);
    const decode=i=>grid(i%N-39,Math.floor(i/N)-39);
    const start=ix(from.x,from.z),goal=ix(to.x,to.z),last=decode(goal);
    const score=new Float32Array(N*N);score.fill(Infinity);score[start]=0;
    const came=new Int16Array(N*N);came.fill(-1);
    const closed=new Uint8Array(N*N),queue=[{id:start,f:0}];
    const high=(u,v)=>{
       let y=0;for(let i=1;i<=5;i++)y=Math.max(y,H.floor(u.x+(v.x-u.x)*i/6,u.z+(v.z-u.z)*i/6)+.194);
       return y
    };
    for(let scans=0;queue.length&&scans<11000;scans++){
       let best=0;
       for(let i=1;i<queue.length;i++)if(queue[i].f<queue[best].f)best=i;
       const n=queue[best].id;
       queue[best]=queue.at(-1);queue.pop();
       if(closed[n])continue;
       if(n===goal)break;
       closed[n]=1;
       const a=decode(n);
       for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){
          if(!x&&!z||Math.abs(a.x+x)>37||Math.abs(a.z+z)>38)continue;
          const v=n+z*N+x;
          if(closed[v])continue;
          const b=decode(v);
          const peak=high(a,b);
          const total=score[n]+D(a,b)+Math.max(0,peak-Math.max(a.y,b.y))*.95+
             Math.abs(a.y-b.y)*.239+(came[n]!==-1&&v-n!==n-came[n] ? .135:0);
          if(total>=score[v]-.00001)continue;
          came[v]=n;score[v]=total;queue.push({id:v,f:total+D(b,last)})
       }
    }
    let ids=[];
    for(let n=goal;n>=0;n=came[n])ids.push(n);
    const targets=[{...from},...ids.reverse().map(decode),grid(to.x,to.z)];
    const clear=(a,b)=>{
       const n=Math.max(2,Math.ceil(length(a,b)*7));
       for(let i=0;i<=n;i++){
          const q=i/n;
          if(a.y+(b.y-a.y)*q<H.floor(a.x+(b.x-a.x)*q,a.z+(b.z-a.z)*q)+.091)return false
       }
       return true
    };
    targets[0].y=Math.max(targets[0].y,H.floor(from.x,from.z)+.216);
    for(let j=1;j<targets.length;j++){
       const a=targets[j-1],b=targets[j];
       if(!clear(a,b)){
          const top=Math.max(a.y,b.y,high(a,b)+.215);
          a.y=b.y=top
       }
    }
    const route=[];
    for(let i=0;i<targets.length-1;){
       const a=targets[i];let j=targets.length-1;
       while(j>i+1&&!clear(a,targets[j]))j--;
       route.push(a);i=j
    }
    route.push(targets.at(-1));return route
 }
 function choose(g,stops,requested){
    if(!stops.length)return null;
    if(requested!=null){
       const p=stops.find(q=>q.n===requested);if(p)return p
    }
    const r=g.trip,b=g.shift.bird||r;
    const pace={plane:4.71,scooter:1.69,car:2.38,bike:2.15,bus:1.88}[H.current(g)]||1.305;
    const rider=(u,a)=>a.length?Math.min(...a.map(p=>length(u,p)+rider(p,a.filter(o=>o!==p)))):0;
    let cost=Infinity,choice;
    for(const candidate of stops){
       const other=stops.filter(q=>q!==candidate);
       const you=rider(r,other)/pace,me=length(b,candidate)/speed(g);
       const value=Math.max(you,me)+.13*(you+me);
       if(value<cost){cost=value;choice=candidate}
    }
    g.shift.estimate=cost;return choice
 }
 function join(g){
    const r=g.trip;if(!r)return null;
    const a=memory(g);
    if(!a.bird||a.bird.task==='off'){
       a.bird={x:r.x,y:r.y+.18,z:r.z,heading:r.yaw+Math.PI,speed:0,phase:0,task:'follow',
          journey:[],goal:null,i:0,ready:false,travelled:0,blip:0,at:g.now}
    }
    return a.bird
 }
 function dispatch(g,p,task='scout'){
    const b=join(g);if(!b||b.task==='parcel'&&task!=='parcel')return false;
    b.journey=path(g.s,b,p);b.i=0;b.goal={...p};b.task=task;
    b.speed=0;b.ready=false;b.at=g.now;b.travelled=0;b.blip=1;
    if(task==='scout')g.shift.pin={...p};
    Sky.game.cue(g,'ack');return true
 }
 function askBack(g,hush=false){
    const b=g.shift?.bird;
    if(!b||b.task==='off')return false;
    if(b.task==='parcel'){
       const j=J.job(g);
       if(j){j.used=false;j.remote=-1;J.record(g,j)}
    }
    b.task=hush?'off':'follow';b.i=0;b.journey=[];b.goal=null;b.ready=false;b.blip=1;
    if(!hush&&g.trip&&length(b,g.trip)>1.38)headHome(g,b);
    g.shift.pin=null;return true
 }
 function headHome(g,b){
    // Plan to the rider’s current block. When they move, intercept again
    // from the end of this leg. Short-range formation then takes over.
    const r=g.trip;
    b.task='return';b.i=0;b.goal=null;b.ready=false;
    b.journey=path(g.s,b,r);
    b.chase={x:r.x,z:r.z};
    if(r.craft?.kind==='plane'&&b.journey.length)b.journey.at(-1).y=Math.max(b.journey.at(-1).y,r.y)
 }
 function describe(g){
    const b=g.shift?.bird;
    if(!b||b.task==='off'||!g.trip)return 'On call';
    const who=b.task==='parcel'?'Delivering':b.task==='scout'?'Scouting':b.task==='wait'?'At':b.task==='return'?'On the way back':'Flying with you';
    return who+(b.goal&&b.task!=='return'?' '+(R.spots[b.goal.n]?.name||b.goal.name):'')
 }
 function move(b,target,top,dt){
    const d=D(b,target);
    const amount=Math.min(d,top*dt);
    if(amount>.00001){
       const w=amount/d;
       const angle=Math.atan2(target.x-b.x,target.z-b.z);
       if(length(target,b)>.026)b.heading+=norm(angle-b.heading)*(1-Math.exp(-dt*10));
       b.x+=(target.x-b.x)*w;b.z+=(target.z-b.z)*w;b.y+=(target.y-b.y)*w;
       b.travelled+=amount
    }
    b.speed+=(amount/dt-b.speed)*(1-Math.exp(-dt*12));
    return d-amount
 }
 function tick(g,dt){
    const r=g.trip,a=g.shift,b=a?.bird;
    if(!r||!b||b.task==='off'||g.overlay||r.map||r.guide||r.meet||r.room||r.commute||r.ride?.tower||r.ride?.pier)return;
    dt=clamp(dt,.0001,.088);
    b.phase=(b.phase+dt*(3.1+b.speed*.216))%(Math.PI*2);
    b.blip=Math.max(0,b.blip-dt);
    if(b.task==='return'&&b.i<b.journey.length){
       const t=b.journey[b.i];
       if(move(b,t,speed(g)*1.61,dt)>.031)return;
       if(++b.i<b.journey.length)return;
       if(length(b,r)>1.94){headHome(g,b);return}
       b.task='follow';b.journey=[];b.i=0
    }
    if(b.task==='scout'||b.task==='parcel'){
       const next=b.journey[b.i];
       if(next&&move(b,next,speed(g),dt)>.034)return;
       if(++b.i<b.journey.length)return;
       b.ready=true;b.blip=.92;
       if(b.task==='parcel'){
          headHome(g,b);J.remote(g);return
       }
       b.task='wait';
       if(!a.pin?.byFoot)Sky.game.note(g,'Finch   /   Arrived at '+b.goal.name,'radio');
       Sky.game.cue(g,'ack')
    }
    if(b.task==='wait'){
       if(a.pin?.byFoot||length(r,b)>.948){b.heading+=norm(Math.atan2(r.x-b.x,r.z-b.z)-b.heading)*dt*2;return}
       b.task='follow';a.pin=null;b.goal=null
    }
    // The escort target stays next to the pilot's shoulder, not pinned to
    // a screen corner. Banked turns leave a small lag in the flight formation.
    const k=r.craft?.kind==='plane'?3.45:r.craft?.kind==='boat'?2.86:r.car?.bus?2.3:r.car?1.53:1;
    const dx=sin(r.yaw),dz=cos(r.yaw),lead=r.car||r.craft?.kind==='plane'?k*.413:k*.318;
    const t=point(r.x+lead*dx-dz*k*.193,r.y+k*.121+(!g.still?.014*sin(b.phase):0),r.z+lead*dz+dx*k*.193);
    const d=D(b,t);
    if(d>2.7&&length(r,b)>Math.max(k*.947,2.1)&&b.task==='follow'){headHome(g,b);return}
    const v=Math.min(Math.max(k*3.67,speed(g)*1.39),Math.max(.076,d*7.15));
    if(move(b,t,v,dt)<.31)b.task='follow';
    if(d<.164)b.heading+=norm(r.yaw+Math.PI-b.heading)*Math.min(1,dt*4.2);
    if(a.pin&&!a.pin.byFoot&&length(a.pin,r)<1.091)a.pin=null
 }
 function paint(g,cam){
    const b=g.shift?.bird,r=g.trip;
    if(!b||b.task==='off'||!r||r.room||r.meet||r.commute||r.hedge||r.ride||r.wheel||r.vista)return;
    const d=Math.hypot(cam.eye[0]-b.x,cam.eye[1]-b.y,cam.eye[2]-b.z);
    if(d<.112||d>11||!cam.test(b.x,b.y,b.z,.239))return;
    cam.finch={x:b.x,y:b.y,z:b.z,yaw:b.heading,phase:g.still?0:b.phase,pace:g.still?0:b.speed,
       scale:clamp(d*.731,1,2.87),pack:b.task==='parcel',glow:b.blip>.23,blue:!!(g.service?.perks&2)}
 }
 function target(g,cam,dir){
    const p=cam.finch;if(!p)return false;
    const a=cam.eye,u=p.x-a[0],v=p.y-a[1],w=p.z-a[2];
    const t=(u*dir[0]+v*dir[1]+w*dir[2])/Sky.mesh.dot(dir,dir);
    return t>0&&t<4.61&&(u-dir[0]*t)**2+(v-dir[1]*t)**2+(w-dir[2]*t)**2<(.079*p.scale)**2?
       {title:'Talk to Finch',run:()=>Sky.radio.open(g,1)}:false
 }
 return {memory,join,path,choose,address,bearing,dispatch,askBack,describe,move,tick,paint,target,speed,length}
})();
