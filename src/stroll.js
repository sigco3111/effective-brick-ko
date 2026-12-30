'use strict';
// Directions on foot follow the walkable ground, independently of Finch's
// flight. Rendering only consumes a thin strip of the route in front of us.
Sky.stroll=(()=>{
 const F=Sky.footpaths,R=Sky.rules,{clamp}=Sky.world;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const dot=(x,z)=>({x,z});
 // Validate at the same stride the movement controller uses. A crossing
 // has to clear the whole bridge ramp, not just its two end points.
 function clear(s,a,b){
    const dx=b.x-a.x,dz=b.z-a.z,count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*34));
    for(let j=1;j<=count;j++)if(!F.canStand(s,a.x+dx*j/count,a.z+dz*j/count))return false;
    return true
 }
 function survey(s,from,to,scale){
    const width=72*scale+1,n=width*width,goal=dot(to.x,to.z);
    const closed=new Uint8Array(n),came=new Int32Array(n),cost=new Float32Array(n).fill(Infinity);
    const ix=(x,z)=>(x+36)*scale+(z+36)*scale*width;
    const point=id=>dot((id%width)/scale-36,Math.floor(id/width)/scale-36);
    const queue=[];
    function add(j){
       let i=queue.length,p=(i-1)>>1;
       while(i&&queue[p].f>j.f){queue[i]=queue[p];i=p;p=(p-1)>>1}
       queue[i]=j
    }
    function pop(){
       const item=queue[0],last=queue.pop();
       if(queue.length){
          let i=0;
          while(i*2+1<queue.length){
             let j=i*2+1;
             if(j+1<queue.length&&queue[j+1].f<queue[j].f)j++;
             if(queue[j].f>=last.f)break;
             queue[i]=queue[j];i=j
          }
          queue[i]=last
       }
       return item
    }
    const x0=Math.round(from.x*scale),z0=Math.round(from.z*scale);
    const heuristic=(x,z)=>{
       const a=Math.abs(goal.x-x),b=Math.abs(goal.z-z);
       // Favor direct routes. The small bias limits expansion down parallel
       // alleys and keeps route changes responsive on phones.
       return 1.25*(Math.max(a,b)+.414*Math.min(a,b))
    };
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
       const x=(x0+u)/scale,z=(z0+v)/scale,i=ix(x,z),p=dot(x,z);
       if(!F.canStand(s,x,z)||!clear(s,from,p))continue;
       came[i]=-1;cost[i]=dist(from,p);
       add({x,z,i,f:cost[i]+heuristic(x,z)})
    }
    let count=0;
    while(queue.length&&count++<12500){
       const a=pop(),i=a.i;
       if(closed[i])continue;
       closed[i]=1;
       if(dist(a,goal)<1.82&&clear(s,a,goal)){
          const points=[goal];for(let j=i;j>=0;j=came[j])points.push(point(j));
          points.push(dot(from.x,from.z));points.reverse();
          const result=[points[0]];
          for(let j=0;j<points.length-1;){
             let k=Math.min(points.length-1,j+scale*5);
             while(k>j+1&&!clear(s,points[j],points[k]))k--;
             if(dist(points[j],points[k])>.0001)result.push(points[k]);
             j=k
          }
          return result
       }
       for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz){
          const j=i+dx+dz*width;
          if(closed[j])continue;
          const x=a.x+dx/scale,z=a.z+dz/scale;
          const side=Math.min(Math.abs(Math.abs(x%10)-5),Math.abs(Math.abs(z%10)-5));
          const value=cost[i]+(dx*dz?1.414:1)*(side<=.51?1:1.129)/scale;
          if(value+.0001>=cost[j]||!F.canStand(s,x,z)||!clear(s,a,dot(x,z)))continue;
          came[j]=i;cost[j]=value;add({x,z,i:j,f:value+heuristic(x,z)})
       }
    }
    return null
 }
 function route(s,from,to){
    if(!F.canStand(s,from.x,from.z)||!F.canStand(s,to.x,to.z))return null;
    if(clear(s,from,to))return [dot(from.x,from.z),dot(to.x,to.z)];
    return survey(s,from,to,2)||survey(s,from,to,4)||survey(s,from,to,8)
 }
 function destination(s,n){
    if(n>30)return Sky.bay.destination(n);
    if(n===30)return {x:5.456,z:10.35};
    if(R.spots[n])return F.spawn(s,n)
 }
 function steps(path){
    const lengths=[0];
    for(let j=1;j<path.length;j++)lengths.push(lengths[j-1]+dist(path[j],path[j-1]));
    return {path,lengths,total:lengths[lengths.length-1],along:0,index:0,offset:0}
 }
 function nearest(v,p){
    let error=Infinity;
    for(let i=1;i<v.path.length;i++){
       const a=v.path[i-1],b=v.path[i],x=b.x-a.x,z=b.z-a.z;
       const k=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/Math.max(.00001,x*x+z*z));
       const d=(a.x+x*k-p.x)**2+(a.z+z*k-p.z)**2;
       if(d>=error)continue;
       error=d;v.index=i-1;v.along=v.lengths[i-1]+k*(v.lengths[i]-v.lengths[i-1])
    }
    v.offset=Math.sqrt(error);
    v.distance=Math.max(0,v.total-v.along)+v.offset
 }
 function sample(v,t){
    const {path,lengths}=v;
    let i=1;while(i+1<lengths.length&&lengths[i]<t)i++;
    const a=path[i-1],b=path[i],span=lengths[i]-lengths[i-1]||1;
    const dx=(b.x-a.x)/span,dz=(b.z-a.z)/span;
    const u=clamp(t-lengths[i-1],0,span);
    return {x:a.x+u*dx,z:a.z+u*dz,dx,dz}
 }
 // Map directions are transient, never a resident errand, a job or a change
 // to the saved city. A player can take the wheel back at any point.
 function available(g){
    const r=g.trip;
    return !!r&&!r.car&&!r.craft&&!r.ride&&!r.wheel&&!r.fly&&!r.room&&!r.meet&&!r.hedge&&!r.vista&&!r.commute&&!r.invitation&&
       r.errand==null&&!g.shift?.job&&g.shift?.bird?.task!=='parcel'
 }
 function current(g){
    const m=g.shift,v=m?.walk;
    return v&&v.pin===m.pin&&v.city===g.s&&available(g)?v:null
 }
 function active(g){return available(g)&&!g.trip.map&&!g.trip.guide&&!g.overlay}
 function find(g,p,auto){
    const r=g.trip,points=route(g.s,r,p);
    if(!points||points.length<2)return null;
    const v=Object.assign(steps(points),{pin:p,city:g.s,recheck:g.now+.65,at:dot(r.x,r.z),auto,speed:0});
    nearest(v,r);v.ahead=sample(v,.72);return v
 }
 function finish(g,arrived){
    const m=g.shift,v=m?.walk;
    if(!v)return;
    m.walk=null;
    if(m.pin!==v.pin)return;
    if(m.bird?.task==='wait'||m.bird?.task==='scout')Sky.finch.askBack(g);
    m.pin=null;
    if(arrived){
       Sky.game.note(g,'Arrived at '+v.pin.name,'pin');
       Sky.game.cue(g,'bell')
    }
 }
 function start(g){
    const r=g.trip;
    if(!available(g)||!r.map)return false;
    const n=r.selected,end=destination(g.s,n);
    if(!end)return false;
    const p={...Sky.finch.address(g,n),x:end.x,z:end.z,y:F.ground(g.s,end.x,end.z)+.241,byFoot:true};
    if(dist(r,p)<.116){
       finish(g,false);Sky.roam.toggle(g,'back');
       Sky.game.note(g,'Already at '+p.name,'pin');return true
    }
    const v=find(g,p,true);
    if(!v){
       Sky.game.note(g,'No clear footpath. Try fast travel.','walk');return true
    }
    if(!Sky.finch.dispatch(g,p))return false;
    v.pin=g.shift.pin;g.shift.walk=v;
    r.map=false;r.hint=false;g.focus=g.toast=null;Sky.roam.clear(g);return true
 }
 function toggle(g){
    const v=current(g);
    if(!v)return false;
    if(v.auto)v.auto=false;
    else{
       const next=find(g,v.pin,true);
       if(!next){Sky.game.note(g,'Take a few steps toward the street.','walk');return true}
       g.shift.walk=next
    }
    Sky.game.cue(g,'gear');return true
 }
 function update(g){
    const r=g.trip,m=g.shift;
    if(!m?.walk)return;
    let v=current(g);
    if(!v){finish(g,false);return}
    if(!active(g))return;
    if(dist(v.pin,r)<(v.auto?.032:.32)){finish(g,true);return}
    nearest(v,r);
    // Replan only after a real detour. Ignore pauses, camera moves and
    // tiny differences in the walk controller's substeps.
    if(!v.auto&&v.offset>.71&&g.now>=v.recheck&&dist(v.at,r)>.17){
       v.recheck=g.now+.72;v.at=dot(r.x,r.z);
       const next=find(g,v.pin,false);
       if(next)m.walk=v=next
    }
    v.ahead=sample(v,v.along+Math.max(.22,.76-v.offset))
 }
 // Walk the same collision mesh as the player. Advance to one corner at a
 // time, so a long frame can't take a shortcut through a wall or a railing.
 function coast(g,dt,manual){
    const v=current(g);
    if(!v?.auto||!active(g))return false;
    const r=g.trip;
    if(manual){v.auto=false;return false}
    const bike=Sky.follow.enabled(g)&&g.settings.bike;
    const top=bike?2.83:1.89;
    v.speed+=(Math.min(top,.43+v.distance*2)-v.speed)*(1-Math.exp(-dt*6));
    let budget=v.speed*dt;
    for(let j=v.index+1;j<v.path.length&&budget>.000005;j++){
       const q=v.path[j],d=dist(q,r);
       if(d<.000005)continue;
       const k=Math.min(1,budget/d),dx=(q.x-r.x)*k,dz=(q.z-r.z)*k;
       const [x,z]=F.walk(g.s,r.x,r.z,dx,dz);
       const slip=Math.hypot(r.x+dx-x,r.z+dz-z);
       r.x=x;r.z=z;budget-=d*k;
       if(slip>.00001){
          // A tight corner can collide on a finer substep. Stop if the
          // approach stays blocked so input always takes priority.
          v.slips=(v.slips||0)+1;
          if(v.slips>=3){
             const next=find(g,v.pin,true);
             if(next&&!v.retried){next.retried=true;g.shift.walk=next}
             else v.auto=false
          }
          break
       }
       v.slips=0
    }
    r.moved=true;
    const q=sample(v,v.along+.84),yaw=Math.atan2(q.x-r.x,q.z-r.z)-r.yaw;
    if(v.distance>.17)r.yaw+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(g.still?1:1-Math.exp(-dt*7.16));
    const angle=Sky.follow.enabled(g)?.12:-.104;
    r.pitch+=(angle-r.pitch)*(g.still?1:1-Math.exp(-dt*7));
    return true
 }
 function paint(g,cam){
    const v=current(g);
    if(!v||!active(g)||v.distance<.21)return;
    // Each two-tone chevron is anchored to the street. Reuse it until the
    // next marker is passed, including when the player spins the camera.
    const stride=.577,first=Math.ceil((v.along+.365)/stride);
    if(first===v.first){cam.directions=v.strip;return}
    const {Mesh,shine}=Sky.mesh,m=new Mesh();
    for(let j=first;j<first+14&&j*stride<v.total;j++){
       const p=sample(v,j*stride),a=p.dx,b=p.dz;
       // A chevron may straddle a curb. Keep its edges level even there.
       const base=Math.max(F.ground(g.s,p.x,p.z),F.ground(g.s,p.x-.096*b,p.z+.096*a),
          F.ground(g.s,p.x+.096*b,p.z-.096*a),F.ground(g.s,p.x+.084*a,p.z+.084*b));
       const bit=(x,z,h)=>[p.x+x*b+z*a,base+h,p.z-x*a+z*b];
       const arrow=(size,h,color)=>{
          const l=bit(-size,-size*.68,h),r=bit(size,-size*.68,h),top=bit(0,size*.757,h),mid=bit(0,-size*.113,h);
          m.raw(l,top,mid,color);m.raw(mid,top,r,color)
       };
       arrow(.101,.012,shine(0x14294a));
       arrow(.078,.013,shine(j%4===0?0xfff5cc:0xffc431))
    }
    v.first=first;v.strip=cam.directions=m.finish()
 }
 return {route,destination,steps,nearest,sample,clear,available,current,start,toggle,update,coast,paint}
})();
