'use strict';
// The main channel is shared by both shipping companies. Low bridges limit
// deck heights. Sailing dinghies lower their rigs before passing underneath.
Sky.harbor=(()=>{
 const {Mesh,sin,cos,tau,tint,shine}=Sky.mesh, H=tau*.25,clamp=Sky.world.clamp;
 const white=0xfaf3da, cream=0xeae1bf, blue=0x173759,black=0x293945,cyan=0x0c8a9b,
       metal=0x657c86,steel=0xced5cc,rust=0xae4427,brass=0xf1a92d,glass=0x226178,
       paper=shine(0xffe899),mint=shine(0x8affd5),red=shine(0xff472c),surf=shine(0xa7e9eb);
 const paints=[0xd96222,0x7e50b7],signs=[shine(0xffb83d),shine(0xe299ff)];
 const ease=x=>{const d=clamp(x);return d*d*(3-2*d)};
 // Meridian's fingers are moored at unique offsets, clear of the timber
 // pontoons and of both main bridge abutments. Local +Z is toward the water.
 const wharfs={15:-18.02,18:8.193,19:19.814,20:-21.164,21:-11.965,23:11.128,24:21.347};
 function berth(n){
    const k=n<20?1:-1;
    return {x:wharfs[n],z:10-4.152*k,yaw:k>0?0:2*H,k}
 }
 function crate(m,x,y,z,paint,detail=false){
    m.box(x,y,z,.407,.201,.213,paint);
    m.box(x,y+.101,z,.413,.012,.221,tint(paint,1.11));
    if(!detail)return;
    for(let i=-4;i<5;i++)m.box(x+i*.045,y,z,.011,.178,.218,tint(paint,.815));
    for(let k of [-1,1])m.box(x,y,z+k*.111,.073,.036,.007,white);
    m.box(x,y,z,.414,.182,.021,metal)
 }
 function port(m,n,i){
    const p=berth(n),paint=paints[i],hue=signs[i];
    m.at(p.x,0,p.z,p.yaw,1,()=>{
       // Pin pile apron and push knees.
       m.box(0,-.072,.408,3.022,.129,1.154,metal);
       for(let j=-3;j<=3;j++){
          m.box(.427*j,-.024,.407,.414,.071,1.14,j%2?0xa4b0af:0xa9b6ae);
          m.cyl(.459*j,-.263,.91,.054,.373,black,6);
          m.box(.459*j,-.15,.994,.052,.296,.043,0x71564a)
       }
       for(let k=0;k<23;k++)m.box(-1.421+k*.129,.022,.931,.079,.018,.076,k%2?black:brass);
       for(let d of [-1,1]){
          m.cyl(d*1.382,.049,.822,.036,.105,black,6);
          m.cyl(d*1.382,.105,.822,.061,.022,brass,7);
          m.box(d*1.443,.381,.073,.028,.738,.028,blue);
          m.box(d*1.443,.748,.094,.111,.049,.129,paper)
       }
       // Traversing gantry. Truss and cable stays have separate silhouettes.
       for(let k of [-1,1]){
          const x=.421*k;
          m.box(x,.046,.387,.184,.071,.946,blue);
          for(let j of [-1,1]){
             m.beam([x,.041,.393+j*.41],[x,1.164,.451+j*.122],.047,paint,5);
             m.box(x,.167,.382+j*.345,.111,.087,.127,white)
          }
          m.box(x,.547,.423,.058,.052,.491,paint);
          m.box(x,1.129,.413,.134,.088,.46,paint);
          m.box(x,1.345,.418,.059,.433,.06,white);
          for(let z of [1.302,1.931,-.118])m.beam([x,1.53,.415],[x,1.236,z],.011,steel,4);
          m.box(x,1.577,.419,.055,.045,.057,red);
          m.box(x,1.194,.9,.09,.097,2.225,paint);
          m.box(x,1.144,.9,.062,.015,2.228,blue);
          m.box(x,1.178,2.025,.095,.078,.048,paper)
       }
       for(let j=0;j<=7;j++){
          const z=-.152+j*.302;
          m.box(0,1.192,z,.847,.042,.038,paint);
          if(j<7)m.beam([-.395,1.195,z],[.395,1.195,z+.302],.012,paint,4)
       }
       m.box(.481,.994,.79,.268,.301,.278,white);
       m.box(.481,1.022,.805,.28,.164,.279,glass);
       m.box(.481,1.125,.824,.315,.037,.317,paint);
       m.box(.481,.948,.95,.036,.033,.016,hue);
       for(let j=0;j<7;j++)m.box(-.484,.153+j*.119,.453,.041,.013,.182,cream);
       for(let d of [-1,1])m.box(-.507,.549,.456+d*.084,.016,.988,.024,brass);
       // Stacks of steel freight bins.
       for(let d of [-1,1])for(let j=0;j<3;j++)for(let h=0;h<(j===1||d>0?1:2);h++)
          crate(m,d*(.828+.213*(j%2)),.128+h*.211,.128+j*.279,[paint,cyan,brass,white,blue][(j+i+h+(d>0?2:0))%5],true);
       // Mooring lines and harbor signal.
       for(let k of [-1,1]){
          m.beam([k*1.38,.079,.82],[k*.829,-.139,1.292],.012,cream,4);
          m.box(k*1.49,.096,.929,.045,.18,.049,white);
          m.box(k*1.49,.207,.929,.052,.06,.061,hue)
       }
    })
 }
 function lift(t,i){
    // A complete load / unload cycle lasts 9.4 s. Decelerate before engaging
    // the spreader. The cargo stays between the two I-beams at all times.
    let p=(t/9.4+i*.281)%1;
    if(p>.5)p=1-p;
    const f=ease((p-.164)/.162),height=ease((p-.035)/.119)-ease((p-.338)/.125);
    const bob=.014*sin(2.512*t+1.19*i);
    const z=.325+1.236*f,y=.132-f*(.194-bob)+(.528+.19*f)*height;
    return {y,z,bob,flash:p<.04||p>.462}
 }
 function transfer(m,n,i,t,detail){
    const p=berth(n),paint=paints[i],l=lift(t,i);
    m.at(p.x,0,p.z,p.yaw,1,()=>{
       const {y,z,bob}=l;
       m.box(0,1.101,z,.947,.091,.169,steel);
       m.box(0,1.043,z,.481,.063,.166,blue);
       for(let d of [-1,1]){
          m.box(.158*d,(y+1.162)/2,z,.011,.893-y,.012,black);
          m.box(.185*d,y+.158,z,.032,.079,.046,blue)
       }
       m.box(0,y+.129,z,.447,.035,.233,brass);
       m.box(0,y+.158,z,.075,.034,.159,l.flash?red:mint);
       crate(m,0,y,z,cyan,detail);
       // Low lighter tied alongside. The capstan and rubber fenders clear
       // the splash deck. The waterline follows the harbor swell.
       m.at(0,bob,1.561,0,1,()=>{
          m.block(0,-.305,0,1.76,.226,.539,blue,1.941,.646);
          m.box(0,-.199,0,1.937,.024,.66,paint);
          m.box(0,-.178,0,1.891,.035,.618,steel);
          m.box(.733,-.051,.012,.304,.214,.464,white);
          m.box(.733,.045,.012,.317,.085,.479,glass);
          m.box(.733,.101,.012,.358,.034,.503,cream);
          m.cyl(.71,.152,.014,.032,.087,signs[i],6);
          for(let j of [-1,1]){
             m.box(0,-.13,.298*j,1.849,.097,.027,white);
             crate(m,j*.465,-.055,.059,paint,detail)
          }
          crate(m,-.465,.15,.059,brass,detail);
          if(detail){
             for(let j=-3;j<=3;j++)m.ring(j*.241,-.248,.343,.051,.018,.021,black,8);
             for(let j of [-1,1])m.cyl(j*.823,-.128,.202,.032,.097,black,5)
          }
       })
    })
 }
 const fleet=new Map();
 function vessel(kind,dir,color,detail){
    const key=[kind,dir,color,detail].join('~');
    if(fleet.has(key))return fleet.get(key);
    const m=new Mesh(),len=[1.383,1.642,.927][kind];
    m.at(0,0,0,H*dir,1,()=>{
       m.block(0,.009,-.018,.309,.151,len*.865,kind===2?color:blue,.388,len*.986,0,.024);
       m.box(0,.091,-.029,.401,.031,len*.901,white);
       if(kind===1){
          m.box(0,.162,-.504,.329,.122,.34,white);
          m.box(0,.244,-.512,.316,.074,.246,glass);
          m.box(0,.297,-.514,.351,.042,.28,color);
          for(let j=0;j<4;j++){
             const z=.591-j*.245;
             m.box(0,.192,z,.344,.172,.223,[color,cyan,brass,rust][j]);
             if(detail)m.box(0,.28,z,.357,.012,.209,(j===1?cream:white))
          }
          if(detail)for(let j=0;j<4;j++)m.box(0,.182,-.221+j*.254,.383,.023,.028,steel)
       }else if(kind===0){
          m.block(0,.182,-.035,.346,.151,len*.721,white,.311,len*.63);
          m.box(0,.207,-.021,.35,.073,.974,glass);
          m.box(0,.264,-.019,.362,.039,.992,color);
          m.box(0,.306,.21,.226,.051,.342,glass);
          m.box(0,.342,.21,.256,.025,.368,white);
          if(detail){
             for(let j=0;j<9;j++)m.box(0,.206,-.448+.112*j,.359,.076,.017,white);
             for(let d of [-1,1])m.box(d*.122,.302,.248,.016,.056,.064,d>0?red:mint)
          }
       }else{
          m.block(0,.143,.052,.201,.092,.438,white,.182,.269);
          m.box(0,.217,.03,.179,.056,.251,glass);
          m.box(0,.249,.03,.208,.022,.273,white)
       }
       for(let d of [-1,1])m.box(d*.172,.128,len*.394,.023,.056,.031,d>0?red:mint)
    });
    const a=m.finish();fleet.set(key,a);return a
 }
 function position(j,t){
    const dir=j%2?1:-1,kind=j%3;
    // Stable spacing per lane, including convoy wrap outside the playable city.
    const time=t*(dir===1?.994:1.051),s=time+Math.floor(j*.5)*14.4+(dir===1?4:12)+sin(t*.14+j)*.532;
    const x=dir*((s+36)%72-36);
    const gap=Math.min(Math.abs(x+25),Math.abs(x+15),Math.abs(x-5),Math.abs(x-25));
    const open=ease((gap-1.377)/2.016);
    const z=10-dir*(.38+open*(.553+.27*cos(x*.411+j)));
    const y=-.372+.012*sin(x*2+j);
    return {x,y,z,open,dir,kind,gap}
 }
 function live(m,t,s,cam,visible,instance){
    const piers=s.charter?.piers||[];
    if(!cam.pilot)for(let j=0;j<10;j++){
       const {x,y,z:lane,open,kind,dir}=position(j,t);
       const z=lane+(cam.craft?.kind==='boat'?cam.craft.avoid?.[j]||0:0);
       if(!visible(x,z,0,2.3))continue;
       const color=piers[dir===1?0:1]>=0&&kind===1?paints[dir===1?0:1]:[rust,cyan,0xe05b32,brass,0x1873ae][j%5];
       const detail=!!cam.eye&&Math.hypot(x-cam.eye[0],z-cam.eye[2])<11;
       instance(vessel(kind,dir,color,detail),x,y,z);
       m.at(x,y,z,H*dir,1,()=>{
          if(kind===2){
             const h=.303+open*.813;
             m.box(0,(.186+h)*.5,0,.017,h-.186,.018,white);
             if(open>.012){
                m.poly([[0,.274,.012],[0,h-.024,.012],[0,.297,.329]],0xfbf1bd);
                m.poly([[0,.268,-.021],[0,h,-.021],[0,.275,-.392]],0xf7f7ef);
                if(open>.52)m.poly([[0,h,.011],[0,h-.091,.011],[0,h-.043,-.212]],color)
             }
          }
          for(let d of [-1,1])for(let k=0;k<4;k++){
             const a=(t*1.39+k*.25)%1,offset=-[.512,.693,.32][kind];
             m.poly([[d*.166,.006,offset],[d*(.16+a*.351),.002,offset-a*1.202],[d*(.207+a*.431),.006,offset-a*1.194]],k%2?surf:shine(0x62c1d2))
          }
       })
    }
    for(let i=0;i<piers.length;i++){
       const n=piers[i];if(n<0)continue;
       const p=berth(n);
       if(visible(p.x,p.z,.64,3.527))transfer(m,n,i,t,!!cam.eye&&Math.hypot(cam.eye[0]-p.x,cam.eye[2]-p.z)<8.3)
    }
 }
 function visit(g,i){
    const n=g.s.charter?.piers?.[i];if(!(n>=0))return;
    const r=g.trip,p=berth(n),m=g.l.mobile;
    const dx=p.k*(m?2.233:1.715),dz=p.k*(m?4.753:3.762);
    r.x=p.x+dx;r.z=p.z+dz;r.y=r.height=m?1.94:1.61;
    r.fly=true;r.tilt=null;r.roll=0;r.zoom=1;r.vx=r.vz=0;
    r.yaw=Math.atan2(-dx,-dz+p.k*.82);
    r.pitch=-Math.atan2(r.y-.558,Math.hypot(dx,dz-p.k*.82));
    r.light=1;r.liveSky=false;r.flash=g.now;r.first=g.now;r.hint=true;r.moved=true
 }
 return {berth,port,lift,position,live,visit}
})();
