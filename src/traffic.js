'use strict';
// Cars observe the lamps on the rendered corners. Integrate at a fixed rate
// so queues stay together when a camera changes or a slow frame drops.
Sky.traffic=(()=>{
 const W=Sky.world,{shine}=Sky.mesh;
 const hz=20,dt=1/hz,period=10.8,half=period/2,green=3.51,amber=.743;
 const signals=[],byNode=new Map();
 const lights=[shine(0x52ff9a),shine(0xffc457),shine(0xff4936)];
 const node=(x,z)=>x*100+z;
 const lit=(x,z)=>Math.abs((x-5)/10)<2||z===-5;
 for(let x=-25;x<=25;x+=10)for(let z=-35;z<=35;z+=10)if(lit(x,z)){
    const o={x,z,lag:period*12+z*.0673+x*.0745};
    signals.push(o);byNode.set(node(x,z),o)
 }
 const phase=(q,t,across)=>(q.lag+t+(across?0:half))%period;
 const lamp=(q,t,across)=>{const a=phase(q,t,across);return a<green?0:a<green+amber?1:2};
 function show(m,t,visible,eye){
    for(const q of signals){
       const {x,z}=q;if(!visible(x,z,.38,1.06))continue;
       const high=!!eye&&Math.abs(eye[0]-x)+Math.abs(eye[2]-z)<5;
       for(const across of [true,false]){
          const k=lamp(q,t,across);
          for(let s=-1;s<=1;s+=2){
             const u=x+s*.46-(across?.031*s:0),v=z-s*.459-(across?0:.034*s);
             const du=across?0:.021,dv=across?.021:0;
             for(let i=0;i<3;i++){
                if(!high&&i!==k)continue;
                const h=.354+.042*i,c=i===k?lights[i]:[0x244a44,0x533d29,0x582329][i];
                if(high){
                   const pts=[];
                   for(let j=0;j<8;j++){
                      const angle=j*Math.PI/4,l=.882*Math.cos(angle);
                      pts.push([u+du*l,h+.0175*Math.sin(angle),v+dv*l])
                   }
                   m.poly(pts,c,[x+s*.46,.395,z-s*.459])
                }else m.poly([[u-du,h-.019,v-dv],[u+du,h-.019,v+dv],[u+du,h+.019,v+dv],[u-du,h+.019,v-dv]],c)
             }
          }
       }
    }
 }
 function create(vehicles){
    const lanes=new Map();
    for(const v of vehicles){
       const name=[v.x,v.z,v.across,v.s].join('/');
       if(!lanes.has(name))lanes.set(name,[]);
       lanes.get(name).push(v);
       v.half=v.bus?.276:.14;
       v.lights=[];
       v.limits=[];
       const offset=v.s>0?0:v.dist;
       for(let j=0;j<v.dist/10;j++){
          const d=offset+v.s*(j+1)*10;
          const x=v.x+(v.across?d:0),z=v.z+(v.across?0:d);
          v.lights.push(byNode.get(node(x,z)));
          v.limits.push(1)
       }
    }
    // Lanes are circular outside the camera's city limits.
    for(const arr of lanes.values()){
       arr.sort((a,b)=>a.offset-b.offset);
       arr.forEach((v,i)=>v.leader=arr[(i+1)%arr.length])
    }
    let stamp=null,clock=NaN;
    function rezone(c){
       stamp=c;
       for(const v of vehicles){
          const offset=v.s>0?0:v.dist;
          for(let j=0;j<v.limits.length;j++){
             const d=offset+v.s*(j+.5)*10;
             const x=v.x+(v.across?d:0),z=v.z+(v.across?0:d);
             const busy=c?.strain?.some(n=>{
                const p=Sky.rules.spots[n];
                return Math.abs(p.x-x)+Math.abs(p.z-z)<=5.01
             });
             v.limits[j]=busy?.495:1
          }
       }
    }
    function step(){
       const t=clock/hz;
       // Sample the preceding frame for every lane before committing motion.
       for(const v of vehicles){
          const a=v.leader,index=(v.d/10)|0,q=v.lights[index];
          const gap=(a.d-v.d+(a.d<=v.d?v.dist:0))-a.half-v.half-.085;
          const coast=v.speed*v.limits[index],braking=v.bus?1.33:1.57;
          let speed=Math.min(coast,Math.sqrt(Math.max(0,a.vel*a.vel+2*braking*gap))),room=gap;
          if(q){
             const untilLine=(index+1)*10-v.d-.953-v.half;
             if(untilLine>=-.002){
                const p=phase(q,t,v.across);
                if(p>=green&&(p+dt>=green+amber||untilLine>=v.vel*v.vel/(2*braking))){
                   room=Math.min(room,Math.max(0,untilLine));
                   speed=Math.min(speed,Math.sqrt(Math.max(0,2*braking*untilLine)))
                }
             }
          }
          v.next=Math.max(0,Math.min(speed,room*hz,v.vel+(v.bus?.683:.891)*dt));
       }
       for(const v of vehicles){
          v.prev=v.d;v.brake=v.next<.063||v.next<v.vel-.051;
          v.vel=v.next;v.d+=v.vel*dt;if(v.d>=v.dist)v.d-=v.dist
       }
       clock++
    }
    function at(t,c){
       if(stamp!==c)rezone(c);
       const target=Math.max(0,t)*hz,tick=Math.floor(target);
       if(!Number.isFinite(clock)||clock>tick+1||tick-clock>hz*1.8){
          // A short deterministic run-in after a rewind or background tab.
          clock=tick-hz*3;
          for(const v of vehicles){
             v.d=(v.offset+clock*dt*v.speed%v.dist+v.dist)%v.dist;v.vel=v.speed;
          }
       }
       while(clock<=tick)step();
       const f=(target-tick)*dt;
       for(const v of vehicles){
          const d=v.prev+f*v.vel;
          v.at=d>=v.dist?d-v.dist:d
       }
       return vehicles
    }
    return {at}
 }
 return {create,show,lit,lamp,signals,period}
})();
