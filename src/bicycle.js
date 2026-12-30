'use strict';
// A step-through commuter bicycle for the street camera. The rider and
// crank arms use a single bottom bracket and the exact same pedal phase.
Sky.bicycle=(()=>{
 const {tau,sin,cos,tint,shine}=Sky.mesh;
 const radius=.0197,axle=radius+.0004,seat=.026,bracket=.0265,offset=.006,crank=.00573;
 const frame=0x1ab9ac,joint=0x204155,metal=0xb9cdd2,rubber=0x182632,paint=0xef6a31,grip=0x593a32;
 function pedal(angle,j){
    const p=angle+j*Math.PI;
    return [j?.01375:-.01375,bracket+cos(p)*crank,offset+sin(p)*crank]
 }
 // Handlebars and the rider use the same pivot, including off-camber turns.
 function bar(angle,j){
    const x=(j?1:-1)*.05,z=-.008;
    return [x*cos(angle)+z*sin(angle),.058,.031+z*cos(angle)-x*sin(angle)]
 }
 function wheel(m,angle,front){
    // Thin closed rims over a twenty-sided tyre, crossed steel spokes and
    // amber reflectors make rotation visible even in the blue-hour light.
    const at=(t,r,u=0)=>[u,r*cos(t),r*sin(t)];
    for(let i=0;i<20;i++){
       const a=i*tau/20,b=(i+1)*tau/20;
       m.poly([at(a,radius,-.0023),at(b,radius,-.0023),at(b,radius,.0023),at(a,radius,.0023)],rubber,[0,0,0]);
       for(const s of [-1,1]){
          const x=s*.0023;
          m.poly([at(a,radius,x),at(b,radius,x),at(b,radius-.00264,x),at(a,radius-.00264,x)],rubber,[0,0,0]);
          m.poly([at(a,radius-.00257,x),at(b,radius-.00257,x),at(b,radius-.00348,x),at(a,radius-.00348,x)],metal,[0,0,0])
       }
    }
    for(let i=0;i<12;i++){
       const a=i*tau/12+angle,s=i%2?-1:1;
       m.poly([[s*.00284,.0002,.00021],at(a,.0169),at(a+.029,.0169)],metal);
       if(i%6===0)for(let j of [-1,1]){
          const x=.00258*j;
          m.poly([at(a-.161,.013,x),at(a+.161,.013,x),at(a+.161,.016,x),at(a-.161,.016,x)],0xffc14c)
       }
    }
    m.tube([-.0046,0,0],[.0046,0,0],front?.00235:.004,front?.00235:.004,joint,7)
 }
 function draw(m,o){
    const v=o.bike,angle=v.angle,back=-.032,front=.043;
    const rear=[0,axle,back],head=[0,.042,.035],stem=[0,.064,.031];
    const seatPost=[0,.052,-.0043],bb=[0,bracket,offset];
    const color=o.coat?tint(o.coat,.91):frame;
    m.at(o.x,o.ground,o.z,o.yaw,1,()=>{
       const beam=(a,b,d,c=color)=>m.beam(a,b,d,c,5);
       for(let j=0;j<2;j++){
          const z=j?front:back,swivel=j?v.steer:0;
          m.at(0,axle,z,swivel,1,()=>wheel(m,v.wheel,j));
          // Mudguards follow each fork, just clear of the rotating rim.
          m.at(0,axle,z,swivel,1,()=>{
             for(let k=0;k<8;k++){
                const p=(i,s)=>[s*.003,cos(i*.241-(j?1.32:.609))*.02137,sin(i*.241-(j?1.32:.609))*.02137];
                m.poly([p(k,-1),p(k+1,-1),p(k+1,1),p(k,1)],j?color:metal,[0,0,0])
             }
          });
          const s=j?1:-1,p=pedal(angle,j);
          beam([p[0]*.457,bracket,offset],p,.00115,metal);
          m.box(p[0],p[1],p[2],.012,.002,.008,grip);
          beam([s*.004,axle,back],bb,.0018);
          beam([s*.004,axle,back],seatPost,.0015);
          beam([s*.005*cos(v.steer),axle,front-s*.005*sin(v.steer)],head,.00215,joint);
          beam([s*.004,axle,back],[s*.008,.041,-.044],.00077,metal);
          m.at(0,0,.031,v.steer,1,()=>{
             // Swept chrome bars, ochre ferrules, brake levers and cable guides.
             const bend=[s*.024,.063,.002];
             beam([0,.064,0],bend,.00193,metal);
             beam(bend,[s*.045,.059,-.007],.00192,metal);
             beam([s*.039,.06,-.004],[s*.061,.056,-.012],.00317,grip);
             beam([s*.038,.06,-.0037],[s*.04,.06,-.0044],.00347,0xffae43);
             beam([s*.059,.0564,-.0113],[s*.0615,.056,-.0124],.00317,metal);
             beam([s*.035,.061,-.003],[s*.039,.055,.005],.0011,joint);
             beam([s*.039,.055,.005],[s*.053,.053,.002],.00091,metal);
             beam([s*.038,.057,.004],[s*.022,.05,.01],.00051,rubber);
             beam([s*.022,.05,.01],[s*.002,.044,.007],.00051,rubber)
          })
       }
       beam(bb,seatPost,.00258);beam(bb,[0,.024,.027],.0028);beam([0,.024,.027],head,.00287);
       beam(head,stem,.0022,metal);beam(head,[0,.052,.034],.00315);
       m.tube([-.0078,bracket,offset],[.0078,bracket,offset],.0059,.0059,joint,9);
       for(let s of [-1,1])beam([.0063,axle+s*.0025,back],[.0063,bracket+s*.005,offset],.00064,rubber);
       m.ball(0,.049,-.003,.013,.0045,.0134,grip,8,4);
       // Courier rack with a rolled survey, two straps and a rear lamp.
       m.box(0,.042,-.034,.024,.003,.029,metal);
       m.block(0,.049,-.033,.026,.012,.019,paint,.027,.022);
       m.tube([-.014,.057,-.033],[.015,.057,-.033],.003,.003,0xffe6b2,7);
       for(const s of [-1,1])m.box(s*.008,.054,-.033,.0023,.0125,.0234,grip);
       m.box(0,.043,-.049,.012,.004,.003,shine(0xff4a32));
       m.at(0,0,.031,v.steer,1,()=>{
          m.tube([0,.05,.004],[0,.05,.012],.0046,.0057,joint,9);
          m.tube([0,.05,.012],[0,.05,.014],.00574,.00565,0xffac31,10);
          m.tube([0,.05,.014],[0,.05,.015],.0047,.0047,shine(0xfff6c8),9);
          m.cyl(.031,.063,.001,.00443,.002,joint,8);
          m.ball(.031,.0647,.001,.0047,.00372,.00442,0xffbd47,9,4);
          m.cyl(.031,.0683,.001,.00147,.0012,metal,6);
          beam([.03,.065,.001],[.023,.066,.002],.00077,joint)
       })
    },0,-o.slope)
 }
 function motion(dist,bank=0){
    return {angle:dist/.572*tau,wheel:dist/radius,steer:Math.max(-.31,Math.min(.31,bank*1.14))}
 }
 return {draw,motion,pedal,bar,seat,radius}
})();
