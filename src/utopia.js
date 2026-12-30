'use strict';
// At the Singularity the existing city becomes the foundation for an elevated
// transit system. Unzoned land becomes public gardens until the player builds.
Sky.utopia=(()=>{
 const {sin,cos,tau,rng,shine,tint}=Sky.mesh,{tile,line,H,tree,leaf}=Sky.world;
 const shell=0xe6f5ee,shadow=0x418297,glass=0x197897,sky=0x62cbd4,ice=shine(0x66faff),warm=shine(0xffdc8b);
 const cobalt=0x195176,green=0x74bf56,teal=0x1f9a79,wood=0xdbb179;
 const bronze=0xe69a4f,amber=0xfbc560;
 function sleeve(m,x,y,z,r,h,c,n,t=r){
    m.tube([x,y-h*.5,z],[x,y+h*.5,z],r,t,c,n,0,false)
 }
 function front(m,x,y,z,w,h,c){
    const a=x-w*.5,b=x+w*.5,l=y-h*.5,j=y+h*.5;
    m.poly([[a,l,z],[b,l,z],[b,j,z],[a,j,z]],c)
 }
 function skydeck(m,y,r,n=52){
    // One continuous strip for each material. The underside is visible on foot.
    const section=[[-.171,.068,shell],[-.117,.088,ice],[.117,.088,shell],[.171,.068,bronze],
       [.171,-.017,ice],[.151,-.063,shell],[-.151,-.063,glass],[-.171,-.017,shell]];
    let p;
    for(let i=0;i<=n;i++){
       const a=i*tau/n,q=section.map(([w,h])=>[(r+w)*sin(a),y+h,(r+w)*cos(a)]);
       const center=[r*sin(a),y,r*cos(a)];
       if(i)for(let j=0;j<q.length;j++){
          const k=(j+1)%q.length;
          m.poly([p[j],q[j],q[k],p[k]],section[j][2],center)
       }
       p=q
    }
 }
 function orchard(m,x,y,z,r,a=1){
    m.cyl(x,y,z,r*.793,.172*a,shadow,16,r);
    sleeve(m,x,y+.113*a,z,r,.092*a,shell,16);
    sleeve(m,x,y+.166*a,z,r*.97,.044*a,ice,16);
    m.cyl(x,y+.206*a,z,r*.879,.091*a,green,16);
    for(let i=0;i<10;i++){
       const k=i*tau/10,d=r*(i%3===0?.721:.798);
       const h=(.191+(i%4)*.067)*a,s=sin(k),c=cos(k),u=x+d*s,v=z+d*c;
       const color=[0x188868,0x369657,0x79ba33,0x8fc83b][i%4];
       sleeve(m,u,y+.237*a+.29*h,v,.154*a,h*.58,color,5,.167*a);
       sleeve(m,u,y+.237*a+.823*h,v,.167*a,h*.489,tint(color,1.13),5,0);
       if(i%3===1&&r>1){
         const z0=z+r*c,x0=x+r*s,w=.19*a;
         m.poly([[x0-w*c,y+.16*a,z0+w*s],[x0+.04*s,y-.24*a,z0+.04*c],[x0+w*c,y+.16*a,z0-w*s]],color,[x,y,z])
       }
    }
 }
 function station(m,x,z){
    // High platforms are supported by hollow split pylons, leaving road space underneath.
    const north=z<0;
    m.at(x,0,z,0,1,()=>{
       for(let i=0;i<4;i++)m.at(0,0,0,i*H+.7854,1,()=>{
           m.block(0,2.006,.664,.161,4.031,.173,shell,.269,.264,0,.242);
           m.block(0,2.257,.617,.041,3.394,.096,ice,.069,.111,0,.248)
       });
       m.cyl(0,4.048,0,1.114,.611,shadow,16,1.61);
       m.cyl(0,4.408,0,1.614,.145,shell,16);
       m.cyl(0,4.511,0,1.569,.088,ice,16);
       m.cyl(0,4.56,0,1.521,.021,0x355878,16);
       for(let i=0;i<4;i++)m.at(0,0,0,i*H+.7854,1,()=>{
           m.block(0,4.841,.978,.282,.604,.221,silver,.149,.175,0,.089);
           m.box(0,4.61,1.239,.531,.075,.328,green)
       });
       const h=north?(x>0?3.42:2.56):.69;
       m.cyl(0,5.177,0,1.723,.107,shell,16,1.568);
       m.cyl(0,5.239,0,1.577,.042,ice,16);
       m.cyl(0,5.294,0,1.343,.128,0x64ae4f,16);
       m.cyl(0,5.307+h/2,0,.864,h,0x16798d,12,.617);
       for(let j=1;j<h/.237;j++){
          let r=.879-j*.237/h*.244;
          sleeve(m,0,5.303+j*.237,0,r,.068,j%4?0x73bccc:ice,12)
       }
       for(let i=0;i<3;i++)m.at(0,0,0,i*tau/3,1,()=>{
          m.block(0,5.3+h*.5,1.112,.224,h,.169,shell,.078,.085,.041,-.481);
          m.tube([0,5.301,1.214],[.041,5.302+h,.679],.031,.019,amber,4,.785,false)
       });
       orchard(m,0,5.32+h,0,north?1.171:.921,.752);
       m.ball(0,5.619+h,0,.436,.418,.436,0x54c7cb,10,5);
       sleeve(m,0,5.656+h,0,.448,.052,ice,12);
       m.cyl(0,6.034+h,0,.121,.112,bronze,8,.047);
       if(north){
          sleeve(m,0,6.246+h,0,.033,.338,shell,6,.019);
          m.cyl(0,6.424+h,0,.046,.047,warm,6)
       }
    })
 }
 const silver=0xc2dfe6;
 function beacon(m,fx){
    // Three interlocking, tapering ribs grow out of the old civic crossroads.
    const R=3.923;
    for(let k=0;k<3;k++){
       const pt=(i,r=0)=>{
          const a=k*tau/3+.719+i*.093,d=.348+r+.522*Math.sin(.191*i);
          return [d*sin(a),.119+i*.552,d*cos(a)]
       };
       for(let i=0;i<21;i++){
          const r=.063+Math.sin(i*.135)*.087;
          m.tube(pt(i),pt(i+1),r,r+.004,shell,5,.785,false);
          m.tube(pt(i,r*.91),pt(i+1,r*.91),.046,.046,ice,3,.785,false)
       }
    }
    m.cyl(0,5.489,0,.213,9.738,0x158f9e,12,.311);
    m.cyl(0,10.373,0,.353,1.907,0x18799d,12,.177);
    for(let j=0;j<5;j++){
       const h=6.019+j*.877,r=1.631-j*.184;
       orchard(m,0,h,0,r,.946);
       sleeve(m,0,h+.581,0,r*.658,.684,j%2?0x2379a2:0x218ca6,16,r*.532);
       sleeve(m,0,h+.637,0,r*.614,.056,j%2?ice:sky,16);
       for(let i=0;i<8;i++){
          const a=i*tau/8,s=sin(a)*r,c=cos(a)*r;
          m.tube([s*.659,h+.232,c*.659],[s*.53,h+.911,c*.53],.033,.023,silver,3,0,false)
       }
       sleeve(m,0,h-.091,0,r*.715,.046,j%2?warm:ice,16)
    }
    const sy=9.091;
    skydeck(m,sy,R);
    for(let j=0;j<6;j++){
       const a=tau*j/6,x=R*cos(a),z=R*sin(a);
       m.tube([x*.21,7.86,z*.21],[x,sy-.072,z],.122,.056,shell,5,.785,false);
       m.tube([x*.21,8.022,z*.21],[x*.998,sy-.047,z*.998],.027,.028,bronze,4,.785,false);
       if(j%2){
          const u=x*1.221,v=z*1.221;
          m.tube([x*.896,sy-.19,z*.896],[u,sy-.212,v],.097,.193,shell,5,.785,false);
          orchard(m,u,sy-.186,v,.692,.645);
          m.ball(u,sy+.067,v,.344,.301,.344,sky,8,4);
          sleeve(m,u,sy+.137,v,.343,.031,ice,8);
          m.cyl(u,sy+.371,v,.08,.057,amber,6,.032)
       }
    }
    m.cyl(0,11.14,0,.63,1.69,glass,14,.157);
    m.orbit(.621,()=>{
       m.tube([0,10.328,0],[0,11.869,-.414],.065,.031,silver,4,.785,false);
       m.tube([0,10.612,-.077],[0,11.833,.032],.024,.048,amber,4,.785,false)
    },7);
    for(let i=0;i<4;i++)sleeve(m,0,10.414+.346*i,0,.614-.095*i,.043,i===1?warm:ice,14);
    m.cyl(0,11.903,0,.547,.426,shell,14,.945);
    m.cyl(0,12.156,0,.957,.107,ice,16);
    m.cyl(0,12.204,0,.596,.166,cobalt,16);
    // Facets have their own light levels so the source still reads in daylight.
    const bands=[0x289fc8,0x32c5e6,0x55dbef,0x8af9ec,0xb4ffeb,0xe5fff6];
    for(let i=0;i<6;i++){
       const a=(i-3)*tau/12,b=(i-2)*tau/12;
       const v=j=>[.616*sin((j+.5*i)*tau/12)*cos(a),13.041+.916*sin(a),.616*cos((j+.5*i)*tau/12)*cos(a)];
       const w=j=>[.616*sin((j+.5*(i+1))*tau/12)*cos(b),13.041+.916*sin(b),.616*cos((j+.5*(i+1))*tau/12)*cos(b)];
       for(let j=0;j<12;j++){
          if(i>0)m.poly([v(j),v(j+1),w(j)],shine(bands[i]));
          if(i<5)m.poly([w(j),w(j+1),v(j+1)],shine(tint(bands[i],.896)))
       }
    }
    m.orbit(.774,(i)=>{
       const h=i%2?.496:.796;
       m.block(0,12.17+h*.5,.072,.163,h,.151,amber,.059,.069,0,-.119);
       m.tube([0,12.17,.176],[0,12.19+h,-.021],.034,.019,warm,4,.785,false)
    },8);
    m.cyl(0,14.002,0,.074,1.506,warm,7,0);
    for(let i=0;i<2;i++)m.at(0,13.058,0,.419+.74*i,1,()=>{
       m.ring(0,0,0,1.383+i*.462,.113,.087,i?0xf9c566:ice,32)
    },-.611+i*.893,1.064);
    fx.push({type:'sun',v:[0,13.041,0]})
 }
 function glasshouse(m,x,z,k=1){
    m.at(x,0,z,0,k,()=>{
      m.cyl(0,.094,0,1.347,.176,shadow,14,1.43);
      m.cyl(0,.205,0,1.459,.099,shell,14);
      sleeve(m,0,.294,0,1.389,.067,ice,14);
      const c=[0x237da1,0x2f95b5,0x43b1b4,0x6ad2c5];
      for(let i=0;i<4;i++){
        const a=i*Math.PI/8,b=a+Math.PI/8,y=.321+1.178*sin(a),h=1.178*(sin(b)-sin(a));
        const r=1.328*cos(a),t=1.328*cos(b);
        sleeve(m,0,y+h/2,0,r,h,c[i],16,i===3?0:t);
        sleeve(m,0,y,0,r+.009,.037,shell,16);
        m.orbit(0,j=>{
           const z=r+.015,Z=t+.015;
           m.poly([[-.026,y,z],[.026,y,z],[.026,y+h,Z],[-.026,y+h,Z]],silver,[0,.31,0]);
           if((j+i)%5===0){
              m.poly([[.061*r,y,z-.015*r],[.253*r,y,z-.05*r],[.243*t,y+h,Z-.051*t],[.063*t,y+h,Z-.015*t]],tint(c[i],1.149),[0,.31,0])
           }
        },16)
      }
      m.orbit(1.441,()=>{
         front(m,0,.158,.019,.514,.303,cobalt);
         front(m,0,.157,.023,.396,.261,glass);
         front(m,0,.143,.027,.025,.252,shell);
         front(m,0,.264,.031,.383,.032,warm);
         tile(m,0,.307,.036,.527,.19,shell)
      },4);
      m.cyl(0,1.489,0,.251,.125,shell,10,.183);
      m.cyl(0,1.569,0,.126,.073,ice,10,.089)
    })
 }
 function habitat(m,x,z,h){
    const n=Math.round(h/.377);
    for(let i=0;i<n;i++)m.at(x,.068+.377*i,z,.16*i,1,()=>{
      const w=1.774-.058*i;
      m.box(0,.152,0,w,.333,1.161,0x226b8e);
      m.box(0,.329,0,w+.237,.084,1.36,i%3===2?0x94c857:shell);
      m.box(0,.242,0,w+.029,.031,1.207,i%4?0x62b3cc:ice);
      m.box(w*.428,.162,0,.064,.344,1.171,shell);
      for(let s of [-1,1]){
         for(let j=-1;j<=1;j++)front(m,w*.224*j,.155,.607*s,.023,.272,sky);
         front(m,w*.098*s,.17,.611*s,w*.15,.078,i%3?0x4098ac:warm);
         if(!i){
           front(m,0,.12,.618*s,.326,.253,cobalt);
           front(m,0,.194,.621*s,.278,.029,ice)
         }
      }
      if(i===n-1){
        tile(m,0,.389,0,w*.91,1.198,green);
        m.box(.031,.472,.107,w*.614,.163,.738,teal)
      }
    })
 }
 // Public land stays an organic part of the city at the singularity.
 // Neighborhoods along the water are deliberately kept below the rail line.
 const allocation=[
    2,1,5,0,3, 4,2,0,3,5, 1,5,0,4,1,
    0,4,5,2,1, 3,4,0,0,2, 1,5,2,6,3
 ];
 const reserves=[
    ['Rain Garden','water'],['The Lyre','music'],['The Orangery','sun'],['Sky Terrace','city'],
    ['Solstice Court','spark'],['New Acre','tree'],['Hedge Maze','network']
 ];
 const gardens=n=>reserves[allocation[n]];
 const mint=0x7eb886,concrete=0xd6ddcb,velvet=0x2e8561,russet=0xa45536;
 function ground(m,c){
    tile(m,0,.003,0,9.083,9.08,concrete);
    tile(m,0,.007,0,8.689,8.685,c)
 }
 function arc(m,x,z,r,w,y,c,a=0,b=tau,n=32){
    let last;
    for(let i=0;i<=n;i++){
       const angle=a+(b-a)*i/n;
       const p=[x+r*sin(angle),z+r*cos(angle)];
       if(i)line(m,...last,...p,w,y,c);
       last=p
    }
 }
 function verge(m,r,k,flags=15){
    for(let i=0;i<4;i++)if(flags&(1<<i)){
       m.at(0,0,0,i*H,1,()=>{
          for(let j=-3;j<=3;j++){
             if(!j||r()<.18)continue;
             const x=j*1.095+(r()-.5)*.277,z=3.975+(r()-.5)*.259;
             const h=.629+r()*.764;
             if(k>1&&j>0&&i%2)tree(m,x,z,h,leaf[(3+j+i)%7],r);
             else{
                m.cyl(x,h*.47,z,h*.253,h*.889,k===1?velvet:leaf[(3+j+i)%7],6,h*.171);
                m.cyl(x,h*.93,z,h*.187,h*.329,tint(k===1?velvet:leaf[(3+j+i)%7],1.16),6,.022)
             }
          }
          if(k!==0)line(m,-3.547,3.564,3.547,3.564,.197,.019,concrete)
       })
    }
 }
 function lawn(m,s,seed,n){
    const r=rng(seed^301771);
    for(let i=0;i<n;i++){
       const x=(r()-.5)*7.37,z=(r()-.5)*7.36,b=.346+r()*.678;
       tile(m,x,.0087+i*.000036,z,b,b*(.37+r()*.721),tint(s,.92+r()*.17))
    }
 }
 function wetland(m,n,seed,r){
    const grass=0x69a963,bay=0x228997;
    ground(m,grass);lawn(m,grass,seed,22);
    function shore(a,offset,y){
       const k=1+.142*cos(3*a)+.081*sin(a*5)+.043*sin(2*a);
       return [(3.119*k+offset)*cos(a)-.31,y,(2.561*k+offset)*sin(a)+.09]
    }
    let prev;
    for(let j=0;j<=41;j++){
       const a=j*tau/41,b=[shore(a,.244,.029),shore(a,.065,.036),shore(a,0,.025),shore(a,-.298,.024)];
       if(prev){
          for(let k=0;k<3;k++)m.poly([prev[k],b[k],b[k+1],prev[k+1]],[0xe4ce9a,0x66816b,0x4cb3a1][k],[0,-1,0]);
          m.poly([prev[3],b[3],[0,.025,0]],j%7===0?0x218b99:bay,[0,-1,0])
       }
       prev=b;
       if(j%3===0){
          const [x,y,z]=b[3];
          for(let k=0;k<4;k++)m.cyl(x+.261*(r()-.5),.042,z+.239*(r()-.5),.043+r()*.083,.017,k===1?0xccdf7d:0x84b34e,5)
       }
    }
    // A short timber viaduct follows the shallows between two planted islets.
    const path=[[-1.442,-4.54],[-1.436,-1.314],[.967,.835],[.97,4.54]];
    for(let i=1;i<path.length;i++){
       const [x,z]=path[i-1],[u,v]=path[i];
       line(m,x,z,u,v,.532,.051,wood);
       const a=Math.atan2(u-x,v-z),steps=Math.floor(Math.hypot(u-x,v-z)/.166);
       for(let j=0;j<steps;j++){
          const t=(j+.5)/steps;
          m.at(x+t*(u-x),.055,z+t*(v-z),a,1,()=>{
             tile(m,0,0,0,.547,.149,tint(wood,.91+r()*.071));
             if(j%5===2)for(let d of [-1,1])m.box(d*.254,.016,0,.032,.144,.032,0x735133)
          })
       }
    }
    for(let k of [-1,1]){
       const u=k*1.62-.281,v=-k*.72;
       m.cyl(u,.031,v,.711,.078,0x476b52,11,.669);
       m.cyl(u,.079,v,.65,.021,0x96c460,11);
       tree(m,u,v,1.179,leaf[k+2],r,.09)
    }
    for(let j=0;j<20;j++){
       const x=(r()-.5)*4.98,z=(r()-.5)*3.041;
       tile(m,x,.038,z,.079+r()*.221,.024,j%3?0x58bab6:0xb1e7d2)
    }
    for(let k=0;k<9;k++){
       const [x,y,z]=shore((k+.3)*tau/9,.561,.03);
       if(Math.abs(x-(z<0?-1.34:.92))<.48)continue;
       tree(m,x,z,.623+r()*.653,leaf[k%7],r)
    }
    for(let k of [-1,1])for(let i=0;i<5;i++)tree(m,(i-2)*.66+1.862*k,-k*3.804,.67+r()*.736,leaf[i],r)
 }
 function lyre(m,n,seed,r){
    ground(m,0x7dae57);lawn(m,0x7dae57,seed,19);
    tile(m,0,.013,.434,6.931,6.54,concrete);
    tile(m,0,.019,-1.219,3.891,2.205,wood);
    Sky.parklife.keyboard(m);
    line(m,0,-4.51,0,4.522,.363,.024,whiteStone);
    for(let d of [-1,1]){
       line(m,3.547*d,0,4.534*d,0,.331,.024,whiteStone);
       for(let j=0;j<3;j++)tree(m,d*(2.208+j*.622),-2.939,.934+r()*.56,leaf[j+1],r)
    }
    // Fan-shaped terraces leave two central aisles and four side entrances.
    for(let j=0;j<6;j++){
       const z=-.442,rad=1.589+j*.284,ht=.139+.092*j;
       for(let i=0;i<22;i++){
          if(i===10||i===11)continue;
          const a=(i-10.5)*.123;
          m.at(rad*sin(a),0,rad*cos(a)+z,a,1,()=>{
             m.box(0,ht*.5,0,rad*.127,ht,.279,j%2?0xc58b59:0xb37551);
             m.box(0,ht+.024,0,rad*.122,.051,.209,(i+2*j)%7===1?shell:0xefa456)
          })
       }
    }
    // Electroacoustic shell. Each petal is a structural arch with a warm lining.
    for(let j=-4;j<=4;j++){
       const x=j*.399,h=1.934-.055*j*j;
       const points=[[x,0,-2.026],[x,h*.669,-2.49],[x,h,-1.702],[x,h+.115,-.753],[x,h+.016,-.391]];
       for(let k=0;k<4;k++){
          const a=points[k],b=points[k+1];
          m.poly([[x-.204,a[1],a[2]],[x+.204,a[1],a[2]],[x+.204,b[1],b[2]],[x-.204,b[1],b[2]]],j%2?shell:0xf8ce89,[0,.518,-.949]);
          if(j%2===0)m.beam([x+.183,a[1]-.021,a[2]],[x+.183,b[1]-.021,b[2]],.032,cobalt,4)
       }
       m.box(x,h-.016,-.396,.161,.045,.068,warm)
    }
    for(let j of [-1,1]){
       m.box(j*1.419,.361,-.656,.259,.719,.305,0x263d55);
       for(let i=0;i<3;i++)m.beam([j*1.419,.143+i*.209,-.498],[j*1.419,.143+i*.209,-.476],.079,steelBlue,7)
    }
    for(let j=0;j<3;j++)m.box(0,.116+j*.068,-1.739+j*.231,.517,.057,.097,bronze);
    for(let i=-3;i<=3;i++)if(i!==0)tree(m,i*1.098,3.88,.658+r()*.546,leaf[i+3],r)
 }
 const whiteStone=0xe2dfc8,steelBlue=0x478393;
 function hotHouse(m,n,seed,r){
    ground(m,0x5aa660);
    for(let i=0;i<4;i++)m.at(0,0,0,i*H,1,()=>{
       line(m,0,0,0,4.57,.349,.024,whiteStone);
       line(m,-3.269,3.274,3.269,3.274,.283,.026,wood);
       for(let j=-4;j<=4;j++)if(j){
          const h=.57+r()*.512;
          m.cyl(j*.896,h*.421,3.968,h*.226,h*.814,j%2?velvet:0x82be5f,5,h*.156)
       }
    });
    glasshouse(m,-1.533,-1.616,.963);
    for(let j=0;j<3;j++){
       const x=[1.716,1.763,-1.688][j],z=[-1.637,1.522,1.731][j];
       if(j===1){
          m.cyl(x,.022,z,1.259,.042,0x8fd0bb,13);
          m.cyl(x,.041,z,.994,.022,0x1d988a,13);
          m.cyl(x,.072,z,.436,.088,0x84b544,8);tree(m,x,z,1.046,leaf[j+1],r,.123);
       }else{
          for(let k=0;k<6;k++){
             const a=k*tau/6;
             m.cyl(x+sin(a)*.85,.045,z+cos(a)*.85,.366,.078,k%2?0xbacf53:velvet,6);
             tree(m,x+sin(a)*.85,z+cos(a)*.85,.641+r()*.437,leaf[(j+k)%7],r,.061)
          }
       }
    }
 }
 function terrace(m,n,seed,r){
    ground(m,0x93b76c);verge(m,r,1);
    tile(m,0,.014,0,6.654,6.644,0xaabcb7);
    for(let d of [-1,1]){
       line(m,0,0,4.518*d,0,.389,.027,whiteStone);
       line(m,0,0,0,4.518*d,.439,.027,whiteStone)
    }
    habitat(m,-1.793,-1.766,2.61+r()*.882);
    // Two U-shaped apartment courts and a common roof garden.
    for(let j=0;j<3;j++){
       const x=j===2?-1.828:1.76,z=j?1.71:-1.787;
       m.at(x,0,z,j*H,1,()=>{
          tile(m,0,.024,0,2.541,2.533,0x70b465);
          for(let k of [-1,0,1]){
             const len=k?1.801:2.827,h=.678+.281*((j+k+1)%3);
             m.at(k*1.079,0,k?0:-1.149,k?H:0,1,()=>{
                m.box(0,h*.5,0,len,h,.609,0x236579);
                Sky.atelier.pin(m,Sky.parklife.arcade,len,h);
                m.box(0,h+.011,0,len+.051,.067,.692,shell);
                for(let i=.256;i<h;i+=.357)m.box(0,i,0,len+.062,.059,.714,creamStone);
                for(let b=-2;b<=2;b++)m.box(b*len*.186,h*.5,0,.036,h,.651,b%2?sky:0x99d8d1);
                m.box(0,h+.071,0,len*.893,.079,.526,j%2?0x91c14f:0x39986d)
             })
          }
          tree(m,0,.294,.767,leaf[j],r)
       })
    }
 }
 const creamStone=0xf3d7ad;
 function solstice(m,n,seed,r){
    ground(m,0x62975e);verge(m,r,2,5);
    for(let j=0;j<4;j++)m.at(0,0,0,j*H,1,()=>{
       line(m,0,0,0,4.539,.562,.023,whiteStone);
       for(let i=0;i<4;i++)tree(m,.917+i*.748,3.032-i*.6,.59+r()*.46,leaf[(j+i)%7],r)
    });
    m.cyl(0,.018,0,2.577,.025,whiteStone,29);
    m.cyl(0,.033,0,2.027,.022,0x2b9292,29);
    arc(m,0,0,2.273,.078,.046,0xce8a51);
    m.cyl(0,.122,0,.768,.211,cobalt,11,.851);
    m.cyl(0,.222,0,.733,.043,bronze,11);
    // A tilted sundial. The central bead and its large ring are visible from the quay.
    for(let i of [-1,1])m.at(0,1.556,0,i*.491,1,()=>{
       m.ring(0,0,0,1.285,.083,.135,i>0?shell:bronze,25);
       m.ring(0,0,0,1.196,.029,.024,i>0?ice:warm,25)
    },i*.477,i*.258);
    m.beam([-.27,.154,0],[.331,3.018,0],.043,bronze,7);
    m.ball(0,1.52,0,.415,.415,.415,warm,11,6);
    for(let k=0;k<19;k++){
       const a=tau*k/19;
       m.cyl(sin(a)*1.818,.097,cos(a)*1.818,.042,.167,0x59e1dc,5,.025)
    }
 }
 function allot(m,n,seed,r){
    ground(m,0x7aab51);lawn(m,0x7aab51,seed,13);verge(m,r,1,10);
    line(m,-4.518,0,4.518,0,.299,.029,wood);
    line(m,0,-4.518,0,4.518,.418,.025,whiteStone);
    for(let j=0;j<4;j++)m.at(0,0,0,j*H,1,()=>{
       const bed=[0x286e56,0xcac546,0xdc9b45,0x4c9954,0xabe350,0x6a454b];
       for(let k=0;k<4;k++){
          const x=.682+k*.732;
          m.box(x,.057,1.563,.603,.092,2.447,0xa3754e);
          m.box(x,.119,1.563,.514,.048,2.366,bed[(k+j)%6]);
          for(let i=0;i<5;i++)m.block(x,.177,.676+i*.422,.423,.193,.354,bed[(2*k+j)%6],.233,.148)
       }
       if(j===1||j===3){
          m.box(1.871,.233,3.523,2.964,.42,.868,glass);
          m.block(1.871,.602,3.523,3.073,.361,.99,0x63c9cb,3.073,.086);
          for(let i=0;i<=7;i++)m.block(.372+i*.428,.612,3.523,.049,.366,1.029,whiteStone,.049,.071)
       }
    })
 }
 function reserve(m,n,seed){
    const kind=allocation[n];
    if(kind===6){Sky.atelier.pin(m,Sky.parklife.detail,n,kind);return Sky.hedge.build(m)}
    const r=rng(seed),angle=kind===3||kind===0||kind===1?0:H*(Math.floor(n/5)%4);
    m.at(0,0,0,angle,1,()=>{
       Sky.atelier.pin(m,Sky.parklife.detail,n,kind);
       [wetland,lyre,hotHouse,terrace,solstice,allot][kind](m,n,seed,r)
    })
 }
 function cabins(m,t){
    // Driverless cabins orbit the central sky garden.
    for(let j=0;j<5;j++){
       const a=(t*.474+tau*j/5)%tau,x=3.929*sin(a),z=3.929*cos(a);
       m.at(x,9.198,z,a+H,1,()=>{
          m.block(0,.13,0,.337,.275,.722,0x18506d,.281,.515);
          m.box(0,.036,0,.357,.063,.713,ice);
          m.box(0,.263,0,.295,.078,.549,shell);
          for(let s of [-1,1])m.at(0,0,0,s*H,1,()=>{
             front(m,0,.163,.159,.521,.124,glass);
             front(m,0,.155,.163,.026,.156,silver);
             front(m,.179*s,.156,.165,.121,.084,warm)
          })
       })
    }
 }
 return {beacon,station,reserve,gardens,sky:cabins}
})();

