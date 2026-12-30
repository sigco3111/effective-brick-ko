'use strict';
// The Skyrail runs on a filleted square. A 30-unit timetable advances
// each train to the next station; arc length, track and car agree.
Sky.rail=(()=>{
 const {Mesh,tau,sin,cos,shine}=Sky.mesh,H=tau/4;
 const loop=[[-15,-15],[15,-15],[15,15],[-15,15]];
 const radius=1.036,arc=radius*H,span=30-2*radius+arc;
 const steel=0x3c5368,silver=0xd7e4e5,ice=shine(0x87fff8),cream=shine(0xffe198);
 function at(ut,distance){
    const length=ut?120:64,d=(distance%length+length)%length;
    if(!ut)return {x:d-32,z:-5,y:1.179,a:H};
    const j=Math.floor(d/30),u=(d-30*j)*span/30;
    let x,z,a=H*(1-j),bend=0;
    if(u<arc*.5||u>span-arc*.5){
       const k=u<arc*.5?j:(j+1)%4,v=u<arc*.5?u:u-span;
       const theta=H*(1-k);
       const X=loop[k][0]-radius*cos(theta)+radius*sin(theta);
       const Z=loop[k][1]+radius*sin(theta)+radius*cos(theta);
       a=theta+H/2-v/radius;
       x=X+radius*cos(a);z=Z-radius*sin(a);
       bend=1-Math.min(1,Math.abs(v)/(arc*.5))**4
    }else{
       const q=radius+u-arc*.5;
       x=loop[j][0]+q*sin(a);z=loop[j][1]+q*cos(a)
    }
    return {x,z,y:4.532,a,bend}
 }
 function junctions(m){
    const extent=1.69,rings=[[-.216,.026,ice],[-.083,.029,silver],[.083,.029,silver],[.216,.026,ice]];
    for(let j=0;j<4;j++){
       const p=(d,r,y)=>{
          const k=at(true,j*30+d);
          return [k.x+r*cos(k.a),y,k.z-r*sin(k.a)]
       };
       for(const [offset,width,color] of rings)for(let i=0;i<15;i++){
          const a=(i/7.5-1)*extent,b=((i+1)/7.5-1)*extent,l=offset-width*.5,r=offset+width*.5;
          m.poly([p(a,l,4.572),p(a,r,4.572),p(b,r,4.572),p(b,l,4.572)],color,[loop[j][0],3.61,loop[j][1]])
       }
       // Fluorescent platform strips and waiting benches under the gardens.
       const turn=H*(1-j)+H/2;
       m.at(loop[j][0],4.572,loop[j][1],turn,1,()=>{
          for(let k=-2;k<=2;k++)m.box(.116,.012,.092*k,.019,.014,.054,cream);
          m.box(.206,.021,0,.069,.044,.55,steel);
          m.box(.206,.058,0,.086,.012,.594,0xe5ac60);
          for(let k of [-1,1]){
             m.box(.23,.039,k*.218,.019,.081,.021,steel);
             m.box(.309,.411,k*.291,.351,.046,.016,steel);
             m.box(.31,.412,k*.291+.009,.232,.01,.003,ice)
          }
       })
    }
 }
 const cache=new Map();
 function build(ut,lead,tail,high,midnight){
    const key=(midnight&&high?16:0)+Number(ut)*8+Number(lead)*4+Number(tail)*2+Number(high);
    if(cache.has(key))return cache.get(key);
    const m=new Mesh(),glass=ut?0x19566d:0x233954,livery=ut?ice:0xff9435;
    const shell=ut?0xdbf6f6:0xebeae2;
    const face=(s,z,y,w,h,x,c)=>m.poly([[s*x,y-h/2,z-w/2],[s*x,y-h/2,z+w/2],[s*x,y+h/2,z+w/2],[s*x,y+h/2,z-w/2]],c,[0,y,z]);
    // The passenger body follows four profile rings. The wedge cab can
    // face either end of a train and the lower sill doubles as a bumper.
    const rings=[
      [.049,.152,.52,.52],[.114,.173,.543,.546],
      [.165,.175,.54,.54],[.27,.164,.491,.478],[.315,.137,.445,.422]
    ];
    let last;
    for(let j=0;j<rings.length;j++){
       const [y,w,rear,nose]=rings[j],a=tail?-rear:-.534,b=lead?nose:.534;
       const v=[[w-.025,y,a],[w,y,a+.032],[w,y,b-.036],[w-.029,y,b],[-w+.029,y,b],[-w,y,b-.036],[-w,y,a+.032],[-w+.025,y,a]];
       if(last)for(let k=0;k<8;k++){
          const l=(k+1)%8;
          m.poly([last[k],last[l],v[l],v[k]],j===3?glass:j===2?livery:shell,[0,.195,0])
       }
       last=v
    }
    m.poly(last,shell,[0,.11,0]);
    m.box(0,.052,0,.244,.062,.926,steel);
    m.box(0,.323,-.045,.217,.024,.491,silver);
    for(let s of [-1,1]){
       for(let i=-3;i<=3;i++)face(s,i*.121,.216,.012,.103,.176,shell);
       for(let k of [-1,1]){
          face(s,.295*k,.175,.084,.232,.177,glass);
          face(s,.295*k,.166,.071,.205,.178,ut?0x4197ab:0x477392);
          if(high){
             for(let j of [-1,1])face(s,.295*k+j*.019,.21,.027,.078,.179,0x192d42);
             face(s,.295*k,.172,.004,.219,.18,silver);
             face(s,.295*k,.072,.071,.013,.18,cream);
             m.box(s*.105,.044,.312*k,.069,.066,.175,0x21394a)
          }
       }
       if(high){
          // Two layers of glass and a tiny silhouette to each lit window.
          // Reserve the near seat on the outbound for Echo's headphones.
          const colors=[0xf9c343,0x7ddfca,0xff857e,0x88c4ff];
          for(let i=-2;i<2;i++){
             const z=(i+.5)*.121,k=(i+2+(lead?0:tail?2:1))%4;
             const echo=!midnight&&lead&&i===1;
             const color=echo?0xf877c4:colors[k],y=.209+([0,.005,-.002,.002][k]);
             const trim=echo?0x612774:[0xc43b33,0x245989,0x166e6d,0xe6892f][k];
             const p=(u,v,w,h,t,c)=>face(s,z+u,y+v,w,h,.175+t*.00062,c);
             const shape=(points,t,c)=>m.poly(points.map(([u,v])=>[s*(.175+t*.00062),y+v,z+u]),c,[0,y,z]);
             face(s,z,.218,.102,.082,.175,ut?0x286077:0x29405b);
             face(s,z,.253,.099,.006,.17524,shine(ut?0xffe7c6:0xffd094));
             face(s,z,.238,.099,.023,.17555,ut?0x50869b:0x4d6c79);
             p(0,-.024,.036,.015,2,trim);
             p(0,-.016,.041,.005,2.5,0xf5efd9);
             if(echo)p(0,.016,.046,.013,2,0x0a1739);
             shape([[-.026,-.009],[-.026,.007],[-.018,.016],[-.009,.019],[.01,.019],[.02,.015],[.026,.006],[.026,-.008],[.017,-.014],[-.017,-.014]],3,color);
             if(k===1&&!echo){
                p(0,.018,.037,.008,4,trim);
                p(.004,.014,.047,.004,5,steel)
             }
             for(let j of [-1,1]){
                if(echo){
                   p(j*.026,.003,.009,.016,4,0x132348);
                   p(j*.031,.003,.003,.009,5,cream)
                }
                p(j*.009-.002,.0015,.005,.0085,4,0x0a1931);
                p(j*.009-.003,.004,.0024,.002,5,0xf4fbff)
             }
             // A glint in the curved corner.
             shape([[.03,.03],[.037,.03],[.046,.015],[.046,.006],[.042,.006]],2,0x9ec6c4);
             face(s,z,.177,.101,.004,.18,0x142e47)
          }
          for(let k=0;k<6;k++)m.box(.071*s,.337,k*.052-.181,.051,.006,.021,0x708894);
          face(s,-.022,.109,.341,.011,.176,steel)
       }
       const cab=s===1?lead:tail;
       if(cab){
          m.box(0,.126,s*.542,.291,.036,.024,steel);
          for(let j of [-1,1])m.box(j*.109,.132,s*.556,.042,.021,.01,s===1?cream:shine(0xff4f42));
          if(high){
             // Sloping glass, recessed dash, wipers and a brass 12:12 blind.
             const nose=(x,y,w,h,c,off=.0)=>{
                const v=(u,r)=>[u*s,r,s*(.54-(r-.165)*(s===1?.59:.466)+.002+off)];
                m.poly([v(x-w/2,y-h/2),v(x+w/2,y-h/2),v(x+w/2,y+h/2),v(x-w/2,y+h/2)],c,[0,.195,0])
             };
             nose(0,.219,.235,.096,0x122b3f);
             nose(0,.216,.226,.078,ut?0x2d6881:0x325273,.0006);
             nose(0,.211,.003,.074,0x183646,.001);
             nose(0,.183,.226,.016,0x1d384b,.0012);
             for(const j of [-1,1]){
                const x=.057*j;
                m.beam([(x-.039)*s,.18,s*.539],[(x+.029)*s,.198,s*.531],.0028,0x0a263a,4);
                nose(.125*j,.21,.006,.068,silver);
                m.box(j*.109,.132,s*.562,.024,.013,.002,s===1?shine(0xfffbd1):shine(0xffaa78));
                m.box(j*.049,.132,s*.556,.056,.004,.002,silver);
                m.box(j*.048,.084,s*.532,.058,.007,.009,steel)
             }
             m.box(0,.132,s*.557,.027,.017,.004,ut?0xfa732a:ice);
             m.box(0,.249,s*.504,.142,.041,.015,steel);
             m.box(0,.249,s*.513,.139,.038,.003,ut?ice:cream);
             m.box(0,.249,s*.515,.132,.033,.002,0x081a31);
             const dot=(x,y,w,h,c=cream)=>m.poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]].map(([u,v])=>[u*s,.249+v,.517*s]),c);
             for(let j=0;j<4;j++){
                const x=(j-1.5)*.025+(j<2?-.007:.007);
                if(midnight&&j>1){
                   for(let a of [-1,1]){
                      dot(x,a*.011,.018,.0037);
                      dot(x+a*.007,0,.004,.023)
                   }
                }else if(j%2===1){
                   for(let y of [-.011,0,.011])dot(x,y,.018,.0037);
                   dot(x+.007,.005,.004,.01);dot(x-.007,-.005,.004,.01)
                }else{
                   dot(x,0,.004,.025);dot(x-.003,.01,.008,.004);dot(x,-.011,.013,.004)
                }
             }
             for(let j of [-1,1])dot(0,j*.005,.004,.004,shine(0xf79232));
             m.box(0,.299,s*.464,.147,.016,.015,steel);
             m.box(.087,.298,s*.469,.014,.014,.013,ice)
          }
       }else{
          m.box(0,.171,s*.548,.251,.217,.077,0x304153);
          if(high)for(let i=0;i<3;i++)m.box(0,.17,s*(.54+i*.016),.261,.211,.008,0x526676)
       }
    }
    if(high&&!ut&&!lead&&!tail){
       for(const x of [-.042,.042]){
          m.beam([x,.33,.18],[x,.398,.27],.006,steel,4);
          m.beam([x,.398,.27],[x,.469,.133],.006,steel,4)
       }
       m.box(0,.47,.133,.201,.009,.021,0x34404a)
    }
    const a=m.finish();cache.set(key,a);return a
 }
 function carriage(m,p,ut,lead,tail,high,midnight=false){
    const data=build(ut,lead,tail,high,midnight),out=m.data,c=cos(p.a),s=sin(p.a);
    const lateral=(p.bend||0)*.073;
    const x=p.x-lateral*c,z=p.z+lateral*s;
    for(let i=0;i<data.length;i+=10){
       for(let j=i;j<i+9;j+=3)out.push(x+c*data[j]+s*data[j+2],p.y+data[j+1],z-s*data[j]+c*data[j+2]);
       out.push(data[i+9])
    }
 }
 return {at,carriage,junctions,loop}
})();
