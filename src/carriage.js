'use strict';
// The 12:12. Everything including the player's eye and the hand straps rides
// on the same bogie as the leading car. Local +z is the direction of travel.
Sky.carriage=(()=>{
 const {Mesh,shine,tau,cos,sin}=Sky.mesh,H=tau/4;
 const bound=x=>Math.max(0,Math.min(1,x));
 const ease=x=>bound(x)**2*(3-2*bound(x));
 const works=r=>r&&typeof r.loop==='boolean'&&r.mode!=null;
 const inside=r=>works(r)&&r.mode===1;
 const steel=0x203e45,sea=0x198783,moss=0x105354,foam=0xcce6d6;
 const wood=0x984528,oak=0xe9984e,brass=0xf3b558,ivory=0xffe8bd,black=0x112337;
 const red=0xc63332,ox=0x792b30,cream=shine(0xffe1a1),lamp=shine(0xfff6dc),amber=shine(0xffb542);
 const seats=[-.392,-.192,.155,.352];
 const cache=new Map();
 function digits(m){
    // Station clock in hand-cut brass. Its four numerals also play.
    m.box(0,.267,.458,.132,.043,.016,steel);
    m.box(0,.267,.448,.126,.037,.005,brass);
    m.box(0,.267,.445,.121,.033,.003,black);
    for(let j=0;j<4;j++){
       const x=(j-1.5)*.023+(j<2?-.007:.007);
       const dot=(u,v,w,h)=>m.box(x+u,.267+v,.442,w,h,.001,cream);
       if(j%2===0){
          for(let k=-1;k<=1;k++)dot(0,.011*k,.016,.0033);
          dot(-.00625,.005,.0035,.01);dot(.00625,-.005,.0035,.01)
       }else{
          dot(-.001,0,.0036,.025);dot(.002,.009,.006,.003);
          dot(0,-.011,.011,.003)
       }
    }
    for(let j of [-1,1])m.box(0,.267+j*.005,.442,.004,.004,.001,amber)
 }
 function shell(ut){
    if(cache.has(ut))return cache.get(ut);
    const m=new Mesh(),trim=ut?0x388fa0:sea;
    const cushion=ut?0x247a93:red,piping=ut?0x68cacc:0xf17349;
    m.box(0,.067,0,.356,.02,1.055,steel);
    m.box(0,.078,0,.323,.004,1.04,0x335a63);
    for(let j=-6;j<7;j++){
       const z=j*.077;
       m.box(0,.0804,z,.174,.001,.075,j%2?0x466770:0x405d67)
    }
    // A pair of coffered ceiling rails with warm reading lights.
    m.box(0,.302,0,.33,.019,1.033,ivory);
    m.box(0,.29,0,.064,.008,.966,foam);
    for(let j=-3;j<=2;j++){
       const z=j*.134;
       m.box(0,.285,z,.042,.004,.101,steel);
       m.box(0,.282,z,.036,.003,.095,cream);
       m.box(0,.2804,z,.022,.001,.088,lamp);
       m.box(0,.29,z+.065,.31,.014,.006,oak)
    }
    for(const d of [-1,1]){
       m.box(d*.064,.081,0,.003,.0015,1.02,brass);
       m.box(d*.071,.081,0,.0015,.0015,1.02,brass);
       m.box(d*.17,.105,0,.018,.057,1.008,trim);
       m.box(d*.17,.14,0,.018,.015,1.008,wood);
       m.box(d*.158,.143,0,.016,.008,1.007,oak);
       m.box(d*.164,.272,0,.022,.044,1.008,trim);
       for(const y of [.252,.278])m.box(d*.152,y,0,.007,.005,1.008,brass);
       m.box(d*.149,.286,0,.03,.015,1.008,wood);
       m.box(d*.14,.284,0,.02,.005,1.008,oak);
       for(const z of [-.49,-.292,-.25,-.055,.253,.306,.487]){
          m.box(d*.168,.197,z,.02,.12,.011,steel);
          m.box(d*.157,.197,z,.006,.119,.007,foam)
       }
       // The aisle runs all the way to the cab. Sliding doors break the
       // bench on each side. The open middle bay frames the passing city.
       for(const z of [-.273,.278]){
          m.box(d*.163,.131,z,.025,.102,.049,trim);
          m.box(d*.154,.155,z,.011,.174,.004,steel);
          m.box(d*.15,.092,z,.023,.012,.06,brass);
          m.box(d*.148,.255,z,.013,.012,.051,cream)
       }
       for(const z of [-.317,-.229,.231,.331]){
          m.cyl(d*.067,.183,z,.0034,.207,brass,7);
          m.cyl(d*.067,.094,z,.005,.028,steel,7);
          m.cyl(d*.067,.274,z,.0055,.022,wood,7);
          m.beam([d*.067,.142,z],[d*.152,.142,z],.0027,brass)
       }
       m.beam([d*.071,.271,-.451],[d*.071,.271,.447],.0037,brass,7);
       for(let j=0;j<4;j++){
          let z=seats[j],w=j===0||j===3?.136:.155;
          // Low moquette. The front edge has a second roll of piping.
          m.at(d*.115,0,z,d===1?0:Math.PI,1,()=>{
             m.box(0,.095,0,.062,.032,w-.007,steel);
             m.box(0,.105,0,.079,.007,w-.004,wood);
             m.box(0,.11,0,.081,.0038,w+.0015,oak);
             m.block(-.002,.119,0,.08,.017,w,ut?moss:ox,.076,w-.004);
             m.block(-.003,.127,0,.077,.006,w-.004,cushion,.07,w-.01);
             m.box(-.041,.122,0,.002,.002,w-.005,piping);
             m.block(.032,.148,0,.021,.047,w,cushion,.016,w-.006,.005);
             m.box(.036,.173,0,.016,.005,w-.006,piping);
             for(const k of [-1,0,1])m.box(.023,.149,k*w*.268,.003,.005,.005,ut?sea:ox);
             for(let k of [-1,1])m.box(-.042,.117,k*w*.435,.004,.014,.003,brass)
          })
       }
       m.box(0,.123,d*.506,.334,.102,.027,trim);
       m.box(0,.164,d*.486,.322,.012,.044,wood);
       m.box(0,.173,d*.481,.324,.007,.049,oak);
       m.box(0,.269,d*.47,.329,.054,.033,trim);
       m.box(0,.244,d*.461,.321,.005,.036,brass);
       for(const k of [-1,1]){
          m.beam([.149*k,.159,d*.499],[.148*k,.267,d*.453],.01,steel);
          m.beam([.139*k,.158,d*.488],[.139*k,.266,d*.442],.0037,brass);
          m.box(.098*k,.266,d*.451,.035,.025,.015,steel);
          for(let j=-2;j<=2;j++)m.box(.098*k+j*.005,.266,d*.443,.002,.019,.002,brass)
       }
       m.box(d*.044,.172,.473,.023,.012,.018,steel);
       m.box(d*.044,.179,.473,.021,.003,.018,d<0?cream:shine(0x67ffd8))
    }
    // The back wall is a connecting door with a little network diagram.
    m.box(0,.215,-.501,.322,.168,.025,moss);
    m.box(0,.181,-.477,.131,.195,.02,oak);
    m.box(0,.181,-.466,.118,.186,.014,sea);
    m.box(0,.213,-.456,.085,.081,.009,ivory);
    m.box(0,.212,-.45,.075,.068,.006,steel);
    m.box(0,.201,-.445,.069,.003,.003,amber);
    for(let j=0;j<5;j++){
       const x=(j-2)*.014;
       m.box(x,.201,-.444,.006,.006,.002,j===2?cream:sea);
       m.box(x,.217,-.444,.003,.014,.002,ivory)
    }
    m.box(-.039,.143,-.45,.021,.005,.011,brass);
    digits(m);
    const flat=m.finish();cache.set(ut,flat);return flat
 }
 const grips=[[.071,.271,.107],[-.071,.271,.126]];
 function handles(b){
    const m=new Mesh();
    grips.forEach(([x,y,z],j)=>{
       const t=b.still?0:b.beat;
       const a=b.since[j],yank=b.still?0:Math.exp(-a*9)*sin(Math.min(tau,a*27));
       const swing=b.still?0:.061*sin(t*44-j*.31)+.222*sin(a*14)*Math.exp(-a*2.5);
       m.at(x,y,z,0,1,()=>{
          const color=j?0x39b3b0:0xfa5b3b;
          m.box(0,-.005,0,.012,.017,.008,steel);
          m.box(0,-.011,0,.009,.007,.009,brass);
          const d=.031+.013*yank;
          for(const k of [-1,1]){
             m.beam([0,-.011,0],[.011*k,-d,0],.0027,ivory,6);
             m.box(k*.01,-d,0,.006,.008,.007,brass)
          }
          m.beam([-.012,-d,0],[.012,-d,0],.0043,a<.34?lamp:color,7)
       },swing*.617,swing)
    });
    // Echo keeps the blue return ticket. Two punch marks and a cream
    // counterfoil make the souvenir readable from the next seat.
    if(b.ticket)m.at(.114,.1307,.082,-.32,1,()=>{
       m.box(0,0,0,.034,.001,.018,0x225898);
       m.box(0,.00072,0,.031,.00045,.016,0x58bef1);
       m.box(-.01,.001,0,.0075,.0003,.016,ivory);
       for(let j of [-1,1]){
          m.box(.004,.001,j*.003,.012,.00032,.0016,ivory);
          m.cyl(-.01,.0012,j*.003,.00125,.00034,steel,6)
       }
    });
    return m.data
 }
 function transform(p,x,y,z){
    x-=(p.bend||0)*.073;
    return [p.x+x*cos(p.a)+z*sin(p.a),p.y+y,p.z-x*sin(p.a)+z*cos(p.a)]
 }
 function draw(m,b){
    if(b.outside)return;
    const p=Sky.rail.at(b.loop,b.d),c=cos(p.a),s=sin(p.a),out=m.data;
    const [x,y,z]=transform(p,0,0,0);
    for(const arr of [shell(b.loop),handles(b)]){
       for(let i=0;i<arr.length;i+=10){
          for(let j=i;j<i+9;j+=3)out.push(x+c*arr[j]+s*arr[j+2],y+arr[j+1],z-s*arr[j]+c*arr[j+2]);
          out.push(arr[i+9])
       }
    }
 }
 function setup(g,b){
    const echo=!!(g.post?.marks[0]||g.tune||g.trip.lastTrain);
    Object.assign(b,{guest:echo?12:4,mode:!b.loop||echo&&!g.trip.home?1:0,
       notes:[-20,-20],wave:-20,code:'',solved:false,boarded:g.now})
 }
 function camera(g,w,h,k,lens=null){
    const r=g.trip,b=r.ride,d=b.d,p=Sky.rail.at(b.loop,d);
    const outside=b.mode===2,still=!!(g.still||g.settings.shake===0);
    // Use whole harmonics of the 120-unit loop. Pausing freezes the
    // suspension in place without a camera jump at the timetable seam.
    const beat=d*tau/120;
    const side=still?0:.00164*sin(beat*47);
    const hop=still?0:.00106*sin(beat*130);
    const theta=r.yaw-b.heading;
    const seat=lens?.eye||[-.046+side,.188+hop,-.079];
    // Run the tracking camera on a second rail below station canopies.
    // A rigid boom sweeps outside the track at the four bends.
    let eye,yaw;
    if(outside){
       const trail=Sky.rail.at(b.loop,d-1.47),lead=Sky.rail.at(b.loop,d+.314);
       eye=[trail.x+.342*cos(trail.a),trail.y+.516+hop,trail.z-.342*sin(trail.a)];
       yaw=theta+Math.atan2(lead.x-eye[0],lead.z-eye[2])
    }else{
       eye=transform(p,...seat);yaw=p.a+(lens?.yaw??((w<h?.425:.259)+theta))
    }
    const cam=Sky.street.camera(w,h,eye,yaw,
       lens?.pitch??(r.pitch+(outside?-.184:-.056)),r.light,lens?.scale??(k*(outside?1.096:1.18)),d);
    cam.cabin={d,loop:b.loop,ticket:b.guest===12,beat,still,outside,since:b.notes.map(x=>g.now-x)};
    if(!outside){
       const [x,y,z]=transform(p,.069,.1065,.131);
       const since=g.now-b.wave,age=g.now-b.boarded;
       const wave=since<2?since:b.guest===12?age-.43:20;
       const u=ease((wave+.017)*4.6)*(1-ease((wave-1.24)*2.82));
       const turn=-.564-.222*ease((wave+.27)*3.67)*(1-ease((wave-1.35)*1.83));
       cam.mates=[{id:b.guest,seed:9028,n:-191,x,y,z,yaw:p.a-1.87,scale:.057,sit:true,level:3,
          walk:0,phase:0,look:1,wave:g.still?0:u,turn,tilt:-.067,ground:y+.024,
          bank:side*17,cabin:true,since:wave}];
       // Unshaded window metal and ceiling lamps share the same moving light volume.
       const o=transform(p,0,0,0);
       cam.coach=[o[0],o[2],cos(p.a),sin(p.a)]
    }
    return cam
 }
 function turn(g,key){
    const r=g.trip,b=r?.ride;if(!works(b))return false;
    const G=Sky.game;
    if(key==='rail.view'){
       b.mode=(b.mode+1)%3;
       r.yaw=b.heading;r.pitch=b.mode===0?(b.loop?.062:.076):0;
       r.zoom=b.mode===0&&b.loop?.929:1;
       g.focus=g.hover=g.toast=null;
       G.cue(g,'gear');return true
    }
    if(!inside(b))return false;
    if(key==='rail.wave'){
       b.wave=g.now;
       G.cue(g,b.guest===12?'key72':'chime2');
       G.note(g,b.guest===12?(b.solved?'Echo  “That’s my favourite part.”':'Echo  “Can you play the time?”'):'Skip  “The clock knows the tune.”','rail');
       return true
    }
    if(key!=='rail.1'&&key!=='rail.2')return false;
    const i=key==='rail.1'?0:1;
    b.notes[i]=g.now;
    G.cue(g,i?'chime3':'chime1');
    b.code=(b.code+(i+1)).slice(-4);
    if(b.code==='1212'){
       b.solved=true;b.code='';b.wave=g.now;
       const ours=b.guest===12&&g.tune;
       G.cue(g,ours?'pianoAnswer'+g.tune:'pianoTrain');
       G.note(g,ours?'Echo  “That’s our tune!”':b.guest===12?'Echo  “You saved me the walk home.”':'Skip  “Next stop, the piano bar.”','bell')
    }
    return true
 }
 function target(g,cam,dir){
    if(!inside(g.trip?.ride)||!cam.mates?.length)return false;
    const hit=(pt,r)=>{
       const v=Sky.mesh.unit(dir),q=pt.map((x,i)=>x-cam.eye[i]);
       const t=Sky.mesh.dot(q,v);
       return t>.015&&Sky.mesh.dot(q,q)-t*t<r*r
    };
    const o=cam.mates[0];
    if(hit([o.x,o.y+.072,o.z],.05))return {title:'Wave to '+(o.id===12?'Echo':'Skip'),run:()=>turn(g,'rail.wave')};
    const p=Sky.rail.at(cam.cabin.loop,cam.rail);
    for(const [i,[x,y,z]] of grips.entries()){
       if(hit(transform(p,x,y-.028,z),.017)){
          const title='Ring bell '+(i+1);
          return {title,run:()=>turn(g,'rail.'+(i+1))}
       }
    }
    return false
 }
 function lastTrain(g){
    const r=g.trip;if(!works(r?.ride))return false;
    r.lastTrain=true;r.ride.guest=12;r.ride.mode=1;
    r.pitch=0;r.zoom=1;r.light=2;r.liveSky=false;
    return true
 }
 return {inside,works,setup,camera,draw,turn,target,lastTrain}
})();
