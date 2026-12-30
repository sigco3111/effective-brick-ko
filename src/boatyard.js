'use strict';
// The boatyard. The rider, skiff, powered glider and tram share the same
// metre scale as the promenade. Positive local Z is the direction of travel.
Sky.boatyard=(()=>{
 const {Mesh,matrix,pos,tint,shine,tau,cos,sin}=Sky.mesh,{clamp}=Sky.world;
 const ink=0x132e43,navy=0x18354a,ivory=0xfff4ce,white=0xfff9ed,amber=0xffb345,
   gold=0xc78c40,lemon=0xffd245,iron=0x466273,blue=0x149ea7,teal=0x087387,chrome=0xadc9c8,
   teak=0xb46834,seal=0x693c30,red=0xcd3931,coal=0x182634,pale=0xc5f9e7,glass=0x234966,
   glow=shine(0xffec9f),cyan=shine(0x67ffea),tail=shine(0xff3d25),foam=shine(0xc2fff8);
 const half=tau*.25;
 const store=new Map(),origin=[0,0,0];
 function bake(name,fn){
    if(!store.has(name)){const m=new Mesh();fn(m);store.set(name,m.finish())}
    return store.get(name)
 }
 function place(out,mesh,m,angle=0){
    out.push(Sky.models.pose({m,local:origin},mesh,angle,new Float32Array(mesh.length)))
 }
 // A transverse rib is an ellipse rotated about the length axis. The rings
 // may move vertically, so that the keel and canopy can taper independently.
 function loft(m,ribs,palette,sides=16){
    const bands=ribs.map(([z,y,w,h])=>Array.from({length:sides},(_,j)=>{
       const a=j*tau/sides;return [sin(a)*w,y+cos(a)*h,z]
    }));
    for(let i=1;i<ribs.length;i++){
       const last=bands[i-1],next=bands[i];
       const mid=[0,(ribs[i-1][1]+ribs[i][1])/2,(ribs[i-1][0]+ribs[i][0])/2];
       for(let j=0;j<sides;j++){
          const k=(j+1)%sides;
          m.poly([last[j],next[j],next[k],last[k]],typeof palette==='number'?palette:palette(i,Math.min(j,sides-j-1),j),mid)
       }
    }
    m.poly(bands[0],ink,[0,0,ribs[1][0]]);m.poly(bands.at(-1),ink,[0,0,ribs.at(-2)[0]])
 }
 function plate(m,corners,h,top,side,base=side){
    const low=corners.map(([x,y,z])=>[x,y-h,z]);
    let mid=[0,0,0];
    for(let a of corners)for(let j=0;j<3;j++)mid[j]+=a[j]/corners.length;
    mid[1]-=h*.5;
    m.poly(corners,top,mid);m.poly(low,base,mid);
    for(let i=0;i<corners.length;i++){
       const j=(i+1)%corners.length;m.poly([corners[i],corners[j],low[j],low[i]],i===0?top:side,mid)
    }
 }
 function motorHull(m,color){
    // Tumblehome sides, inlaid mahogany, gold rub rail, folded chart,
    // bollards, engine vents, swim ladder and two lifebuoys.
    const ribs=[[-.55,.146,.101],[-.468,.172,.127],[-.23,.198,.143],[.053,.205,.154],[.26,.191,.167],[.411,.147,.184],[.565,.065,.213],[.657,.007,.235]];
    const rib=([z,w,h],d)=>[[d*w*.31,-.094,z],[d*w*.834,-.009,z],[d*w,.072,z],[d*w,h-.046,z],[d*w,h-.021,z],[d*w*.94,h,z],[d*w*.799,h+.003,z],[0,h+.012,z]];
    for(let i=1;i<ribs.length;i++){
       for(let d of [-1,1]){
          const a=rib(ribs[i-1],d),b=rib(ribs[i],d);
          for(let j=0;j<7;j++){
             if(j===6&&(i===2||i===3||i===4))continue;
             const c=[ink,tint(color,.68),color,ivory,color,teak,0xcf8641][j];
             m.poly([a[j],a[j+1],b[j+1],b[j]],c,[0,.026,a[0][2]]);
          }
          m.beam(a[3],b[3],.0045,amber,5);
          m.beam(a[5],b[5],.0065,ivory,5);
          m.beam(a[6],b[6],.0031,seal,4);
          if(i>4)for(let q of [.25,.5,.75])m.beam([a[6][0]*q,a[7][1]-.008*q,a[6][2]],[b[6][0]*q,b[7][1]-.008*q,b[6][2]],.0018,seal,4)
       }
    }
    for(let d of [-1,1]){
       const points=rib(ribs[0],d);
       m.poly([...points,[0,-.075,-.55]],color,[0,.033,-.31]);
       for(let j=0;j<3;j++)m.box(.091*d,.074+j*.013,-.554,.057,.005,.004,navy);
       m.beam([d*.184,.16,.259],[d*.143,.244,.126],.0058,chrome);
       m.beam([d*.12,.253,.165],[d*.139,.15,.247],.005,ivory);
       m.poly([[d*.122,.248,.16],[d*.145,.155,.25],[d*.184,.16,.257],[d*.145,.237,.126]],0x55a9bb);
       m.box(d*.141,.229,.156,.018,.008,.084,navy);
       m.cyl(d*.144,.245,.148,.015,.022,d>0?tail:cyan,9,.011);
       for(let z of [-.429,.361]){
          const x=(z>0?.135:.145)*d,y=z>0?.19:.133;
          m.cyl(x,y,z,.009,.038,chrome,7);
          m.beam([x,y+.017,z-.019],[x,y+.017,z+.019],.0054,ivory)
       }
       m.at(d*.187,.114,-.221,d*half,1,()=>{
          for(let j=0;j<8;j++)m.ring(0,0,0,.041,.014,.014,j%2?red:ivory,3,j*tau/8,(j+1)*tau/8)
       });
       m.box(.115*d,.082,-.14,.033,.042,.491,teak);
       m.box(.109*d,.115,-.143,.037,.023,.343,ivory)
    }
    m.block(0,.021,-.129,.266,.077,.628,tint(teak,.87),.307,.694);
    for(let k=-4;k<=4;k++)m.box(k*.029,.061,-.125,.0027,.003,.57,seal);
    m.box(0,.086,-.379,.264,.031,.102,teak);
    m.block(0,.111,-.382,.271,.027,.106,ivory,.253,.111);
    m.block(0,.134,.161,.296,.082,.101,teak,.334,.149);
    m.tube([0,.154,.115],[0,.183,.063],.013,.013,iron,7);
    m.ring(0,.183,.059,.043,.009,.009,ink,14);
    for(let j=0;j<3;j++)m.beam([0,.183,.059],[.043*sin(j*tau/3),.183+.043*cos(j*tau/3),.059],.0035,chrome);
    for(let j=-1;j<=1;j++)m.tube([j*.037,.163,.104],[j*.037,.163,.099],.014,.011,ivory,7);
    m.block(0,.213,.218,.298,.089,.028,0x3d889d,.252,.021,0,-.063);
    m.beam([-.137,.26,.153],[.137,.26,.153],.0062,chrome);
    for(let j=0;j<3;j++)m.box(0,.04+j*.024,-.588,.23,.008,.013,teak);
    m.box(0,.057,-.56,.234,.033,.068,navy);
    m.box(0,.123,-.554,.105,.045,.039,teal);
    m.box(0,.134,-.576,.081,.019,.004,ivory);
    m.box(0,.263,.494,.095,.018,.022,glow);
    m.cyl(0,.238,.495,.015,.053,iron,7);
    m.beam([.128,.131,-.477],[.13,.382,-.486],.0053,ivory);
    m.ball(.13,.39,-.486,.011,.011,.011,amber);
    // The two life jackets fit around a pair of real rigged passengers.
    for(let s of [-1,1]){
       m.block(s*.065,.095,-.175,.103,.059,.126,color,.094,.127);
       m.block(s*.065,.144,-.228,.1,.081,.027,ivory,.086,.024,0,-.016)
    }
 }
 function prop(m){
    m.tube([0,0,-.052],[0,0,.023],.011,.017,iron,7);
    for(let i=0;i<3;i++)m.at(0,0,0,0,1,()=>{
       m.poly([[-.003,0,0],[-.015,.037,.008],[0,.043,.014],[.008,.01,.004]],gold)
    },i*tau/3)
 }
 function launch(out,p,t){
    const {x,y,z,yaw,color,roll,pitch,speed}=p;
    const mat=matrix(x,y,z,yaw,.64,roll,pitch);
    place(out,bake('skiff'+color,m=>motorHull(m,color)),mat);
    const u=pos(mat,0,.005,-.553);
    place(out,bake('screw',prop),matrix(...u,yaw,.64,roll,pitch),t*speed*22);
    const m=new Mesh(),move=clamp(Math.abs(speed)/3.4);
    m.m=mat;
    if(p.ferry){
       // The volunteer launch keeps a string of paper lights above the stern.
       for(const s of [-1,1]){
          m.beam([s*.145,.132,-.346],[s*.145,.39,-.346],.008,navy);
          m.box(s*.174,.133,-.23,.018,.051,.121,red);
          m.box(s*.184,.134,-.23,.006,.053,.028,ivory)
       }
       for(let j=-2;j<=2;j++){
          const u=j*.064,v=.346+j*j*.009,off=.024*sin(t*4.2+j*.27);
          const shade=[glow,tail,cyan,tail,glow][j+2];
          m.beam([u-.034,v-(j-.42)*.009,-.346],[u+.034,v+(j+.42)*.009,-.346],.004,ink);
          m.beam([u,v,-.346],[u,v-.033,-.346+off],.0048,navy);
          m.ball(u,v-.046,-.346+off,.023,.025,.023,shade,6,4);
          m.cyl(u,v-.071,-.346+off,.011,.008,red,5)
       }
    }
    for(let j=0;j<6;j++){
       const f=k=>[.129+.022*sin(t*(6+move*12)+k*.54),.376-j*.015,.002*k-.49];
       const a=f(0),b=f(4),c=f(9);
       const e=t*9+j*.19;
       a[0]=.13;a[2]=-.486;b[0]=.13+.026*sin(e);b[2]=-.55;c[0]=.13+.042*sin(e+1);c[2]=-.64+.009*sin(e);
       const d=j===1||j===4?ivory:red;
       m.poly([a,b,[b[0],b[1]-.015,b[2]],[a[0],a[1]-.015,a[2]]],d);
       m.poly([b,c,[c[0],c[1]-.015,c[2]],[b[0],b[1]-.015,b[2]]],d)
    }
    const normal=matrix(x,-.377,z,yaw,1);m.m=normal;
    // A broken double ribbon follows each chine. Shorter bubbles sit near
    // the propeller, disappearing as soon as the propeller stops.
    if(move>.043)for(let d of [-1,1]){
       const dir=speed<0?1:-1;
       const edge=(u,r)=>{
          return [d*(.082+u*(.173+move*.386)+r+sin(t*5+u*17)*.008),
             .004+move*(.012+.013*cos(t*3.64+u*17))*(1-u),dir*(.021+u*(.23+move*2.24))]
       };
       for(let i=0;i<19;i++){
          const p=(i+.4+.235*cos(t*3.2+i*3.1))/19;
          const q=p+.038;
          const w=(1-p)*(.014+.016*move);
          m.poly([edge(p,w),edge(q,w*.69),edge(q,-w*.27),edge(p,-w*.284)],i%4?shine(0x58cbe1):foam)
       }
       for(let j=0;j<51;j++){
          const k=(j*.618034+t*(.82+move*.411))%1;
          const width=sin(j*7.744)*.039+cos(j*12.84)*.025;
          const spot=j%3?edge(k,width):[d*(.014+sin(4.427*j+k)*k*.133),.008,dir*(.279+k*.641*move)];
          const [x,y,z]=spot;
          const s=(.004+.005*Math.abs(sin(j*2.7)))*move*(1-k*.7);
          const lift=j%4===0?sin(k*3.14)*.056*move:0;
          m.poly([[x-s,y+lift,z],[x+d*s*.096,y+lift+s,z+dir*s*4.68],[x+s,y+lift,z]],j%3?foam:shine(0x5ddaea))
       }
    }
    out.push(m.finish())
 }
 function airframe(m,color){
    // A canard seaplane. Riveted wings sweep behind two buoyant runners.
    // The aft engine room is closed with a herringbone copper grille.
    loft(m,[[-.93,.168,.013,.029],[-.812,.139,.047,.063],[-.603,.113,.068,.093],
       [-.317,.087,.117,.118],[-.121,.084,.149,.144],[.145,.083,.152,.148],[.36,.081,.127,.136],
       [.509,.067,.093,.102],[.579,.072,.031,.051],[.595,.075,.007,.021]],
       (i,j)=>j<1&&i>2?teak:j<3?color:j===3?ivory:j===4?amber:j>=7?ink:tint(color,.78));
    loft(m,[[-.184,.168,.047,.032],[-.08,.188,.102,.102],[.083,.189,.128,.146],
       [.221,.186,.119,.139],[.319,.179,.079,.081],[.392,.16,.025,.041]],
       (i,j)=>i===1?ink:j===1?0x9ce3ea:j===2?0x488798:glass,14);
    for(let a of [-.047,.211,.298]){
       const k=a>.29?.73:a<0?.887:1;
       for(let j=-4;j<4;j++){
          const p=t=>[.127*k*sin(t*.367),.187+.144*k*cos(t*.367),a];
          m.beam(p(j),p(j+1),a>.29?.006:.0092,ivory,5)
       }
    }
    m.beam([0,.305,-.064],[0,.337,.096],.007,ivory);m.beam([0,.337,.096],[0,.325,.216],.007,ivory);
    for(let i=0;i<7;i++){
       const a=-.49+i*.044;
       m.box(0,.206,a,.092,.022,.016,gold);
       for(let d of [-1,1])m.beam([d*.078,.144,a],[d*.055,.216,a+.016],.0062,iron,4)
    }
    m.tube([0,.078,.562],[0,.079,.626],.057,.031,ink,10);
    m.tube([0,.078,.625],[0,.079,.633],.026,.026,glow,10);
    // Twin sparse lattice booms, outboard navigation lamps and floats.
    for(let d of [-1,1]){
       m.at(d*.329,-.126,.009,0,1,()=>{
          loft(m,[[-.496,.027,.014,.026],[-.35,.009,.052,.043],[-.22,0,.059,.05],
             [.221,.014,.057,.057],[.397,.052,.049,.047],[.509,.11,.016,.017]],
             (i,j)=>j<2?ivory:j===2?color:navy,10)
       });
       for(let t of [-.29,.244]){
          m.beam([d*.061,.046,t],[d*.309,-.103,t],.018,iron,6);
          m.beam([d*.349,-.117,t],[d*.42,.107,t*.317],.0115,ivory,6)
       }
       const wing=[[d*.063,.139,-.24],[d*.771,.182,-.329],[d*.811,.194,-.177],[d*.614,.18,.039],[d*.078,.131,.221]];
       plate(m,wing,.039,color,gold,ivory);
       plate(m,[[d*.229,.156,-.211],[d*.292,.161,-.214],[d*.294,.16,.146],[d*.23,.159,.16]],.003,ivory,ivory);
       plate(m,[[d*.324,.162,-.217],[d*.353,.168,-.219],[d*.353,.165,.13],[d*.324,.163,.139]],.003,lemon,gold);
       m.beam([d*.08,.14,.218],[d*.604,.178,.043],.015,ivory,7);
       m.beam([d*.813,.205,-.165],[d*.772,.19,-.343],.014,d>0?tail:cyan,7);
       // Tail and the fin flash
       plate(m,[[d*.038,.163,-.881],[d*.383,.189,-.882],[d*.373,.189,-.777],[d*.032,.17,-.671]],.025,ivory,color);
       const X=.016*d;
       m.poly([[X,.114,-.927],[X,.438,-.956],[X,.457,-.861],[X,.171,-.59]],color,[0,.244,-.771]);
       m.poly([[1.1*X,.346,-.936],[1.1*X,.434,-.943],[1.1*X,.446,-.866],[1.1*X,.346,-.776]],ivory,[0,.244,-.771]);
       m.beam([X,.445,-.956],[X,.461,-.851],.009,amber);
       m.tube([d*.084,.089,-.506],[d*.095,.086,-.626],.023,.036,navy,9);
       m.tube([d*.095,.086,-.626],[d*.096,.086,-.631],.024,.024,glow,9);
       // Dihedral struts, outboard hinge and antenna.
       m.tube([d*.451,.197,.024],[d*.61,.197,.024],.05,.064,iron,11);
       m.tube([d*.576,.196,.024],[d*.619,.196,.024],.048,.043,amber,10);
       for(let i=0;i<3;i++)m.ball(d*(.11+i*.015),.175,-.179,.005,.005,.005,chrome)
    }
    m.box(0,.283,-.913,.031,.237,.056,color);
    m.ball(0,.446,-.925,.019,.016,.021,tail,7,3);
    m.beam([0,.194,-.535],[0,.36,-.614],.006,navy)
 }
 function nacelle(m,color){
    m.tube([0,0,-.247],[0,0,-.098],.053,.101,ivory,13);
    m.tube([0,0,-.238],[0,0,-.256],.056,.043,iron,12);
    m.tube([0,0,-.257],[0,0,-.258],.027,.027,tail,10);
    m.tube([0,0,-.098],[0,0,.116],.105,.107,color,14);
    m.tube([0,0,.074],[0,0,.103],.108,.109,ivory,14);
    m.tube([0,0,.112],[0,0,.146],.107,.085,ink,14);
    m.tube([0,0,.144],[0,0,.229],.05,.009,amber,12);
    for(let i=0;i<9;i++){
       const a=i*tau/9;
       m.box(sin(a)*.102,cos(a)*.102,-.027,.012,.014,.072,navy)
    }
 }
 function blades(m){
    for(let j=0;j<4;j++)m.at(0,0,0,0,1,()=>{
        m.poly([[-.018,.02,0],[-.048,.17,.002],[-.031,.292,.014],[.011,.304,.021],[.033,.174,.009],[.01,.024,-.011]],ink);
        m.poly([[-.034,.277,.014],[-.03,.309,.019],[.009,.312,.025],[.015,.279,.022]],lemon);
    },j*half)
 }
 function airplane(out,p,t){
    const {x,y,z,yaw,color,roll,pitch,speed}=p;
    const m=matrix(x,y,z,yaw,.425,roll,pitch);
    place(out,bake('wing'+color,v=>airframe(v,color)),m);
    for(let d of [-1,1]){
       const v=pos(m,d*.607,.214,.056),tilt=-half+.126+1.383*clamp(Math.abs(speed)*.155);
       const unit=matrix(...v,yaw,.425,roll,pitch+tilt);
       place(out,bake('motor'+color,q=>nacelle(q,color)),unit);
       const tip=pos(unit,0,0,.166);
       place(out,bake('rotor',blades),matrix(...tip,yaw,.425,roll,pitch+tilt),p.spin*d);
       const v2=pos(m,d*.291,.137,-.239);
       place(out,bake('flap',q=>q.box(0,0,-.051,.299,.021,.128,ivory)),matrix(...v2,yaw,.425,roll,pitch+d*p.steer*.381+p.lift*.131))
    }
    if(Math.abs(speed)<2.5)return;
    const mist=new Mesh();
    mist.m=m;
    for(let d of [-1,1])for(let j=0;j<12;j++){
       const q=(t*1.461+j/12)%1,z=-.407-q*(.5+Math.abs(speed)*.122);
       const k=(1-q)*.008;
       mist.poly([[d*.781,.168-k,z],[d*.781+.009,.165,z-.193],[d*.781,.176+k,z]],foam)
    }
    out.push(mist.finish())
 }
 function scooterBody(m,color){
    // Pressed steel side cowls, luggage carrier and a milk crate.
    m.block(0,.02,.004,.034,.008,.083,color,.044,.091);
    m.box(0,.024,.012,.041,.003,.042,ink);
    for(let i=-1;i<2;i++)m.box(i*.012,.026,.014,.001,.0008,.035,chrome);
    m.block(0,.036,-.019,.036,.031,.05,color,.033,.041,0,.005);
    m.ball(0,.052,-.009,.021,.0064,.03,seal,15,5);
    m.ball(0,.049,-.01,.0214,.004,.03,ivory,15,4);
    m.at(0,.038,.036,0,1,()=>{
       m.block(0,0,0,.042,.039,.012,color,.053,.012);
       m.beam([-.025,.02,.005],[.025,.02,.005],.0015,ivory);
       m.box(0,0,.006,.011,.029,.004,chrome);
       for(let j=-2;j<=2;j++)m.box(0,j*.004,.008,.008,.0017,.0016,ink)
    },0,-.17);
    for(let d of [-1,1]){
       m.ball(.012*d,.032,-.032,.016,.014,.025,color,12,6);
       m.box(d*.025,.035,-.038,.005,.002,.018,ivory);
       for(let i=0;i<3;i++)m.box(.027*d,.028+.0015*i,-.033,.0016,.0008,.016,iron);
       m.beam([d*.012,.029,-.04],[d*.017,.053,-.056],.0017,chrome);
       m.beam([d*.018,.051,-.056],[d*.018,.046,-.017],.0016,chrome)
    }
    m.block(0,.059,-.048,.039,.019,.022,teak,.04,.024);
    m.box(0,.07,-.048,.04,.003,.024,amber);
    for(let d of [-1,1]){
       m.box(.013*d,.061,-.048,.003,.023,.025,seal);
       m.box(.013*d,.063,-.06,.003,.004,.0016,lemon)
    }
    m.box(0,.045,-.055,.012,.004,.005,tail);
    m.box(0,.037,-.056,.017,.007,.002,ivory);
    for(let i=0;i<4;i++)m.box(-.004+i*.0025,.038,-.0575,.0013,.002,.0008,navy);
    m.tube([-.02,.016,-.062],[-.02,.017,-.033],.0041,.0036,iron,10)
 }
 function fork(m,color){
    m.beam([0,-.001,0],[0,.045,-.017],.0028,chrome);
    m.ball(0,.004,0,.012,.017,.022,color,12,5);
    m.ball(0,.046,-.016,.012,.009,.013,color,12,4);
    m.tube([0,.047,-.008],[0,.047,.001],.0084,.009,chrome,10);
    m.ball(0,.047,.002,.0076,.0076,.0029,glow,11,4);
    for(let d of [-1,1]){
       m.beam([0,.046,-.018],[d*.049,.043,-.023],.002,chrome,7);
       m.beam([d*.039,.043,-.023],[d*.052,.043,-.023],.003,seal,7);
       m.beam([d*.029,.044,-.022],[d*.037,.064,-.012],.0009,chrome,5);
       m.ball(d*.037,.064,-.012,.006,.004,.0019,ivory);
       m.ball(d*.037,.064,-.013,.005,.0035,.0017,0x82ccde);
       m.ball(d*.021,.023,-.004,.003,.0028,.004,lemon)
    }
 }
 function tyre(m,r,w){
    m.tube([-w*.5,0,0],[w*.5,0,0],r,r,coal,20,0,false);
    for(let d of [-1,1]){
       const hub=d*w*.5,edge=hub*1.07;
       m.tube([hub,0,0],[edge,0,0],r,.86*r,coal,20);
       m.tube([edge,0,0],[edge*1.08,0,0],r*.67,r*.64,ivory,14);
       m.tube([edge*1.079,0,0],[edge*1.16,0,0],r*.55,r*.51,iron,14);
       m.tube([edge*1.16,0,0],[edge*1.21,0,0],r*.22,r*.198,amber,10);
       for(let i=0;i<6;i++){
          const a=i*tau/6;
          m.beam([edge*1.16,0,0],[edge*1.17,sin(a)*r*.49,cos(a)*r*.49],r*.052,chrome,4)
       }
    }
 }
 function scooter(out,p){
    const {x,y,z,yaw,roll,pitch,color}=p;
    const a=matrix(x,y,z,yaw,1,roll,pitch);
    place(out,bake('body'+color,m=>scooterBody(m,color)),a);
    for(let j of [0,1]){
       const center=pos(a,0,.0176,j?.046:-.038);
       const turn=j?p.steer*.32:0;
       place(out,bake('scoot',m=>tyre(m,.0175,.012)),matrix(...center,yaw+turn,1,roll,pitch+p.spin));
       if(j)place(out,bake('fork'+color,m=>fork(m,color)),matrix(...center,yaw+turn,1,roll,pitch))
    }
 }
 // Rear boarding platform, offset route number display, ribs and sprung
 // trolley poles recall the old streamliners that ran down the seafront.
 function coachBody(m,color){
    m.box(0,.039,-.002,.162,.032,.535,navy);
    m.block(0,.072,0,.172,.061,.542,color,.184,.552);
    m.box(0,.108,0,.184,.019,.551,ivory);
    m.block(0,.147,0,.18,.093,.544,glass,.173,.519);
    m.block(0,.197,0,.183,.018,.549,color,.172,.532);
    m.block(0,.209,0,.172,.012,.531,ivory,.145,.485);
    m.box(0,.221,-.034,.11,.012,.292,teal);
    for(let i=0;i<6;i++)m.box(0,.229,-.081-i*.016,.093,.006,.009,chrome);
    for(let d of [-1,1]){
       for(let i=0;i<7;i++){
          const z=-.262+i*.088;
          m.box(d*.089,.151,z,.005,.078,.006,ivory);
          if(i>5)continue;
          m.box(d*.089,.157,z+.044,.004,.004,.077,0x748e9a);
          if(i!==3)m.box(d*.088,.153,z+.047,.005,.051,.069,0x468196);
       }
       m.box(d*.093,.105,0,.004,.009,.556,amber);
       m.box(d*.089,.069,0,.004,.006,.542,ivory);
       m.box(d*.065,.071,.276,.031,.023,.009,glow);
       m.box(d*.067,.063,-.276,.025,.016,.007,tail);
       m.box(d*.071,.181,-.264,.013,.009,.013,lemon);
       m.box(d*.044,.147,.27,.078,.072,.008,0x4d88a0);
       m.box(d*.046,.146,-.272,.067,.062,.006,0x45708a);
       m.beam([d*.071,.189,.244],[d*.111,.176,.273],.0041,ivory);
       m.box(d*.111,.16,.276,.011,.036,.015,ink);
       m.beam([d*.053,.214,.12],[d*.046,.278,-.027],.0037,navy);
       m.beam([d*.046,.278,-.027],[d*.045,.289,-.173],.0026,iron)
    }
    for(let j=0;j<2;j++){
       const d=j?1:-1;
       m.box(0,.046,d*.277,.183,.013,.019,chrome);
       m.box(0,.062,d*.278,.052,.019,.009,ink);
       m.box(0,.066,d*.284,.035,.012,.003,lemon);
       m.box(0,.18,d*.277,.094,.034,.011,ink);
       for(let a of [-1,1]){
          const x=a*.012;
          for(let k of [-1,0,1])m.box(x,.18+k*.01,d*.284,.014,.003,.004,glow);
          for(let k of [-1,1])m.box(x+.006*k,.18,d*.284,.003,.021,.004,glow)
       }
    }
    for(let j=0;j<4;j++)m.box(0,.084+j*.005,-.278,.069,.002,.004,ink);
    m.box(0,.135,.27,.003,.053,.013,ivory);
    m.box(0,.138,-.27,.01,.071,.009,chrome);
    m.box(0,.062,-.289,.032,.009,.003,white)
 }
 function bus(out,p,t){
    const {x,y,z,yaw,roll,pitch,color,spin}=p;
    const a=matrix(x,y,z,yaw,1,roll,pitch);
    place(out,bake('bus'+color,m=>coachBody(m,color)),a);
    const wheels=bake('rim',m=>tyre(m,.034,.022));
    const m=new Mesh();m.m=a;
    for(let d of [-1,1]){
       for(let j of [-1,1]){
          const u=pos(a,d*.083,.035,j*.17);
          place(out,wheels,matrix(...u,yaw+(j>0?p.steer*.241:0),1,roll,pitch+spin))
       }
       const f=p.door||0,side=p.side||1;
       m.at(side*.098,0,.047+d*(.023+.04*f),-side*f*.26*d,1,()=>{
          m.box(0,.111,0,.008,.147,.048,ink);
          m.box(side*.005,.144,0,.006,.062,.04,0x46718a);
          m.box(side*.005,.071,0,.005,.071,.041,color)
       });
       if(f>.05){
          m.box(side*.097,.106,.047,.006,.124,.072*f,0x102338);
          m.box(side*(.097+.012*f),.043,.047,.032*f,.01,.087,amber);
          m.box(side*.109,.168,.047,.004,.004,.084,glow)
       }
       if(p.brake)m.box(d*.066,.064,-.281,.026,.015,.004,tail);
       if(d===p.blink)m.box(.071*d,.079,-.281,.016,.01,.006,glow)
    }
    for(let j=0;j<Math.min(8,p.riders||0);j++){
       const s=j%2?1:-1,z=-.214+.088*(j>>1);
       if(p.echo&&j===0){
          // Echo's black studio cans and pink cheek at the back window.
          m.ball(.094*s,.142,z,.005,.022,.023,navy,8,5);
          for(const d of [-1,1])m.ball(.098*s,.137,z+d*.019,.004,.01,.006,0xff793f,6,4)
       }
       m.ball(.093*s,.139,z,p.echo?.008:.004,.017,.016,p.echo?0xff72cd:[amber,0xff8b9c,0x60fff0,ivory][j%4],7,4);
       for(let d of [-1,1])m.ball((p.echo?.101:.097)*s,.141,z+d*.006,.0012,.003,.002,navy,5,3)
    }
    out.push(m.finish())
 }
 function render(out,p,t){
    if(!p)return;
    if(p.kind==='boat')launch(out,p,t);
    if(p.kind==='plane')airplane(out,p,t);
    if(p.kind==='scooter')scooter(out,p);
    if(p.kind==='bus')bus(out,p,t)
 }
 // Use the same meshes as play. Cache a small number of polished stills.
 const cards=new Map();
 function preview(kind,color,w=460,h=254,yaw=-.86,pitch=.36){
    const key=[kind,color,w,h,yaw,pitch].join('/');
    if(cards.has(key))return cards.get(key);
    const arr=[];
    if(kind==='bike'||kind==='car'){
       const m=new Mesh();
       if(kind==='car')Sky.world.car(m,0,0,0,color,false,2,.4,{model:'Sprint',trim:2,preview:true});
       else Sky.bicycle.draw(m,{bike:Sky.bicycle.motion(.1),x:0,z:0,ground:0,slope:0,yaw:0});
       arr.push(m.finish())
    }else render(arr,{x:0,y:0,z:0,yaw:0,pitch:0,roll:0,color,kind,speed:0,spin:.31,steer:0,lift:0,door:0},1.43);
    if(kind==='boat')arr.pop();
    const data=new Float32Array(arr.reduce((n,a)=>n+a.length,0));
    let j=0;
    const scale={plane:9.4,scooter:70,bus:13,boat:10,bike:71,car:26}[kind];
    for(const a of arr)for(let i=0;i<a.length;i++)data[j++]=i%10===9?a[i]:a[i]*scale;
    const cam=Sky.scene.cameraForPrint(-1,w,h,{data},yaw,pitch,.06);
    const shot=Sky.raster.make(cam,[data],{shadow:418,ao:true,lightSpan:13,focus:[0,1.069,0]}).canvas;
    if(cards.size>=10)cards.delete(cards.keys().next().value);
    cards.set(key,shot);return shot
 }
 return {render,bake,place,preview}
})();
