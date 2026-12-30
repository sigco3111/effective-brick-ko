'use strict';
// Meridian Bay, one unit ~17 metres. The two banks share one street coordinate system.
Sky.world=(()=>{
 const {Mesh,tau,rng,tint,shine,sin,cos}=Sky.mesh,R=Sky.rules,M=Sky.models;
 const water=shine(0x017ff0),lamp=shine(0xffe7a7),sea=0x1f95a8;
 const edge=0xb3bdc0,walk=0xcacbc1,asphalt=0x485568,paint=0xede9dc,yellow=0xe4aa43,steel=0x375369;
 const leaf=[0x6d9d47,0x377e51,0x448547,0x639f59,0x91ae4a,0x358865,0x30654c],hut=[0xcc7551,0xdab28a,0x77534b,0xe4d8bf,0x84898f];
 const pi=Math.PI,H=pi/2;
 const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a));
 // Streets and lane paint are single, upward-facing quads.
 function tile(m,x,y,z,w,d,col){
   const a=w*.5,b=d*.5;
   m.poly([[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]],col)
 }
 function line(m,x,z,u,v,w,y,col){
   const r=.5*w/(Math.hypot(u-x,v-z)||1),a=(v-z)*r,b=(u-x)*r;
   m.poly([[x-a,y,z+b],[u-a,y,v+b],[u+a,y,v-b],[x+a,y,z-b]],col,[x,y-1,z])
 }
 function tree(m,x,z,h,c,r,b=0){
   const width=r(),kind=r()<.24?1:width>.795?2:0;
   Sky.atelier.tree(m,x,b,z,h,c,kind,m.parking==null)
 }
 function lampPost(m,x,z,d=1){
    m.box(x,.262,z,.024,.505,.024,0x495565);
    m.box(x,.512,z+d*.065,.039,.03,.185,steel);
    m.box(x,.5,z+d*.129,.047,.028,.082,lamp)
 }
 const redLamp=shine(0xff4431),headlamp=shine(0xfff4cf);
 function carName(color){
   if(color&0x1000000)return 'Comet';
   return (color>>16&255)>(color&255)+47?'Sprint':(color&255)>(color>>16&255)+32?'Coupe':'Estate'
 }
 // The road fleet and the parked fleet share their original model.
 // Far cars use only two solids, with a third silhouette for a boxier bus.
 function car(m,x,y,z,col,bus=false,detail=0,spin=0,kit=null){
   const type=kit?.model||carName(col),estate=type==='Estate',sport=type==='Sprint'||type==='Comet';
   const paint=kit?.model?col:type==='Comet'?0x49c5c3:col,glass=bus?0x213e56:0x18374d;
   const d=bus?.272:estate?.136:.127,w=bus?.069:.057;
   const h=bus?.159:sport?.092:estate?.112:.101,belt=bus?.071:sport?.055:.064;
   const a=bus?d*.979:estate?.099:.086,b=bus?d*.943:estate?.076:sport?.039:.049;
   const zr=bus?0:estate?-.02:-.011;
   const high=detail===2,parked=detail===3;
   function hull(){
      if(high&&!bus){
         // Chamfered sills, shoulders and a raked glasshouse. Only nearby cars
         // need the compound profiles and the small bevels on the window frames.
         const ring=(width,length,height,shift,cut)=>{
            const X=x-width,U=x+width,Y=y+height,Z=z+shift-length,V=z+shift+length;
            return [[X+cut,Y,Z],[U-cut,Y,Z],[U,Y,Z+cut],[U,Y,V-cut],
               [U-cut,Y,V],[X+cut,Y,V],[X,Y,V-cut],[X,Y,Z+cut]]
         };
         const panels=(low,top,col,shade=false)=>{
            for(let i=0;i<8;i++){
               const j=(i+1)&7,side=shade&&i%2?tint(paint,.77):i===4&&shade?0x285875:col;
               m.poly([low[i],low[j],top[j],top[i]],side,[x,(low[0][1]+top[0][1])*.5,z])
            }
         };
         const under=ring(w*.925,d-.005,.013,0,.013);
         const sill=ring(w*.985,d,.024,0,.008);
         const shoulder=ring(w,d,belt-.006,0,.008);
         const rim=ring(w*.949,d-.006,belt,0,.009);
         const glassBase=ring(w*.96,a,belt,zr,.006);
         const glassTop=ring(w*.791,b,h-.002,zr-.01,.006);
         const roof=ring(w*.752,b-.002,h,zr-.01,.006);
         panels(under,sill,0x263748);panels(sill,shoulder,paint);
         panels(shoulder,rim,tint(paint,1.075));m.poly(rim,paint,[x,y,z]);
         panels(glassBase,glassTop,glass,true);panels(glassTop,roof,paint);
         m.poly(roof,paint,[x,y,z]);
         if(!estate)tile(m,x,y+h+.0006,z+zr-.009,w*1.23,b*1.429,0x294959);
         else for(const i of [-1,1])m.box(x+i*w*.666,y+h+.002,z+zr-.009,.003,.005,b*1.58,0x3c4c5b);
         const nose=zr+a;
         for(const i of [-1,1]){
            tile(m,x+i*w*.642,y+belt+.0005,z+(nose+d-.006)*.5,.002,d-.006-nose,tint(paint,.76));
            tile(m,x+i*w*.619,y+belt+.001,z+(nose+d-.006)*.5,.001,d-.006-nose,tint(paint,1.17))
         }
      }else{
         m.block(x,y+(belt+.013)*.5,z,w*1.89,belt-.013,d*1.965,paint,w*2,d*2);
         m.block(x,y+(belt+h)*.5,z+zr,w*1.95,h-belt,2*a,glass,w*(bus?1.92:1.613),2*b,0,bus?0:-.01);
         tile(m,x,y+h+.0004,z+zr-(bus?0:.01),w*(bus?1.929:1.644),2*b,bus?0xeee9dd:paint)
      }
      if(!detail)return;
      const face=(u,v,f,width,height,color)=>{
         const l=x+u-width*.5,r=l+width,base=y+v-height*.5,top=base+height;
         const t=z+f;
         m.poly([[l,base,t],[r,base,t],[r,top,t],[l,top,t]],color,[x,y+.038,z])
      };
      for(let s=-1;s<=1;s+=2){
         if(high&&!bus){
            face(s*w*.607,belt-.013,d+.0002,.029,.012,0x183650);
            face(s*w*.587,belt-.011,d+.0004,.022,.004,headlamp);
            face(s*w*.766,belt-.014,d+.0006,.004,.008,headlamp);
            face(s*w*.587,belt-.013,-d-.0003,.027,.012,0x941e35);
            face(s*w*.587,belt-.011,-d-.0006,.026,.006,redLamp)
         }else{
            face(s*w*.63,belt-.014,d+.0002,.031,.011,headlamp);
            face(s*w*.658,belt-.013,-d-.0002,.033,.014,redLamp)
         }
      }
      if(!high&&!parked)return;
      if(!kit?.preview)tile(m,x,y+.001,z,w*2.13,d*2.027,0x333c47);
      face(0,.025,d+.0003,w*1.438,.012,0x233346);
      if(!high||bus)face(0,.033,-d-.0003,.027,.011,0xf5ecce);
      face(0,.017,-d-.0004,w*1.771,.008,0x354559);
      const side=(s,u,v,f,width,height,color)=>{
         let left=z+f-width*.5,right=left+width,bot=y+v-height*.5,top=bot+height,t=x+s*u;
         m.poly([[t,bot,left],[t,bot,right],[t,top,right],[t,top,left]],color,[x,y+.03,z])
      };
      for(let s=-1;s<=1;s+=2){
         const bot=x+s*(w*(high&&!bus?.966:.987)),top=x+s*w*(bus?.973:high?.799:.816);
         for(let j=bus?-3:0;j<=(bus?3:0);j++){
            const t=z+zr+j*.068;
            m.poly([[bot,y+belt,t-.004],[bot,y+belt,t+.004],[top,y+h,t+.004],[top,y+h,t-.004]],paint,[x,y+.038,z])
         }
         side(s,w+.0005,.022,0,d*1.933,.009,0x2b3b46);
         if(bus){
            side(s,w+.0006,.052,0,d*1.833,.021,0xf7cb49);
            for(let f of [-.015,.188])side(s,w+.0008,.082,f,.057,.134,0x163149)
         }else{
            side(s,w+.0007,belt-.007,-.061,.017,.003,0xdfe6df);
            side(s,w+.0007,belt-.007,.007,.017,.003,0xdfe6df);
            side(s,w+.0008,belt-.022,-.005,.0016,.037,0x2b4251);
            if(high){
               side(s,w+.0007,belt-.015,0,d*1.532,.002,tint(paint,1.12));
               side(s,w+.0005,belt-.009,d-.014,.015,.006,shine(0xffcc6b));
               side(s,w+.0005,belt-.009,-d+.014,.014,.006,redLamp);
               side(s,w+.0008,.03,.004,d*.738,.003,tint(paint,.809))
            }
            if(high)m.block(x+s*(w+.007),y+belt+.002,z+.035,.02,.009,.013,paint,.016,.012)
         }
      }
      if(bus){
         face(0,h-.018,d+.0002,.103,.018,0x182539);
         face(0,h-.017,d+.0005,.074,.009,shine(0xf8bb55));
         m.box(x,y+h+.009,z-.04,.105,.017,.29,0xe9edee)
      }else if(high||sport){
         face(0,belt-.013,d+.0005,.029,.012,0x152b37);
         face(0,belt-.013,d+.0008,.009,.004,0xcddbe6);
         if(high){
            face(0,.025,-d-.0008,.044,.015,0x233142);
            face(0,.025,-d-.0011,.032,.01,0xf2efdb);
            face(0,.025,-d-.0013,.021,.003,0x46546a);
            face(0,belt-.009,-d-.0004,.081,.0025,redLamp)
         }
         if(sport)tile(m,x,y+belt+.002,z-d+.015,w*1.78,.022,0x213f57);
         if(type==='Comet')face(0,belt-.005,d+.0007,.082,.003,shine(0xaffffb))
      }
      if(high&&Sky.coach){
         if(bus)Sky.coach.bus(m,x,y,z,w,d,h);
         else Sky.coach.trim(m,x,y,z,type,belt,h,w,d,paint,kit)
      }
   }
   // The wheels stay on the road as the sprung body leans under braking
   // and cornering. Parked and shared cars still use the cheaper fixed path.
   if(kit?.roll||kit?.pitch)m.at(0,0,0,0,1,hull,kit.roll||0,kit.pitch||0);
   else hull();
   if(!high&&!parked)return;
   const wheel=bus?.032:.022;
   for(let s=-1;s<=1;s+=2){
      for(let j=-1;j<=1;j+=2){
         const k=z+d*.611*j,xx=x+s*(w+.004),h0=y+wheel;
         const steer=j>0&&kit?.steer;
         const tyre=()=>{
            if(high){
               m.tube([x+s*w*.788,h0,k],[xx,h0,k],wheel,wheel,0x15212c,9,0,true);
               m.tube([xx+s*.0003,h0,k],[xx+s*.0016,h0,k],wheel*.65,wheel*.634,0x788b9c,8);
               const spoke=xx+s*.002;
               for(let i=0;i<5;i++){
                  const t=tau*i/5+spin;
                  m.poly([[spoke,h0,k],[spoke,h0+wheel*cos(t)*.577,k+wheel*sin(t)*.577],
                    [spoke,h0+wheel*cos(t+.69)*.577,k+wheel*sin(t+.69)*.577]],0x1b2837,[x,h0,k])
               }
               m.tube([xx+s*.0021,h0,k],[xx+s*.0023,h0,k],wheel*.211,wheel*.211,0xdce6ed,5)
            }else{
               const tire=[];
               for(let i=0;i<8;i++)tire.push([xx,h0+wheel*cos(i*pi/4),k+wheel*sin(i*pi/4)]);
               m.poly(tire,0x182332,[x,h0,k]);
               const X=xx+s*.0006;
               m.poly([[X,h0-.012,k],[X,h0,k+.012],[X,h0+.012,k],[X,h0,k-.012]],0xc3d1d9,[x,h0,k])
            }
         };
         if(steer){
            const pivot=x+s*w*.927;
            m.at(pivot,h0,k,steer*.253,1,()=>m.at(-pivot,-h0,-k,0,1,tyre))
         }else tyre()
      }
   }
 }
 function parkedCar(m,color){
   const [x,y,z]=m.point(0,0,0),tip=m.point(0,0,1);
   const cars=m.cars??=[];
   cars.push({x,y,z,yaw:Math.atan2(tip[0]-x,tip[2]-z),color,name:carName(color),origin:(m.parking??0)*100+cars.length});
   // Preview models keep their cars. In the city these are separate instances
   // so a driver can take one without rebaking the whole neighborhood.
   if(m.parking==null)car(m,0,0,0,color,false,3)
 }
 function bungalow(m,x,z,w,d,r){
   const h=.202+r()*.287,c=hut[r()*5|0];
   m.box(x,h*.5,z,w,h,d,r()<.5?0xdbd6ca:0xb8aaa0);
   m.block(x,h+.112,z,w+.09,.244,d+.081,c,.018,d+.024);
   m.box(x+.014,h*.59,z+d*.502,w*.796,.129,.012,0x516477);
   m.box(x+w*.5,h*.58,z,.012,.129,d*.673,0x536570);
   if(r()<.53)m.box(x-.221*w,h+.122,z-.144,.115,.39,.116,0x946253)
 }
 function outskirts(m,r){
   tile(m,0,-.759,0,276,264,0x709652);
   tile(m,0,-.137,-20.78,94,52.1,0x749759);
   tile(m,0,-.137,30.78,94,32.1,0x749759);
   // Distant land is a continuous, rising band beyond the developed plain.
   const N=32,a=[];
   for(let z=-N;z<=N;z++){
     const row=[];
     for(let x=-N;x<=N;x++){
       const dx=x*3.98,dz=z*3.98;
       const l=clamp((Math.hypot(dx,dz)-55)/43);
       const height=l*(7.8+4*sin(dx*.106+dz*.046)+5*sin(dz*.144)-3.74*cos(dx*.082+dz*.182)+r()*3);
       const channel=1-clamp((Math.abs(dz-10)-5)/11);
       row.push([dx,-.154+height*(1-channel)-channel*.869,dz]);
     }a.push(row)
   }
   for(let j=0;j<2*N;j++)for(let i=0;i<2*N;i++){
     const u=a[j][i],v=a[j][i+1],w=a[j+1][i+1],t=a[j+1][i];
     if(Math.abs(u[0])<30&&Math.abs(u[2])<36)continue;
     const b=u[1]>8?0x7f9a7b:u[1]>2?0x4b885c:0x719655;
     m.poly([u,t,v],tint(b,.942+r()*.116));m.poly([v,t,w],tint(b,.953+r()*.124))
   }
   Sky.suburbs.create(m)
 }
 function vacant(m,seed,mode){
   const r=rng(seed),k=(seed+Math.floor(seed/445)*3)%5;
   tile(m,0,-.012,0,9.067,9.067,tint(0x90ae60,.913+r()*.116));
   // A loose park and service lane sit on each unused site.
   for(let i=0;i<22;i++){
     const a=r()*7.22-3.61,b=r()*7.24-3.62;
     tile(m,a,-.009+i*.0001,b,.42+r()*1.241,.27+r()*1.251,tint(0x8bab5b,.962+r()*.123))
   }
   const street=seed%2?1:-1;
   line(m,-4.5,0,-1.79,0,.151,.002,0xbeb68e);
   line(m,-1.79,0,1.633,1.48*street,.138,.002,0xbeb68e);
   line(m,1.633,1.48*street,4.5,0,.138,.002,0xbeb68e);
   line(m,.024,.8*street,.024,4.5*street,.129,.002,0xbeb68e);
   for(let j=0;j<7;j++){
      let a=r()*7.22-3.61,b=r()*7.22-3.61;
      if(Math.abs(b)<1.2||Math.abs(a)<.69)continue;
      for(let h=0;h<4;h++)tree(m,a+(r()-.5)*1.12,b+(r()-.5)*1.12,.36+r()*.441,leaf[(h+j)%7],r)
   }
   if(k!==0){
     const xx=(k===1?1:-1)*2.7,zz=street*-2.68;
     tile(m,xx,.002,zz,2.682,2.282,0xb1b596);
     for(let j=0;j<2;j++)for(let i=0;i<2;i++)bungalow(m,xx+(j-.5)*1.163,zz+(i-.5)*1.001,.743,.654,r);
     line(m,xx,zz,xx,-4.538*street,.281,.005,0xc6bd9c)
   }
   if(k===2||k===3){
     let x=2.696,z=-2.567*street;
     tile(m,x,.001,z,2.774,2.611,0x868f84);
     m.box(x,.197,z,1.82,.394,1.544,0x8b969e);
     m.box(x,.418,z,1.91,.054,1.632,0xd8d6ce);
     for(let i=0;i<6;i++)m.box(x+.316*i-.751,.456,z,.028,.031,1.592,0xa1aaae);
     m.box(x,.177,z+.781,.772,.313,.022,0x526773);
   }
   for(let j=0;j<10;j++){const x=j*.871-3.94;if(j===4||j===5)continue;tree(m,x,-4.221,.36+r()*.342,leaf[j%5],r)}
 }
 function street(m,busy,axis=0){
   const road=busy?asphalt:0x626e71;
   tile(m,0,-.006,0,1.036,9.024,edge);
   tile(m,0,.002,0,.864,9.026,road);
   for(let i of [-1,1]){
     tile(m,.41*i,.009,0,.017,9,paint);
     if(busy){
       for(let j=0;j<12;j++)tile(m,i*.226,.011,-4.131+j*.751,.016,.332,paint);
       for(let j=0;j<4;j++)if(!(j===1&&i===1))m.at(i*.461,0,-3.83+2.441*j,-i*H,1,()=>lampPost(m,0,0));
     }
   }
   for(let j=0;j<14;j++)tile(m,0,.01,-4.196+j*.633,.029,.349,busy?yellow:paint);
   for(let s of [-1,1]){
      tile(m,-.203*s,.012,4.08*s,.377,.037,paint);
      if(busy)for(let i=0;i<8;i++)tile(m,(i-3.5)*.102,.014,4.299*s,.051,.191,paint)
   }
 }
 function crossing(m,x,z,lit){
   tile(m,x,.001,z,1.014,1.014,asphalt);
   if(!lit)return;
   for(const s of [-1,1]){
     m.box(x+s*.46,.202,z-s*.459,.028,.408,.028,steel);
     m.box(x+s*.46,.395,z-s*.459,.058,.14,.065,0x203547);
     m.box(x+s*.46,.471,z-s*.459,.089,.015,.089,0x1a3042)
   }
 }
 const bridgeHeights=new Map([[-25,.23],[-15,.483],[5,.691],[25,.315]]);
 function ramp(z){return clamp((5-Math.abs(10-z))*.425)}
 function deckY(x,z){return (bridgeHeights.get(x)||0)*ramp(z)+.013}
 function bridge(m,x){
   const signature=x===5,arch=x===-15;
   const color=arch?0xb77950:signature?0xf0eee3:0x8aa197;
   const width=signature?1.44:1.183;
   m.at(x,0,10,0,1,()=>{
     const road=z=>deckY(x,z+10);
     for(let i=0;i<20;i++){
       let a=-5+i*.5,b=a+.502,y=road(a),v=road(b),t=Math.atan2(v-y,b-a);
       m.at(0,(y+v)*.5,(a+b)*.5,0,1,()=>{
         m.box(0,-.094,0,width,.168,.527,arch?0x9e5f3c:0x60717b);
         tile(m,0,.012,0,width,.533,walk);tile(m,0,.021,0,.863,.535,asphalt);
         tile(m,0,.026,0,.024,.342,yellow);
         for(const j of [-1,1]){
            tile(m,j*.403,.03,0,.021,.528,paint);
            m.box(j*(width/2-.022),.044,0,.043,.075,.527,color);
            m.box(j*(width/2-.022),.083,0,.048,.012,.527,steel);
            if(signature)m.box(j*(width/2-.022),-.067,0,.055,.048,.529,0x2e8dbe)
         }
       },0,-t)
     }
     if(signature){
       for(const j of [-1,1]){
          const z=j*1.894;
          m.box(0,-.143,z,1.862,1.271,.493,0x8c999a);
          for(const i of [-1,1]){
             m.block(i*.641,1.94,z,.172,3.29,.26,color,.116,.137,-i*.312);
             m.block(i*.34,3.755,z,.127,.405,.158,color,.052,.136,-i*.032);
             m.box(i*.308,3.98,z,.074,.052,.113,shine(0xff4818));
             for(let k=0;k<11;k++){
               const outward=k>4,p=outward?k-5:k;
               const dest=z+j*(outward?.423*(p+1):-.354*(p+1));
               const y=2.37+p*.232;
               m.beam([i*(.662-(y-.28)*.1),y,z],[i*.673,road(dest)+.1,dest],.017,0xfff1d9,4);
             }
          }
          m.box(0,3.392,z,.738,.118,.17,0xe6f0eb);
          m.box(0,1.455,z,1.071,.119,.184,color);
       }
     }else{
       for(let z=-3;z<4;z+=2){
         m.box(0,-.068,z,1.326,.948,.352,0x919b96);
         if(arch)for(const i of [-1,1]){
           m.box(i*.561,.629,z,.127,.671,.128,0xbd7f51);m.box(i*.561,.995,z,.156,.112,.16,lamp);
           m.at(i*.54,-.39,z+1,H,1,()=>m.ring(0,0,0,1.027,.149,.142,color,12,-H,H),0,0)
         }
       }
     }
   })
 }
 function pontoon(m,x,z,d,r){
   m.at(x,0,z,d,1,()=>{
     for(let j of [-1,1])for(let i=0;i<5;i++)m.cyl(.36*j,-.278,i*.474,.034,.55,0x6c574c,5);
     m.box(0,-.112,1.011,.817,.111,2.22,0x987252);
     for(let i=0;i<17;i++)m.box(0,-.052,i*.126,.844,.038,.107,tint(0xbd9166,.91+r()*.17));
     for(let j=0;j<3;j++)m.box(.603,-.115,.312+j*.644,.572,.094,.087,0xbaa378);
     for(let j of [-1,1])m.box(j*.38,.031,2.034,.037,.201,.037,0xefefdc);
   })
 }
 function coast(m,r){
   tile(m,0,-.395,10,248,9.462,water);
   for(const s of [-1,1]){
     let z=10+4.298*s;
     m.box(0,-.37,z+s*.18,206,.723,.695,0x8e9393);
     tile(m,0,.003,z+s*.104,206,.593,0xd4c8ac);
     tile(m,0,.014,z-s*.121,206,.053,0xf3e7ca);
     for(let j=-109;j<110;j++){
       if(bridgeHeights.has(Math.round(j*.493)))continue;
       const x=j*.493;
       m.box(x,-.296,z-s*.179,.061,.524,.06,0x63554c);
       if(j%4===1)tree(m,x,z+s*.211,.391+r()*.284,leaf[Math.abs(j)%5],r,.016);
       if(j%8===0)lampPost(m,x,z+.041*s,-s)
     }
   }
   for(let x of [-20.1,-9.56,-3.7,1.18,10.316,17.51,22.08])pontoon(m,x,5.828,0,r);
   for(let x of [-18.522,-9.89,1.5,8.88,19.135])pontoon(m,x,14.175,pi,r);
   for(let x of bridgeHeights.keys())bridge(m,x);
   // Quayside shipping yard on the western approach.
   for(let i=-34;i<=-27;i+=1.43){
     for(let j=0;j<5;j++){
       const col=[0xb25137,0x127c9d,0xe09438,0x527165,0x994036][r()*5|0];
       m.box(i,.178,3.2-j*.519,.94,.355,.391,col);
       if(r()>.34)m.box(i,.51,3.2-j*.519,.94,.344,.391,tint(col,1.17))
     }
     if(Math.round(i*10)%2===0){
       m.box(i,1.12,4.19,.186,2.24,.287,0xf3b42b);
       m.box(i,1.766,5.48,.296,.21,4.432,0xe9a33a);
       m.beam([i,2.21,4.175],[i,1.896,7.619],.037,0x536378,4);
       m.box(i,1.416,6.934,.026,.877,.028,steel)
     }
   }
   for(let x of [-33.07,-30.45]){
     m.box(x,.403,-2.72,2.34,.82,2.638,0x507084);
     for(let j of [-1,1]){
       m.box(x+j*.592,.381,-1.384,.983,.624,.058,0x395162);
       m.block(x+j*.594,.89,-2.72,1.193,.206,2.78,0xc5cccf,.076,2.68)
     }
   }
   for(let i=0;i<3;i++)for(let j of [0,1]){
      const x=-28.032+j*1.187,z=-3.682+i*1.071;
      m.cyl(x,.712,z,.491,1.422,0xcacac1,9);
      m.cyl(x,1.348,z,.51,.087,0xc1633f,9);
      m.cyl(x,1.513,z,.491,.181,0xe5e9e2,9,.103)
   }
 }
 function streetGrid(m){
   for(let i=-3;i<=2;i++)for(let j=-4;j<=3;j++){
      const x=i*10+5,z=j*10+5;
      const busy=Math.abs(i)<2||j===-1;
      crossing(m,x,z,busy);
      if(i<2)m.at(x+5,0,z,H,1,()=>street(m,j>=-2&&j<=1));
      if(j<3&&j!==0)m.at(x,0,z+5,0,1,()=>street(m,busy));
   }
 }
 function makeBase(){
   const r=rng(117);const m=new Mesh();
   outskirts(m,r);coast(m,r);streetGrid(m);Sky.bay?.build(m);
   return {key:'ground',data:m.finish(),leaves:m.leaves,fx:[],n:-1}
 }
 let base;
 const patches=new Map();
 function district(id,n,utopia=false,preview=false){
   const key=[id,n,utopia,preview].join('/');
   if(patches.has(key)){
     const t=patches.get(key);patches.delete(key);patches.set(key,t);return t
   }
   const m=new Mesh(),fx=[];
   const site=R.spots[n],x=preview?0:site.x,z=preview?0:site.z;
   if(!preview)m.parking=n;
   const seed=(id+54)*571+(preview?12:n)*89;
   m.at(x,0,z,0,1,()=>{
     if(id<0&&utopia)Sky.utopia.reserve(m,n,seed);
     else if(id<0)vacant(m,seed);
     else Sky.districts.build(m,fx,id,seed,utopia);
     if(preview){
        for(let j=0;j<4;j++)m.at(0,0,0,j*H,1,()=>{
          m.at(4.991,0,0,0,1,()=>street(m,true));crossing(m,5,5,false)
        });
        m.box(0,-.188,0,11.01,.328,11.01,0x527884);
        m.box(0,-.39,0,10.972,.112,10.972,0x1c4856)
     }
   });
   const value={data:m.finish(),studios:m.atelier,leaves:m.leaves,spans:m.spans,deck:m.deckEnd,cars:m.cars||[],locals:m.locals||[],fx,id,n,x,z,utopia,preview,key};
   if(patches.size>=78)patches.delete(patches.keys().next().value);
   patches.set(key,value);return value
 }
 function block(s){
    base??=makeBase();
    const parts=[base];
    for(const p of R.spots)parts.push(district(s.slots[p.n],p.n,R.openCity(s)));
    return parts
 }
 return {block,bridgeHeights,district,ramp,deckY,tree,car,parkedCar,carName,tile,line,lampPost,water,clamp,H,asphalt,steel,leaf,bungalow}
})();
