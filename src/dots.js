'use strict';
// Residents share a city address and a clock across the two cameras. Positions
// are evaluated analytically, so no save migration, spawn timer or path search.
Sky.dots=(()=>{
 const M=Sky.mesh,{sin,cos,tau,rng}=M,{spots}=Sky.rules;
 const {cast,swatches}=Sky.dotModel,{clamp}=Sky.world;
 const pi=Math.PI,Q=pi/2,curb=.043;
 const lo=.317,hi=4.414,bend=.117,straight=hi-lo-2*bend,side=straight+Q*bend,perimeter=4*side;
 const coats=[0xffce48,0x285488,0x852565,0xe94a3d,0x993956,0x3b679c,0x138a79,0x5d49a8,0xf16f29,0xc03252,0xc8ecff,0xf2efca];
 const outfits=[1,2,4,5,6,7,8,9,10,12,12,13];
 const names=['Pogo','Flint','Berry','Cricket','Iris','Ollie','Rue','Kit','Lux','Basil','Poppy','Tess','Biscuit','Blue','Dotty','Rune','Marble','Scout','Rio','Scout','Taffy','Zip','Pico','Cass','Sunny','Pepper','Robin','Jo','Kai','Rook','Mel','Luma','Rye','Juno','Bram','Mint','Coco','Nico','Tuck','Goldie','Kip','Bay','Boba','Fenn','Toby','Indigo','Peach','Lemon','Bear','Moss','Ori'];
 if(Sky.cinema)for(let j=0;j<names.length;j++)names[j]+=' '+Sky.cinema.surnames[j];
 function walker(r,seed,pos){
    const any=arr=>arr[r()*arr.length|0];
    const id=any(outfits),scale=(.8+.246*r())/17;
    return {id,seed,pos,scale,stride:1.02+.132*r(),walk:1,
       color:any(swatches),coat:any(coats),trim:any(coats),name:any(names)}
 }
 const routes=spots.map(p=>{
    const r=rng(546727+191*p.n);
    return [0,1,2,3].map(q=>{
       const speed=.072+r()*.029,sign=(p.n+q)%2?-1:1,people=[];
       const count=7+(r()*4|0),shift=r();
       for(let j=0;j<count;j++){
          const pos=(j+r()*.53+shift)*perimeter/count;
          const index=200+p.n*100+q*25+2*j;
          people.push(walker(r,index,pos));
          if(r()<.32)people.push(walker(r,index+1,pos+.18+r()*.054))
       }
       return {speed,sign,people,q}
    })
 });
 const bridges=[...Sky.world.bridgeHeights.keys()].flatMap((x,j)=>{
    const r=rng(j+3478);
    return [-1,1].map(s=>({x,lane:x+s*(x===-15?.46:.49),speed:.075+r()*.014,off:r()*18.73,person:walker(r,102+j*2+s,0)}))
 });
 // People at work and at play. Positions in the venue's local metres.
 // Speakers, passers-by and these small casts all use the same skeleton.
 const rooms={
    2:[
       ['Sage',2,-4.94,.012,-.446,1.268,1.06,0x18b994,0x3a4998,'stall'],
       ['Orla',5,.29,.012,-5.392,.08,1.029,0xffad35,0x823663,'stall'],
       ['Lime',2,4.94,.012,-.446,-1.268,1.06,0x9ccc41,0x2c727b,'stall']
    ],
    3:[
       ['Thimble',3,2.594,.666,-2.106,-.455,.781,0x9849de,0x3c428c,'court']
    ],
    4:[
       ['Kite',9,-2.624,.45,-5.145,.064,.777,0xff993b,0x5f3b87,'train'],
       ['Lilac',13,2.624,.45,-5.145,-.092,.786,0x9b75f5,0xffae34,'train'],
       ['Tansy',5,5.248,.45,-5.145,-.092,.74,0x46c66e,0x385497,'train']
    ],
    6:[
       ['June',6,-4.101,.379,-1.237,2.753,.724,0xef4788,0x8646a4,'desk'],
       ['Ravi',10,4.014,.379,-1.223,-2.661,.706,0xffab39,0x3f8baa,'desk'],
       ['Finch',9,4.023,.379,3.632,-2.803,.712,0x41cfb2,0x49528e,'desk']
    ],
    12:[
       ['Mimi',12,-4.798,.403,1.556,1.875,.692,0xffbb32,0x8d3169,'jazz'],
       ['Rhythm',4,4.795,.403,1.562,-1.851,.694,0x2ebfdc,0x69268c,'jazz'],
       ['Polly',9,4.798,.403,3.141,-1.881,.699,0xff5689,0x1c8d7f,'jazz']
    ]
 };
 for(const key in rooms)rooms[key]=rooms[key].map(([name,id,x,y,z,yaw,scale,color,coat,role],i)=>
    ({name,id,x,y,z,yaw,scale,color,coat,role,seed:5100+key*10+i,walk:0,sit:role!=='stall'}));
 function activity(o,cam,t){
    const r=cam.room,dt=t-r.at;
    const playing=o.role==='jazz'&&((r.count&&dt<4.02)||t-r.noteAt<.728);
    const rhythm=sin(t*12.23+o.seed*.751);
    if(playing){
       o.tilt+=rhythm*.084;
       o.y+=.016*(1+rhythm);
       o.turn+=.183*cos(6.115*t+o.seed)
    }
    if(o.role==='desk'){
       o.typing=1;
       o.tilt+=.091+.063*sin(t*3.66+o.seed);
       o.turn+=.245*sin(t*1.92+o.seed)
    }
    if(o.role==='train')o.turn+=.223*sin(t*.88+o.seed);
    if(r.count&&dt<2.523&&o.role!=='train'&&(o.role==='desk'||o.role==='court'||o.role==='jazz'||r.active)){
       const greet=clamp((dt-.069*(o.seed%5))*4)*clamp((2.45-dt)*1.811);
       o.wave=Math.max(o.wave,.91*greet)
    }
 }
 let key='',residents=[];
 function groups(s){
    const k=Sky.scene.key(s);
    if(key===k)return residents;
    key=k;residents=spots.map(p=>{
       const id=s.slots[p.n];
       if(id<0){
          // People visiting the public parks are day guests, separate from the census.
          if(!Sky.rules.openCity(s))return [];
          const r=rng(150963+137*p.n);
          return Sky.parklife.seats(p).map((v,j)=>{
             const o=walker(r,9000+p.n*100+j,0);
             return {...o,...v,id:v.id>=0?v.id:o.id,walk:0}
          })
       }
       const patch=Sky.world.district(id,p.n,Sky.rules.openCity(s));
       const rng0=rng(73211+19*p.n+917*id);
       return patch.locals.map((v,i)=>{
          const o=walker(rng0,6200+100*p.n+i,0);
          if(i%3===0&&id!==3)o.id=id;
          return {...o,...v,walk:0}
       })
    });
    return residents
 }
 function population(s){
    const extras=groups(s);
    let count=bridges.length;
    if(s.opening&&s.slots[s.opening.n]!==Sky.opening.owners[s.opening.k>>1])count++;
    for(const p of spots)if(s.slots[p.n]>=0){
       const zone=s.charter?.zones?.[p.n];
       if(zone)count+=zone===1?3:s.charter.filled[p.n];
       count+=1+(rooms[s.slots[p.n]]?.length||0)+extras[p.n].length;
       for(const route of routes[p.n])count+=route.people.length
    }
    return count
 }
 // The host's apron of clear paving, and their mark beside each indoor
 // exhibit. The central sightline to the instrument stays open.
 const marks=[
   [-1.68,.74],[-1.67,1.03],[-1.384,.82,.038],[-1.49,.97,.038],[-1.78,.898],[-1.52,1.14],
   [-1.395,1.063],[-1.67,1.63],[1.83,1.35],[-1.67,1.63],[-3.55,1.36],[-1.39,.92,.038],[-2.263,1.065]
 ];
 const outdoor=[2.53,3.05,2.34,3.21,1.27,2.916,2.868,3.553,3.011,2.689,3.215,2.822,3.39,3.33];
 function home(s,n,indoor=false){
    const p=spots[n],id=s.slots[n],d=cast[id],spot=indoor?marks[id]:null;
    const x=spot?spot[0]:p.x+lo,z=spot?spot[1]:p.z+outdoor[id];
    const yaw=spot?Math.atan2(-x,5-z):-.478;
    return {x,y:spot?spot[2]??.014:curb,z,yaw,id,n,scale:spot?.935:1/17,host:true,seed:n+1,name:d.name,walk:0}
 }
 function shot(s,n){
    const a=home(s,n),d=.192;
    return {x:a.x+sin(a.yaw)*d,z:a.z+cos(a.yaw)*d,y:.126,yaw:pi+a.yaw,pitch:-.047}
 }
 function pause(cam,t,actor){
    // Blend into a pause, wave for a beat, then regain the timetable over
    // several paces. Positions stay continuous even at a corner.
    const dt=cam.social?.key===actor.seed?t-cam.social.at:8;
    if(dt<=0||dt>=5.6)return t;
    if(dt<.2)return t-2.5*dt*dt;
    if(dt<1.55)return t-dt+.1;
    const u=clamp((dt-1.55)/4.05);
    return t-1.45*(1-u*u*(3-2*u))
 }
 function each(s,cam,t,omit,add){
    const eye=cam.eye;
    if(cam.room){
       const a=home(s,cam.room.n,true);if(!cam.room.duet)add(a.x,a.y,a.z,a.yaw,a,0,0,a.n);
       const x=cam.room.id===4?Sky.halls.schedule(t,cam.room).x:0;
       for(const o of rooms[cam.room.id]||[])if(Math.abs(o.x+x)<6.35)add(o.x+x,o.y,o.z,o.yaw,o,0,0,a.n);
       return
    }
    if(s.quay)Sky.quay.folk(s,cam,t,add);
    const extras=groups(s);
    for(const p of spots){
       const id=s.slots[p.n];
       if((id<0&&!extras[p.n].length)||p.n===omit)continue;
       if(eye&&(Math.abs(p.x-eye[0])>23.8||Math.abs(p.z-eye[2])>23.8||!cam.test(p.x,.122,p.z,6.48)))continue;
       if(id<0){
          for(const a of extras[p.n])add(a.x,a.y,a.z,a.yaw,a,0,0,p.n);
          continue
       }
       if(s.charter?.zones?.[p.n])Sky.arcades.residents(s.charter,p,t,add,cam.journey?.seed);
       if(s.opening?.n===p.n){
          const a=Sky.opening.guest(s.opening);
          add(a.x,a.y,a.z,a.yaw,a,0,0,a.n)
       }
       const h=home(s,p.n);
       if(s.opening?.n!==p.n||h.id!==Sky.opening.owners[s.opening.k>>1])add(h.x,h.y,h.z,h.yaw,h,0,0,p.n);
       for(const a of extras[p.n])add(a.x,a.y,a.z,a.yaw,a,0,0,p.n);
       for(const {speed,sign,people,q} of routes[p.n])for(const actor of people){
          const at=((actor.pos+pause(cam,t,actor)*speed*sign)%perimeter+perimeter)%perimeter;
          const k=Math.floor(at/side),d=at-k*side;
          const turn=Math.max(0,d-straight)/bend;
          const x0=lo+bend+Math.min(d,straight)+bend*sin(turn),z0=lo+bend*(1-cos(turn));
          const u=k===0?x0:k===1?lo+hi-z0:k===2?lo+hi-x0:z0;
          const v=k===0?z0:k===1?x0:k===2?lo+hi-z0:lo+hi-x0;
          let x=q===0?u:q===1?v:q===2?-u:-v,z=q===0?v:q===1?-u:q===2?-v:u;
          let yaw=(1-k+q)*Q-turn+(sign<0?pi:0);
          // Take the outside lane by a host. Smoothly turn into the curve,
          // past the visitor and back again, even as the camera changes.
          if(x===lo&&z>0){
             const a=(z-outdoor[id])/.547;
             if(Math.abs(a)<1){
                x+=.144*(1-a*a)*(1-a*a);
                yaw+=Math.atan(-1.053*a*(1-a*a))
             }
          }
          // Keep the path clear in a posed street portrait.
           if(cam.social?.meet===-121&&s.opening?.n===p.n&&x<-.249&&x>-.429&&Math.abs(z+.898)<.264)continue;
           const height=id===4&&Math.abs(x)<.44?.031*clamp((.54-Math.abs(z+2.12))/.14):0;
          const slope=height>0&&height<.031?-Math.sign(z+2.12)*cos(yaw)*.031/.14:0;
          add(x+p.x,curb+height,z+p.z,yaw,actor,speed,slope,p.n)
       }
    }
    for(const b of bridges){
       const u=(pause(cam,t,b.person)*b.speed+b.off+18.796)%18.796,dir=u<9.398?1:-1,z=5.301+(dir>0?u:18.796-u);
       const y=h=>Sky.world.deckY(b.x,h),slope=(y(z+.04)-y(z-.04))/.08;
       // Walk a tight half circle at either end instead of snapping round.
       const outer=Math.min(u,18.796-u),inner=Math.abs(u-9.398),radius=.019;
       const arc=Math.min(outer,inner)/radius;
       const curve=arc<pi*.5,turn=curve?pi*.5-arc:0;
       const yaw=(dir>0?0:pi)+(outer<inner?-1:1)*dir*turn;
       const lane=b.lane+radius*(curve?sin(arc):1)*-dir;
       const at=curve?z+(inner<outer?-1:1)*radius*(1-cos(arc)-arc):z+radius*(pi*.5-1)*(inner<outer?-1:1)*(1-(Math.min(outer,inner)-radius*pi*.5)/(4.699-radius*pi*.5));
       add(lane,.012+y(at),at,yaw,b.person,b.speed,slope*cos(yaw),30)
    }
 }
 const delta=a=>Math.atan2(sin(a),cos(a));
 function pose(o,cam,t){
    const {eye}=cam,dx=eye[0]-o.x,dz=eye[2]-o.z;
    const a=Math.atan2(dx,dz),sep=Math.hypot(dx,dz)/o.scale;
    const encounter=cam.social||{},featured=o.host&&encounter.meet===o.n;
    const dt=encounter.key===o.seed?t-encounter.at:1e5;
    const greet=dt>=0&&dt<2.52;
    const attentionToVisitor=greet?clamp(dt*3.21)*clamp((2.125-dt)*2.132):0;
    const look=featured?1:Math.max(attentionToVisitor,clamp((18-sep)*.108));
    if(o.host)o.yaw+=delta(a-o.yaw)*clamp((35-sep)*.064);
    else if(greet){
       let angle=delta(a-o.yaw);
       if(Math.abs(angle)>2.792&&encounter.side&&Math.sign(angle)!==encounter.side)angle+=encounter.side*tau;
       const u=attentionToVisitor;
       o.yaw+=angle*u*u*(3-2*u);
       o.walk*=1-clamp(dt*5)*clamp((1.719-dt)*5.9)
    }
    const d=delta(a-o.yaw);
    o.turn=clamp(d,-.62,.62)*look*clamp((2.4-Math.abs(d))*1.83);
    o.tilt=-clamp(Math.atan2(eye[1]-o.y-o.scale*1.4,o.scale*sep),-.26,.28)*look*.73;
    o.look=look;
    const clock=(t+o.seed*.603)%7.1;
    o.since=greet?dt:clock;
    const q=o.since,attention=look*(o.host?.84:.68)*clamp((1.53-Math.abs(d))*2);
    o.wave=clamp(q*3.95)*clamp((2.12-q)*2.45)*(greet?1:attention);
    if(featured&&encounter.still)o.wave=.94
    if(o.role==='recital'||o.role==='audience'){
       const j=cam.lyre;
       if(j&&j.n===o.n&&j.age<1.19){
          const pulse=clamp((1.19-j.age)*1.219)*sin(12.96*j.age+o.seed*.63);
          o.tilt+=.104*pulse;
          o.turn+=.193*pulse;
          if(o.role==='recital')o.y+=.018*(1+pulse);
          else o.wave=Math.max(o.wave,.782*clamp((1.14-j.age)*3.241))
       }
    }else if(o.role)activity(o,cam,t)
 }
 // A fourth detail level is a single instanced draw for the whole skyline.
 // Aerial markers are enlarged just enough to separate heads from the paving.
 function visible(s,cam,t,omit=-99,quality=2,software=false){
    const near=[],pool=[],far=[],eye=cam.eye;
    const max=quality===2?19:quality===1?15:12;
    each(s,cam,t,omit,(x,y,z,yaw,a,v,slope,n)=>{
       let size=0,dist=0,scale=a.scale;
       if(eye){
          const dx=x-eye[0],dy=y+scale-eye[1],dz=z-eye[2];
          dist=dx*dx+dy*dy+dz*dz;
          if(!cam.room&&dist>max*max||dist<scale*scale*1.31||!cam.test(x,y+scale,z,scale*1.62))return;
          const z0=cam.f[0]*dx+cam.f[1]*dy+cam.f[2]*dz;
          if(z0<scale*.42)return;
          size=scale*2.11*cam.k/z0;
          if(size<1.22&&!a.host)return
       }else{
          scale*=Math.min(2.08,Math.max(1.38,98/cam.k));
          const u=(cam.x[0]*x+cam.x[2]*z)*cam.k+cam.a;
          if(u< -16||u>cam.w+16)return;
          const v0=(cam.y[0]*x+cam.y[1]*y+cam.y[2]*z)*cam.k+cam.b;
          if(v0< -16||v0>cam.h+32)return
       }
       const phase=a.walk?(pause(cam,t,a)*v/(a.scale*a.stride)+(a.seed*.121))%1:0;
       const o={id:a.id,name:a.name,seed:a.seed,host:a.host,walk:a.walk,stride:a.stride,color:a.color,coat:a.coat,trim:a.trim,
          x,y,z,n,yaw,slope,phase,scale,dist,size,sit:a.sit,role:a.role};
       if((size>=(software?37:quality===0?30:22)||cam.room||cam.social?.key===o.seed&&t-cam.social.at<2.35)&&eye)pool.push(o);
       else far.push(o)
    });
    if(pool.length){
       pool.sort((a,b)=>a.dist-b.dist);
       let cost=0;
       const budget=software?5500:quality===2?38500:quality===1?29000:22000;
       for(const o of pool){
          if(cost>=budget){far.push(o);continue}
          pose(o,cam,t);
          o.level=!software&&(o.size>=176||cam.social?.meet===o.n&&o.host)&&cost<18800?3:
             o.size>=(software?116:68)&&cost<budget*.82?2:1;
          cost+=o.level===3?13750:o.level===2?4050:1150;
          near.push(o)
       }
    }
    if(cam.mates)for(const o of cam.mates)near.unshift({...o,level:software||quality===0?1:o.level});
    if(cam.avatar)near.unshift({...cam.avatar,level:software||quality===0?2:3});
    return {near,far}
 }
 // The compact 3D crowd model has a separate coat and head, two eyes and
 // articulated shoes. Both renderers use the same positions and colours.
 function miniature(){
    const a=[],tri=(k,p,q,r)=>{for(const v of [p,q,r])a.push(...v,k)};
    function ring(h,x,z,n){
       const p=[];for(let j=0;j<n;j++)p.push([x*sin(j*tau/n),h,z*cos(j*tau/n)]);return p
    }
    function cap(k,p,t){
       for(let j=0;j<p.length;j++)tri(k,p[j],p[(j+1)%p.length],t)
    }
    function strip(k,p,q){
       for(let j=0;j<p.length;j++){
          const u=(j+1)%p.length;tri(k,p[j],q[j],p[u]);tri(k,q[j],q[u],p[u])
       }
    }
    const neck=ring(.948,.635,.546,7),wide=ring(1.457,.846,.664,7);
    strip(0,neck,wide);cap(0,wide,[0,2.106,0]);
    const waist=ring(.228,.418,.31,5),chest=ring(1.075,.786,.549,5);
    strip(1,waist,chest);cap(1,waist,[0,.183,0]);
    for(let i of [-1,1]){
       const u=i*.233,foot=[[u-.196,.027,-.132],[u+.196,.027,-.171],[u+.111,.028,.33],[u-.113,.028,.33]];
       cap(3+i,foot,[u,.329,.032]);
       const x=.202*i,z=.656;
       tri(3,[x-.104,1.287,z],[x+.096,1.32,z],[x,1.649,z]);
       const b=i*.851;
       cap(0,[[b,.646,.162],[b,.71,-.166],[i*.586,.461,.037]],[i*.625,.98,0])
    }
    return new Float32Array(a)
 }
 const tiny=miniature();
 function software(s,cam,t,omit=-99,contacts=null){
    const {near,far}=visible(s,cam,t,omit,1,true);
    if(contacts)contacts.push(...near);
    const out=near.map(o=>Sky.dotModel.raw(o,t,o.host&&cam.social?.meet===o.n?3:o.level));
    const count=tiny.length/12;
    const a=new Float32Array(count*10*far.length);let ptr=0;
    for(const o of far){
       const [color,coat]=Sky.dotModel.palette(o);
       const S=sin(o.yaw),C=cos(o.yaw),stride=o.walk*.237*cos(tau*o.phase),bob=.026-cos(tau*2*o.phase)*.026;
       for(let j=0;j<tiny.length;j+=12){
          const k=tiny[j+3],step=k===2?-stride:k===4?stride:0;
          for(let i=j;i<j+12;i+=4){
             const x=tiny[i]*o.scale,z=(tiny[i+2]+step)*o.scale;
             a[ptr++]=o.x+C*x+S*z;
             a[ptr++]=o.y+(tiny[i+1]+(step?0:bob))*o.scale+z*(o.slope||0);
             a[ptr++]=o.z+C*z-S*x
          }
          a[ptr++]=k===0?color:k===1?coat:0x132342
       }
    }
    out.push(a);return out
 }
 // Contact shadows for the CPU renderer. Only sample the patch of ground
 // under each close-up character. Reject foreground geometry using depth.
 function shadow(cam,people,buf){
    const {w,h,k,eye,f,x:X,y:Y}=cam;
    for(const p of people){
       if(p.sit)continue;
       const [cx,cy,d]=cam.proj([p.x,p.y,p.z]);
       if(d<=.007)continue;
       const sc=p.scale,r=1.5*k*sc/d+2;
       const sn=sin(p.yaw),cs=cos(p.yaw);
       const x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(w-1,Math.ceil(cx+r));
       const y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(h-1,Math.ceil(cy+r));
       for(let j=y0;j<=y1;j++){
          const v=(j-h*.5)/k,ry=f[1]+v*Y[1],rx=f[0]+v*Y[0],rz=f[2]+v*Y[2];
          for(let i=j*w+x0,x=x0;x<=x1;x++,i++){
             const inv=buf.z[i];if(inv<=0||buf.col[i]>0xffffff)continue;
             const z=1/inv,dy=(eye[1]+ry*z-p.y)/sc;
             if(Math.abs(dy)>.09+Math.abs(p.slope||0)*.55)continue;
             const u=(x-w*.5)/k,dx=(eye[0]+(rx+u*X[0])*z-p.x)/sc,dz=(eye[2]+(rz+u*X[2])*z-p.z)/sc;
             const ax=(dx*cs-dz*sn)*1.3,front=dx*sn+dz*cs,az=front*1.99;
             const d2=ax*ax+az*az;
             if(d2>=1||Math.abs(dy-front*(p.slope||0))>.09)continue;
             const q=1-d2;
             buf.col[i]=M.tint(buf.col[i],1-.285*q*q-.217*Math.max(0,1-5.8*d2))
          }
       }
    }
 }
 // Exact tapping uses the nearest surface along the camera ray. A screen
 // radius alone would let visitors talk through a shop wall.
 function pick(s,cam,t,dir){
    const {near,far}=visible(s,cam,t),e=cam.eye;
    let best=null,dist=cam.room?.id===11?16:cam.room?9:4.33;
    const len=M.dot(dir,dir);
    for(const o of near.concat(far)){
       if(o.player)continue;
       const k=o.scale;
       for(const [y,r] of [[1.408,.745],[.687,.692],[.211,.423]]){
          const a=o.x-e[0],b=o.y+k*y-e[1],c=o.z-e[2],v=a*dir[0]+b*dir[1]+c*dir[2];
          const rad=Math.min(k*.904,Math.max(r*k,v*6.47/cam.k));
          const discr=v*v-len*(a*a+b*b+c*c-rad*rad);if(discr<0)continue;
          const z=(v-Math.sqrt(discr))/len;
          if(z<.011||z>=dist)continue;
          best=o;dist=z
       }
    }
    if(!best)return null;
    const world=Sky.street.sceneParts(s,cam);
    for(const p of world.parts){
       if(!cam.room&&(p.key==='ground'||p.n>=0&&Math.hypot(e[0]-p.x,e[2]-p.z)>7.24+dist))continue;
       if(Sky.places.trace(p.data,e,dir,dist)<dist-.002)return null
    }
    if(cam.room&&Sky.places.trace(Sky.rooms.dynamic(s,cam.room,t),e,dir,dist)<dist-.002)return null;
    return best
 }
 return {population,visible,home,shot,tiny,software,shadow,pick}
})();
