'use strict';
// Outer wards continue each road beyond the area the player redevelops.
Sky.suburbs=(()=>{
 const W=Sky.world,{tile,line,H,tree,bungalow,lampPost,leaf}=W;
 const {sin,cos,tau,tint,rng,shine}=Sky.mesh;
 const path=0xc8c4aa,verge=0x91a966,road=0x59656c,paint=0xe8e5cd;
 const roof=[0x737f87,0xaa7253,0xbd7053,0x667781,0xa08a79];
 const wall=[0xede3ce,0xcebcaa,0xd4d2c6,0xdca984,0xc8c4b8];
 const pick=(a,r)=>a[Math.floor(a.length*r())];
 function fir(m,x,z,h,r,y=0){
   const c=pick(leaf,r);
   m.tube([x,y,z],[x,y+h,z],h*.251,.026,tint(c,.84+r()*.28),5,0,false)
 }
 function wood(m,x,z,w,d,count,r){
   for(let i=0;i<count;i++)fir(m,x+w*(r()-.5),z+d*(r()-.5),.51+r()*1.17,r,-.088)
 }
 function street(m,x,z,angle,busy){
   m.at(x,0,z,angle,1,()=>{
     tile(m,0,-.029,0,1.041,9.18,0xbbbdb0);tile(m,0,-.017,0,.842,9.16,road);
     for(let i=0;i<14;i++)tile(m,0,-.011,i*.647-4.19,.032,.313,busy?0xe2b34f:paint);
     for(let s of [-1,1]){
       tile(m,.389*s,-.009,0,.019,9,paint);
       if(busy)lampPost(m,.454*s,1.742*s)
     }
   })
 }
 function drive(m,x,z,u,v,w=.41){
   line(m,x,z,u,v,w+.178,-.035,path);
   line(m,x,z,u,v,w,-.025,0x748083)
 }
 function garden(m,r){
    // A public pitch with running lanes, stands, and paired tennis courts.
    tile(m,0,-.054,0,8.91,8.9,verge);
    const x=-1.602,z=-.236;
    tile(m,x,0,z,4.694,7.35,0xbe7762);
    tile(m,x,.004,z,4.28,6.902,0x569258);
    for(let j=-3;j<=3;j+=2)tile(m,x,.006,z+j*.87,4.12,.849,0x609f5f);
    for(let i of [-1,1]){
      tile(m,x+1.984*i,.012,z,.05,6.376,paint);
      tile(m,x,.012,z+3.17*i,3.987,.045,paint);
      tile(m,x,.012,z+2.368*i,2.12,.038,paint);
      for(let j of [-1,1])tile(m,x+j*1.047,.012,z+2.761*i,.041,.81,paint);
      m.box(x,.113,z+i*3.226,.881,.193,.215,0xe5e2cf)
    }
    tile(m,x,.012,z,4,.045,paint);
    m.at(x,.015,z,0,1,()=>m.ring(0,0,0,.519,.042,.014,paint,15),0,H);
    for(let i of [-1,1]){
       const xx=2.563,zz=-.26+i*1.661;
       tile(m,xx,.007,zz,2.267,3.103,0x4c8b9a);
       for(let j of [-1,1]){
          tile(m,xx+j*.878,.012,zz,.031,2.683,paint);
          tile(m,xx,.012,zz+j*1.336,1.773,.04,paint)
       }
       m.box(xx,.077,zz,2.13,.149,.038,0xe8e9d5)
    }
    line(m,1,-4.5,1,4.5,.239,.007,path);
    for(let j=0;j<9;j++)tree(m,j*.91-3.72,3.861,.55+r()*.344,leaf[j%7],r)
 }
 function terrace(m,x,z,r,stories){
   // Narrow balconies and bands of windows on both sides of each apartment block.
   const w=3.175+r()*.263,d=1.427,h=.07+stories*.213;
   const c=pick(wall,r);
   m.box(x,h/2-.026,z,w,h,d,c);
   m.box(x,h-.007,z,w+.053,.069,d+.08,pick(roof,r));
   m.box(x+w*.265,h+.063,z+.152,.453,.16,.381,0xa2adb2);
   m.box(x-w*.181,h+.045,z-.083,.774,.062,.643,0x44677c);
   for(let j=0;j<stories;j++)for(let sign of [-1,1]){
     const y=.074+j*.213,z1=z+sign*.722;
     m.poly([[x-w*.44,y,z1],[x+w*.44,y,z1],[x+w*.44,y+.101,z1],[x-w*.44,y+.101,z1]],j%3===0?0x526475:0x44586d,[x,y,z])
   }
   for(let a of [-1,1])m.box(x+a*.816,h/2-.006,z,.139,h,d+.032,tint(c,.981))
 }
 function homes(m,r,s){
   tile(m,0,-.069,0,9.12,9.13,tint(verge,.921+.143*r()));
   drive(m,-4.5,0,4.5,0);drive(m,0,-4.5,0,4.5);
   for(let v of [-1,1])for(let u of [-1,1]){
      const x=2.36*u,z=2.313*v;
      if((s===1&&u<0)||s===2){
         tile(m,x,-.048,z,3.79,3.586,0xb9b9ab);
         const floors=4+Math.floor(5*r());
         terrace(m,x,z-.72*v,r,floors);
         for(let j=0;j<4;j++)fir(m,x-1.221+.816*j,z+1.285*v,.556+r()*.523,r,-.036);
         line(m,x,z,x,z+v*2.176,.233,-.022,path)
      }else{
         tile(m,x,-.043,z,3.714,3.576,0x8fa560);
         line(m,x,z-2.037,x,z+2.027,.225,-.018,path);
         line(m,x-1.93,z,x+1.93,z,.237,-.019,path);
         const count=r()>.423?4:3;
         for(let j=0;j<count;j++){
            const a=(j%2===0?-1:1),b=j<2?-1:1;
            m.at(x+.877*a,-.032,z+.883*b,j*H,1.123,()=>bungalow(m,0,0,.836,.926,r));
            fir(m,x+1.538*a,z+.422*b,.506+r()*.415,r,-.036)
         }
      }
   }
 }
 function park(m,r){
   tile(m,0,-.069,0,9.144,9.146,0x81a35a);
   for(let j of [-1,1]){
      line(m,j*4.53,0,j*1.41,-.621,.186,-.051,path);
      line(m,0,j*4.55,1.197,j*1.464,.211,-.053,path);
      wood(m,-2.908,j*2.38,2.575,3.306,25,r);
      wood(m,2.67,j*2.214,2.739,3.671,21,r);
      m.cyl(j*.641,-.006,-.329,1.379,.072,0x4c98a3,10,1.519)
   }
   m.box(.077,.094,-.298,.328,.083,3.386,0xa5825c);
   for(let s of [-1,1])m.box(.077+.146*s,.19,-.298,.035,.117,3.350,0xcda36b);
   line(m,-.16,1.329,1.201,1.473,.266,-.01,path);
   line(m,-.16,-1.958,1.04,-1.44,.239,-.01,path)
 }
 function industry(m,r){
   tile(m,0,-.044,0,9.056,9.056,0x93a09b);
   drive(m,-4.47,-.313,4.5,-.313,.538);
   for(let s of [-1,1])for(let u of [-1,1]){
      if(s===1&&u===1)continue;
      const x=2.38*u,z=2.41*s,h=.47+r()*.616;
      m.box(x,h/2-.024,z,3.672,h,2.708,0xa7a59d);
      for(let j=0;j<3;j++){
          m.block(x-1.24+j*1.24,h+.037,z,1.243,.211,2.833,0xd3d1c4,.137,2.771);
          m.box(x-1.124+j*1.117,.215,z-s*1.361,.831,.452,.051,0x566774);
          m.box(x-1.052+j*1.24,h+.117,z,.217,.059,2.623,0x8ba0aa)
      }
   }
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
     const h=k===0?.552:.263;
     m.box(1.072+k*1.111,h/2,1.021+j*.563,1.007,h,.446,wall[(j+k)%5])
   }
 }
 function patchwork(m,x,z,r){
   const c=pick([0x9eaa56,0x748c43,0x85a74f,0x98a860,0xc1af5f],r);
   tile(m,x,-.09,z,9.562,9.619,c);
   for(let j=0;j<14;j++)tile(m,x-4.332+j*.67,-.081,z,.284,9.042,tint(c,.919));
   for(let i=0;i<10;i++)fir(m,x-4.621+.908*i,z+4.642,.614+.25*r(),r,-.09)
 }
 function bypass(m,s){
   // Regional expressway follows the foot of the hills, with an exit on each bank.
   const run=z=>s*(41.51+1.298*sin(.079*z+.613*s)+.537*sin(.194*z-1.37*s));
   const deep=z=>.021+1.472*W.clamp((9.341-Math.abs(10-z))*.214);
   const lights=shine(0xf2da97);
   for(let j=-46;j<46;j++){
      const x=run(j),u=run(j+1),a=deep(j),b=deep(j+1),d=Math.hypot(x-u,1);
      const y=(a+b)/2;
      m.at((x+u)/2,y,j+.5,Math.atan2(u-x,1),1,()=>{
          const len=d+.024;
          if(y>.054){
             m.box(0,-.102,0,2.007,.179,len,0x76808c);
             m.box(0,.028,0,2.012,.047,len,0x939ca5);
          }
          tile(m,0,.062,0,1.937,len,road);
          for(let i of [-1,1]){
             tile(m,i*.913,.074,0,.039,len,paint);
             tile(m,i*.518,.074,0,.024,.487,paint);
             tile(m,i*.102,.074,0,.066,len,0xcea955);
             if((j+1)%6===0){
               m.box(i*.939,.362,0,.039,.601,.043,0x657585);
               m.box(i*.855,.661,0,.193,.048,.066,lights)
             }
          }
      },0,-Math.atan2(b-a,d));
      if(j%3===1&&y>.192)m.block(x,y*.49-.151,j,1.255,y+.247,.226,0x8e9798,1.796,.327);
      if((j%9===0||j%7===1)&&j!==0) m.at(x,y+.051,j,Math.atan2(u-x,1),1,()=>W.car(m,j%9?.311:-.72,0,0,j%9?0xdfe1dd:0xc45634,j%4===0))
   }
   for(let z of [-25,25]){
      line(m,s*34.92,z,s*37.22,z,.819,-.028,road);
      for(let i of [-1,1]){
        let a=s*36.91,b=z;
        for(let j=1;j<=12;j++){
           let t=j/12,v=z+i*6.41*t*t;
           const x=s*36.91+(run(v)-s*.58-s*36.91)*sin(t*H);
           line(m,a,b,x,v,.579,.007,road);a=x;b=v
        }
      }
   }
 }
 function create(m){
    const r=rng(38741);
    for(let s of [-1,1]){
       for(let j of [-35,-25,-15,-5,5,15,25,35]){
          const busy=j===-5||j===25;
          street(m,s*30,j,H,busy);
          tile(m,s*35,-.017,j,1.02,1.039,road)
       }
       for(let j of [-30,-20,-10,0,20,30]){
          street(m,s*35,j,0,j===0||j===20);
          m.at(s*30,0,j,0,1,()=>{
             if(j===0&&s<0){tile(m,0,-.043,0,9.116,9.076,0x838d90);drive(m,-4.57,-.551,4.57,-.551,.782);return}
             if(j===0&&s>0){garden(m,r);return}
             if((j===-20&&s<0)||(j===30&&s>0)){park(m,r);return}
             if((j===20&&s<0)||(j===-30&&s>0)){industry(m,r);return}
             homes(m,r,j===-10?2:j===30?0:1)
          });
          if(j===0||j===-10)wood(m,37.223*s,j,2.544,9.396,39,r);
          else wood(m,36.862*s,j+((j+50)%20===0?-1.98:1.98),2.227,3.707,19,r);
          if(j!==0&&j!==20)wood(m,46.272*s,j,5.326,8.373,65,r)
       }
       for(let i=-2;i<=2;i++){
          const x=i*10;
          street(m,x,45*s,H,false);
          m.at(x,0,s*40,0,1,()=>{
            if(i===0&&s===-1){garden(m,r);return}
            if((i===1&&s>0)||(i===-2&&s<0)){park(m,r);return}
            homes(m,r,(i*i+1)%3)
          })
       }
       for(let i=-3;i<=2;i++){
          street(m,10*i+5,40*s,0,false);
          tile(m,10*i+5,-.017,45*s,1.036,1.031,road)
       }
       for(let i=-3;i<=3;i++){
          if(i===-3||i===3)patchwork(m,i*10,s*40,r);
          wood(m,i*10,s*47.34,9.826,3.844,38,r)
       }
       bypass(m,s)
    }
    // Foothill groves are outside the road envelope. The river stays clear.
    for(let n=0;n<85;n++){
       const x=r()*115-57.5,z=r()*110-55;
       if(Math.hypot(x,z)>56||Math.abs(x)<47&&Math.abs(z)<48||Math.abs(z-10)<8)continue;
       wood(m,x,z,4.5,5,22,r)
    }
 }
 return {create}
})();

