'use strict';
// Bayliner VTOL. The negative-z landing pad serves a scheduled circuit
// around the city. Observers and passengers share one world-space track.
Sky.airways=(()=>{
 const {Mesh,tau,sin,cos,tint,shine,matrix}=Sky.mesh,M=Sky.models,R=Sky.rules;
 const H=tau/4,PI=tau/2,pad=1.719,loop=44,breakTime=10,span=loop+breakTime;
 const coral=0xe65436,shell=0xfff2ce,alloy=0xc2d3df,cool=shine(0x76fff0),warm=shine(0xffcd51),gold=0xffb143,
       steel=0x2f4964,deep=0x132e43,glass=0x128199,bay=0x146082;
 const clip=(a,b=0,c=1)=>Math.min(c,Math.max(b,a)),mix=(a,b,t)=>a+(b-a)*t;
 function ease(t){const u=clip(t);return u*u*(3-2*u)}
 // Ease the ends of a constant-speed section with a cubic velocity ramp.
 function profile(t,ramp=.148){
    t=clip(t);
    if(t>.5)return 1-profile(1-t,ramp);
    if(t>=ramp)return (t-ramp*.5)/(1-ramp);
    const a=t/ramp;
    return ramp*a*a*a*(1-.5*a)/(1-ramp)
 }
 function stage(t){return t<1.12?'AT THE GATE':t<7.2?'LIFTING OFF':t<36.8?'BAY CIRCUIT':t<43?'APPROACH':'AT THE GATE'}
 function path(n,t,ut=false,wonder=false){
    const p=R.spots[n],x0=p.x-2.339,z0=p.z-2.184;
    const a0=Math.atan2(x0,z0);
    t=clip(t,0,loop);
    const dt=Math.min(t,loop-t);
    const lift=profile((dt-1.1)/5.89,.318),travel=ease((dt-6.2)/6.66);
    const q=profile((t-6.21)/31.58,.159);
    const angle=a0+tau*q,cruise=19.83+3.94*cos(angle+.09)+1.806*sin(2*angle);
    const radius=mix(Math.hypot(x0,z0),cruise,travel);
    const x=sin(angle)*radius,z=cos(angle)*radius;
    const rise=ut?11.371:9.39;
    const distance=Math.hypot(x+5.75,z-9.05);
    const y=pad+lift*(rise-pad)+travel*(1.14*sin(angle*2.21-1.11)+(wonder?4.1*ease((11.673-distance)/6.287):0));
    const heading=angle+H;
    const pitch=mix(.019,-Math.atan2(y-(ut?4.997:3.041),Math.max(5.61,radius-2.137)),lift);
    const engine=clip(.41+.427*ease(dt/1.59)+.153*(1-travel)-.3*(1-ease(dt/1.59)));
    return {n,t,x,y,z,heading,pitch,view:angle+PI-.107,bank:-.074*travel,travel,lift,engine}
 }
 function schedule(n,t,s){
    let d=(t+(n+7)*16.88)%span;
    if(d<0)d+=span;
    return path(n,d-breakTime*.5,R.openCity(s),s.charter?.goal>=0)
 }
 function tick(r,dt,start=false){
    const a=r.ride;
    if(!a.paused){
       a.d=Math.min(loop,a.d+dt);
       if(a.d>=loop)a.done=a.paused=true
    }
    const p=path(a.stop,a.d,a.ut,a.wonder),prev=a.pose;
    r.x=p.x;r.z=p.z;r.y=p.y+.309;
    if(start||!prev){r.yaw=p.view;r.pitch=p.pitch}
    else{
       r.yaw+=p.view-prev.view;
       r.pitch=clip(r.pitch+p.pitch-prev.pitch,-1.464,1.413)
    }
    a.pose=p
 }
 function board(g,n){
    const r=g.trip;
    if(!r||g.s.slots[n]!==8)return false;
    if(r.room||r.wheel)Sky.places.exit(g);
    Sky.roam.visit(g,n);
    r.ride={air:true,stop:n,ut:R.openCity(g.s),wonder:g.s.charter?.goal>=0,d:0,paused:false,done:false};
    r.first=r.then=r.flash=g.now;r.tilt=null;r.zoom=.958;r.hint=true;r.moved=false;
    tick(r,0,true);
    Sky.game.cue(g,'launch');return true
 }
 // Formers run down the fuselage. The visor band, belly and upper shell
 // follow the same ten-sided cross sections.
 function shellMesh(near){
    const m=new Mesh(),mid=[0,.216,0];
    const form=(z,y,w,h)=>{
       const values=[[-.528,-1],[.528,-1],[.95,-.606],[1,.108],[.91,.592],[.48,1],[-.48,1],[-.91,.592],[-1,.108],[-.95,-.606]];
       return values.map(([a,b])=>[w*a,y+h*b,z])
    };
    const rings=[[-.867,.274,.046,.06],[-.505,.223,.187,.128],[-.204,.212,.235,.173],[.204,.219,.248,.194],[.49,.198,.169,.148],[.668,.168,.066,.056]].map(a=>form(...a));
    for(let i=1;i<rings.length;i++){
       const a=rings[i-1],b=rings[i];
       for(let j=0;j<10;j++){
          const k=(j+1)%10;
          let col=j===0?steel:j===1||j===9?bay:shell;
          if((j>=3&&j<=7&&i===4)||(j===3||j===7)&&i===3)col=j===7?0x103e61:glass;
          else if(i===1)col=coral;
          else if((i===2||i===3)&&j===5)col=gold;
          m.poly([a[j],a[k],b[k],b[j]],col,mid)
       }
    }
    m.poly(rings[0],cool,mid);m.poly(rings.at(-1),deep,mid);
    // Cantilever wings and upswept stabilisers.
    for(let s of [-1,1]){
       m.at(0,0,0,s<0?0:PI,1,()=>{
          const z=s<0?1:-1;
          m.block(-.499,.203,-.023*z,.752,.061,.282,shell,.686,.214,-.033,-.026*z);
          m.box(-.482,.226,-.092*z,.666,.026,.096,coral);
          m.block(-.244,.304,-.581*z,.066,.343,.354,coral,.042,.171,-.119,-.139*z);
          m.block(-.361,.491,-.729*z,.051,.049,.186,shell,.042,.141,-.017,-.014*z);
          m.box(-.366,.52,-.697*z,.047,.023,.044,s<0?cool:shine(0xff413d))
       });
       if(near){
          for(let j of [1,2,3]){
             const q=rings[j];
             const off=s>0?.003:-.003;
             const i=s>0?3:8;
             const a=q[i],b=q[s>0?4:7];
             const pane=(p,d)=>[p[0]+off,p[1],p[2]+d];
             m.poly([pane(a,-.016),pane(a,.016),pane(b,.011),pane(b,-.011)],s<0?shell:bronze,mid)
          }
          m.tube([s*.096,.101,.296],[s*.134,.021,.259],.017,.017,steel,5);
          m.tube([s*.134,.021,.346],[s*.134,.021,-.37],.013,.012,deep,5);
          m.tube([s*.134,.021,-.267],[s*.1,.09,-.328],.017,.017,alloy,5);
          m.tube([s*.178,.234,.432],[s*.079,.199,.641],.013,.005,warm,5);
          m.box(.677*s,.209,.113,.056,.041,.023,warm)
       }
    }
    return m.finish()
 }
 const bronze=0x9d641d;
 function cowling(near){
    const m=new Mesh();
    const n=near?16:8;
    m.ring(0,0,0,.199,.071,.09,steel,n);
    m.ring(0,0,.054,.203,.038,.022,alloy,n);
    if(near){
       m.ring(0,0,-.05,.181,.043,.014,cool,16);
       m.ring(0,0,.063,.217,.011,.012,coral,16);
    }
    m.tube([0,0,-.069],[0,0,.074],.038,.046,shell,7);
    m.tube([0,0,.071],[0,0,.104],.046,.012,coral,7);
    return m.finish()
 }
 function rotor(near){
    const m=new Mesh();
    for(let j=0;j<(near?9:5);j++){
       m.at(0,0,0,0,1,()=>{
          m.poly([[-.021,0,0],[.019,.007,0],[.041,.155,.019],[-.009,.158,.009]],glass);
          m.poly([[-.014,.137,.009],[.037,.134,.019],[.041,.155,.02],[-.009,.158,.01]],cool)
       },j*tau/(near?9:5))
    }
    return m.finish()
 }
 function cabin(){
    const m=new Mesh();
    // Broad observation window. The upper and lower bands stay at the
    // periphery when the passenger looks out. No opaque fake panorama.
    for(let i=0;i<16;i++){
       const a=i*tau/16,b=(i+1)*tau/16;
       const p=(q,y,r)=>[sin(q)*r,y,cos(q)*r];
       for(let k of [-1,1]){
          const y=k>0?.288:-.286;
          m.poly([p(a,y,.207),p(b,y,.207),p(b,y*1.47,.424),p(a,y*1.47,.424)],steel,[0,0,0]);
          m.poly([p(a,y,.207),p(b,y,.207),p(b,y-.015*k,.199),p(a,y-.015*k,.199)],k>0?alloy:deep,[0,0,0]);
          m.poly([p(a,y,.208),p(b,y,.208),p(b,y+.005*k,.215),p(a,y+.005*k,.215)],i%3?cool:gold,[0,0,0])
       }
       if(i===2||i===6||i===10||i===14){
          m.tube(p(a,-.286,.206),p(a,.288,.206),.008,.008,steel,5);
          m.tube(p(a,-.284,.198),p(a,.286,.198),.003,.003,alloy,4)
       }
    }
    return m.finish()
 }
 let detail={},windowSeat;
 const anchor=(x,y,z,yaw,roll=0,pitch=0)=>({m:matrix(x,y,z,yaw,1,roll,pitch),local:[0,0,0]});
 function exterior(p,high){
    const data=(detail[+high]??={body:shellMesh(high),ring:cowling(high),fan:rotor(high)});
    const length=data.body.length+2*(data.ring.length+data.fan.length);
    const a=anchor(p.x,p.y,p.z,p.heading,p.bank);
    const arr=new Float32Array(length);
    M.pose(a,data.body,0,arr);let i=data.body.length;
    for(const s of [-1,1]){
       const [x,y,z]=Sky.mesh.pos(a.m,s*.881,.211,0);
       const mount=anchor(x,y,z,p.heading,p.bank,-H+1.13*p.travel);
       M.pose(mount,data.ring,0,arr,i);i+=data.ring.length;
       M.pose(mount,data.fan,(p.t*17+s*.42)*s,arr,i);i+=data.fan.length
    }
    return arr
 }
 function aircraft(fx,t,s,cam,omit,result){
    for(const e of fx)if(e.type==='airlift'&&e.site!==omit&&e.site>=0){
       if(cam.air?.stop===e.site){
          if(!cam.air.clear&&cam.sy<.95){
             const v=cam.air.pose;
             windowSeat??=cabin();
             const a=anchor(v.x,v.y+.309,v.z,v.view,0,-v.pitch*.639);
             result.push(M.pose(a,windowSeat,0,new Float32Array(windowSeat.length)))
          }
          continue
       }
       const primary=cam.air?.stop??s.slots.indexOf(8);
       const p=e.site===primary?schedule(e.site,t,s):path(e.site,0);
       const d=cam.eye?Math.hypot(p.x-cam.eye[0],p.z-cam.eye[2],p.y-cam.eye[1]):999;
       if(d<1.24||cam.street&&(!cam.test(p.x,p.y,p.z,1.47)||d>36))continue;
       const range=d<10;
       result.push(exterior(p,range))
    }
 }
 return {path,stage,schedule,exterior,aircraft,board,tick,loop}
})();
