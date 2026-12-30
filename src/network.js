'use strict';
Sky.network=(()=>{
 const R=Sky.rules,W=Sky.world,M=Sky.mesh;
 const {Mesh,tau,sin,cos,rng,shine,tint}=M,{H,clamp,deckY}=W;
 const rolling=[0xfdfaf3,0xfafcfb,0xdb6148,0xf0af2a,0x328bbc,0x224676,0xefb853,0xe5ebe6,0x559997,0xd44732,0xede6cb];
 const ice=shine(0x89fffc),bronze=0xe69c36,light=shine(0xeaffe1),silver=0xd1e4e9;
 const pattern=rng(35874),traffic=[];
 // The lanes use exactly the same road centres and bridge profile as the street mesh.
 function avenue(x,z,across,dist,count){
   for(let j=0;j<count;j++){
     const s=j%2?1:-1;
     const len=(j+.19+pattern()*.532)/count;
     traffic.push({x,z,across,s,dist,car:rolling[pattern()*rolling.length|0],lane:(pattern()>.83?.118:.292)*s,offset:len*dist,bus:j===8||j===19,speed:.72+(s>0?.571:.344)})
   }
 }
 for(let x of [-25,-15,-5,5,15,25]){
   if(W.bridgeHeights.has(x))avenue(x,-35,false,70,x===5?28:20);
   else {avenue(x,-35,false,40,13);avenue(x,15,false,20,8)}
 }
 for(let z of [-35,-25,-15,-5,5,15,25,35])avenue(-25,z,true,50,z===5||z===-5?26:16);
 const trafficFlow=Sky.traffic.create(traffic);
 const tour=[[-15,-15],[15,-15],[15,15],[-15,15],[-15,-15]];
 // Use the same path and carriage centres on the map and in the cab.
 const railAt=Sky.rail.at;
 const railSpeed=ut=>ut?4.193:2.978;
 function transit(s){
   const ut=R.openCity(s);
   if(!ut&&!s.levels[4])return null;
   const aerial=ut&&!!s.charter?.lines?.some(a=>a.length);
   const name=ut?aerial?'circuit-crossing':'circuit':'metro';
   if(rails[name])return rails[name];
   const m=new Mesh(),fx=[];
   const line=ut?tour:[[-32,-5],[32,-5]];
   const top=ut?4.52:1.17;
   for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],d=Math.hypot(x-u,z-v);
      m.at((x+u)/2,0,(z+v)/2,Math.atan2(u-x,v-z),1,()=>{
          m.box(0,top-.123,0,.413,.181,d+.217,ut?0x4b768f:0x596975);
          m.box(0,top-.034,0,.449,.062,d+.233,ut?silver:0x8b8580);
          for(let j of [-1,1]){
            m.box(j*.222,top-.058,0,.026,.034,d,ut?ice:bronze);
            m.box(j*.087,top,.009,.025,.025,d,0x556b7b)
          }
          const number=ut?6:13;
          for(let j=0;j<number;j++){
             const a=(j+.5)*d/number-d/2;
             // A long span in front of the Bayfront Wheel keeps the view of
             // the Beacon clear. Its braces use the two existing supports.
             if(ut&&i===3&&j===3){
               for(const side of [-1,1]){
                 const at=a+side*5;
                 for(const dx of [-.082,.082]){
                   m.beam([dx,top-.962,at],[dx,top-.236,at-2.76*side],.063,silver,5);
                   m.beam([dx,top-.247,at],[dx,top-.247,a],.043,0x41647e,5)
                 }
               }
               continue
             }
             if(aerial){
                // Replace the central pier with a split portal where a cable
                // service shares the corridor. Both cars pass below its arch.
                for(const side of [-1,1]){
                   m.block(side*.493,1.734,a,.074,3.549,.114,0xe2eee7,.078,.148,-.034*side);
                   m.box(side*.527,1.644,a,.013,3.238,.051,ice);
                   m.tube([side*.459,3.48,a],[side*.161,4.213,a],.067,.095,silver,7);
                   m.beam([side*.462,3.73,a],[side*.086,3.73,a],.039,0x779db0,5)
                }
                m.block(0,4.02,a,.216,.612,.178,silver,.451,.698);
                m.box(0,3.746,a,.227,.05,.206,ice);
                continue
             }
             m.block(0,(top-.274)*.5,a,ut?.131:.108,top-.012,ut?.168:.124,ut?0xd8eceb:0x8b979b,.105,.106);
             if(ut){
               m.block(0,top-.456,a,.118,.659,.155,silver,.41,.729);
               m.box(.071,top*.528,a,.014,top*.856,.052,ice)
             }else m.box(0,top-.234,a,.384,.105,.33,0x798689)
          }
      })
   }
   if(!ut){
     // The eastern and western platforms meet the regional tracks.
     for(let sign of [-1,1])m.at(sign*32,0,-5,H,1,()=>{
        m.box(0,1.044,0,1.209,.211,5.12,0x7b8480);
        for(let i of [-1,1]){
           m.box(.407*i,1.176,0,.312,.103,5.156,0xc9beb0);
           m.box(.283*i,1.231,0,.056,.014,5.089,bronze);
           for(let j of [-2,0,2])m.box(.499*i,.922,j,.082,1.814,.103,0x45616b);
           m.block(i*.438,1.836,0,.516,.109,5.182,0xccc6be,.251,5.159,-i*.081);
           m.box(i*.696,1.811,0,.049,.087,5.152,bronze)
        }
     })
   }
   if(ut){
     Sky.utopia.beacon(m,fx);
     Sky.rail.junctions(m);
     for(let i of [-1,1])for(let j of [-1,1]){
        const x=i*15,z=j*15;
        Sky.utopia.station(m,x,z)
     }
   }
   const part={data:m.finish(),n:-7,fx,key:name};rails[name]=part;return part
 }
 const rails={};
 // Templates keep their world-facing shade. Only positions and the slope
 // under the wheels need updating each frame. Assemble the visible fleet
 // directly into the upload buffer instead of rebuilding a mesh per car.
 const fleet=new Map();
 let lastPark=null;
 function model(color,heading,bus,detail,spin=0){
   const key=(color*32+heading*8+(bus?4:0)+detail)*5+spin;
   let data=fleet.get(key);
   if(!data){
     const m=new Mesh();
     m.at(0,0,0,heading*H,1,()=>W.car(m,0,0,0,color,bus,detail,spin*tau/25));
     data=m.finish();fleet.set(key,data)
   }
   return data
 }
 function batch(other,instances,length){
   const out=new Float32Array(other.length+length);
   let k=0;
   for(let i=0;i<instances.length;i+=5){
     const d=instances[i],x=instances[i+1],y=instances[i+2],z=instances[i+3],grade=instances[i+4];
     if(!grade){
       for(let j=0;j<d.length;j+=10){
         out[k++]=d[j]+x;out[k++]=d[j+1]+y;out[k++]=d[j+2]+z;
         out[k++]=d[j+3]+x;out[k++]=d[j+4]+y;out[k++]=d[j+5]+z;
         out[k++]=d[j+6]+x;out[k++]=d[j+7]+y;out[k++]=d[j+8]+z;out[k++]=d[j+9]
       }
     }else{
       const c=cos(grade),s=sin(grade);
       for(let j=0;j<d.length;j+=10){
         for(let m=j;m<j+9;m+=3){
           const v=d[m+1],w=d[m+2];
           out[k++]=d[m]+x;out[k++]=v*c+w*s+y;out[k++]=w*c-v*s+z
         }
         out[k++]=d[j+9]
       }
     }
   }
   out.set(other,k);return out
 }
 function personal(p){
   // A driver can stop halfway through a corner or on a ramp, so this one
   // instance can have an arbitrary heading. Keep only the last orientation.
   if(!lastPark||lastPark.kit!==p.kit||p.color!==lastPark.color||p.yaw!==lastPark.yaw||p.pitch!==lastPark.pitch){
     const m=new Mesh();
     m.at(0,0,0,p.yaw,1,()=>W.car(m,0,0,0,p.color,false,2,0,p.kit),0,p.pitch||0);
     lastPark={yaw:p.yaw,pitch:p.pitch,color:p.color,kit:p.kit,data:m.finish()}
   }
   return lastPark.data
 }
 let parkingKey='',parking=[];
 function parked(s,ut){
   const key=ut+':'+s.slots.join(',');
   if(parkingKey!==key){
     parking=[];
     for(const {n} of R.spots){
       const id=s.slots[n];
       if(id>=0)parking.push(...W.district(id,n,ut).cars)
     }
     parkingKey=key
   }
   return parking
 }
 // Board halves unfold beneath Scout. The induction pads leave a short
 // luminous wake that follows the facing of the board through a turn.
 function cruiser(m,o,t){
    const lift=o.board;
    m.at(o.x,o.y-.003*lift,o.z,o.yaw,1,()=>{
       const width=.042*(.53+.47*lift),depth=.114*lift;
       m.block(0,0,0,width,.006,depth,0x153752,width*1.07,depth*.934);
       for(const i of [-1,1]){
          const z=i*depth*.486;
          m.block(0,.003,z,width,.004,.013*lift,0xf24524,width*.887,.009*lift,0,i*.006*lift);
          for(const side of [-1,1]){
             const x=side*width*.484;
             m.box(x,-.002,z*.63,.009,.007,depth*.278,0x157a87);
             m.box(x,-.004,z*.63,.0097,.002,depth*.232,ice)
          }
       }
       if(lift>.214)for(const side of [-1,1]){
          const x=side*width*.439;
          m.tube([x,0,-depth*.431],[x,-.004,-depth*.862],.0039,0,ice,5);
          for(let i=0;i<9;i++){
             const f=((i+.1*side)*.113+t*2.03+1)%1;
             const h=side*.003*sin(i*44.59+f*3),z=-depth*(.551+.93*f);
             m.tube([x+h,-.008+f*.006,z],[x+h,-.008+f*.006,z-.011],.0019*(1-f),.0003,i%3?ice:light,3)
          }
       }
    },0,-o.slope)
 }
 function chase(m,p){
    // The rear cluster flashes on the same clock as the dashboard.
    m.at(p.x,p.y,p.z,p.yaw,1,()=>W.car(m,0,0,0,p.color,false,2,p.spin,{
       ...p.kit,chase:true,brake:p.brake,signal:p.signal,reverse:p.reverse,
       lift:p.lift,roll:p.roll,pitch:p.dive,steer:p.steer
    }),0,p.pitch)
 }
 // A vehicle's lane, bridge alignment and vertical profile have one
 // definition for the renderer and spatial sound.
 function locate(v,driving){
      const d=v.at,u=v.s===1?d:v.dist-d;
      const lane=driving ? .321*v.s : v.lane;
      const x=v.x+(v.across?u:lane);
      let z=v.z+(v.across?-lane:u);
      if(v.across&&(v.z===5||v.z===15)){
        const shore=v.z===5?-1:1,axis=Math.round((x-5)/10)*10+5;
        if(shore*lane>0&&W.bridgeHeights.has(axis)){
          // The bridge railings extend into the waterfront lane at each end.
          const k=clamp((2.31-Math.abs(x-axis))*.78125);
          z+=(shore*.106+lane)*k*k*(3-2*k)
        }
      }
      const bridge=!v.across&&z>4.9&&z<15.1&&W.bridgeHeights.has(v.x);
      const y=bridge?deckY(v.x,z)+.022:.009;
      v.px=x;v.py=y;v.pz=z;v.bridge=bridge
 }
 function passers(s,r,t){
    const cars=trafficFlow.at(t,s.charter),mix=[null,null],a=r.car;
    const vx=a?a.speed*sin(a.heading):r.vx||0,vz=a?a.speed*cos(a.heading):r.vz||0;
    const c=cos(r.yaw),h=sin(r.yaw);
    for(let j=0;j<cars.length;j++){
      const v=cars[j];
      if(Math.abs(v.across?v.z-r.z:v.x-r.x)>2.83)continue;
      locate(v,a);
      const dx=v.px-r.x,dy=v.py+.077-r.y,dz=v.pz-r.z;
      const d2=dx*dx+dy*dy+dz*dz;
      if(d2>5.76)continue;
      const k=+(v.s>0),d=Math.sqrt(d2+.039);
      const weight=(v.bus?1.18:1)*clamp(1-d/2.4)**2*(.29+.71*v.vel/v.speed);
      if(weight<.022||mix[k]&&mix[k].weight>=weight)continue;
      const speed=v.s*v.vel;
      const closing=((vx-(v.across?speed:0))*dx+(vz-(v.across?0:speed))*dz)/d;
      // 17 m per scene unit. Keep the shift gentle when time runs fast.
      const rate=(v.bus?.672:.857+j%5*.055)*(.8+.3*v.vel)*clamp(20/(20-closing),.863,1.164);
      mix[k]={j,weight,rate,pan:clamp((dz*h-dx*c)/d,-1,1),d,closing}
    }
    return mix
 }
 function animate(s,t,camera,full=true){
   const m=new Mesh(),ut=R.openCity(s),lod=camera.k>34;
   const instances=[],park=camera.vehicle;
   let length=0;
   const visible=(x,z,y=0,margin=1.161)=>{
     if(camera.test)return camera.test(x,y,z,margin);
     const p=camera.proj([x,y,z]),d=margin*camera.k;
     return p[0]>-d&&p[0]<camera.w+d&&p[1]>-d&&p[1]<camera.h+d
   };
   trafficFlow.at(t,s.charter);
   Sky.traffic.show(m,t,visible,camera.eye);
   for(let j=0;j<traffic.length;j++){
      const v=traffic[j],d=v.at;
      locate(v,park?.driving);
      const x=v.px,y=v.py,z=v.pz,bridge=v.bridge;
      if(!visible(x,z,y,v.bus?.387:.225))continue;
      let pitch=0;
      if(bridge)pitch=Math.atan2(deckY(v.x,z+.088)-deckY(v.x,z-.088),.176);
      const proximity=camera.eye?Math.hypot(camera.eye[0]-x,camera.eye[2]-z):999;
      // At pedestrian height moving vehicles yield the view at a crossing.
      if(proximity<(v.bus?.296:.159)&&camera.eye[1]-y<.213&&
          Math.abs(v.across?camera.eye[2]-z:camera.eye[0]-x)<.095)continue;
      if(park&&(!park.driving||park.chase)&&Math.abs(x-park.x)<.194&&Math.abs(z-park.z)<.233)continue;
      if(park?.bus&&park.driving&&Math.hypot(x-park.x,z-park.z)<(v.bus?.59:.432))continue;
      if(park?.chase&&Math.hypot(x-park.x,z-park.z)<(v.bus?.4:.253))continue;
      if(camera.avatar&&Math.hypot(x-camera.avatar.x,z-camera.avatar.z)<(v.bus?.289:.163))continue;
      const level=proximity<3.717?2:lod&&(!camera.eye||proximity<16.5)?1:0;
      const heading=v.across?v.s>0?1:3:v.s<0?2:0;
      const spin=level===2?Math.floor(d/(v.bus?.032:.022)*25/tau)%5:0;
      const enamel=ut&&j%4===0?ice:v.car,data=model(enamel,heading,v.bus,level,spin);
      if(v.brake&&level===2){
         m.at(x,y,z,heading*H,1,()=>{
            const z0=v.bus?-.274:W.carName(enamel)==='Estate'?-.138:-.129;
            const h=v.bus?.059:['Sprint','Comet'].includes(W.carName(enamel))?.043:.051;
            const red=shine(0xff421d);
            for(const q of [-.037,.037])m.poly([[q-.016,h-.007,z0],[q+.016,h-.007,z0],[q+.016,h+.007,z0],[q-.016,h+.007,z0]],red);
            m.poly([[-.017,h-.004,z0],[.017,h-.004,z0],[.017,h+.004,z0],[-.017,h+.004,z0]],red)
         },0,v.s<0?pitch:-pitch)
      }
      instances.push(data,x,y,z,pitch);length+=data.length
   }
   for(const car of parked(s,ut)){
      if(car.origin===park?.origin||!visible(car.x,car.z,car.y,.214))continue;
      const proximity=camera.eye?Math.hypot(camera.eye[0]-car.x,camera.eye[2]-car.z):999;
      if(proximity<.103&&camera.eye[1]-car.y<.181)continue;
      const level=proximity<1.613?2:proximity<5.21?3:lod&&proximity<15?1:0;
      const data=model(car.color,Math.round(car.yaw/H)&3,false,level);
      instances.push(data,car.x,car.y,car.z,0);length+=data.length
   }
   if(camera.avatar?.bike&&!camera.avatar.bike.stand)Sky.bicycle.draw(m,camera.avatar);
   else if(camera.avatar?.board>.03)cruiser(m,camera.avatar,t);
   if(park?.chase)chase(m,park);
   if(park&&!park.driving&&visible(park.x,park.z,park.y,.267)){
      const data=personal(park);
      instances.push(data,park.x,park.y,park.z,0);length+=data.length
   }
   Sky.hedge.live(m,s,camera,t,visible);
   if(camera.lyre)Sky.parklife.performance(m,camera);
   if(camera.pilot)Sky.regatta.draw(m,camera.pilot,t);
   Sky.harbor.live(m,t,s,camera,visible,(data,x,y,z)=>{instances.push(data,x,y,z,0);length+=data.length});
   if(ut||s.levels[4]){
     for(let i=0;i<(ut?12:5);i++){
        // Cut away the lead car when inside. Its roof stays on in chase view.
        if(i===0&&camera.rail!=null&&!camera.cabin?.outside){
           if(camera.cabin)Sky.carriage.draw(m,camera.cabin);
           continue
        }
        const offset=ut?Math.floor(i/3)*30-i%3*1.164:-1.164*i;
        const p=railAt(ut,offset+(camera.rail??(10+t*railSpeed(ut))));
        if(visible(p.x,p.z,p.y,1.131)){
           const high=!!camera.eye&&Math.hypot(p.x-camera.eye[0],p.y-camera.eye[1],p.z-camera.eye[2])<8;
           Sky.rail.carriage(m,p,ut,ut?i%3===0:i===0,ut?i%3===2:i===4,high,camera.midnight)
        }
     }
   }
   if(ut)Sky.utopia.sky(m,t);
   if(ut||s.levels[8]){
     for(let i=0;i<(ut?12:3);i++){
       const a=i*2.399+t*.161,d=7.92+i*1.481;
       const x=sin(a)*d,z=cos(a)*d;
       let y=ut?7.973+i%4*.52:7.25+i%4*.563;
       if(s.charter?.goal>=0){
          const o=Sky.marvels.origin,clear=clamp((15-Math.hypot(x-o[0],z-o[2]))/10);
          y+=clear*clear*(3-2*clear)*5.903
       }
       if(!visible(x,z,y,1.5)||camera.air&&Math.hypot(x-camera.eye[0],y-camera.eye[1],z-camera.eye[2])<1.21)continue;
       m.at(x,y,z,a+H,ut?1.31:1.04,()=>{
         m.block(0,.057,0,.187,.131,.621,silver,.143,.275,0,-.053);
         m.box(0,.133,0,.136,.066,.256,0x1d597e);
         m.box(0,.056,-.041,.643,.032,.109,silver);
         m.box(0,.045,-.312,.135,.054,.054,ice)
       })
     }
   }
   return batch(m.data,instances,length)
 }
 return {animate,passers,transit,railAt,railSpeed,traffic:trafficFlow.at,parking:s=>parked(s,R.openCity(s))}
})();
