'use strict';
// Kinematic miniatures for the dispatch office. The same little messenger
// appears in the radio, in the world and in a postcard, even in software.
Sky.signal=(()=>{
 const {Mesh,shine,tint,matrix,pos,tau,cos,sin}=Sky.mesh,{bake,place}=Sky.boatyard;
 const ink=0x0d2234,steel=0x294964,metal=0x82acb6,jet=0x102735,
    cream=0xffeca6,milk=0xfff7da,gold=0xf9b42c,sun=0xffd744,ochre=0xbc5c16,
    ruby=0xd7342e,teal=0x0c9693,sky=0x49d2e5,gem=0x008b98,cyan=shine(0x73ffee),
    light=shine(0xffef94),ember=shine(0xff693a),ice=shine(0xf7ffff),pink=shine(0xff8f87);
 const sides=[-1,1],half=tau/4;
 // Finch Nine. Millimetre-scale bakelite radio with an envelope satchel.
 // Its LCD is a rounded extrusion with a brass lip and two independent lids.
 function face(m,blue){
    const main=blue?sky:sun,rim=blue?gem:gold;
    m.ball(0,-.142,-.089,.446,.404,.454,rim,16,8);
    m.ball(0,-.214,.016,.415,.298,.411,milk,14,8);
    m.ball(0,.161,-.013,.554,.452,.448,main,20,10);
    function capsule(z,y,w,r,d,c){
       m.box(0,y,z,w,r*2,d,c);
       for(let b of sides)m.tube([b*w*.5,y,z-d*.5],[b*w*.5,y,z+d*.5],r,r,c,18)
    }
    capsule(.354,.166,.542,.257,.201,rim);
    capsule(.407,.166,.52,.239,.129,ink);
    capsule(.464,.166,.497,.211,.03,jet);
    m.box(0,.341,.485,.37,.011,.005,steel);
    m.box(-.067,.354,.485,.158,.008,.005,metal);
    m.box(-.154,.314,.485,.088,.015,.008,steel);
    m.box(0,-.036,.494,.262,.057,.045,rim);
    m.tube([0,-.049,.486],[0,-.078,.693],.131,.004,0xfc762a,4);
    m.tube([0,-.081,.509],[0,-.085,.668],.082,.012,ochre,4);
    m.cyl(0,.613,-.033,.094,.083,ink,12,.078);
    m.cyl(0,.67,-.033,.067,.038,metal,12);
    m.beam([0,.65,-.033],[-.114,.859,-.15],.018,steel,5);
    m.ball(-.114,.86,-.146,.077,.077,.077,ruby,10,5);
    m.ball(-.14,.883,-.099,.023,.023,.023,ice,6,3);
    for(let d of sides){
       // Copper ear pads, receiver slots and enamel cheek markings.
       m.tube([d*.48,.14,0],[d*.592,.14,0],.182,.151,ink,14);
       m.tube([d*.582,.14,0],[d*.63,.14,0],.115,.11,cream,14);
       m.tube([d*.63,.14,0],[d*.642,.14,0],.078,.078,rim,14);
       m.tube([d*.641,.14,0],[d*.648,.14,0],.03,.03,ink,8);
       m.box(d*.301,.098,.491,.077,.024,.013,ruby);
       m.box(d*.3,.063,.491,.045,.011,.013,ochre);
       m.tube([d*.245,.506,-.111],[d*.35,.684,-.274],.099,.018,rim,7);
       m.beam([d*.267,.439,-.198],[d*.36,.614,-.322],.041,steel);
       m.ball(d*.173,-.533,.028,.093,.06,.129,ochre,9,4);
       m.ball(d*.168,-.511,.046,.091,.059,.133,gold,9,4);
       m.beam([d*.218,-.088,-.432],[d*.284,-.111,-.781],.076,teal,5);
       m.ball(d*.307,-.106,-.798,.084,.056,.181,ink,7,4)
    }
    // A tiny postal cancellation and a chalk 9 on the rear battery cover.
    m.ball(0,.143,-.43,.272,.22,.067,steel,12,7);
    m.ring(0,.178,-.506,.089,.031,.008,light,14);
    m.beam([-.081,.17,-.508],[-.033,.015,-.508],.016,light,6);
    m.box(0,-.309,.408,.204,.122,.037,ruby);
    for(const d of sides)m.beam([0,-.326,.432],[d*.094,-.26,.432],.009,milk)
 }
 function feathers(m,d,blue){
    m.tube([0,0,-.117],[0,0,.138],.123,.12,steel,12);
    m.tube([0,0,.139],[0,0,.157],.087,.087,gold,10);
    m.tube([0,0,.157],[0,0,.159],.041,.041,light,10);
    for(let i=0;i<3;i++){
       const x=d*(.106-.037*i),z=.032-i*.157,tip=d*(.652-i*.077);
       const end=z+.189-i*.173;
       m.tube([x,0,z],[tip,.017,end],.135-i*.011,.032,[blue?sky:gold,teal,steel][i],7);
       m.tube([tip*.76,.016,end*.86],[tip+.044*d,.025,end],.051,.018,i===0?milk:cyan,6);
       m.beam([x,.086,z],[tip*.62,.077,end*.775],.009,i?sky:cream)
    }
 }
 function satchel(m){
    m.box(0,-.62,.047,.574,.358,.182,ochre);
    m.box(0,-.604,.141,.538,.277,.048,milk);
    for(const d of sides){
       m.beam([d*.27,-.5,.063],[d*.381,-.211,-.079],.024,ochre,5);
       m.beam([0,-.635,.168],[d*.249,-.48,.168],.013,ruby,5);
       m.beam([d*.248,-.725,.167],[d*.074,-.595,.167],.01,gold,5)
    }
    m.tube([0,-.635,.169],[0,-.635,.181],.053,.049,ruby,9)
 }
 function bird(out,p){
    const {yaw,phase,pace,blue}=p;
    const unit=p.scale*.052,roll=sin(phase)*.062,pitch=sin(phase*2)*.038+Math.min(.39,pace*.077);
    const a=matrix(p.x,p.y,p.z,yaw,unit,roll,pitch);
    place(out,bake('finch-'+blue,m=>face(m,blue)),a);
    const fan=sin(phase*4+Math.cos(phase)*.317);
    for(const d of sides){
       const attach=pos(a,d*.43,-.164,-.085);
       place(out,bake('plume-'+d+blue,m=>feathers(m,d,blue)),matrix(...attach,yaw,unit,roll,pitch),d*(.139+fan*.574))
    }
    if(p.pack)place(out,bake('mail',satchel),a,sin(phase*2)*.054);
    const m=new Mesh();m.m=a;
    const wink=phase>4.5&&phase<4.81;
    for(const d of sides){
       const x=d*.153;
       if(wink)m.box(x,.174,.49,.085,.015,.022,cyan);
       else{
          m.box(x,.191,.497,.072,.133,.014,cyan);
          for(const b of sides)m.tube([x,.191+.066*b,.49],[x,.191+.066*b,.507],.036,.036,cyan,8);
          m.ball(x-.022,.234,.507,.021,.028,.008,ice,6,4)
       }
    }
    if(p.glow)m.ball(-.114,.86,-.146,.084,.084,.084,ember,10,5);
    out.push(m.finish())
 }
 const studio=new Map();
 function portrait(blue=false,w=432,h=364){
    const key=[+blue,w,h].join('/');
    if(studio.has(key))return studio.get(key);
    const arr=[];
    bird(arr,{x:0,y:0,z:0,scale:72,phase:.37,pace:0,yaw:0,glow:false,blue,pack:true});
    const data=new Float32Array(arr.reduce((n,a)=>n+a.length,0));
    let i=0;for(const a of arr){data.set(a,i);i+=a.length}
    const cam=Sky.scene.cameraForPrint(-1,w,h,{data},-.41,.179,.035);
    const shot=Sky.raster.make(cam,[data],{shadow:412,ao:true,lightSpan:15.5,focus:[0,.36,0]}).canvas;
    if(studio.size>5)studio.clear();studio.set(key,shot);return shot
 }
 // Three signals visible at a time. Their footings and scan lights explain
 // the path at free-roam scale without a second set of billboard sprites.
 function gate(m,lit){
    const lightA=lit?light:cyan,lightB=lit?ember:gem;
    m.ring(0,0,0,2.128,lit?.138:.095,.129,ink,48);
    m.ring(0,0,0,2.047,.049,.174,lightA,48);
    m.ring(0,0,0,2.211,.029,.082,lightB,48);
    for(let i=0;i<16;i++){
       const angle=i*tau/16;
       m.at(0,0,0,0,1,()=>{
          m.box(0,2.129,0,.433,.071,.144,i%2?lightA:lightB);
          if(i%4===0){
             m.block(0,2.23,0,.436,.211,.202,steel,.288,.188);
             m.box(0,2.341,0,.247,.045,.14,lightA);
             for(const d of sides)m.beam([.123*d,2.254,0],[0,2.093,0],.042,lightA,5)
          }
       },angle)
    }
 }
 function orbitals(m){
    for(let i=0;i<6;i++)m.at(0,0,0,0,1,()=>{
       m.ball(0,2.327,0,.048,.047,.073,ice,5,3);
       m.beam([-.171,2.333,0],[0,2.327,0],.022,light,4)
    },i*tau/6)
 }
 function can(m,lit){
    m.cyl(0,.012,0,.206,.119,ruby,12,.173);
    m.cyl(0,.023,0,.202,.038,milk,12,.202);
    m.cyl(0,.09,0,.178,.046,ink,12,.154);
    m.cyl(0,.121,0,.119,.031,gold,10);
    m.cyl(0,.488,0,.019,.771,ink,8);
    m.cyl(0,.723,0,.022,.272,light,7);
    m.tube([0,.368,-.073],[0,.368,.073],.236,.236,steel,18);
    for(const d of sides){
       m.tube([0,.368,d*.066],[0,.368,d*.091],.235,.224,lit?gold:milk,20);
       m.tube([0,.368,d*.091],[0,.368,d*.11],.038,.035,steel,8);
       m.ring(0,.368,d*.091,.204,.012,.01,milk,20);
       for(let j=0;j<5;j++){
          const a=j*tau/5;
          m.tube([.123*sin(a),.368+.123*cos(a),d*.087],[.123*sin(a),.368+.123*cos(a),d*.098],.052,.048,ink,8)
       }
    }
    m.ball(0,.894,0,.059,.059,.059,ember,7,4);
    m.poly([[0,.856,0],[-.424,.769,0],[0,.644,0]],lit?ember:teal);
    m.poly([[0,.803,.005],[-.274,.767,.005],[0,.704,.005]],light);
    m.poly([[0,.803,-.005],[-.274,.767,-.005],[0,.704,-.005]],light)
 }
 function crosshair(m){
    for(const d of sides)m.at(0,0,0,0,1,()=>{
       m.ring(0,0,0,.734,.027,.02,light,13,0,tau*.405);
       m.ring(0,0,0,.811,.012,.015,ice,7,0,tau*.21)
    },d*half)
 }
 function stop(m){
    m.cyl(0,0,0,.056,.143,ink,7,.036);
    m.cyl(0,.306,0,.011,.624,steel,7);
    m.cyl(0,.563,0,.013,.14,light,8);
    m.ring(0,.739,0,.121,.033,.054,light,14);
    m.ring(0,.739,0,.146,.013,.024,ruby,14);
    for(const d of sides)m.beam([d*.059,.762,0],[0,.718,0],.014,cyan)
 }
 function mark(out,cam,run,t){
    for(let i=0;i<run.path.length;i++){
       const p=run.path[i],lit=i===0;
       if(!cam.test(p.x,p.y,p.z,p.air?2.6:1.7))continue;
       const yaw=Math.atan2(cam.eye[0]-p.x,cam.eye[2]-p.z);
       if(run.kind===2){
          const a=matrix(p.x,p.y,p.z,p.yaw||0);
          place(out,bake('airgate'+lit,m=>gate(m,lit)),a);
          if(lit)place(out,bake('airgate-light',orbitals),a,t*.488)
       }else if(run.kind===1){
          const a=matrix(p.x,-.342+.021*cos(t*2+p.i),p.z,yaw+.25*sin(t),1,.096*cos(t*1.318));
          if(p.i!==5)place(out,bake('buoy'+lit,m=>can(m,lit)),a);
          if(lit){
             place(out,bake('circle',crosshair),matrix(p.x,-.328,p.z,t*.422,1,0,half));
             const m=new Mesh();
             for(let j=0;j<14;j++){
                const u=(t*.696+j/14)%1,v=u*.418,h=(1-u)*.06+.005;
                m.ball(p.x+v*cos(j*34.679),.565+u*1.244,p.z+v*sin(j*34.679),h,h*1.29,h,
                   j%3?ember:light,5,3)
             }
             out.push(m.finish())
          }
       }else place(out,bake('goal',stop),matrix(p.x,p.y-.082,p.z,yaw))
    }
 }
 function rope(m){
    for(const d of sides){
       m.cyl(2.152*d,.678,0,.022,1.066,ink,7,.017);
       m.cyl(2.152*d,1.2,0,.032,.043,gold,7);
       m.ball(2.152*d,1.244,0,.031,.034,.031,light,7,4)
    }
    let previous;
    for(let i=0;i<=14;i++){
       const u=i/7-1,x=2.152*u,y=.863+.342*u*u;
       if(i)m.beam(previous,[x,y,0],.005,ink,4);
       previous=[x,y,0];
       if(i===0||i===14)continue;
       m.box(x,y-.026,0,.015,.048,.015,ink);
       const r=i%2?.034:.049;
       m.cyl(x,y-.087,0,r,r*2.346,[light,cyan,pink,light][i%4],6,r*.87);
       m.cyl(x,y-.092-r,0,r*.829,.01,steel,6)
    }
 }
 const lights=new Map();
 function festival(out,cam){
    for(const side of sides)for(let j=-5;j<5;j++){
       const x=j*5+2.5,z=10+side*3.969;
       if(cam.test&&!cam.test(x,1,z,2.48))continue;
       const k=j+side*10;
       if(!lights.has(k)){
          const m=new Mesh();m.m=matrix(x,0,z);rope(m);lights.set(k,m.finish())
       }
       out.push(lights.get(k))
    }
 }
 function live(out,s,cam,t){
    if(cam.finch)bird(out,cam.finch);
    if(cam.gates)mark(out,cam,cam.gates,t);
    if(cam.garland)festival(out,cam)
 }
 return {bird,portrait,mark,live}
})();
