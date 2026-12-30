'use strict';
// Effective Brick. Every district has four street fronts, a common curb datum and
// through roads on its two axes. All measurements refer to the ten-unit tile.
Sky.districts=(()=>{
const {Mesh,rng,tau,sin,cos,shine,tint}=Sky.mesh;
const M=Sky.models,A=Sky.atelier,quarter=tau*.25,half=quarter*2;
const milk=0xf5f3e9,concrete=0xd4d6c9,porcelain=0xe7eff3,steel=0x465d73,asphalt=0x526071,
      pane=0x204762,slate=0x28465b,basalt=0x193550,copper=0xc77a49,brick=0xbf6040,scarlet=0xed5030,
      sun=0xffc542,water=0x25bfcb,gold=0xd59948,teal=0x088da1,green=0x78b447,turf=0x84b84d,
      seaLight=shine(0x56ffea),warm=shine(0xffdb87),lemon=shine(0xe3ff7b);
const canopy=[0x86b936,0x4b9d3d,0x2b904f,0x217f57,0x86af35,0x55a443,0x48842e];
const varnish=[0xebeede,0xa8c2cb,0xb44334,0x285c78,0xd7ede6,0xd19b48,0x313e51];
const baseY=.039,sidewalkY=.048;
const roofs=[0xbd402c,0xc96036,0x904332,0x315263,0xc64631,0x875240,0xe15d31];
const plaster=[0xf1ce93,0xe4d3b4,0xedb17a,0xffebcd,0xe4b891,0xe5d6bf];
function floor(m,x,y,z,w,d,c){
 const a=x-w*.5,b=x+w*.5,l=z-d*.5,j=z+d*.5;
 m.poly([[a,y,j],[b,y,j],[b,y,l],[a,y,l]],c)
}
function front(m,x,y,z,w,h,c){
 const a=x-w*.5,b=x+w*.5,l=y-h*.5,j=y+h*.5;
 m.poly([[a,l,z],[b,l,z],[b,j,z],[a,j,z]],c)
}
// Flat details share one plane of the facade. Only a projecting canopy or sill
// needs real depth. This keeps shop windows cheap enough for the smaller lots.
function band(m,x,y,X,Y,z,t,c){
 const k=t*.5/Math.hypot(X-x,Y-y),a=(Y-y)*k,b=(x-X)*k;
 m.poly([[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z]],c)
}
function disk(m,x,y,z,r,c,n=12){
 const p=[];
 for(let i=0;i<n;i++)p.push([x+r*cos(i*tau/n),y+r*sin(i*tau/n),z]);
 m.poly(p,c)
}
function pad(m,x,y,z,r,c,n=16){
 const p=[];
 for(let i=0;i<n;i++)p.push([x+r*sin(i*tau/n),y,z+r*cos(i*tau/n)]);
 m.poly(p,c)
}
function column(m,x,y,z,r,h,c,n=8,t=r){
 m.tube([x,y-h*.5,z],[x,y+h*.5,z],r,t,c,n,0,false)
}
function arch(m,x,y,z,w,h,c,pointed=false){
 const a=w*.5,l=y+h-Math.min(a*.86,h*.34);
 if(pointed)m.poly([[x-a,y,z],[x+a,y,z],[x+a,l,z],[x,y+h,z],[x-a,l,z]],c);
 else m.poly([[x-a,y,z],[x+a,y,z],[x+a,l,z],[x+a*.71,l+(y+h-l)*.62,z],
    [x,y+h,z],[x-a*.71,l+(y+h-l)*.62,z],[x-a,l,z]],c)
}
function dial(m,y,z,r,col){
 disk(m,0,y,z,r,slate,16);
 disk(m,0,y,z+.004,r*.897,gold,16);
 disk(m,0,y,z+.008,r*.806,col,16);
 for(let j=0;j<12;j++){
    const a=j*tau/12,b=j%3?.675:.58;
    band(m,.763*r*sin(a),y+.763*r*cos(a),b*r*sin(a),y+b*r*cos(a),z+.012,.072*r,slate)
 }
 band(m,-r*.323,y+r*.366,.078*r,y-.091*r,z+.016,r*.112,basalt);
 band(m,0,y,.561*r,y+r*.366,z+.019,r*.086,basalt);
 marque(m,0,y,z+.021,r*.128,scarlet)
}
function mass(m,x,y,z,w,h,d,c,top=c){
 const a=x-w*.5,b=x+w*.5,l=z-d*.5,j=z+d*.5,u=y+h;
 m.poly([[a,y,j],[b,y,j],[b,u,j],[a,u,j]],c);
 m.poly([[b,y,l],[a,y,l],[a,u,l],[b,u,l]],c);
 m.poly([[b,y,j],[b,y,l],[b,u,l],[b,u,j]],c);
 m.poly([[a,y,l],[a,y,j],[a,u,j],[a,u,l]],c);
 floor(m,x,u,z,w,d,top)
}
// An extruded n-gon. Ordered clockwise as seen from above.
function rim(m,p,y,h,c,top=c){
 const q=p.map(([x,z])=>[x,y,z]),u=p.map(([x,z])=>[x,y+h,z]);
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;m.poly([q[i],q[j],u[j],u[i]],c)}
 m.poly(u,top)
}
function corners(w,d,r){
 const a=w*.5,b=d*.5;
 return [[-a+r,b],[a-r,b],[a,b-r],[a,-b+r],[a-r,-b],[-a+r,-b],[-a,-b+r],[-a,b-r]]
}
function marque(m,x,y,z,r,c){
 m.poly([[x,y+r,z],[x-r,y,z],[x,y-r,z],[x+r,y,z]],c)
}
function surface(m,w,d,fn){
 for(let i=0;i<4;i++){
  const width=i%2?d:w,depth=i%2?w:d;
  m.at(0,0,0,i*quarter,1,()=>fn(width,depth*.5,i))
 }
}
function plant(m,x,y,z,h,color,kind=0){
 A.tree(m,x,y,z,h,color,kind)
}
function local(m,x,y,z,coat,h=.102){
 // Workers, sightseers and visitors are a position in the district, never
 // a solid piece of the building. All characters share the same Dot rig.
 const [u,v,w]=m.point(x,y,z),a=m.m;
 const yaw=Math.atan2(a[6],a[8])+Math.sin(432*x+357*z)*1.9;
 const scale=h*.509*Math.min(1.12,Math.hypot(a[0],a[1],a[2]));
 const spots=m.locals??=[];
 if(spots.some(p=>Math.abs(v-p.y)<.115&&Math.hypot(u-p.x,w-p.z)<(scale+p.scale)*1.145))return;
 spots.push({x:u,y:v+.002,z:w,yaw,scale,coat})
}
function car(m,x,y,z,yaw,c){
 m.at(x,y,z,yaw,1,()=>Sky.world.parkedCar(m,c))
}
function pole(m,x,y,z,utopia,classic){
 A.pin(m,A.lantern,x,y,z,classic,utopia);
 m.cyl(x,y+.159,z,.009,.312,steel,4);
 floor(m,x,y+.316,z,.074,.061,utopia?seaLight:warm)
}
class District {
 constructor(m,fx,id,seed,utopia){
   this.m=m;this.fx=fx;this.id=id;this.r=rng((seed^Math.imul(id+1,8797))>>>0);this.future=utopia;
   // Keep the original architecture when a second layer of planting arrives.
   this.form=rng((seed^Math.imul(8377,id+15))>>>0)
 }
 pick(a){return a[Math.floor(this.r()*a.length)]}
 tree(x,z,h=.47,y=sidewalkY,kind=0,c=null){
   plant(this.m,x,y,z,h,c??this.pick(canopy),kind)
 }
 grove(x,z,w,d,n,h=.47,y=sidewalkY){
   for(let i=0;i<n;i++)this.tree(x+(this.r()-.5)*w,z+(this.r()-.5)*d,h*(.77+this.r()*.53),y,i%4===0?1:0)
 }
 at(x,z,fn,angle=0,y=sidewalkY){this.m.at(x,y,z,angle,1,fn)}
 deck(){
   const {m,id,future}=this,old=id<4;
   const classic=old||id===11;
   const pavement=classic?0xc0a58c:future?0x97aca9:0xacb2b0;
   const road=old?0x83776e:asphalt;
   floor(m,0,.009,0,9,9,road);
   const axes=[0,quarter,half,quarter*3];
   for(const a of axes)m.at(0,0,0,a,1,()=>{
     // Raised corners, separate curb stones and a continuous ramp at each crossing.
     const p=corners(4.235,4.235,.094).map(([x,z])=>[x+2.376,z+2.376]);
     rim(m,p,.008,baseY-.008,concrete,pavement);
     const p1=corners(4.147,4.147,.074).map(([x,z])=>[x+2.376,baseY+.004,z+2.376]);
     m.poly(p1,pavement);
     for(let k=0;k<9;k++)floor(m,0,.013,.62+.404*k,.018,.186,old?0x9a8972:0xe3dfba);
     if(!old)for(const v of [.368,4.267]){
       for(let i=-2;i<=2;i++)floor(m,i*.085,.014,v,.045,.128,0xf3f1d9);
     }
     for(const sign of [-1,1])floor(m,.229*sign,.013,2.39,.014,3.65,old?0xbeb196:0xaab9bc);
     if(future){
       for(const sign of [-1,1])floor(m,.276*sign,.044,2.39,.026,3.56,seaLight)
     }
     pole(m,.369,sidewalkY,.419,future,classic);
     pole(m,.364,sidewalkY,4.338,future,classic);
     this.tree(4.311,.689,.508,sidewalkY,1);
     this.tree(4.251,2.08,.566);
     this.tree(4.299,3.716,.507,sidewalkY,1);
     this.tree(1.178,.401,.408,sidewalkY,1);
     A.pin(m,A.treeWell,1.178,.401);
     if(!old&&this.r()>.34)car(m,.164,.018,1.93+this.r()*1.84,0,this.pick(varnish));
     // The sidewalk residents now follow circuits. Keep existing runs’
     // architecture stable by consuming the original six random samples.
     for(let j=0;j<6;j++)this.r();
     if(future){
       this.grove(4.183,2.235,.093,2.94,5,.51,sidewalkY);
       floor(m,4.287,.053,2.373,.178,3.81,0x439f59)
     }
   });
 }
 parking(x,z,n,depth=.41,angle=0){
   const {m}=this;
   this.at(x,z,()=>{
     const w=n*.174;
     floor(m,0,.002,0,w+.104,depth,0x596878);
     for(let i=0;i<=n;i++){
       const u=i*.174-w*.5;
       floor(m,u,.006,0,.012,depth*.872,0xe5e3cf);
       if(i<n&&this.r()>.35)car(m,u+.086,.006,.016,0,this.pick(varnish));
     }
   },angle)
 }
 bench(x,z,angle=0){
   this.at(x,z,()=>{
     mass(this.m,0,0,0,.171,.038,.058,copper);
     front(this.m,0,.072,-.032,.17,.06,0x884b32);
   },angle)
 }
 plaza(x,z,w,d,basin=true){
   const {m,fx,future}=this;
   this.at(x,z,()=>{
     floor(m,0,0,0,w,d,0xd5d1be);
     for(let k=-2;k<=2;k++){
       floor(m,k*w*.18,.003,0,.017,d,0xbaa995);
       floor(m,0,.004,k*d*.18,w,.017,0xbaa995);
     }
     if(basin){
      const r=.252*Math.min(w,d);
      m.cyl(0,.039,0,r,.071,milk,12);
      m.cyl(0,.079,0,r*.894,.02,water,12);
      m.cyl(0,.148,0,r*.112,.16,porcelain,6,r*.091);
      M.marker(m,fx,'spray',0,.212,0,r)
     }
     for(let i=0;i<4;i++)m.at(0,0,0,i*quarter,1,()=>{
       const a=(i%2?d:w)*.361,b=(i%2?w:d)*.391;
       mass(m,a,.001,b,.239,.08,.239,milk,turf);
       this.tree(a,b,.508,.079,i%2);
       local(m,a*.59,.008,b*.87,i%2?scarlet:steel)
     });
   })
 }
 roof(w,d,h,style=0){
   const {m,future}=this;
   floor(m,0,h+.008,0,w*.922,d*.92,style===1||future?green:0x87999d);
   const a=.21*w,b=.198*d;
   mass(m,-a,h+.009,-b,w*.324,.12,d*.293,0x7c8a91,concrete);
   mass(m,a,h+.01,-b,w*.223,.079,d*.263,0x698188,0xaab8b9);
   if(future||style===1){
      const n=Math.min(5,Math.ceil(w*1.62));
      for(let i=0;i<n;i++)this.tree((i-(n-1)/2)*w*.69/n,d*.212,.29+this.r()*.143,h+.018,i%3?0:1);
      floor(m,0,h+.015,-d*.412,w*.867,.04,seaLight);
      if(d>1){
         for(let s of [-1,1]){
            front(m,s*w*.136,h+.217,-d*.064,.024,.22,milk);
            front(m,s*w*.136,h+.217,-d*.337,.024,.22,milk)
         }
         for(let j=-2;j<=2;j++)floor(m,j*w*.068,h+.326,-d*.196,w*.047,d*.375,milk)
      }
   }else{
      for(let j=-1;j<=1;j++)floor(m,a+j*w*.053,h+.097,-b,.023,d*.221,0x475c6a);
      floor(m,-a,h+.136,-b,w*.224,d*.196,0xa5b5b4);
      if(w>1.3&&d>1.12){
         const y=h+.008;
         for(let i=-1;i<=1;i++){
            const x=i*w*.25;
            floor(m,x,y+.032,d*.209,w*.239,d*.243,porcelain);
            floor(m,x,y+.038,d*.209,w*.217,d*.224,0x286d91);
            floor(m,x,y+.043,d*.209,w*.212,.014,0x77bac7)
         }
      }
   }
 }
}
// Local +Z faces the street. An inset pair of doors, transom and lit display
// bays give even an eight-storey podium a human-sized entrance.
function lobby(m,w,z,h,accent,lit,shop=false){
 A.pin(m,A.lobby,w,z,h,accent,lit,shop);
 const u=Math.min(.147,w*.158),y=Math.min(.19,h*.78),v=w*.5;
 front(m,0,h*.524,z,w,h*.946,basalt);
 for(const s of [-1,1]){
    const a=(v-u)*.5,b=s*(u+a);
    front(m,b,h*.49,z+.004,a*1.82,h*.73,shop?0x267487:0x337aa0);
    front(m,b,h*.703,z+.007,a*1.82,h*.301,shop?0x4795a0:0x519ebe);
    if(a>.15){
       front(m,b,h*.478,z+.011,.019,h*.766,slate);
       if(shop)front(m,b-s*a*.45,.074,z+.012,a*.54,.064,lit)
    }
    front(m,s*u*.478,y*.5,z+.009,u*.862,y,0x246182);
    front(m,s*u*1.08,h*.5,z+.015,.022,h,milk)
 }
 front(m,0,y*.416,z+.016,.05,.014,gold);
 front(m,0,y+.014,z+.019,2*u+.084,.025,lit);
 if(h>.24){
   floor(m,0,y+.043,z+.073,2*u+.244,.166,porcelain);
   front(m,0,y+.054,z+.156,2*u+.244,.027,accent);
   marque(m,0,h-.037,z+.015,.036,lit)
 }
}
// Curtain wall. Opaque spandrels alternate with reflective glazing. A few
// offices glow at the edge of the floor plate, even before dusk.
function curtain(b,w,d,y,h,floors,glass,trim,style=0){
 const {m,future}=b;
 const fh=h/floors;
 mass(m,0,y,0,w,h,d,trim,concrete);
 surface(m,w,d,(width,depth,k)=>{
   const u=width*.5,r=style===1?.072:.044,clear=width-2*r;
   const c=glass[k%glass.length];
   const n=Math.max(2,Math.round(clear/(style===2?.276:.202))),bay=clear/n;
   for(let j=0;j<floors;j++){
     const q=j/floors,cy=y+fh*(j+.526),hh=fh*(style===0?.788:style===1?.646:.899);
     const tinting=tint(c,.788+.367*q+.079*sin(4*q+.41*j+k));
     front(m,0,cy,depth+.006,clear,hh,tinting);
     if(style!==1){
        // A sky reflection follows the diagonal across adjoining floor plates.
        const shift=(.32*sin(k*1.29)+.44*(q-.5)),center=clear*shift*.72;
        const a=center-clear*.116,b=center+clear*.116,D=depth+.01;
        const l=cy-hh*.499,L=cy+hh*.499,t=clear*.303/floors;
        m.poly([[a,l,D],[b,l,D],[b+t,L,D],[a+t,L,D]],tint(tinting,1.177))
     }
     if((j+k)%3===1||b.r()>.822){
       const x=(Math.floor(b.r()*n)+.5)*bay-.5*clear;
       front(m,x,cy,depth+.015,bay*.834,hh*.914,(j+k)%2?(future?seaLight:warm):tint(c,1.433));
     }
   }
   for(let i=1;i<n;i++){
      const u=-clear*.5+i*bay;
      const strong=style===1?i%3===0:i%5===0;
      front(m,u,y+h*.5,depth+.018,strong?.034:.012,h,strong?tint(trim,1.051):tint(trim,.798))
   }
   if(style===0){
     for(let sign of [-1,1])front(m,sign*(u-r*.49),y+h*.5,depth+.019,r*.8,h,tint(trim,1.193));
   }
   if(future||style===2){
     front(m,0,y+h-.034,depth+.024,clear,.034,future?seaLight:trim);
     front(m,-u+.058,y+h*.5,depth+.023,.026,h,seaLight)
   }
 })
}
function block(b,x,z,w,d,floors,finish=0,angle=0){
 const {m,future}=b,a=[0xe5dfcb,0xc35435,0xe8d7b7,0xd4ddea,0x628898,0xe0ddd1][finish],
       glass=[0x286385,0x20496a,0x3a7394,0x458eac],base=.282,h=.185*floors;
 b.at(x,z,()=>{
   mass(m,0,0,0,w-.074,base,d-.066,pane);
   mass(m,0,base-.046,0,w+.035,.065,d+.024,porcelain);
   surface(m,w,d,(W,Z,k)=>{
      const awn=[0xd94b31,0xd39a43,0x147d81,0x39569c,0xb33d4f,0x128b91][(k+finish)%6];
      if(k%2===0){
        lobby(m,W-.088,Z-.027,.23,awn,future?seaLight:warm,true);
        m.poly([[-W*.39,.25,Z-.022],[-W*.39,.204,Z+.134],[W*.39,.204,Z+.134],[W*.39,.25,Z-.022]],awn);
        front(m,0,.19,Z+.134,W*.78,.029,future?seaLight:awn);
        for(let i=-1;i<=1;i++)front(m,W*.315*i,.19,Z+.137,W*.09,.03,milk)
      }else{
        front(m,0,.121,Z-.028,W-.161,.161,0x356d90);
        for(let i=-1;i<=1;i++)front(m,W*.281*i,.127,Z-.021,.045,.25,concrete);
      }
   });
   curtain(b,w,d,base,h,floors,glass,a,1);
   A.pin(m,A.balcony,w,d,floors,finish);
   if(finish===1||finish===2){
     for(let k=0;k<2;k++)m.at(0,0,0,k*half,1,()=>{
         mass(m,w*.318,.133,d*.495,w*.147,h+.224,.065,finish===1?steel:brick);
         for(let j=0;j<floors;j+=2){
           const y=base+.185*j;
           floor(m,-w*.166,y,d*.5+.082,w*.613,.167,porcelain);
           front(m,-w*.166,y+.027,d*.5+.166,w*.612,.063,0xadc2c9);
           front(m,-w*.166,y+.081,d*.5+.167,w*.612,.017,slate);
           for(let i of [-1,1])front(m,-w*.166+i*w*.294,y+.065,d*.5+.169,.024,.059,steel);
           if(j%4===0)front(m,-w*.368,y+.073,d*.5+.17,w*.153,.061,green)
         }
      })
   }
   mass(m,0,base+h-.004,0,w+.062,.075,d+.063,porcelain);
   const terrace=b.id===12&&floors>=8;
   b.roof(w,d,base+h+.071,finish===5?1:0);
   if(terrace){
      // Rooftop gardens and penthouses give the residential skyline a
      // staggered silhouette, and the lift cores continue down to the lobby.
      const y=base+h+.071,side=finish===2?1:-1;
      m.at(0,0,0,side<0?half:0,1,()=>{
        const a=.304*w;
        mass(m,a,.233,d*.49,.197*w,h+.193,.137,finish===2?brick:0x207990);
        front(m,a,.33+h*.5,d*.5+.071,w*.106,h+.14,slate);
        for(let j=1;j<=floors;j++)front(m,a,.25+.185*j,d*.5+.076,.086*w,.072,j%4===0?warm:0x459bb0);
        for(let j of [-1,1])front(m,a+.071*w*j,.322+h*.5,d*.5+.078,.028,h+.15,milk)
      });
      mass(m,-w*.242,y+.079,-d*.181,.411*w,.249,.457*d,0x246486,milk);
      mass(m,-w*.242,y+.311,-d*.181,.426*w,.047,.496*d,milk,green);
      front(m,-w*.242,y+.228,d*.051,.373*w,.098,0x4ba2ad);
      front(m,-w*.242,y+.223,d*.063,.039,.18,milk);
      for(let i=-1;i<=1;i++)plant(m,-w*(.242+i*.131),y+.359,-d*.176,i?.248:.366,canopy[i+3],i===0?1:0);
      if(finish===2){
        const x=w*.222,z=-d*.182;
        m.cyl(x,y+.223,z,.206,.307,0xb47748,10);
        for(let i of [-1,1])column(m,x,y+.223+.102*i,z,.212,.031,slate,10);
        m.cyl(x,y+.439,z,.241,.139,slate,10,.036)
      }
   }
 },angle)
}
function office(b,x,z,w,d,h,scheme=0,yaw=0){
 const {m,future}=b;
 const glass=[[0x166294,0x0f456c,0x448cb2,0x246f9b],[0x268d9e,0x1b6c8f,0x429da8,0x228698],
  [0x426692,0x304771,0x336a99,0x4a7595],[0x2a8fae,0x27587a,0x5499b9,0x468c9b]][scheme];
 b.at(x,z,()=>{
    const low=.361,body=h-low-.081;
    mass(m,0,.006,0,w-.102,.359,d-.108,pane);
    mass(m,0,.304,0,w+.09,.061,d+.064,0xe5e4d7);
    surface(m,w,d,(f,t,k)=>{
       if(k%2===0||f>1.272)lobby(m,f-.128,t-.043,.304,glass[3],future?seaLight:warm);
       else front(m,0,.166,t-.041,f-.153,.20,glass[3]);
       for(let j of [-1,1])front(m,j*(f*.5-.054),.159,t,.078,.314,porcelain)
    });
    curtain(b,w,d,low,body,Math.max(2,Math.round(body/.208)),glass,scheme===2?slate:scheme===1?concrete:steel,0);
    mass(m,0,h-.084,0,w+.066,.086,d+.055,milk);
    b.roof(w,d,h,scheme===1?1:0);
    if(h>2.6){
       for(let i of [-1,1])mass(m,w*.488*i,.354,d*.464,.083,h-.347,.135,porcelain);
       if(scheme!==1)mass(m,-w*.217,h+.069,-d*.209,w*.213,.157,d*.191,0xa1aeb3,porcelain)
    }
 },yaw)
}
function tower(b,x,z,w,d,height,sign){
 const {m,fx,future}=b;
 const tintA=[0x229bcb,0x16619a,0x329acc,0x1781b1],tintB=[0x218fc6,0x125184,0x369cc5,0x1375a8];
 const crown=.62,h=height-crown-.418;
 b.at(x,z,()=>{
   // Two sloping, silver-framed sails with a recessed mechanical crown.
   mass(m,0,0,0,w+.466,.027,d+.434,milk);
   mass(m,0,.027,0,w+.08,.347,d+.078,0x0b4369);
   mass(m,0,.372,0,w+.287,.088,d+.289,milk);
   surface(m,w,d,(W,Z,k)=>{
     lobby(m,W-.097,Z+.052,.369,teal,future?seaLight:warm);
     for(let j of [-1,1]){
       front(m,j*W*.283,.204,Z+.076,.078,.363,porcelain);
       front(m,j*W*.283,.207,Z+.081,.025,.35,gold);
     }
   });
   curtain(b,w,d,.418,h,Math.round(h/.202),sign>0?tintA:tintB,0x17557b);
   const y=.418+h;
   A.sails(m,w,d,y,sign,b);
   for(let i of [-1,1])for(let j of [-1,1]){
      const hh=y+crown*(.634+.34*i*sign);
      mass(m,(w*.5-.014)*i,.072,(d*.5-.041)*j,.083,hh-.05,.135,porcelain);
      if(j===1)front(m,(w*.5-.012)*i,hh*.498,d*.5+.034,.023,hh*.957,future?seaLight:0x9dd1dc);
   }
   for(const s of [1,-1])m.at(0,0,0,s===1?0:half,1,()=>{
      const dir=sign*s,edge=d*.5+.023;
      m.poly([[-dir*w*.493,y,edge],[dir*w*.493,y,edge],[dir*w*.493,y+.59,edge],[-dir*w*.493,y+.166,edge]],0x2388b4,[0,y,0]);
      for(let i=-3;i<=3;i++){
         const t=.4+.419*i/8;
         front(m,dir*i*w*.125,y+t*.5,edge+.008,.038,t,milk);
      }
      m.beam([-dir*w*.52,y+.154,edge],[dir*w*.52,y+.617,edge],.046,milk,4);
      // Light-catching vertical extrusion and a shorter strip of gold reflectors.
      const v=w*.28*dir;
      mass(m,v,.424,edge,.087,h+.044,.072,porcelain);
      front(m,-v,y-.699,edge+.04,.031,1.27,future?lemon:0xc9eaec);
      front(m,0,.392,edge+.129,w*.61,.034,future?seaLight:gold);
      band(m,-dir*w*.451,y+.067,dir*w*.455,y+.465,edge+.019,.024,future?seaLight:sun)
   });
   for(let i of [-1,1]){
      const dx=(w*.5+.017)*i,dh=.38+.223*i*sign;
      m.box(dx,y+dh*.5,0,.053,dh,d,steel);
      m.box(dx,y+dh,0,.09,.064,d+.113,milk);
      m.at(0,0,0,i*quarter,1,()=>{
         const z=w*.5+.049;
         front(m,0,y+.066,z,d-.166,.037,future?seaLight:gold);
         for(let j=-1;j<=1;j++)front(m,d*.254*j,y+.495*dh,z,.055,dh*.95,porcelain);
         const dir=i*sign;
         for(let j=0;j<3;j++){
            const top=h*(1-j*.091);
            front(m,(.327-j*.047)*d*dir,.421+top*.5,z,.043,top,j===1?(future?seaLight:gold):milk)
         }
      })
   }
   mass(m,.071*sign,y,0,w*.57,.236,d*.62,steel,concrete);
   floor(m,.074*sign,y+.241,0,w*.472,d*.506,future?green:0x718892);
   if(future){
     for(let i=-2;i<=2;i++)b.tree(i*.224,0,.496,y+.248,i%2?1:0);
     for(let sign of [-1,1])front(m,.236*sign,h*.5+.436,d*.5+.042,.026,h,seaLight)
   }
   m.cyl(sign*w*.431,y+.666,-d*.4,.019,.449,steel,5,.011);
   m.cyl(sign*w*.431,y+.902,-d*.4,.029,.041,shine(0xff5525),5);
   M.marker(m,fx,'beacon',sign*w*.431,y+.923,-d*.4,.16)
 })
}
function bank(b,x,z){
 const {m}=b;
 b.at(x,z,()=>{
    A.bank(m);
    mass(m,0,0,0,2.575,.129,1.898,0xbeb7a1,milk);
    mass(m,0,.124,-.211,2.332,.95,1.237,0xeacba0);
    front(m,0,.644,.414,2.179,.839,slate);
    for(let j=-2;j<=2;j++)front(m,j*.373,.621,.423,.123,.663,0x296788);
    lobby(m,1.061,.431,.338,slate,warm);
    for(let s of [-1,1])m.at(0,0,0,s*quarter,1,()=>{
      const x=.211*s;
      front(m,x,.194,1.172,1.245,.118,0xb69e80);
      front(m,x,.952,1.174,1.248,.057,milk);
      for(let i=-1;i<=1;i++){
         const a=x+i*.381;
         arch(m,a,.291,1.174,.301,.608,milk);
         arch(m,a,.325,1.181,.227,.528,0x235677);
         front(m,a,.654,1.189,.233,.025,concrete);
         front(m,a,.576,1.191,.017,.487,concrete);
         front(m,a,.302,1.196,.319,.045,milk)
      }
      for(let i of [-1,1])mass(m,x+i*.589,.137,1.179,.078,.895,.083,milk)
    });
    m.at(0,0,0,half,1,()=>{
      front(m,0,.635,.838,2.177,.66,0xc3a276);
      for(let i=-3;i<=3;i++)arch(m,i*.311,.368,.844,.159,.521,slate);
    })
    for(let i=0;i<6;i++){
       const u=(i-2.5)*.423;
       column(m,u,.552,.765,.073,.864,milk,7,.055);
       mass(m,u,.953,.765,.178,.096,.197,milk);
       mass(m,u,.129,.765,.181,.119,.194,concrete)
    }
    mass(m,0,1.022,0,2.529,.134,1.874,0xf0e6cb);
    m.block(0,1.319,0,2.599,.336,1.914,milk,.022,1.914);
    m.poly([[-1.311,1.146,.985],[1.311,1.146,.985],[0,1.515,.985]],steel);
    for(let side of [-1,1]){
      m.beam([side*1.356,1.119,.991],[0,1.526,.991],.055,milk,4);
      m.poly([[0,1.52,-1.01],[0,1.52,1.002],[1.36*side,1.124,1.002],[1.36*side,1.124,-1.01]],0x608989,[0,1,0])
    }
    marque(m,0,1.292,.992,.139,gold);marque(m,0,1.292,1.001,.059,warm);
    for(let i=0;i<3;i++)mass(m,0,.036*i,.982+.1*(2-i),1.602,.042,.117,0xdbd2bc)
 })
}
function finance(b){
 const {m,future}=b;
 const tier=((m.parking??12)+1)%4;
 tower(b,-2.018,-1.943,1.96,1.713,6.07-.217*tier,-1);
 tower(b,1.854,-1.943,1.893,1.713,5.444+.193*tier,1);
 b.at(0,-1.943,()=>{
   A.pin(m,A.exchangeClock);
   mass(m,0,3.244,0,2.32,.159,.436,0x22789a);
   mass(m,0,3.174,0,2.348,.069,.478,milk);
   mass(m,0,3.403,0,2.36,.069,.514,future?seaLight:porcelain);
   for(let side of [-1,1]){
      for(let i=-4;i<=4;i++)band(m,i*.227-.113,3.322+(i%2?.079:-.079),i*.227+.113,3.322+(i%2?-.079:.079),.227*side,.019,milk);
      front(m,0,3.202,.246*side,2.13,.024,future?seaLight:gold)
   }
 });
 for(let s of [-1,1]){
   office(b,3.661*s,-2.623,.888,1.982,s>0?2.145:2.755,2);
   office(b,2.007*s,-3.647,1.887,.876,s>0?2.809:2.206,1);
   b.parking(s*2.071,-.707,8);
   b.tree(3.171*s,-.789,.594);b.tree(.685*s,-.899,.647)
 }
 office(b,-3.387,1.462,1.35,1.471,3.445,0);
 office(b,-1.572,1.332,1.545,1.113,2.393,3);
 block(b,-3.301,3.249,1.471,1.471,5,5);
 b.plaza(-1.63,3.206,1.657,1.645,true);
 b.grove(-2.465,2.821,.145,2.242,5,.494);
 bank(b,2.28,2.455);
 block(b,2.266,.953,2.734,.654,4,2);
 b.parking(.792,2.755,8,.354,quarter);
 b.grove(3.82,2.564,.094,2.96,6,.57);
 b.tree(1.364,3.889,.527);b.tree(3.224,3.902,.628);
}
// Narrow frontages and uneven eaves keep the old ports legible from a distance.
function tileRoof(m,w,d,y,r,c,wall,hip=0){
 const a=w*.5,l=d*.5;
 const p=[[-a-.059,y,l+.057],[a+.059,y,l+.057],[a+.059,y,-l-.057],[-a-.059,y,-l-.057]];
 const lo=[0,y+r,l+.057-hip],hi=[0,y+r,-l-.057+hip],center=[0,y-.01,0];
 m.poly([p[0],p[3],hi,lo],c,center);
 m.poly([p[1],p[2],hi,lo],c,center);
 m.poly([p[0],lo,p[1]],hip?c:wall,center);m.poly([p[2],p[3],hi],hip?c:wall,center);
 m.tube(lo,hi,.026,.026,tint(c,1.14),4,.785,false);
 if(!hip)for(let s of [-1,1]){
    for(let j of [-1,1])band(m,0,y+r,j*(a+.061),y,l*s+s*.063,.039,tint(c,.787));
    front(m,0,y+.398*r,s*(l+.064),.025,r*.808,0x894d33)
 }
}
function row(b,x,z,len,n,d,a=0,shops=false,storeys=2,old=true){
 const {m,fx,future}=b;
 b.at(x,z,()=>{
  const w=len/n;
  for(let i=0;i<n;i++)m.at((i+.5)*w-len*.5,0,0,0,1,()=>{
    const col=plaster[Math.floor(b.form()*plaster.length)],top=roofs[Math.floor(b.form()*roofs.length)];
    const stories=Math.max(1,storeys+(b.form()>.53?1:0)),fh=.198,h=stories*fh+.049;
    const rise=Math.min(.4,w*(.221+.26*b.form()));
    mass(m,0,0,0,w-.017,h,d,col);
    tileRoof(m,w-.074,d,h,rise,top,col,old?0:d*.174);
    const canvas=[scarlet,0x227880,0x315f94,sun][i%4];
    A.pin(m,A.merchant,w,d,stories,old,shops,canvas);
    for(const s of [-1,1])m.at(0,0,0,s>0?0:half,1,()=>{
      const u=d*.5+.006;
      front(m,0,.056,u,w-.019,.088,0xa08775);
      for(let j=0;j<stories;j++){
        const y=j*fh+.137;
        if(old&&j>0)front(m,0,y-.106,u,w-.031,.02,0x81573d);
        for(const sign of [-1,1]){
          const a=w*.239*sign,light=b.r()>.811?warm:pane;
          if(j===0&&shops&&s===1)continue;
          if(s===1||j===stories-1){
            front(m,a,y,u+.003,w*.289,.119,old?0x905337:0x397d7f);
            front(m,a,y-.063,u+.013,w*.243,.021,milk)
          }
          front(m,a,y,u+.008,w*.181,.105,light)
        }
      }
      front(m,0,.106,u+.012,w*.155,.185,0x633f35);
      front(m,0,.159,u+.015,w*.091,.034,warm);
      if(old){
        front(m,0,h,u+.019,w-.014,.042,0x76523b);
        for(let j of [-1,1])front(m,w*.41*j,h*.52,u+.008,.026,h*.949,0x875339);
        if(rise>.211)front(m,0,h+.093,u+.068,.076,.102,pane);
        if(s===1&&stories>1)for(let j of [-1,1])band(m,0,h-.184,w*.128*j,h-.005,u+.016,.026,0x8d5234);
      }
      if(s>0&&shops){
         front(m,0,.136,u+.008,w*.785,.161,pane);
         for(const j of [-1,1]){
           front(m,j*w*.248,.133,u+.012,w*.21,.079,0x3e737b);
           front(m,j*w*.247,.078,u+.017,w*.221,.022,warm)
         }
         for(let j=0;j<5;j++){
           const v=w*.166*(j-2),r=j%2?milk:canvas;
           m.poly([[v-w*.083,.211,u+.208],[v+w*.083,.211,u+.208],[v+w*.083,.268,u+.006],[v-w*.083,.268,u+.006]],r);
           front(m,v,.191,u+.21,w*.166,.044,r)
         }
         if(i%2===0)local(m,-.13,0,d*.5+.24,0x343547)
      }
      if(future)front(m,0,h-.019,u+.021,w-.04,.027,lemon)
    });
    for(let s of [-1,1])if(i===0&&s<0||i===n-1&&s>0){
       m.at(0,0,0,s*quarter,1,()=>{
          A.pin(m,A.endWall,w,d,stories,old,shops);
          for(let j=-1;j<=1;j++)for(let k=0;k<stories;k++)front(m,d*.27*j,k*fh+.133,w*.5,.091,.099,pane);
       })
    }
    if(future){
       for(let side of [-1,1]){
         const lo=.142*w*side,hi=.405*w*side,u=.27*d;
         m.poly([[lo,h+rise*.81,u],[hi,h+rise*.31,u],[hi,h+rise*.31,-u],[lo,h+rise*.81,-u]],0x286a91,[0,h,0])
       }
       mass(m,0,h+rise-.024,0,.134,.053,d*.749,0x289367,turf)
    }else if(b.r()>.32){
       mass(m,-w*.207,h+.024,-.284*d,.093,rise*.787+.091,.108,brick,slate)
    }
  })
 },a)
}
function clocktower(b,x,z,h=2.724,scale=1){
 const {m,fx,future}=b;
 b.at(x,z,()=>m.at(0,0,0,0,scale,()=>{
   const roof=future?0x339e8d:0x28536c;
   mass(m,0,0,0,.761,h,.782,0xeac486);
   for(let y of [h*.413,h-.645,h-.037])mass(m,0,y,0,.847,.094,.863,milk);
   surface(m,.761,.782,(w,d,i)=>{
     for(let s of [-1,1]){
       arch(m,s*.194,h*.509,d+.009,.166,.418,milk);
       arch(m,s*.194,h*.521,d+.015,.118,.352,slate);
       front(m,s*.348,h*.498,d+.011,.054,h*.99,milk);
       front(m,s*.247,.112,d+.017,.241,.176,concrete)
     }
     arch(m,0,0,d+.012,.363,.433,milk);
     arch(m,0,0,d+.017,.278,.383,0x5e3933);
     front(m,0,.146,d+.022,.019,.292,gold);
     front(m,0,.271,d+.024,.282,.028,gold);
     arch(m,0,.526,d+.019,.134,.258,pane);
     dial(m,h-.293,d+.031,.239,warm)
   });
   m.block(0,h+.194,0,.989,.327,.989,roof,.435,.435);
   mass(m,0,h+.337,0,.449,.291,.441,0xe7ceb0);
   for(let i=0;i<4;i++)m.at(0,0,0,i*quarter,1,()=>{
      arch(m,0,h+.373,.23,.231,.221,pane);
      front(m,0,h+.493,.237,.026,.209,gold)
   });
   m.block(0,h+.961,0,.58,.67,.58,roof,.024,.024);
   m.cyl(0,h+1.38,0,.024,.271,gold,6,.016);
   m.cyl(0,h+1.443,0,.057,.095,warm,8,.014);
   M.marker(m,fx,'beacon',0,h+1.484,0,.173)
 }))
}
function oldTown(b){
 const {m}=b;
 Sky.abbey.exterior(b);
 row(b,2.422,-3.467,3.375,4,1.217,0,false,4,false);
 block(b,3.391,-1.657,1.307,1.552,6,1);
 row(b,1.586,-1.643,1.781,2,1.391,0,true,3,false);
 row(b,-2.392,1.352,3.289,4,1.176,half,true,3,true);
 row(b,-2.474,3.31,3.475,5,1.239,0,true,3,true);
 row(b,3.473,2.241,3.212,4,1.103,-quarter,true,3,false);
 b.plaza(1.531,2.459,1.727,2.517);
 b.grove(1.718,.862,1.748,.325,6,.512);
 for(let x of [-3.467,-2.32,-1.205,1.101,2.243,3.481]){
   b.bench(x,4.253);b.tree(x+.333,4.179,.486)
 }
}
function gabledHall(b,x,z,w,d,h,angle=0,roof=0xb44731,wall=0xedc796){
 const {m,future}=b;
 b.at(x,z,()=>{
  const rise=Math.min(.469,.254*w);
  mass(m,0,0,0,w,h,d,wall);
  const storeys=Math.max(1,Math.round(h/.28));
  surface(m,w,d,(u,v,i)=>{
    const windows=Math.max(1,Math.floor(u/.29));
    for(let j=0;j<windows;j++){
      const x=((j+.5)/windows-.5)*u;
      for(let r=0;r<storeys;r++){
        const y=(r+.58)*h/storeys;
        front(m,x,y,v+.008,u*.512/windows,.557*h/storeys,r===0&&j%4===0?warm:pane)
      }
      if(j>0)front(m,x-u*.5/windows,h*.505,v+.011,.037,h*.983,0x925032)
    }
    for(let j=1;j<storeys;j++)front(m,0,h*j/storeys,v+.014,u,.036,0x8e513b);
    for(let s of [-1,1])band(m,s*u*.5,h,s*u*(.5-1/windows),h*(1-1/storeys),v+.016,.033,0x8e513b);
    if(i%2===0){
       arch(m,0,0,v+.018,.359,.377,milk);
       arch(m,0,0,v+.024,.288,.349,0x784334);
       front(m,0,.14,v+.029,.017,.277,0xab7753);
       front(m,0,.258,v+.031,.271,.028,gold)
    }
  });
  tileRoof(m,w+.034,d,h,rise,roof,wall);
  front(m,0,h+rise*.334,d*.5+.067,.137,.125,pane);
  if(future){
     mass(m,0,h+rise-.022,0,.23,.048,d,0xacdac8,turf);
     for(let j=-2;j<=2;j++)b.tree(0,j*d*.197,.237,h+rise+.027,1);
     front(m,0,h-.052,d*.5+.028,w,.048,lemon)
  }else{
     mass(m,w*.227,h+.038,-.279*d,.157,rise*.724+.134,.161,0xa14b32);
  }
 },angle)
}
function allotments(b,x,z,w,d,kind=0){
 const {m,future}=b;
 b.at(x,z,()=>{
    floor(m,0,.001,0,w,d,0x9f7b46);
    const patch=[0xe7bd4e,0xe8a535,0xf3c84e,0x9aad36,0xe5b93d],salad=[0x649b32,0x8cb740,0xa0bd3b,0x619b2a,0x35935d];
    const n=Math.round(w/.173);
    for(let i=0;i<n;i++){
       const xx=((i+.5)/n-.5)*w;
       const h=.034+.042*b.r();
       const c=(future||kind?salad:patch)[i%5];
       mass(m,xx,0,0,w/n*.819,h,d-.106,c)
    }
    for(let s of [-1,1]){
      front(m,0,.083,d*.5*s,w,.035,0x875d42);
      for(let j=0;j<4;j++)front(m,w*(j/3-.5),.064,d*.5*s,.027,.137,0x704534)
    }
 },kind===2?quarter:0)
}
function millQuarter(b){
 const {m,fx,future}=b;
 b.at(-2.311,-2.364,()=>{
    floor(m,0,.003,0,3.404,3.433,green);
    floor(m,0,.01,1.202,.604,1.195,0xdaba89);
    m.cyl(0,.069,0,1.335,.095,0x8b8f83,14,1.306);
    m.cyl(0,.139,0,1.273,.066,0xe7cc9e,14);
    column(m,0,.568,0,.836,.834,0xae5230,12,.742);
    for(let j=0;j<4;j++)column(m,0,.289+.195*j,0,.841-j*.023,.027,0xe3aa64,12);
    m.cyl(0,.986,0,.956,.133,0x744536,12);
    m.cyl(0,1.053,0,.923,.059,concrete,12);
    column(m,0,1.877,0,.669,1.613,milk,12,.407);
    for(let y of [1.222,1.824,2.362,2.558])column(m,0,y,0,.702-(y-1.077)*.162,.051,0x80533f,12);
    m.cyl(0,2.712,0,.705,.195,0x396681,14,.647);
    m.cyl(0,3.031,0,.678,.491,0xac412b,14,.186);
    m.cyl(0,3.047,0,.453,.043,0xf83d27,14,.418);
    m.cyl(0,3.331,0,.222,.128,0x863729,14,.114);
    m.cyl(0,3.539,0,.039,.352,gold,6,.011);
    m.poly([[0,3.712,0],[.416,3.617,.018],[0,3.511,0]],future?lemon:scarlet);
    m.orbit(.748,j=>{
       if(j===0){
          arch(m,0,.17,.113,.409,.546,milk);
          arch(m,0,.17,.119,.331,.496,0x642f26);
          front(m,0,.406,.126,.025,.428,0xbd7040);
          for(let s of [-1,1])band(m,0,.18,s*.155,.504,.131,.026,copper);
          for(let i=0;i<3;i++)mass(m,0,.058*i,.565+.092*(2-i),.712,.064,.119,0xe8c593)
       }else{
          arch(m,0,.466,.085,.145,.265,pane);
          front(m,0,.621,.092,.149,.024,gold);
          front(m,0,1.519,-.12,.21,.287,0x835239);
          front(m,0,1.519,-.112,.141,.243,pane);
          front(m,0,1.55,-.107,.154,.023,milk);
          arch(m,0,1.986,-.193,.123,.219,j%3?pane:warm)
       }
       m.tube([0,.653,0],[0,.953,.192],.029,.029,0x7d5335,4,.785,false);
       front(m,0,1.172,.196,.039,.225,0x8b422e);
       m.tube([0,1.27,.19],[.468,1.27,.066],.017,.017,future?seaLight:0x703529,4,.785,false)
    },12);
    m.tube([0,2.332,.286],[0,2.332,.917],.166,.092,steel,8);
    A.mill(m);
    m.at(0,2.332,.926,0,1.26,()=>M.marker(m,fx,'rotor',0,0,0,1.236));
    for(let j of [-1,1])b.grove(j*1.419,-.719,.326,1.531,4,.527,.018)
 },.231);
 gabledHall(b,1.483,-3.057,1.453,1.817,1.147,-.034,0xbb4937);
 gabledHall(b,3.328,-3.223,1.329,1.63,.827,.021,0x375872);
 allotments(b,1.522,-1.191,1.527,1.076);
 allotments(b,3.275,-1.411,1.556,1.481,1);
 row(b,-3.612,2.331,3.273,4,.931,quarter,true,2);
 row(b,-1.653,3.426,1.768,2,1.12,0,true,2);
 allotments(b,-1.758,1.508,1.492,1.626,2);
 row(b,2.316,3.49,3.294,4,1.091,0,true,2);
 row(b,1.168,1.624,1.826,2,1.041,-quarter,false,2);
 b.at(3.078,1.668,()=>{
   floor(m,0,0,0,1.864,1.872,turf);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.tree((i-1)*.612,(j-1)*.609,.548+b.r()*.168,0,0,i===j?0xa9b62e:0x509b32);
 });
 for(let x of [-3.391,-1.075,1.005,3.067])b.tree(x,4.12,.549);
 b.bench(-1.591,.713);b.bench(.841,-1.963,quarter)
}
function factory(b,x,z,w,d,h,rot=0){
 const {m,future}=b;
 b.at(x,z,()=>{
   A.guild(m,w,d,h);
   const stucco=[0xac5134,0xb85c3b,0xbe6741,0xd98d52][Math.floor(4*b.form())];
   mass(m,0,0,0,w,h,d,stucco);
   surface(m,w,d,(u,v,i)=>{
     const n=Math.floor(u/.296),k=u/n;
     front(m,0,h*.231,v+.014,u,.042,concrete);
     for(let j=0;j<n;j++){
       const x=(j-(n-1)*.5)*k;
       arch(m,x,h*.325,v+.008,.658*k,.473*h,j%5===1&&!future?0xf58a33:0x285573,true);
       front(m,x,h*.517,v+.012,.651*k,.034,0xc9b094);
       front(m,x,h*.53,v+.018,.017,.406*h,0xb78963);
       front(m,x-k*.484,h*.484,v+.014,.032,.964*h,0x873728)
     }
     front(m,0,h*.89,v+.022,u,.048,gold);
     if(i%2===0){
       arch(m,0,0,v+.023,.639,.562,0x90442a);
       arch(m,0,0,v+.028,.516,.483,basalt);
       arch(m,0,.02,v+.031,.348,.337,future?seaLight:shine(0xfd7b24));
       arch(m,0,.02,v+.036,.212,.196,warm);
       for(let a=-2;a<=2;a++)front(m,.064*a,.144,v+.044,.021,.309,0x442827);
       floor(m,0,.567,v+.119,.679,.264,steel);
       front(m,0,.539,v+.25,.678,.052,copper);
       marque(m,0,h*.813,v+.033,.134,0x733b26);
       marque(m,0,h*.813,v+.038,.086,gold)
     }
   });
   const n=Math.max(2,Math.floor(w/.721));
   for(let i=0;i<n;i++){
     const l=i*w/n-w*.5,r=l+w/n;
     m.poly([[l,h,d*.5],[r,h+.301,d*.5],[r,h+.301,-d*.5],[l,h,-d*.5]],future?0x4ba6b9:0x48667a);
     m.poly([[r,h,d*.5],[r,h,-d*.5],[r,h+.303,-d*.5],[r,h+.303,d*.5]],future?seaLight:0x246486);
     for(let j of [-1,1])m.poly([[l,h,j*d*.5],[r,h,j*d*.5],[r,h+.3,j*d*.5]],stucco,[0,h-.1,0]);
     m.tube([r,h+.305,d*.5],[r,h+.305,-d*.5],.034,.034,concrete,4,.785,false);
     for(let j of [-1,1])band(m,l,h,r,h+.302,j*(d*.5+.012),.034,0x683e34)
   }
 },rot)
}
function chimney(b,x,z,h,r){
 const {m,fx,future}=b;
 b.at(x,z,()=>{
  mass(m,0,0,0,r*2.418,.445,r*2.464,0xb95c3e);
  m.cyl(0,h*.5,0,r,h,future?milk:0xab4530,10,r*.599);
  for(let j=0;j<6;j++){
    const t=.235+.132*j;
    column(m,0,h*t,0,r*(1.066-t*.409),.081,j>3?(future?seaLight:milk):0x7f452d,10)
  }
  m.cyl(0,h,0,r*.721,.104,0x74483b,10);
  m.cyl(0,h-.121,0,r*.642,.132,0xe68c47,10,r*.832);
  m.cyl(0,h+.051,0,r*.542,.031,future?seaLight:slate,10);
  if(!future)M.marker(m,fx,'smoke',0,h+.081,0,.878);
  else{
    m.cyl(0,h+.22,0,r*.408,.394,seaLight,7,.052);
    m.ring(0,h+.236,0,r*.991,.047,.046,0x26ac9b,12)
  }
 })
}
function guild(b){
 const {m,future}=b;
 factory(b,-2.406,-1.87,3.006,1.954,1.097);
 chimney(b,-3.397,-3.467,2.817,.275);
 chimney(b,-2.379,-3.56,3.781,.269);
 chimney(b,-1.319,-3.443,2.494,.229);
 factory(b,1.464,-2.741,2.412,1.511,1.225,-quarter);
 gabledHall(b,3.294,-2.803,1.44,2.419,1.076,0,0x3d6b71,0xe09251);
 for(let j=0;j<5;j++){
   const x=.977+.641*j;
   mass(m,x,sidewalkY,-.996,.412,.237,.403,j%2?0xc28045:0x925e3c);
   front(m,x,.182,-.781,.052,.232,0x724433);
   for(let s of [-1,1])band(m,x-s*.188,.068,x+s*.188,.268,-.78,.025,0xf1bc72)
 }
 row(b,3.437,2.476,3.138,4,1.125,quarter,true,2);
 row(b,1.558,3.443,1.812,2,1.129,0,true,2);
 b.plaza(1.603,1.594,1.603,1.748,false);
 b.grove(1.711,2.527,1.394,.265,4,.511);
 b.at(1.633,1.528,()=>{
   m.cyl(0,.091,0,.349,.188,steel,8);
   m.block(0,.291,0,.309,.297,.242,0x996644,.622,.309);
   mass(m,0,.426,0,.752,.139,.344,steel);
   for(let j=0;j<4;j++)m.cyl(.507,.114,.209*j-.262,.077,.219,0xe7802d,7)
 });
 factory(b,-2.618,1.446,2.725,1.389,.793);
 row(b,-2.419,3.43,3.181,3,1.091,0,false,2);
 b.grove(-.903,1.687,.124,1.981,5,.631);
 for(let i=0;i<4;i++)b.tree(.827+.838*i,4.137,.51);
 if(future)for(let i=0;i<4;i++)b.grove(-3.819+.916*i,-2.439,.585,.594,4,.406,1.418)
}
function stall(b,x,z,c,rot=0){
 const {m}=b;
 b.at(x,z,()=>{
    mass(m,0,0,0,.603,.168,.289,0xb67d47,0xd7934d);
    for(let i=0;i<3;i++){
      const x=(i-1)*.191;
      m.block(x,.19,0,.156,.063,.168,[0xbf4532,0x86b025,0xe99a29][i],.091,.117);
      front(m,x,.159,.151,.151,.044,0xffdb90)
    }
    for(let s of [-1,1])front(m,.297*s,.241,-.113,.029,.478,0x8b4e30);
    for(let j=0;j<5;j++){
       const u=.144*(j-2),color=j%2?milk:c;
       m.poly([[u-.073,.387,.283],[u+.073,.387,.283],[u+.073,.523,-.127],[u-.073,.523,-.127]],color);
       m.poly([[u-.073,.523,-.127],[u+.073,.523,-.127],[u+.073,.376,-.332],[u-.073,.376,-.332]],color);
       front(m,u,.351,.283,.147,.071,color);
       m.poly([[u-.069,.316,.283],[u,.267,.283],[u+.069,.316,.283]],color)
    }
    local(m,-.166,.005,.378,0x34495a)
 },rot)
}
function bazaar(b){
 const {m,fx,future}=b;
 b.at(-2.379,-2.376,()=>{
   A.market(m,future);
   const dome=future?0x39bcb7:0x138989;
   mass(m,0,0,0,2.963,.128,2.936,milk);
   mass(m,0,.126,0,2.574,1.011,2.571,0xedba73);
   surface(m,2.571,2.571,(w,d,k)=>{
    for(let j=-2;j<=2;j++){
      const x=j*.47;
      arch(m,x,.141,d+.006,.396,.873,milk,true);
      arch(m,x,.141,d+.011,.321,.812,j%2?pane:0x24596b,true);
      mass(m,x-.21,.124,d,.063,.809,.123,milk);
      front(m,x,.247,d+.019,.241,.214,0xb16a3b);
      front(m,x,.572,d+.018,.024,.332,gold);
      front(m,x,.538,d+.019,.31,.023,gold);
      marque(m,x,.768,d+.025,.064,warm)
    }
    front(m,0,1.061,d+.014,w,.079,dome);
    front(m,0,1.136,d+.133,w,.022,gold);
    for(let i=0;i<3;i++)mass(m,0,.041*i,1.51+.079*(2-i),.541,.044,.101,0xe8c593)
   });
   mass(m,0,1.107,0,2.814,.152,2.816,milk);
   m.cyl(0,1.393,0,1.11,.341,0xe78f46,16);
   m.cyl(0,1.568,0,1.124,.078,gold,16);
   m.orbit(1.097,()=>front(m,0,1.379,0,.188,.184,pane),16);
   let r=1.088,y=1.598;
   for(let j=0;j<6;j++){
      const p=(j+1)*quarter/6,nr=1.088*cos(p),ny=1.598+sin(p)*1.016;
      column(m,0,(ny+y)*.5,0,r,ny-y,tint(dome,.9+.029*j),16,nr<.00001?0:nr);
      r=nr;y=ny
   }
   for(let i=0;i<8;i++){
      const a=i*tau/8;
      let prev=[1.091*sin(a),1.581,1.091*cos(a)];
      for(let j=1;j<=5;j++){
         const p=j*quarter/5,r=1.099*cos(p),v=[sin(a)*r,1.604+sin(p)*1.029,cos(a)*r];
         m.tube(prev,v,.025,.025,gold,3,.785,false);prev=v
      }
   }
   m.cyl(0,2.711,0,.063,.307,gold,7,.014);
   m.cyl(0,2.85,0,.106,.102,warm,7,.027);
   M.marker(m,fx,'beacon',0,2.89,0,.124);
   for(let i of [-1,1])for(let j of [-1,1]){
      const x=i*1.223,z=j*1.223;
      m.cyl(x,.858,z,.189,1.714,0xf3dca0,8);
      column(m,x,1.346,z,.203,.104,dome,8);
      m.cyl(x,1.616,z,.247,.119,gold,8);
      m.cyl(x,1.871,z,.247,.406,dome,8,.012);
      m.cyl(x,2.098,z,.047,.137,gold,5,.009)
   }
 });
 row(b,2.404,-3.594,3.192,4,.899,0,true,3);
 row(b,3.533,-1.865,2.036,2,1.053,quarter,false,2);
 gabledHall(b,1.706,-1.844,1.633,1.723,1.045,0,0x2d8c86);
 row(b,-3.65,2.338,3.176,4,.804,-quarter,true,3);
 row(b,-1.849,3.479,2.141,2,1.023,0,true,2);
 b.plaza(-1.917,1.817,1.873,1.994,true);
 b.at(2.339,2.334,()=>{
    floor(m,0,.001,0,3.573,3.597,0xe4ca94);
    for(let i=-4;i<=4;i++){
      floor(m,0,.005,i*.399,3.582,.014,0xb99672);
      floor(m,i*.399,.006,0,.016,3.586,0xb99672)
    }
 });
 const cloth=[scarlet,0x13798a,sun,0xe44864,0x478052];
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    stall(b,1.106+i*.812,1.052+j*1.152,cloth[(i+j*2)%cloth.length],j===1?half:0)
 }
 for(let k of [-3.708,-1.242,1.283,3.821])b.tree(k,4.11,.55);
 for(let i=0;i<3;i++)b.tree(.692,-.941-.973*i,.527)
}
function bastion(b,x,z,h,r,roof){
 const {m,future}=b;
 b.at(x,z,()=>{
    column(m,0,h*.5,0,r,h,0xd8c49d,10,r*.931);
    m.cyl(0,h-.109,0,r*.981,.19,0xa68d72,10,r*1.124);
    column(m,0,h+.086,0,r*1.131,.235,0xead7b4,10);
    m.cyl(0,h+.229,0,r*1.279,.107,roof,10,r*1.186);
    column(m,0,h+.225+r*1.106,0,r*1.215,2.282*r,roof,10,.018);
    column(m,0,h+.27+r*2.298,0,.037,.208,gold,5,.012);
    column(m,0,h*.448,0,r*1.004,.061,milk,10);
    m.orbit(r*.973,j=>{
      arch(m,0,h*.687-.109,0,.073,.226,j%3?basalt:warm,true);
      front(m,0,h+.104,r*.164,.089,.132,slate);
      if(future)front(m,0,h-.05,r*.154,.213,.04,seaLight)
    },5)
 })
}
function pennant(m,x,y,z,w,h,c){
 const a=x-w*.5,b=x+w*.5;
 m.poly([[a,y,z],[x,y-h*.163,z],[b,y,z],[b,y+h,z],[a,y+h,z]],c);
 front(m,x,y+h,z+.006,1.289*w,.037,gold);
 marque(m,x,y+h*.611,z+.012,.327*w,warm);
 marque(m,x,y+h*.611,z+.016,.153*w,c)
}
function citadel(b){
 const {m,fx,future}=b;
 const roof=future?0x14897d:0x27517d,wall=0xe7d1a7;
 for(let a of [0,quarter,half,quarter*3])m.at(0,sidewalkY,0,a,1,()=>{
   A.gate(m,roof,future);
   for(let s of [-1,1]){
      const h=.824;
      mass(m,2.468*s,0,3.964,3.062,h,.198,0xb1a397,0xe1cead);
      mass(m,2.468*s,h-.072,3.965,3.117,.078,.294,0xd8bc8f);
      for(let j=0;j<10;j++){
         const x=(1.184+j*.289)*s;
         front(m,x,.905,4.079,.161,.177,wall);
         front(m,x,.91,3.861,.163,.172,wall);
         floor(m,x,.999,3.967,.162,.222,wall);
         if(j%2)front(m,x,.621,4.069,.057,.127,slate)
      }
      // Each gateway faces the through road, with an unobstructed center span.
      mass(m,s*.752,0,3.963,.57,1.219,.589,wall);
      m.block(s*.752,1.519,3.963,.696,.622,.708,roof,.022,.019);
      arch(m,s*.751,.726,4.265,.111,.277,slate,true);
      pennant(m,s*.751,.448,3.651,.164,.504,scarlet);
      front(m,s*.751,1.111,4.273,.575,.054,0xb29676);
      front(m,s*.751,1.111,3.656,.575,.054,0xb29676);
      // Two stone haunches above the street leave a full-height opening.
      for(const z of [3.779,4.142]){
         m.poly([[s*.476,.589,z],[s*.476,1.05,z],[s*.026,1.05,z],[s*.316,.875,z]],wall,[0,1,3.96]);
         band(m,s*.458,.599,s*.308,.879,z+(z>4?.01:-.01),.038,milk);
         band(m,s*.308,.879,0,1.047,z+(z>4?.01:-.01),.038,milk)
      }
   }
   for(let j=-2;j<=2;j++)front(m,j*.121,.997,3.951,.031,.29-.095*Math.abs(j),0x774a34);
   mass(m,0,1.03,3.959,1.164,.191,.353,wall);
   front(m,0,1.116,4.149,.192,.264,scarlet);
   marque(m,0,1.114,4.155,.083,warm)
 });
 for(let s of [-1,1])for(let k of [-1,1])bastion(b,s*3.911,k*3.901,1.461,.361,roof);
 b.at(-2.133,-2.166,()=>{
   mass(m,0,.001,0,2.526,.326,2.469,0xb0937c,wall);
   mass(m,0,.324,0,1.889,2.166,1.866,wall);
   surface(m,1.894,1.868,(w,d,i)=>{
     for(let y of [.928,1.381,1.943])for(let j of [-1,0,1]){
       if(y===.928&&j===0)continue;
       arch(m,j*.385,y-.164,d+.008,.213,.382,milk,true);
       arch(m,j*.385,y-.146,d+.016,.133,.297,j===1?warm:pane,true);
       front(m,j*.385,y-.165,d+.026,.23,.042,0xb38d68)
     }
     for(let j of [-1,1])pennant(m,.563*j,1.064,d+.061,.153,1.051,j>0?0x295396:scarlet);
     front(m,0,2.287,d+.032,1.829,.097,0x9d876e);
     front(m,0,1.659,d+.031,1.616,.047,0xc3ab8e);
     arch(m,0,.326,d+.028,.547,.737,0xb19977,true);
     arch(m,0,.326,d+.038,.437,.672,milk,true);
     arch(m,0,.326,d+.044,.367,.563,0x643e2a,true);
     front(m,0,.514,d+.048,.017,.368,copper);
     for(let y of [.433,.703])front(m,0,y,d+.05,.392,.031,gold)
   });
   for(let i=0;i<5;i++)mass(m,0,.064*i,1.632-.083*i,.642,.069,.091,0xe0c095);
   m.block(0,2.723,0,2.106,.557,2.09,roof,1.26,1.222);
   mass(m,0,2.98,0,1.26,.693,1.222,milk);
   surface(m,1.26,1.222,(w,d)=>{
      for(let i of [-1,1])arch(m,i*.287,3.141,d+.009,.147,.385,pane,true);
      pennant(m,0,3.138,d+.014,.198,.441,scarlet)
   })
   m.block(0,4.116,0,1.482,.923,1.381,roof,.124,.511);
   m.cyl(0,4.756,0,.024,.624,gold,6,.019);
   m.poly([[0,5.063,0],[.684,4.938,0],[0,4.796,0]],future?seaLight:scarlet);
   M.marker(m,fx,'beacon',0,4.589,0,.119)
 });
 for(let i of [-1,1])for(let j of [-1,1])bastion(b,-2.133+.967*i,-2.166+.927*j,j===1?2.199:2.746,.339,roof);
 gabledHall(b,2.195,-2.664,2.321,1.524,1.406,0,roof,wall);
 b.grove(2.564,-1.143,1.599,.332,5,.662);
 gabledHall(b,-2.136,2.204,1.709,2.207,.768,quarter,0x993827,wall);
 b.plaza(2.099,2.155,2.375,2.294,true);
 for(let i=0;i<4;i++)b.tree(1.06+i*.66,3.598,.545,sidewalkY,1);
 for(let i=0;i<3;i++)b.tree(-.773,1.047+i*.78,.519,sidewalkY,1);
}
function railcar(b,x,z,nose=false,reverse=false,colour=scarlet){
 const {m,future}=b;
 b.at(x,z,()=>{
   const c=future?0x188898:colour;
   mass(m,0,.044,0,.932,.071,.177,steel);
   mass(m,0,.104,0,.971,.073,.221,c);
   const shift=nose?-.088:0,w=nose?.731:.942;
   m.block(shift,.249,0,.961,.187,.222,milk,w,.197,nose?-.114:0);
   for(let s of [-1,1]){
      front(m,shift,.253,.115*s,w*.921,.089,slate);
      for(let i=-2;i<=2;i++)front(m,shift+w*.189*i,.253,.118*s,.012,.089,milk);
      front(m,shift,.172,.121*s,w,.022,0xf6c63c);
      if(nose)m.poly([[.279,.344,.089*s],[.488,.174,.106*s],[.391,.174,.11*s],[.241,.344,.099*s]],0x105475,[0,0,0])
   }
   if(nose){
     m.poly([[.246,.349,.101],[.486,.171,.115],[.486,.171,-.115],[.246,.349,-.101]],pane);
     m.box(.483,.143,0,.009,.036,.178,lemon)
   }
   floor(m,nose?-.128:0,.346,0,nose?.714:.939,.187,c);
   floor(m,-.11,.355,0,.411,.149,0x9da9af)
 },reverse?half:0)
}
function stationCanopy(b,x,z,w,r,h){
 const {m,future}=b;
 b.at(x,z,()=>{
   const n=12;
   const pt=(j,u,R=r)=>[u,h+R*.632*sin(j*half/n),R*cos(j*half/n)];
   for(let j=0;j<n;j++){
      const c=j%3===0?0x4992ba:0x58adc3;
      m.poly([pt(j,-w*.5),pt(j,w*.5),pt(j+1,w*.5),pt(j+1,-w*.5)],c,[0,0,0]);
      for(let i=0;i<6;i++){
        const u=(i/5-.5)*w;
        m.poly([pt(j,u-.024,r+.016),pt(j,u+.024,r+.016),pt(j+1,u+.024,r+.016),pt(j+1,u-.024,r+.016)],milk,[0,0,0]);
        if(i===0||i===5)m.poly([pt(j,u,r+.017),pt(j+1,u,r+.017),pt(j+1,u,r-.047),pt(j,u,r-.047)],milk,[0,0,0])
      }
   }
   mass(m,0,h+r*.626,0,w+.125,.061,.207,future?seaLight:porcelain);
   for(let s of [-1,1]){
     mass(m,0,h-.104,s*r,w+.071,.108,.123,teal);
     for(let i=0;i<5;i++){
       const x=(i-2)*w*.245;
       mass(m,x,.086,s*r,.06,h-.077,.063,concrete);
       for(let j of [-1,1])band(m,x,h-.244,x+.148*j,h-.101,s*r,.027,porcelain)
     }
     front(m,0,h-.088,s*(r+.065),w*.713,.041,warm)
   }
 })
}
function metro(b){
 const {m,future}=b;
 const line=-2.12;
 // Slots under the western sheds and eastern offices take the rails
 // out of sight. The level crossing between platforms stays clear.
 floor(m,0,.056,line,7.716,.793,0x594f50);
 for(let i=0;i<46;i++)floor(m,(i-22.5)*.164,.06,line,.065,.794,0x805b47);
 for(let s of [-1,1]){
    for(let k of [-1,1])floor(m,0,.072,line+s*.18+k*.069,7.78,.031,0xadbabc);
    for(let side of [-1,1]){
       mass(m,side*2.114,.051,line+s*.611,3.056,.119,.441,concrete);
       floor(m,side*2.114,.178,line+s*.457,3.047,.043,sun);
       for(let j=0;j<6;j++)local(m,side*(.811+2.191*b.r()),.179,line+s*.595,b.pick(varnish));
    }
    b.at(s*3.769,line,()=>{
      mass(m,0,.005,0,.629,.528,1.743,slate);
      for(let j of [-1,1])mass(m,0,0,j*.535,.739,.668,.279,concrete);
      mass(m,0,.517,0,.787,.157,1.698,porcelain);
      mass(m,0,.668,0,.646,.133,1.493,0x7d9a9b);
      m.box(.313,.276,0,.054,.349,.755,0x142b43)
    },s>0?half:0);
    for(let j of [-1,1]){
       const x=s*.412,z=line+j*.643;
       m.cyl(x,.209,z,.017,.397,steel,5);
       front(m,x,.344,z+.024,.1,.139,j===s?scarlet:lemon)
    }
 }
 railcar(b,-2.987,line+.165,false,false);
 railcar(b,-1.994,line+.165,false,false);
 railcar(b,-1.001,line+.165,true,false);
 railcar(b,1.092,line-.166,true,true,0x2370b1);
 railcar(b,2.091,line-.166,false,true,0x2370b1);
 railcar(b,3.081,line-.166,false,true,0x2370b1);
 stationCanopy(b,1.998,line,2.661,.793,.664);
 office(b,2.342,-3.567,2.439,.895,3.809,3);
 block(b,-2.672,-3.543,2.611,.914,6,1);
 b.at(-2.532,-3.019,()=>{
   mass(m,0,.451,0,2.526,.085,.358,milk);
   for(let j=-2;j<=2;j++)mass(m,j*.599,0,.114,.039,.475,.038,steel)
 });
 b.parking(2.275,-.83,12,.401);
 b.grove(-2.183,-.841,2.667,.249,5,.433);
 b.at(-2.414,2.444,()=>{
   mass(m,0,0,0,3.212,.112,2.709,concrete);
   mass(m,0,.109,0,2.943,1.213,2.093,0xe0dccd);
   curtain(b,2.978,2.117,.332,.941,4,[0x286588,0x214970,0x4b8fa0,0x225074],0xdee1d9,1);
   surface(m,2.978,2.117,(w,d,k)=>{
      m.at(0,.079,0,0,1,()=>lobby(m,w-.104,d+.012,.245,scarlet,warm));
      front(m,0,.356,d+.026,w,.079,scarlet);
      for(let s of [-1,1])front(m,s*w*.413,.729,d+.027,.067,1.169,concrete);
      if(k!==0){
        floor(m,0,.341,d+.088,w*.764,.186,porcelain);
        front(m,0,.324,d+.181,w*.764,.048,scarlet)
      }
      const z=d+(k===0?.41:.187);
      disk(m,0,.359,z,.146,milk,12);
      disk(m,0,.359,z+.004,.111,scarlet,12);
      for(let s of [-1,1])band(m,.062*s,.33,0,.428,z+.01,.029,milk);
      front(m,0,.367,z+.016,.164,.023,milk)
   });
   mass(m,0,1.296,0,3.209,.103,2.304,porcelain);
   b.roof(3.159,2.217,1.399,1);
   mass(m,0,.324,1.171,2.427,.092,.571,0xda4c2e);
   for(let j of [-1,1])mass(m,j*1.07,.086,1.414,.056,.247,.064,porcelain)
 });
 b.at(-1.422,2.079,()=>{
   mass(m,0,1.399,0,.624,1.152,.59,0x39586e);
   mass(m,0,2.528,0,.791,.111,.731,milk);
   for(let j=0;j<4;j++)m.at(0,0,0,quarter*j,1,()=>{
      dial(m,2.143,.335,.271,warm);
      for(let i=-2;i<=2;i++)front(m,i*.102,1.681,.322,.045,.306,i===0?scarlet:porcelain)
   });
   mass(m,0,2.638,0,.525,.145,.518,steel);
   mass(m,0,2.776,0,.401,.063,.401,scarlet);
   m.cyl(0,2.945,0,.023,.641,steel,6)
 });
 office(b,3.305,1.994,1.441,2.501,2.518,2);
 b.plaza(1.582,1.839,1.674,2.229);
 b.grove(1.566,3.188,1.32,.006,4,.504);
 b.parking(2.274,3.788,15,.421);
 b.bench(-3.753,1.072);b.bench(-1.37,1.046)
}
function stepped(b,x,z,levels,height,w,d,angle=0){
 const {m,future}=b;
 b.at(x,z,()=>{
   const dz=d*.327/levels,dx=w*.283/levels;
   const cut=height/levels;
   for(let j=0;j<levels;j++){
      const a=w-j*dx,r=d-j*dz,ox=-dx*j*.497,oz=-dz*j*.496;
      m.at(ox,cut*j,oz,0,1,()=>{
        const glass=j%2?[0x21889e,0x1b657d,0x3494af,0x356989]:[0x1f6b85,0x255574,0x218fa0,0x0c6f8d];
        curtain(b,a-.229,r-.224,0,cut-.061,Math.max(1,Math.round(cut/.259)),glass,steel,2);
        if(!j)surface(m,a-.229,r-.224,(W,Z)=>{
           lobby(m,W*.572,Z+.033,.279,teal,future?seaLight:warm);
           front(m,0,.283,Z+.051,W*.618,.049,milk);
           for(let k of [-1,1])front(m,k*W*.296,.141,Z+.046,.053,.28,milk)
        });
        A.terrace(m,0,0,a,r,cut,j);
        const rr=corners(a+.04,r+.042,.191);
        rim(m,rr,cut-.101,.111,porcelain,turf);
        for(let s of [-1,1]){
          const lx=s*(a*.441-.049);
          mass(m,lx,0,-r*.32,.089,cut,.186,milk);
          front(m,s*(a*.5-.204),cut+.067,r*.5-.026,.041,.16,slate)
        }
        front(m,0,cut-.072,r*.5+.024,a-.439,.033,future?seaLight:0x84d2ad);
        front(m,0,cut+.132,r*.5-.024,a-.375,.024,porcelain);
        front(m,0,cut+.058,r*.5-.021,a-.372,.018,steel);
        for(let k=-2;k<=2;k++)front(m,k*a*.143,cut+.069,r*.5-.023,.019,.132,steel);
        for(let k=0;k<5;k++){
          const u=(k-2)*a*.192;
          b.tree(u,r*.5-.135,k%2?.243:.384,cut+.01,k%2);
          if((j+k)%3===1){
             const z=r*.5+.028;
             front(m,u,cut-.018,z,.243,.111,0x499042);
             for(let i=-1;i<=1;i++){
               const x=u+i*.068;
               m.poly([[x-.051,cut-.039,z+.006],[x+.034,cut-.193+.051*i,z+.006],[x+.038,cut-.039,z+.006]],i===1?0x5d9439:green)
             }
          }
        }
        b.tree(a*.5-.115,-r*.206,.397,cut+.014,1);
        b.tree(a*.5-.115,r*.059,.361,cut+.014);
        if(j===levels-1){
          mass(m,-a*.138,cut+.017,-r*.145,a*.352,.247,r*.263,teal,concrete);
          for(let q=0;q<3;q++)b.tree(-a*.376+q*.351,-r*.392,.352+b.r()*.22,cut+.032,q%2)
        }
      })
   }
 },angle)
}
function terraces(b){
 const {m,future}=b;
 stepped(b,-2.311,-2.319,6,4.112,3.056,3.027);
 stepped(b,2.158,-2.408,4,2.739,2.578,2.96,quarter);
 b.grove(3.842,-2.282,.321,2.811,7,.49);
 b.tree(.746,-1.143,.656);b.tree(-1.041,-.618,.457);
 b.at(-2.356,2.415,()=>{
   floor(m,0,0,0,3.655,3.651,0x91c24f);
   for(let j=0;j<2;j++){
     const r=1.058-.059*j,c=j?water:0xf1d3a1;
     m.cyl(-.221,.018+.033*j,.128,r,.025,c,17);
     m.cyl(.503,.017+.033*j,-.375,r*.677,.025,c,14);
   }
   for(let i=0;i<15;i++){
     const z=(i-7)*.211,y=.083+.226*(1-((i-7)/7)**2);
     floor(m,.021,y,z,.483,.202,i%2?0xc07e43:0x915d3c);
     if(i%2===0)for(const s of [-1,1])m.cyl(.201*s,y+.066,z,.017,.147,0x6b4234,4)
   }
   for(let i=0;i<18;i++){
      const a=tau*i/18,r=1.462+.151*sin(5*a);
      if(Math.abs(sin(a))<.23)continue;
      b.tree(r*sin(a),r*cos(a),.449+.457*b.r(),.012,i%3===0?1:0,i%4?null:0xe88954)
   }
   local(m,.023,.31,.119,scarlet);
   if(future)for(let j=0;j<9;j++){
      const a=tau*j/9;
      floor(m,.838*sin(a),.076,.838*cos(a),.084,.091,lemon)
   }
 });
 block(b,2.974,1.419,2.146,1.247,5,5);
 block(b,3.282,3.169,1.332,1.616,4,0);
 b.plaza(1.552,3.171,1.747,1.623,true);
 b.grove(1.127,1.52,.516,1.348,7,.735);
 b.tree(2.123,4.052,.663);
 b.bench(.981,2.017);b.bench(-1.063,3.803)
}
function arcBuilding(b,x,z,r,h,glass=0x178398,tier=3){
 const {m,future}=b;
 b.at(x,z,()=>{
   const n=12,k=(h-.32)/tier;
   m.cyl(0,.037,0,r*1.062,.068,porcelain,n,r*.973);
   column(m,0,.201,0,r*.899,.271,slate,n,r*.937);
   m.orbit(r*.914,()=>{
     front(m,0,.198,0,.44*r,.221,0x4485a9);
     front(m,0,.203,.008,.021,.23,concrete);
     front(m,0,.309,.013,.449*r,.028,seaLight)
   },12,tau/24);
   for(let i=0;i<tier;i++){
     const u=.31+k*i,r0=r*(.967+.052*sin(i*1.33));
     column(m,0,u+k*.5,0,r0,k,tint(glass,.874+.057*i),n,r0*.947);
     m.cyl(0,u+k-.063,0,r0*1.041,.141,milk,n,r0*.981);
     column(m,0,u+k*.438,0,r0*.987,.04,future?seaLight:0x81d8db,n);
     m.orbit(r0*.971,j=>{
        front(m,0,u+k*.39,.009,.019,k*.696,0x569ab3);
        if((j+i)%3===0)front(m,.11*r0,u+k*.588,.014,.186*r0,.13*k,j%2?warm:tint(glass,1.68))
     },12,tau/24)
   }
   for(let j=0;j<6;j++){
      const a=j*tau/6;
      m.tube([.929*r*sin(a),.061,.929*r*cos(a)],[1.018*r*sin(a),h,1.018*r*cos(a)],.054,.036,porcelain,5,.785,false)
   }
   m.cyl(0,h+.017,0,.877*r,.028,green,n);
   m.cyl(0,h+.095,0,.433*r,.143,steel,n,r*.389);
   m.cyl(0,h+.172,0,.404*r,.012,seaLight,n);
   for(let i=0;i<(future?8:4);i++){
      const a=i*tau/(future?8:4);
      b.tree(.628*r*sin(a),.628*r*cos(a),.314+.081*b.r(),h+.03)
   }
 })
}
function collector(b,x,z,s,angle=0){
 const {m,future}=b;
 b.at(x,z,()=>{
   mass(m,0,0,0,.166,.249,.133,0x354864);
   m.at(0,.264,0,0,s,()=>{
      mass(m,0,0,0,.826,.047,.649,porcelain,concrete);
      floor(m,0,.051,0,.795,.62,future?0x007e9c:0x1156a6);
      for(let j=-1;j<=1;j++)floor(m,j*.194,.057,0,.012,.614,0x87c5e3);
      for(let j of [-1,1])floor(m,0,.058,.097*j,.787,.011,0x8ed1e1);
      for(let j of [-1,1])floor(m,.395*j,.061,0,.019,.624,milk)
   },0,.385)
 },angle)
}
function helio(b){
 const {m,fx,future}=b;
 b.at(-2.373,-2.42,()=>{
   m.cyl(0,.123,0,1.711,.227,milk,16,1.568);
   m.cyl(0,.264,0,1.508,.178,0x195875,16,1.366);
   m.cyl(0,.37,0,1.377,.081,seaLight,16);
   m.cyl(0,.503,0,1.221,.191,porcelain,16,1.062);
   column(m,0,1.609,0,.884,2.114,0x147486,12,.309);
   m.cyl(0,2.813,0,.309,.456,0x165680,12,.812);
   for(let j=0;j<8;j++){
      const r=.893-.0671*j,h=.631+.251*j;
      column(m,0,h,0,r,.065,j%3===0?gold:0x63cacc,12,r*.96)
   }
   m.cyl(0,3.086,0,.996,.227,milk,16,.866);
   m.cyl(0,3.211,0,.774,.095,0xf6a527,16);
   m.orbit(1.53,()=>{
      front(m,0,.249,0,.408,.239,slate);
      front(m,0,.225,.012,.331,.184,0x258eac);
      front(m,0,.223,.016,.026,.204,porcelain);
      front(m,0,.333,.019,.339,.026,warm)
   },6,quarter/3);
   // Radial buttresses cradle the suspended core.
   m.orbit(.883,(i,a)=>{
      m.block(0,1.005,.152,.326,1.437,.547,porcelain,.174,.245,0,-.362);
      m.block(0,2.348,-.184,.173,1.335,.261,milk,.253,.347,0,.283);
      m.block(0,3.648,.101,.256,1.281,.314,porcelain,.147,.169,0,.046);
      m.block(0,4.556,.147,.148,.563,.174,0xe7ad43,.039,.043,0,-.299);
      front(m,0,.512,.569,.211,.239,future?seaLight:0xffc32c);
      m.tube([0,.577,.481],[0,1.732,-.071],.047,.027,teal,4,.785,false);
      m.tube([0,1.732,-.071],[0,3.005,.286],.027,.038,0xe7a435,4,.785,false);
      column(m,0,3.702,.268,.032,.827,warm,5);
   },6,.025);
   // Layered latitudes turn the collector into a faceted, luminous sun.
   const light=[0xf68026,0xff9629,0xffac2d,0xffc438,0xffd54e,0xffe774,0xfff29a,0xfffbc1];
   for(let j=0;j<8;j++){
      const a=(j-4)*half/8,d=(j-3)*half/8;
      const h=.685*(sin(d)-sin(a));
      column(m,0,3.989+.685*sin(a)+h*.5,0,j?.673*cos(a):0,h,shine(light[j]),16,j===7?0:.673*cos(d))
   }
   m.at(0,3.989,0,.556,1,()=>{
      m.ring(0,0,0,.771,.071,.061,milk,24);
   },-.576,.693);
   m.at(0,3.99,0,-.814,1,()=>m.ring(0,0,0,.769,.073,.05,shine(0xfff8bd),24),-.557,-.847);
   M.marker(m,fx,'sun',0,4.001,0,1.147)
 });
 arcBuilding(b,2.987,-2.962,1.046,2.21,0x315797);
 arcBuilding(b,1.408,-1.543,.701,1.326);
 for(let j=0;j<3;j++)collector(b,1.091,-3.791+j*.672,.848);
 for(let j=0;j<3;j++)collector(b,2.371+j*.686,-1.124,.757);
 b.at(-2.352,2.341,()=>{
   floor(m,0,0,0,3.59,3.641,turf);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     collector(b,(i-1.5)*.877,(j-1.5)*.881,.896,-.072)
   }
 });
 block(b,2.379,1.444,3.194,1.185,3,3);
 b.at(2.361,3.198,()=>{
   floor(m,0,0,0,3.474,1.956,0x799789);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++)collector(b,(i-1)*1.067,(j-.5)*.907,1.021,.046)
 });
 for(let i=0;i<6;i++)b.tree(-3.715+i*.564,.431,.38,sidewalkY,1);
 if(future)for(let i=0;i<6;i++)b.tree(.749+i*.544,-4.087,.505)
}
function shuttle(b,x,z,y,a=0,s=1){
 const {m}=b;
 m.at(x,y,z,a,s,()=>{
   m.block(0,.157,0,.341,.268,1.184,porcelain,.314,.835,0,-.106);
   m.block(0,.309,-.048,.281,.122,.61,0x296789,.213,.298,0,-.087);
   for(let j of [-1,1]){
     m.block(.522*j,.145,-.023,.823,.077,.268,milk,.77,.183,-.018*j,-.083);
     m.block(.254*j,.183,-.431,.164,.361,.231,0xe75131,.055,.147,.071*j,-.134);
     m.cyl(.869*j,.138,-.164,.183,.091,slate,12);
     pad(m,.869*j,.188,-.164,.129,seaLight,12);
     pad(m,.869*j,.197,-.164,.079,pane,10);
     for(let k=0;k<4;k++)front(m,.166*j,.22,.284-.19*k,.045,.049,steel);
     front(m,.161*j,.135,.402,.047,.059,warm)
   }
   m.box(0,.138,-.586,.149,.107,.041,seaLight)
 })
}
function aeroport(b){
 const {m,fx,future}=b;
 const az=-2.339,deck=1.592;
 for(const sign of [-1,1]){
    b.at(az,sign*2.272,()=>{
      m.cyl(0,.213,0,1.301,.387,0x1b7095,12,1.268);
      m.cyl(0,.514,0,1.328,.221,porcelain,12,.766);
      m.cyl(0,.886,0,.624,.684,pane,10,.539);
      m.cyl(0,1.346,0,.823,.376,0x759bb1,12,1.668);
      for(let j=0;j<4;j++)m.at(0,0,0,j*quarter,1,()=>{
        m.block(0,1.042,.644,.252,.983,.266,milk,.168,.297,0,.572);
        lobby(m,.548,1.303,.301,slate,seaLight)
      });
      for(let k=0;k<4;k++){
        const angle=tau*k/4;
        b.tree(1.43*sin(angle),1.43*cos(angle),.514,.001,1)
      }
    })
 }
 b.at(az,0,()=>{
   rim(m,corners(3.671,8.142,.809),deck-.148,.167,0x276f91,0x536579);
   rim(m,corners(3.692,8.167,.825),deck-.066,.032,seaLight,steel);
   for(let sign of [-1,1]){
     const z=sign*2.184;
     floor(m,0,deck+.024,z,2.867,2.943,0x3c526b);
     pad(m,0,deck+.032,z,1.314,milk,32);
     pad(m,0,deck+.044,z,1.226,0x24415d,32);
     pad(m,0,deck+.054,z,1.091,sun,32);
     pad(m,0,deck+.061,z,1.031,0x355575,32);
     for(let i of [-1,1])floor(m,.314*i,deck+.071,z,.166,1.131,milk);
     floor(m,0,deck+.072,z,.641,.151,milk);
     for(let k=0;k<19;k++)floor(m,sign*1.689,deck+.044,(k-9)*.367,.065,.156,k%3===0?warm:seaLight);
     for(let k=-3;k<=3;k++)floor(m,k*.329,deck+.064,sign*.319,.181,.046,sun)
   }
   shuttle(b,0,2.177,deck+.105,.402,1.01);
   M.marker(m,fx,'airlift',0,deck+.079,-2.184,1.27);
   for(const s of [-1,1]){
      for(let i=-2;i<=2;i++){
         const z=-2.184+i*.743;
         m.box(s*1.526,deck+.084,z,.071,.093,.137,slate);
         m.box(s*1.526,deck+.142,z,.057,.029,.119,i%2?warm:seaLight)
      }
      for(let k=0;k<4;k++){
         const x=s*(.681+.177*k);
         floor(m,x,deck+.058,-.507,.084,.247,milk)
      }
   }
   for(let k=-3;k<=3;k++)local(m,k*.329,deck+.056,.039,k%2?milk:sun)
 });
 // Glass concourse from the central landing deck to its ground elevators.
 b.at(.086,-1.503,()=>{
    mass(m,0,1.411,0,1.474,.371,.406,0x1186ab);
    mass(m,0,1.781,0,1.489,.07,.493,porcelain);
    mass(m,0,1.422,0,1.496,.07,.485,porcelain);
    for(let j=-3;j<=3;j++)front(m,j*.204,1.633,.212,.027,.289,concrete)
 });
 b.at(1.091,-1.563,()=>{
    rim(m,corners(.798,.875,.103),0,1.923,0x145878,porcelain);
    for(let j=0;j<5;j++)rim(m,corners(.846,.899,.098),.323*j+.107,.041,j===4?seaLight:porcelain);
    rim(m,corners(.909,1.022,.153),1.879,.115,milk);
    floor(m,0,2.005,0,.598,.649,0x3e7c8e);
    for(let j of [-1,1])mass(m,j*.308,0,.451,.064,1.881,.069,milk);
    lobby(m,.517,.464,.306,teal,seaLight)
 });
 b.at(2.568,-2.707,()=>{
   m.cyl(0,.116,0,1.377,.192,slate,12,1.268);
   m.cyl(0,.417,0,1.163,.472,porcelain,12,.678);
   m.cyl(0,1.995,0,.566,2.759,0x0c5578,12,.331);
   for(let j=0;j<4;j++)m.at(0,0,0,j*quarter+.275,1,()=>{
      m.block(0,1.887,.602,.245,3.079,.291,milk,.129,.182,0,-.248);
      m.cyl(0,2.162,.61,.019,1.91,seaLight,5)
   });
   m.cyl(0,3.41,0,.344,.514,0x92b7c2,14,.994);
   m.cyl(0,3.689,0,1.056,.158,milk,14,1.052);
   m.cyl(0,3.991,0,.928,.472,0x135778,14,1.162);
   m.cyl(0,4.267,0,1.228,.162,porcelain,14,1.071);
   m.cyl(0,4.359,0,.989,.064,0x177795,14);
   m.cyl(0,4.463,0,.624,.184,concrete,14,.484);
   m.orbit(1.061,j=>{
      m.block(0,3.991,-.124,.051,.475,.075,steel,.051,.063,0,.224);
      if(j%3===0)m.poly([[.052,3.823,-.11],[.32,3.823,-.161],[.415,4.156,-.014],[.199,4.156,.049]],0x3595b2)
   },14);
   m.orbit(.719,()=>{
      column(m,0,4.484,0,.031,.234,porcelain,5);
      m.cyl(0,4.616,0,.036,.037,warm,5)
   },6);
   m.orbit(1.364,()=>lobby(m,.476,0,.244,teal,warm),4,.275);
   column(m,0,3.647,0,1.067,.047,seaLight,14);
   m.cyl(0,4.845,0,.036,.716,milk,6);
   m.cyl(0,5.204,0,.061,.076,shine(0xfd4931),8);
   M.marker(m,fx,'beacon',0,5.236,0,.151)
 });
 b.parking(2.345,-.877,14,.373);
 arcBuilding(b,2.492,2.42,1.487,1.313,0x1a679d);
 b.grove(3.781,1.041,.411,.554,4,.524);
 b.tree(.937,3.534,.551);b.tree(1.001,1.114,.549);
 if(future)for(let i=0;i<4;i++)b.tree(1.069+1.009*i,4.131,.601)
}
// A research campus built around an open-air quantum lattice.
function quantum(b){
 const {m,fx,future}=b;
 const violet=0x5d4cb6,ice=shine(0x70ebff),purple=shine(0xc480ff);
 b.at(-2.318,-2.291,()=>{
   m.cyl(0,.111,0,1.773,.181,slate,16,1.729);
   m.cyl(0,.24,0,1.623,.129,porcelain,16);
   m.cyl(0,.344,0,1.491,.091,violet,16);
   m.cyl(0,.398,0,1.114,.053,ice,16);
   m.cyl(0,.625,0,.891,.406,pane,12,.581);
   m.cyl(0,.855,0,.54,.094,purple,12);
   m.cyl(0,1.374,0,.301,1.023,0x296391,8,.173);
   m.cyl(0,1.911,0,.493,.321,milk,10,.721);
   m.cyl(0,2.103,0,.75,.087,ice,10);
   m.orbit(1.125,()=>{
      m.block(0,.926,.121,.566,1.751,.509,porcelain,.147,.181,0,.222);
      m.block(0,2.37,.345,.154,1.135,.187,milk,.074,.082,0,-.249);
      m.block(0,1.261,.364,.139,2.327,.137,violet,.063,.072,0,.034);
      m.cyl(0,2.043,.441,.025,1.184,purple,5)
   },6);
   m.at(0,3.512,0,.408,1,()=>{
     // A suspended crystal sits inside a hollow magnetic lattice. Open corners
     // let the skyline show through when the camera passes underneath.
     const gem=[0x264884,0x4a36a0,0x5945ba,0x7851d1];
     for(let side=0;side<6;side++){
       m.at(0,0,0,side<4?quarter*side:0,1,()=>{
         // Chamfered faces, luminous seam and a raised optical port.
         const face=corners(1.133,1.133,.266).map(([a,b])=>[a,b,.566]);
         const lens=face.map(([a,b])=>[a*.538,b*.538,.638]);
         for(let j=0;j<8;j++){
            const k=(j+1)%8;
            m.poly([face[j],face[k],lens[k],lens[j]],gem[(j+side)%4],[0,0,0]);
            if(j%2===0)band(m,face[j][0],face[j][1],face[k][0],face[k][1],.587,.035,ice);
         }
         m.poly(lens,0x311d77,[0,0,0]);
         marque(m,0,0,.644,.298,purple);marque(m,0,0,.648,.246,0x323080);
         marque(m,0,0,.653,.142,ice);marque(m,0,0,.659,.061,milk);
         for(let j of [-1,1])for(let k of [-1,1]){
            band(m,.624*j,.626*k,.324*j,.336*k,.661,.033,purple)
         }
       },0,side===4?quarter:side===5?-quarter:0)
     }
     for(let i of [-1,1])for(let j of [-1,1]){
       const x=.676*i,y=.676*j;
       m.box(0,x,y,1.413,.063,.063,porcelain);
       m.box(x,0,y,.063,1.413,.063,porcelain);
       m.box(x,y,0,.063,.063,1.413,porcelain);
       for(let k of [-1,1])m.box(x,y,.676*k,.149,.149,.149,ice)
     }
   },.616,.785);
   M.marker(m,fx,'beacon',0,4.678,0,.233)
 });
 b.at(2.321,-2.296,()=>{
   for(let j=0;j<7;j++){
     const y=.516*j,angle=.146*j+.058,r=1-j*.029;
     m.at(0,y,0,angle,r,()=>{
       const h=.516/r;
       rim(m,corners(2.342,2.086,.349),0,h,0x204375);
       rim(m,corners(2.379,2.135,.358),h*.44,.038,j%3===0?purple:0x5e8cd3);
       rim(m,corners(2.592,2.365,.447),h-.103,.119,porcelain,j===6?green:0x9ca9bc);
       surface(m,2.342,2.086,(W,Z,k)=>{
          for(let s of [-1,1])front(m,s*.574,h*.457,Z+.011,.046,h*.87,0x76a5d6);
          for(let i=-1;i<=1;i++)front(m,.309*i,h*.47,Z+.017,.022,h*.864,0x78a9d5);
          if(j===0)lobby(m,W*.548,Z+.036,.301,purple,ice);
          else front(m,0,h*.472,Z+.018,.186,.168,k%2?steel:ice)
       })
     })
   }
   m.cyl(0,3.733,0,.507,.228,0x3d4593,10,.413);
   m.cyl(0,3.871,0,.343,.062,purple,10);
   for(let i=0;i<6;i++)b.tree(.682*sin(i*tau/6),.682*cos(i*tau/6),.456,3.654,i%2)
 });
 for(let k of [0,1])b.at(-3.156+k*1.605,2.327,()=>{
    rim(m,corners(1.377,3.026,.249),0,1.037,0x245477);
    rim(m,corners(1.439,3.082,.251),1.001,.153,milk);
    for(let j=0;j<5;j++){
      const z=(j-2)*.518;
      mass(m,0,1.157,z,1.114,.127,.357,steel,0x226788);
      for(let i=0;i<3;i++)floor(m,0,1.29,z+(i-1)*.076,.979,.024,purple)
    }
    surface(m,1.377,3.026,(W,Z,i)=>{
      if(i%2===0){
         lobby(m,.806,Z+.016,.296,ice,purple);
         front(m,0,.542,Z+.019,.879,.079,ice);
         marque(m,0,.735,Z+.014,.133,purple)
      }else{
         for(let j=0;j<4;j++)front(m,0,.221+.197*j,Z+.015,2.461,.075,j%2?0x2579a5:0x523ba4);
         front(m,0,.903,Z+.038,2.451,.024,purple);
         for(let j=0;j<8;j++){
            const x=-1.157+.331*j;
            front(m,x,.523,Z+.076,.057,.976,porcelain);
            if(i===1)front(m,x,.518,Z+.081,.021,.323,steel)
         }
      }
    })
 });
 arcBuilding(b,2.444,2.53,1.382,1.856,0x493a92);
 b.grove(1.331,1.059,.881,.435,5,.487);
 b.grove(3.728,3.769,.55,.46,5,.611);
 for(let k=0;k<5;k++)b.tree(1.258+.573*k,-.685,.465,sidewalkY,1);
 if(future)for(let i=-2;i<=2;i++)b.tree(-2.309+i*.48,.581,.384)
}
function decoHall(b){
 const {m,fx,future}=b;
 const stone=0xe8d5b3,alabaster=0xf4e3bf,roof=0x238695,antique=future?seaLight:gold;
 b.at(-2.172,-2.232,()=>{
  mass(m,0,0,0,2.938,.146,2.722,0xe0d0b5);
  for(let j=0;j<3;j++)mass(m,0,.046*j,1.586-.098*j,1.619,.05,.123,0xd6bc97);
  mass(m,0,.119,0,2.579,.395,2.425,pane);
  surface(m,2.579,2.425,(w,d)=>{
     // Recessed bronze entrance with stepped piers and a sunburst fanlight.
     const z=d+.018;
     for(let s of [-1,1]){
       for(let j=0;j<3;j++){
          const x=s*(.376+j*.268);
          front(m,x,.334,z,.226,.301,j%2?0x237187:0x36567b);
          front(m,x,.343,z+.007,.015,.311,antique);
          front(m,x,.408,z+.013,.235,.019,antique);
          front(m,x+s*.127,.329,z+.02,.042,.414,alabaster)
       }
       mass(m,s*.319,.13,z+.032,.114,.483,.147,milk);
       front(m,s*.319,.338,z+.112,.043,.379,gold);
       front(m,s*.119,.269,z+.014,.194,.249,0x256a83);
       front(m,s*.233,.289,z+.021,.027,.299,gold)
     }
     front(m,0,.293,z+.027,.022,.284,antique);
     front(m,0,.452,z+.021,.51,.041,milk);
     floor(m,0,.467,z+.148,.739,.329,alabaster);
     front(m,0,.45,z+.311,.741,.037,antique);
     for(let k=-2;k<=2;k++){
       const a=.511*k;
       band(m,0,.523,.174*sin(a),.523+.174*cos(a),z+.115,.024,gold)
     }
     front(m,0,.567,z+.121,.733,.029,antique);
     marque(m,0,.611,z+.126,.086,warm);
     marque(m,0,.611,z+.129,.046,roof)
  });
  mass(m,0,.523,0,2.772,.13,2.623,alabaster);
  const rows=[[2.51,2.26,1.126,5],[2.201,1.989,.715,3],[1.761,1.548,2.576,12],[1.352,1.182,.833,4],[.935,.909,.507,2]];
  let y=.661;
  for(let j=0;j<rows.length;j++){
   const [w,d,h,n]=rows[j];
   mass(m,0,y,0,w,h,d,j%2?0xe5d6be:stone);
   surface(m,w,d,(W,Z,k)=>{
      const count=j<2?7:j===2?5:3,step=(W-.176)/count;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*step;
        front(m,x,y+h*.512,Z+.006,step*.681,h*.867,0x185072);
        front(m,x,y+h*.495,Z+.014,.017,h*.845,0x68a5ae);
        if((i+k)%3===1)front(m,x,y+(.36+.13*(i%3))*h,Z+.017,.074,.099,warm);
        if(i<count-1){
           const a=x+step*.5,c=j%2?alabaster:milk;
           front(m,a,y+h*.5,Z+.042,.064,h,c);
           if(j===2){
             front(m,a,y+h*.893,Z+.046,.026,h*.211,antique);
             marque(m,a,y+h*.819,Z+.048,.043,antique)
           }
        }
      }
      for(let s of [-1,1]){
         const x=s*(W*.5-.043);
         front(m,x,y+h*.5,Z+.017,.064,h,roof);
         front(m,x,y+h*.5,Z+.023,.024,h,antique)
      }
      for(let f=1;f<n;f++)front(m,0,y+f*h/n,Z+.021,W-.149,.035,0x8a9ba0)
   });
   y+=h;
   mass(m,0,y-.063,0,w+.096,.071,d+.096,alabaster);
   mass(m,0,y+.008,0,w+.044,.04,d+.044,j<2?steel:antique,roof);y+=.049;
  }
  m.block(0,y+.286,0,.964,.562,.946,roof,.269,.25);
  surface(m,.935,.909,(w,d)=>{
      for(let s of [-1,1]){
         m.poly([[.302*s,y,.487],[.267*s,y,.487],[.066*s,y+.391,.242],[.098*s,y+.391,.242]],antique,[0,y,0]);
         front(m,.325*s,y-.047,d+.057,.043,.501,alabaster)
      }
      m.poly([[-.032,y,.494],[.032,y,.494],[.024,y+.582,.132],[-.024,y+.582,.132]],antique,[0,y,0]);
      marque(m,0,y+.106,d+.037,.116,warm);
      marque(m,0,y+.106,d+.04,.066,roof)
  });
  for(let i of [-1,1])for(let j of [-1,1])m.beam([i*.48,y-.011,.48*j],[i*.103,y+.59,.103*j],.038,antique,4);
  m.cyl(0,y+.585,0,.184,.125,antique,8,.093);
  m.cyl(0,y+.725,0,.103,.177,roof,8,.074);
  m.cyl(0,y+.825,0,.099,.051,antique,8,.089);
  m.cyl(0,y+.913,0,.062,.595,alabaster,6,.016);
  m.cyl(0,y+1.212,0,.046,.079,warm,8);
  A.civic(m,y,future);
  M.marker(m,fx,'beacon',0,y+1.246,0,.233);
  if(future)for(let i=0;i<4;i++)m.at(0,0,0,i*quarter,1,()=>{
     for(let k=-2;k<=2;k++)b.tree(k*.401,1.161,1.026,.293,1);
     front(m,0,.598,1.327,2.354,.034,seaLight)
  })
 })
}
function downtown(b){
 const {m,future}=b;
 decoHall(b);
 for(const s of [-1,1]){
   b.tree(-2.201+1.454*s,-.698,.589);
   b.tree(-2.171+1.533*s,-3.743,.638)
 }
 office(b,1.596,-2.981,1.652,1.86,4.945,0);
 office(b,3.409,-2.827,1.427,2.372,3.452,3);
 block(b,2.692,-1.105,2.41,.928,5,3);
 b.parking(1.009,-1.207,5,.357,quarter);
 b.plaza(-3.413,1.426,1.419,1.545);
 office(b,-1.616,1.862,1.602,2.118,2.922,1);
 block(b,-3.502,3.343,1.217,1.45,4,1);
 b.grove(-1.788,3.535,1.268,.396,7,.545);
 office(b,3.268,1.772,1.547,2.267,3.874,2);
 office(b,1.489,1.608,1.288,1.826,2.265,1);
 block(b,2.849,3.691,2.437,.891,3,2);
 b.parking(1.013,3.375,6,.453,quarter);
 b.tree(1.455,3.36,.616);b.tree(2.268,.816,.615);
 b.bench(1.199,4.036);b.bench(-2.59,4.057)
}
function apartments(b){
 const {m,future}=b;
 const fl=()=>3+Math.floor(b.form()*3);
 block(b,-3.305,-2.249,2.778,1.334,8+fl(),2,quarter);
 block(b,-1.564,-2.706,2.423,1.373,7+fl(),3,quarter);
 b.parking(-1.876,-.919,10,.481);
 b.grove(-1.885,-.588,1.863,.135,5,.42);
 office(b,1.533,-3.22,1.522,1.584,2.856,1);
 block(b,3.283,-2.581,2.747,1.154,fl()+3,1,quarter);
 block(b,1.741,-1.372,1.701,1.157,fl(),5);
 b.parking(3.277,-.814,9,.387);
 b.at(-2.868,1.657,()=>{
    floor(m,0,.003,0,2.464,1.861,0x4a9d53);
    // Multi-use neighbourhood court, white lines and a pair of baskets.
    floor(m,0,.009,0,1.992,1.228,milk);
    floor(m,0,.013,0,1.929,1.15,0x27968f);
    floor(m,0,.016,0,.027,1.167,milk);
      pad(m,0,.021,0,.193,milk,16);pad(m,0,.026,0,.173,0x27968f,16);
    for(let s of [-1,1]){
         pad(m,.548*s,.017,0,.186,milk,14);pad(m,.548*s,.021,0,.166,0x27968f,14);
         floor(m,.748*s,.023,0,.401,.363,milk);
         floor(m,.75*s,.026,0,.381,.327,sun);
       m.cyl(.942*s,.092,0,.013,.184,steel,4);
       m.box(.898*s,.195,0,.028,.107,.162,milk);
         m.cyl(.836*s,.157,0,.031,.015,scarlet,7);
         column(m,.836*s,.135,0,.018,.04,milk,7,.03);
         for(let i=-2;i<=2;i++)front(m,i*.472,.118,s*.695,.021,.226,steel);
         for(let i=0;i<3;i++)front(m,0,.069+.081*i,s*.696,1.909,.014,i===2?milk:steel)
    }
    for(let j=0;j<6;j++)local(m,(b.r()-.5)*1.478,.023,(b.r()-.5)*.903,j%2?milk:scarlet)
 });
 b.grove(-1.153,1.983,.302,1.578,7,.632);
 block(b,-2.492,3.431,3.122,.998,fl(),0);
 block(b,2.438,1.347,3.154,1.227,fl()+2,1);
 block(b,3.388,3.234,1.391,1.507,fl()+1,3);
 b.plaza(1.607,3.29,1.479,1.52);
 b.tree(2.412,2.85,.693);b.tree(2.442,3.775,.547)
}
// Wheel and gondolas have separate axes. The cars counterrotate at their
// suspension points, keeping every cabin level as the frame turns.
const wheelCount=18,wheelRadius=1.187,wheelSpeed=.36;
const wheelAngle=(t,j)=>(t*wheelSpeed+tau*j/wheelCount)%tau;
function gondola(e,t,j=0){
 const a=wheelAngle(t,j),p=e.local;
 const [x,y,z]=Sky.mesh.pos(e.m,p[0]+sin(a)*wheelRadius,p[1]+cos(a)*wheelRadius-.066,p[2]-.153);
 return {x,y,z}
}
let wheelParts;
function makeWheel(){
 const m=new Mesh(),cabs=[];
 const paints=[0xe44530,0xffac26,0x1db4bd,0x2a6fb8,0xef5842,0xf19b22];
 for(const c of paints){
   const cab=new Mesh();
   cab.block(0,-.091,0,.159,.144,.141,c,.177,.157);
   for(const s of [-1,1]){
      front(cab,0,-.066,.08*s,.137,.068,pane);
      front(cab,0,-.038,.081*s,.137,.014,0x488cad);
      front(cab,0,-.112,.077*s,.157,.012,gold);
      marque(cab,0,-.137,.078*s,.015,warm)
   }
   floor(cab,0,-.015,0,.182,.171,milk);
   cabs.push(cab.finish())
 }
 for(let j=0;j<wheelCount;j++){
   const a=wheelAngle(0,j),b=wheelAngle(0,j+1);
   const x=sin(a)*wheelRadius,y=cos(a)*wheelRadius;
   for(const s of [-1,1]){
     const z=s*.094;
     band(m,0,0,x,y,z,.019,0xe4dcbc);
     band(m,x,y,sin(b)*1.067,cos(b)*1.067,z,.017,steel);
     band(m,x,y,sin(b)*wheelRadius,cos(b)*wheelRadius,z,.045,milk);
     band(m,sin(a)*1.067,cos(a)*1.067,sin(b)*1.067,cos(b)*1.067,z,.021,s===1?scarlet:teal);
     marque(m,x,y,s*.104,.041,gold);
     marque(m,x,y,s*.106,.026,warm)
   }
   m.tube([x,y,-.11],[x,y,.11],.014,.014,gold,4,.785,false);
   // Deck the outer tire with a continuous rim, including the visible edge.
   m.poly([[x,y,-.094],[x,y,.094],[sin(b)*wheelRadius,cos(b)*wheelRadius,.094],
    [sin(b)*wheelRadius,cos(b)*wheelRadius,-.094]],porcelain,[0,0,0])
 }
 m.tube([0,0,-.167],[0,0,.167],.149,.149,scarlet,12);
 for(const s of [-1,1]){
   disk(m,0,0,.17*s,.108,warm);
   disk(m,0,0,.172*s,.077,teal)
 }
 return {frame:m.finish(),cabs}
}
function wheel(e,t){
 const {frame,cabs}=wheelParts??=makeWheel();
 const out=new Float32Array(frame.length+cabs[0].length*wheelCount);
 M.pose(e,frame,-wheelAngle(t,0),out);
 for(let j=0;j<wheelCount;j++){
    const a=wheelAngle(t,j),cab=cabs[j%cabs.length];
    M.pose(e,cab,0,out,frame.length+j*cab.length,sin(a)*wheelRadius,cos(a)*wheelRadius)
 }
 return out
}
function promenade(b){
 const {m,fx,future}=b;
 b.at(-2.362,-2.863,()=>{
    floor(m,0,0,0,3.427,1.926,0xbb9874);
    for(let j=-7;j<=7;j++)floor(m,j*.224,.005,0,.02,1.901,0x997353);
    mass(m,0,.011,0,2.494,.088,1.274,concrete,milk);
    for(const s of [-1,1]){
       for(const sign of [-1,1]){
          const f=[s*.801,.076,sign*.589];
          m.beam(f,[0,1.675,.187*sign],.067,milk,5);
          m.beam([s*.522,.064,sign*.54],[0,1.634,.186*sign],.038,0x266684,4);
          mass(m,f[0],.096,f[2],.25,.101,.248,scarlet)
       }
       m.beam([-.78,.19,s*.574],[.78,.19,s*.574],.039,teal,4)
    }
    m.tube([0,1.668,-.23],[0,1.668,.227],.072,.072,slate,10);
    M.marker(m,fx,'wheel',0,1.668,0,1.4);
    for(let i=-2;i<=2;i++)local(m,.241*i,.102,.486,b.pick(varnish))
 },.042);
 row(b,-2.497,-1.153,3.144,4,.726,0,true,1,false);
 b.at(2.362,-2.34,()=>{
    floor(m,0,0,0,3.493,3.477,turf);
    floor(m,0,.003,0,3.524,.319,0xe6dbb9);floor(m,0,.004,0,.419,3.505,0xe6dbb9);
    m.cyl(0,.024,0,1.231,.053,concrete,16);
    m.cyl(0,.066,0,1.038,.051,0xdf8051,16);
    m.cyl(0,.367,0,.187,.633,gold,8);
    column(m,0,.101,0,1.033,.055,copper,16);
    column(m,0,.732,0,1.026,.124,gold,16);
    for(let j=0;j<16;j++){
      const a=j*tau/16,v=(j+1)*tau/16;
      const p=[sin(a),.795,cos(a)],q=[sin(v),.795,cos(v)];
      m.poly([p,q,[0,1.253,0]],j%2?milk:scarlet,[0,.289,0]);
      m.poly([[p[0],.731,p[2]],[q[0],.731,q[2]],[sin(a+tau/32),.643,cos(a+tau/32)]],j%2?milk:scarlet,[0,.278,0]);
      if(j%2)continue;
      m.at(.733*sin(a),0,.733*cos(a),a,1,()=>{
         column(m,0,.449,0,.021,.741,gold,5);
         // Carved carousel horses face tangent to the ride.
         const c=j%4?milk:0xd28a4a;
         m.block(0,.302,0,.198,.101,.097,c,.264,.091);
         m.block(.098,.398,0,.087,.141,.073,c,.065,.069,.056,.002);
         mass(m,.184,.424,0,.127,.065,.081,c);
         for(let u of [-1,1])m.tube([u*.074,.281,0],[u*.108,.171,0],.031,.019,c,3,0,false);
         front(m,0,.338,.053,.096,.068,j%4?0x1a7d95:scarlet);
         marque(m,0,.731,.302,.051,warm)
      });
      b.tree(sin(a+.361)*1.563,cos(a+.361)*1.572,.547,0,j%4===0?1:0)
    }
    m.cyl(0,1.334,0,.021,.296,steel,5);
    m.poly([[0,1.479,0],[.292,1.39,0],[0,1.302,0]],future?seaLight:scarlet)
 });
 block(b,3.297,1.731,1.515,2.068,4,5);
 row(b,2.994,3.643,2.192,3,.809,0,true,2,false);
 b.plaza(1.481,1.822,1.538,2.307);
 b.grove(1.114,3.381,.411,.766,5,.486);
 row(b,-2.416,1.383,3.323,4,1.146,half,true,2,false);
 block(b,-3.009,3.225,2.082,1.404,3,1);
 b.parking(-1.237,3.334,7,.491,quarter);
 for(let x of [-3.72,-2.674,-1.537,.908,2.353,3.521]){
   b.bench(x,-4.192,half);b.tree(x+.251,-4.159,.446,sidewalkY,1)
 }
}
const compose=[millQuarter,guild,bazaar,citadel,metro,terraces,finance,helio,aeroport,quantum,downtown,oldTown,apartments,promenade];
function build(m,fx,id,seed=1,utopia=false){
 const b=new District(m,fx,id,seed,utopia);
 b.deck();
 // Keep top-level local transforms as construction lots for the build reveal.
 m.deckEnd=m.data.length;m.slab=m.m;m.spans=[];
 compose[id](b);
 m.slab=null
}
return {build,wheel,gondola}
})();
