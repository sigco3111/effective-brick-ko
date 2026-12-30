'use strict';
// Five cast bells in the octagonal lantern. The deck and its moving parts
// occupy the same world coordinates, whether seen from below or from the loft.
Sky.belfry=(()=>{
 const {sin,cos,tau,shine,Mesh}=Sky.mesh;
 const X=-12.346,Y=2.456,Z=-2.605,A=tau/8;
 const wood=0x7c4231,oak=0x4b2925,bronze=0xce7739,brass=0xeeaf56,gold=0xffd690,iron=0x354154;
 const stone=0xe4caaa,ivory=0xfbe7c3,slate=0x2d4862,brown=0x9d6541,torch=shine(0xffd999);
 const keys=[0,2,5,7,9],colors=[0xc66234,0x599d9e,0xcc4b48,0x576a98,0xb68444];
 // x, mouth radius, bearing, enamel
 const rack=[[.183,.0498,.224],[.075,.0451,.245],[-.022,.0402,.261],[-.109,.0356,.247],[-.187,.0317,.233]];
 function deck(m){
    m.cyl(0,.007,0,.503,.016,stone,8,.495,A/2);
    m.cyl(0,.017,0,.44,.006,wood,8,.44,A/2);
    for(let i=0;i<8;i++){
       m.at(0,0,0,A*i,1,()=>{
          // A cusped opening follows the facet rather than the circle.
          const z=.428;
          const x=.1773;
          m.box(0,.013,z,.359,.017,.059,ivory);
          for(let y of [.036,.082])m.box(0,y,z,.353,.008,.01,y>.04?brass:brown);
          for(let j=-3;j<=3;j++)m.cyl(.0416*j,.055,z,.006,.068,j?iron:brass,5,.004);
          m.block(x,.053,z,.061,.083,.069,stone,.044,.044);
          m.cyl(x,.224,z,.022,.324,stone,8,.018);
          for(let [y,r,h] of [[.097,.03,.017],[.111,.025,.009],[.32,.025,.013],[.345,.032,.022]]){
             m.cyl(x,y,z,r,h,y<.1||y>.33?ivory:brass,8)
          }
          for(let j of [-1,1]){
             const u=x*j;
             m.beam([u,.334,z],[0,.445,z],.013,ivory);
             m.beam([u,.334,z-.021],[0,.445,z-.021],.006,brass);
             m.poly([[u,.327,z],[u,.437,z],[0,.437,z]],stone)
          }
          m.block(0,.399,z,.018,.086,.018,brass,.027,.026);
          m.ball(0,.35,z,.011,.019,.011,torch,6,4);
          m.box(0,.438,z,.368,.018,.049,iron);
          m.box(0,.459,z,.405,.027,.067,ivory);
          m.block(x,.492,z,.076,.099,.074,slate,.028,.028);
          m.cyl(x,.576,z,.021,.092,brass,6,.003);
          m.beam([x,.484,z],[0,1.777,0],.008,brass,4);
          // Alternating radial boards and an inlaid brass compass.
          m.poly([[0,.0205,0],[0,.0205,z],[x,.0205,z]],i%2?0x92604b:0x85513a);
          m.poly([[0,.021,0],[-.016,.021,.101],[0,.021,i%2?.323:.244],[.016,.021,.101]],i%2?gold:brass);
          m.beam([0,.412,0],[x,.401,z],.017,wood)
       })
    }
    m.cyl(0,.423,0,.445,.036,oak,8,.461,A/2);
    m.cyl(0,.478,0,.51,.023,brass,8,.473,A/2);
    m.at(0,0,0,A,1,()=>{
       for(let j of [-1,1]){
          const x=j*.257;
          m.box(x,.204,0,.029,.374,.047,wood);
          for(const y of [.046,.075,.286,.329])m.box(x,y,0,.034,.017,.054,y<.25?iron:bronze);
          m.beam([x,.237,0],[j*.151,.349,0],.013,wood,4);
          m.beam([x,.148,0],[x,.021,.123],.012,oak,4);
          m.beam([x,.148,0],[x,.021,-.123],.012,oak,4);
          for(const y of [.075,.286,.329])m.cyl(x,y,-.029,.005,.009,brass,6)
       }
       m.box(0,.341,0,.596,.033,.052,wood);
       m.box(0,.365,0,.602,.014,.059,bronze);
       m.box(0,.33,-.026,.536,.004,.006,gold);
       for(const [i,[x,r,y]] of rack.entries()){
          for(let j of [-1,1])m.box(x+r*.739*j,(.322+y)/2,0,.006,.342-y,.01,iron);
          m.beam([x-.778*r,y,0],[x+.778*r,y,0],.006,brass,6);
          m.box(x,.344,-.029,.049,.024,.005,colors[i]);
          for(let j=0;j<=i;j++)m.box(x+.006*(j-i/2),.344,-.032,.002,.014,.002,gold)
       }
    })
 }
 // The waist, sound bow and lip form a hollow shell. The clapper has
 // a shorter pendulum and a second bearing instead of moving with the yoke.
 function cast(m,i,age,still){
    const [x,r,y]=rack[i],s=r/.05;
    const a=age>=0&&!still?age:20;
    const beat=9.1+1.17*i;
    const arc=Math.sin(a*beat)*Math.exp(-a*1.61)*.624;
    const knock=Math.sin(a*beat*1.3-.26)*Math.exp(-a*2.22)*.459;
    const glow=a<.36?torch:gold;
    m.at(x,y,0,0,s,()=>{
       m.box(0,0,0,.072,.013,.013,oak);
       m.cyl(0,-.013,0,.012,.012,brown,10);
       m.cyl(0,-.021,0,.025,.009,brass,14,.014);
       const profile=[[.025,-.025],[.027,-.036],[.031,-.054],[.039,-.067],[.05,-.074],[.05,-.078],[.043,-.078],[.03,-.061],[.019,-.028]];
       for(let j=1;j<profile.length;j++){
          const [r0,y0]=profile[j-1],[r1,y1]=profile[j];
          m.tube([0,y1,0],[0,y0,0],r1,r0,j===5?glow:j>5?0x763925:j===3?0xc58146:bronze,16,0,false)
       }
       m.cyl(0,-.033,0,.027,.006,colors[i],16);
       m.cyl(0,-.037,0,.0275,.0018,gold,16);
       m.cyl(0,-.059,0,.0347,.003,brass,16,.032);
       m.ball(0,-.047,-.029,.0048,.006,.002,glow,6,4);
       m.at(0,-.026,0,0,1,()=>{
          m.cyl(0,-.035,0,.003,.069,iron,6);
          m.ball(0,-.058,0,.009,.012,.009,brown,7,4);
          m.cyl(0,-.069,0,.005,.012,brass,6,.003)
       },0,knock-arc*.61)
    },0,arc)
 }
 // Cache the resting casting and only pose the rack during a strike.
 let resting;
 function bells(cam){
    if(!cam.street||cam.room||!cam.test(X,Y+.231,Z,.463))return null;
    if(Math.abs(cam.eye[0]-X)+Math.abs(cam.eye[2]-Z)>5.1)return null;
    const b=cam.chimes,staticPose=!b||!b.age.some(v=>v>=0&&v<3.2);
    if(staticPose&&resting)return resting;
    const m=new Mesh();
    m.at(X,Y,Z,A,1,()=>{for(let i=0;i<5;i++)cast(m,i,b?.age[i]??-1,b?.still)});
    const out=m.finish();
    if(staticPose)resting=out;
    return out
 }
 return {X,Y,Z,A,keys,deck,rack,bells}
})();
