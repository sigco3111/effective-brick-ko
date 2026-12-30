'use strict';
// Meridian Electric. The same two sequences of stops drive the cable mesh,
// the animated passenger pods and the view from inside each car.
Sky.gondola=(()=>{
 const {Mesh,sin,cos,tau,shine}=Sky.mesh,{spots}=Sky.rules;
 const H=tau/4,colors=[0x079b9e,0xec573e],lights=[shine(0x77fff3),shine(0xff9761)],names=['Jade','Coral'];
 const mast=0x345369,steel=0x718a96,shell=0xe8ece6,gasket=0x152b41,amber=shine(0xffd273);
 const clamp=u=>Math.min(1,Math.max(0,u)),smooth=u=>u*u*(3-2*u);
 const angle=(x,y)=>Math.atan2(sin(x-y),cos(x-y));
 const store=new Map(),dwell=1.687;
 const valid=p=>p&&p.length>1;
 const label=i=>names[i]+' Line';
 const signature=c=>c?.lines?.map(a=>a.join('.')).join('/')||'';
 function path(i,ids){
    if(!valid(ids))return null;
    const key='gondola/'+i+'/'+ids.join('.');
    if(store.has(key))return store.get(key);
    // Southeast street junctions leave the entire cable over public land.
    const y=i?3.168:2.499;
    const stops=ids.map(n=>({x:spots[n].x+5,z:spots[n].z+5,y,n}));
    const legs=[];let total=0;
    for(const backwards of [false,true])for(let k=0;k<ids.length-1;k++){
       const a=backwards?ids.length-1-k:k,b=a+(backwards?-1:1);
       const p=stops[a],q=stops[b],d=Math.hypot(q.x-p.x,q.z-p.z);
       const moving=d/2.681+.69,duration=moving+dwell;
       const leg={p,q,d,from:total,end:total+duration,moving,heading:Math.atan2(q.x-p.x,q.z-p.z)};
       legs.push(leg);total+=duration
    }
    const line={key,i,stops,legs,total};
    if(store.size>11)store.delete(store.keys().next().value);
    store.set(key,line);return line
 }
 const sag=(u,d)=>.017*d*4*u*(1-u);
 function motion(line,t){
    const {legs,total}=line,now=((t%total)+total)%total;
    const index=legs.findIndex(a=>a.end>now);
    const l=legs[index<0?0:index],prev=legs[(index+legs.length-1)%legs.length];
    const dt=now-l.from;
    const {p,q,d,heading}=l;
    const wait=smooth(clamp((dt-.127)/(dwell-.254)));
    const u=clamp((dt-dwell)/l.moving);
    // Exact trapezoidal velocity, with a short easing phase at both ends.
    const r=.685/l.moving,v=1/(1-r);
    const k=u<r?.5*v*u*u/r:u>1-r?1-.5*v*(1-u)**2/r:v*(u-r*.5);
    const yaw=prev.heading+angle(heading,prev.heading)*wait;
    const y=p.y-sag(k,d);
    return {x:p.x+(q.x-p.x)*k,y,z:p.z+(q.z-p.z)*k,yaw,
       stop:k<.5?p.n:q.n,from:p.n,to:q.n,waiting:dt<dwell,open:dt<dwell?sin(pi*dt/dwell)**2:0,
       sway:.041*sin(3.875*t)*sin(Math.PI*k)+.021*sin(tau*wait)}
 }
 const pi=Math.PI;
 function terminal(m,q,i){
    const x=q.x,z=q.z,y=q.y,c=colors[i],glow=lights[i],s=i?-1:1;
    // A braced cantilever from the crossing post. Cabins can turn at
    // each station without passing through the platform or the mast.
    m.at(x,y,z,i?pi:0,1,()=>{
       m.block(-.46,-y*.5+.211,.459,.081,y-.277,.081,mast,.061,.061);
       m.box(-.447,-y*.5+.211,.417,.026,y-.451,.016,c);
       m.box(-.454,-.12,.451,.104,.097,.104,glow);
       m.beam([-.459,-.605,.451],[-.073,.067,.08],.027,steel,5);
       m.beam([-.46,.059,.459],[.17,.059,-.17],.043,mast,5);
       m.block(-.053,.09,.055,.619,.067,.623,c,.375,.397);
       m.box(-.053,.135,.055,.373,.026,.391,shell);
       m.cyl(0,.022,0,.108,.051,mast,10);
       m.cyl(0,.032,0,.114,.019,amber,10);
       m.box(-.484,-.417,.366,.521,.042,.166,mast);
       m.box(-.484,-.391,.366,.522,.021,.168,shell);
       m.box(-.484,-.383,.296,.531,.018,.018,glow);
       for(let j of [-1,1]){
          m.box(-.484+j*.247,-.152,.378,.025,.443,.026,steel);
          m.box(-.485,-.321+j*.019,.43,.509,.01,.018,mast)
       }
       m.box(-.484,.027,.378,.591,.041,.232,shell);
       m.box(-.484,-.036,.316,.451,.127,.029,c);
       m.box(-.484,-.036,.299,.326,.019,.006,glow);
       // A second stop board sits at eye level beside the crossing.
       m.box(-.462,.244-y,.471,.155,.084,.068,c);
       m.box(-.462,.261-y,.471,.127,.016,.071,glow)
    })
 }
 function mesh(line){
    if(line.part)return line.part;
    const m=new Mesh(),i=line.i;
    for(const p of line.stops)terminal(m,p,i);
    for(let a of line.legs.slice(0,line.stops.length-1)){
       const pt=(j,offset)=>[a.p.x+(a.q.x-a.p.x)*j+offset*cos(a.heading),a.p.y-sag(j,a.d),a.p.z+(a.q.z-a.p.z)*j-offset*sin(a.heading)];
       for(let side of [-1,1]){
          const off=.039*side;
          for(let k=0;k<12;k++)m.tube(pt(k/12,off),pt((k+1)/12,off),.009,.009,side>0?lights[i]:mast,4,.714,false)
       }
    }
    return line.part={key:line.key,data:m.finish(),fx:[],n:-31-i}
 }
 function routes(c){
    const a=[];
    if(c?.lines)for(let i=0;i<2;i++){
       const line=path(i,c.lines[i]);if(line)a.push(mesh(line))
    }
    return a
 }
 function capsule(m,p,i,close,t){
    m.at(p.x,p.y,p.z,p.yaw,1,()=>{
       const c=colors[i],glow=lights[i];
       m.box(0,-.019,0,.108,.036,.146,mast);
       if(close)for(let k of [-1,1]){
          m.tube([-.063,.008,k*.044],[.063,.008,k*.044],.023,.023,gasket,10);
          for(let s of [-1,1])m.tube([s*.064,.008,k*.044],[s*.068,.008,k*.044],.015,.013,steel,8)
       }
       m.at(0,-.019,0,0,1,()=>{
          for(let q of [-1,1]){
             m.box(q*.041,-.039,0,.015,.063,.041,steel);
             m.box(.066*q,-.032,0,.031,.026,.154,gasket)
          }
          m.block(0,-.079,0,.26,.041,.327,c,.203,.236);
          m.box(0,-.103,0,.251,.015,.314,glow);
          m.block(0,-.178,0,.247,.142,.307,0x154564,.254,.328);
          m.block(0,-.279,0,.198,.079,.241,c,.254,.317);
          m.box(0,-.322,0,.189,.018,.223,mast);
          if(close){
             m.box(0,-.324,0,.149,.027,.206,steel);
             m.box(0,-.337,0,.135,.012,.158,gasket);
             m.box(0,-.111,0,.271,.012,.341,gasket);
             m.box(0,-.233,0,.258,.012,.319,steel);
             for(let s of [-1,1]){
                m.box(0,-.262,s*.165,.091,.036,.011,mast);
                m.box(0,-.261,s*.174,.071,.014,.014,glow);
                for(let k of [-1,1]){
                   m.box(k*.087,-.273,.152*s,.033,.015,.019,amber);
                   m.box(k*.074,-.143,.166*s,.049,.014,.015,shell);
                   m.box(k*.074,-.209,.166*s,.071,.011,.018,gasket);
                   m.box(s*.107,-.294,k*.107,.011,.058,.072,mast)
                }
                m.box(.128*s,-.266,0,.024,.042,.169,c);
                for(let a=-2;a<=2;a++)m.box(.145*s,-.269,.029*a,.008,.012,.018,gasket);
                m.beam([s*.125,-.303,-.112],[s*.125,-.303,.112],.009,shell,5)
             }
          }
          for(let s of [-1,1]){
             m.box(0,-.193,s*.162,.022,.171,.014,shell);
             m.box(0,-.257,s*.16,.099,.021,.009,gasket);
             m.box(0,-.256,s*.166,.082,.012,.007,amber);
             for(let k of [-1,1]){
                m.box(.121*s,-.176,k*.142,.016,.149,.016,c);
                const z=k*(.052+p.open*.044);
                m.box(s*.129,-.182,z,.009,.149,.094,shell);
                m.box(s*.135,-.173,z,.009,.114,.081,0x2d7285);
                const paint=k>0?(p.coat||0xeaa838):0x46bbaf;
                if(close){
                   const y=-.196+.003*sin(t*3.12+k*3.1);
                   m.box(s*.14,-.222,z,.011,.024,.052,k>0?0xe25a32:0x2b5675);
                   m.ball(s*.141,y,z,.017,.027,.028,paint,9,5);
                   for(let j of [-1,1])m.ball(s*.158,y+.003,z+.009*j,.004,.006,.003,gasket,6,3);
                   m.box(s*.143,-.132,z,.006,.011,.076,glow)
                }else m.box(s*.141,-.205,z,.003,.043,.04,paint)
             }
          }
       },p.sway)
    })
 }
 function move(s,t,cam){
    const m=new Mesh(),c=s.charter;
    if(!c?.lines)return;
    for(let i=0;i<2;i++){
       const a=path(i,c.lines[i]);if(!a||cam.tram===i)continue;
       const trip=cam.journey?.line===i?cam.journey:null;
       const p=motion(a,trip?trip.time:t);
       if(trip)p.coat=trip.coat;
       if(!cam.eye||cam.test(p.x,p.y-.23,p.z,.473))capsule(m,p,i,!!cam.eye&&Math.hypot(p.x-cam.eye[0],p.z-cam.eye[2])<4.71,t)
    }
    return m.data.length?m.finish():null
 }
 function ride(r,dt,reset=false){
    const a=r.ride;
    if(!a.paused)a.d=(a.d+dt)%a.path.total;
    const p=motion(a.path,a.d);
    r.x=p.x;r.y=p.y-.173;r.z=p.z;
    if(reset)r.yaw=p.yaw;else r.yaw+=angle(p.yaw,a.heading);
    a.heading=p.yaw;a.stop=p.stop;a.from=p.from;a.to=p.to;a.waiting=p.waiting
 }
 function board(g,i,catching=false){
    const line=path(i,g.s.charter?.lines?.[i]);if(!line)return false;
    if(!g.trip){Sky.chamber.pane(g);Sky.roam.enter(g,line.stops[0].n)}
    const r=g.trip;Sky.roam.clear(g);
    r.ride={line:i,path:line,loop:true,d:catching&&!g.still?g.now:0,done:false,paused:false};
    r.room=r.car=r.wheel=r.vista=r.meet=r.tilt=g.toast=g.focus=null;
    r.map=r.guide=r.fly=r.moved=false;r.roll=0;
    r.zoom=1;r.pitch=-.289;r.first=r.flash=r.then=g.now;r.hint=true;
    ride(r,0,true);Sky.game.cue(g,'bell');return true
 }
 function target(g,cam,dir){
    const c=g.s.charter;if(!c?.lines||!g.trip||g.trip.room||g.trip.ride||g.trip.car||g.trip.wheel)return;
    const o=cam.eye;
    let best=10,line=-1;
    function probe(x,y,z,r,i){
       const u=x-o[0],v=y-o[1],w=z-o[2];
       const d=(u*dir[0]+v*dir[1]+w*dir[2])/(dir[0]**2+dir[1]**2+dir[2]**2);
       if(d>.04&&d<best&&(u-d*dir[0])**2+(v-d*dir[1])**2+(w-d*dir[2])**2<r*r){best=d;line=i}
    }
    for(let i=0;i<2;i++){
       const a=path(i,c.lines[i]);if(!a)continue;
       const p=motion(a,g.still?0:g.now);
       probe(p.x,p.y-.187,p.z,.297,i);
       for(let q of a.stops){
          probe(q.x,q.y-.173,q.z,.359,i);
          const k=i?-1:1;
          probe(q.x-.46*k,.254,q.z+.459*k,.119,i)
       }
    }
    if(line<0)return;
    for(const q of Sky.street.sceneParts(g.s,cam).parts){
       if(q.n===-31-line||q.n>=0&&(Math.abs(q.x-o[0])>best+6||Math.abs(q.z-o[2])>best+6))continue;
       if(Sky.places.trace(q.data,o,dir,best)<best-.257)return
    }
    return {title:'Ride the '+label(line),run:()=>board(g,line,true)}
 }
 return {path,motion,routes,move,ride,board,target,signature,label,names}
})();
