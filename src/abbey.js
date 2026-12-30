'use strict';
// The Abbey of the Tides. All dimensions of the interior are in metres.
// The rings on the floor are a tidal calendar with twelve concentric courses.
Sky.abbey=(()=>{
 const {shine:L,sin,cos,tint,tau,rng}=Sky.mesh,pi=Math.PI;
 const stone=0xd2bb9d,bone=0xf2dfbd,ink=0x2a2431,lime=0xbba48b,grout=0x84756b,
    slate=0x37415b,dark=0x22253d,metal=0x745132,brass=0xe7a447,gold=0xffd57a,oak=0x703c2b,
    lamp=L(0xffeca7),lead=0x372c48,star=L(0xfff1bc),paper=0xfff2ce,
    gems=[0x4dbfeb,0x193baf,0xe44b32,0xffac37,0x4a7bcf,0x8be6ec,0xcb2957,0x7963c6,0xfff1b5,0x5ab897].map(L);
 const R=4.28,step=4.5,tall=14.97,base=8.96,roseY=9.18,roseR=3.09,end=15.75;
 function archY(x,b,h){
   const a=(h*h-b*b)/(2*b);
   return Math.sqrt(Math.max(0,(b+a)**2-(Math.abs(x)+a)**2))
 }
 function curve(m,pts,r,c,n=4){
   for(let j=1;j<pts.length;j++)m.tube(pts[j-1],pts[j],r,r,c,n,.7854,false)
 }
 function hoop(m,x,y,z,r,w,c,n=32,lo=0,hi=tau){
   const p=(a,t)=>[x+t*sin(a),y+t*cos(a),z];
   for(let j=0;j<n;j++){
      const u=lo+(hi-lo)*j/n,v=lo+(hi-lo)*(j+1)/n;
      m.poly([p(u,r+w/2),p(u,r-w/2),p(v,r-w/2),p(v,r+w/2)],c)
   }
 }
 function lens(m,x,y,z,r,c,n=12){
   const p=[];for(let i=0;i<n;i++)p.push([x+r*sin(i*tau/n),y+r*cos(i*tau/n),z]);
   m.poly(p.reverse(),c)
 }
 function arch(m,x,y,z,b,h,r,c,n=8){
   // Equally spaced angles keep the radius of the moulding constant near the spring.
   const shift=(h*h-b*b)/(2*b),q=Math.acos(shift/(b+shift));
   for(const f of [-1,1]){
      let a=[];
      for(let j=0;j<=n;j++)a.push([x+f*((b+shift)*cos(j*q/n)-shift),y+(b+shift)*sin(j*q/n),z]);
      curve(m,a,r,c)
   }
 }
 // A ring of cusped lancets, cut into individual triangular stained glass panes.
 function rose(m,cx,cy,z,r,fine=true){
   m.at(cx,cy,z,0,r,()=>{
     const p=(a,q,h)=>[sin(a)*q,cos(a)*q,h];
     const n=12,k=tau/n;
     lens(m,0,0,0,1.023,lead,60);
     for(let j=0;j<n;j++){
       let a=j*k;
       const xy=(x,y,f)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),f];
       const petal=(x1,y1,x2,y2,x3,y3,x4,y4,c,d=.011)=>m.poly([xy(x1,y1,d),xy(x2,y2,d),xy(x3,y3,d),xy(x4,y4,d)],c);
       petal(0,.168,-.088,.382,0,.519,.088,.382,gems[j%3===0?3:5]);
       petal(-.102,.419,-.133,.594,0,.756,0,.55,gems[j%2?6:1]);
       petal(.102,.419,.133,.594,0,.756,0,.55,gems[j%2?1:2]);
       const [u,v]=p(a,.838);
       lens(m,u,v,.009,.107,gems[j%3===2?1:7],10);
       lens(m,u,v,.012,.072,gems[j%2?3:5],8);
       const [ox,oy]=p(a+k*.5,.673);
       lens(m,ox,oy,.005,.085,gems[j%2?0:2],8);
       const [hx,hy]=p(a+k*.5,.887);
       lens(m,hx,hy,.008,.082,gems[j%2?9:3],8);
       if(fine){
          hoop(m,u,v,.019,.116,.017,bone,16);hoop(m,ox,oy,.019,.088,.017,gold,10);
          for(const side of [-1,1])for(let k=0;k<3;k++){
             let u=.029+k*.031;
             petal(side*u,.578,side*(u+.013),.6,side*(u+.004),.65-u,side*u,.63-u,gems[(k+j)%3?8:4],.018)
          }
          for(const q of [.242,.34,.431,.615,.695,.84]){
             const [x,y]=p(a,q);lens(m,x,y,.023,.018,q===.615?gems[6]:star,6)
          }
          for(let i=0;i<4;i++){
             const a0=a+k*i/4+.003,a1=a0+k/4-.007;
             m.poly([p(a0,.976,.018),p(a1,.976,.018),p(a1,.945,.018),p(a0,.945,.018)],gems[(j+i)%4]);
             m.poly([p(a0,.138,.02),p(a1,.138,.02),p(a1,.088,.02),p(a0,.088,.02)],gems[(j+i)%2?3:6])
          }
          for(const side of [-1,1]){
             const path=[[0,.171],[.055,.237],[.101,.34],[.116,.417],[.141,.52],[.142,.593],[.104,.67],[0,.798]].map(([x,y])=>xy(x*side,y,.022));
             curve(m,path,.0127,side===1?bone:gold,5)
          }
       }
       const d=a+k*.5;
       m.poly([p(d-.016,.203,.022),p(d-.015,.581,.022),p(d+.015,.581,.022),p(d+.016,.203,.022)],bone)
     }
     lens(m,0,0,.029,.076,star,24);
     for(const [rad,w,c] of [[.158,.032,gold],[.97,.022,bone],[1.03,.053,lime]])hoop(m,0,0,.034,rad,w,c,48);
     if(fine){
        m.ring(0,0,.047,1.063,.05,.118,bone,60);
        m.ring(0,0,.078,1.105,.029,.082,brass,60)
     }
   })
 }
 function lancet(m,x,y,z,b,h,index,fine=true){
    const rise=b*1.57,d=h-rise;
    m.poly([[x-b,y,z],[x+b,y,z],[x+b,y+d,z],[x-b,y+d,z]],lead);
    const n=fine?4:2,rows=fine?7:3;
    for(let i=0;i<n;i++){
       const x0=x-b+2*b*i/n+.042*b,x1=x0+(2/n-.084)*b;
       for(let j=0;j<rows;j++){
          const y0=y+d*j/rows+.046*b,y1=y+d*(j+1)/rows-.046*b;
          const mid=(x0+x1)/2,my=(y0+y1)/2;
          const k=(i+j*2+index)%8,shade=i===0||i===n-1?gems[k%2?4:1]:gems[k];
          m.poly([[x0,y0,z+.008],[x1,y0,z+.008],[x1,y1,z+.008],[x0,y1,z+.008]],shade);
          if(fine)m.poly([[mid,y0,z+.015],[x1,my,z+.015],[mid,y1,z+.015],[x0,my,z+.015]],gems[(j*3+i+index+3)%10])
       }
    }
    for(let sign of [-1,1])for(let j=0;j<4;j++){
       const q=sign*b*j/4,a=sign*b*(j+1)/4,top=y+d;
       m.poly([[x+q,top,z],[x+a,top,z],[x+a,top+archY(a,b,rise),z],[x+q,top+archY(q,b,rise),z]],gems[(j+index)%4])
    }
    if(fine){
       lens(m,x,y+d+b*.47,z+.027,b*.518,gems[2],10);
       hoop(m,x,y+d+b*.47,z+.035,b*.51,b*.093,bone,14);
       lens(m,x,y+d+b*.47,z+.039,b*.269,star,8);
       arch(m,x,y+d,z+.05,b,rise,b*.119,bone,6);
       m.box(x,y+d*.48,z+.048,.076*b,d,.086*b,bone)
    }
    for(let j of [-1,1])m.box(x+j*b,y+d*.5,z+.034,.101*b,d,.16*b,lime);
    m.box(x,y,z+.039,b*2.12,.112*b,.192*b,bone)
 }
 function exterior(b){
    const m=b.m;
    // The old quay has a single irregular lot. The clock faces down the cross street.
    b.at(-2.346,-2.366,()=>{
       const roof=0x314d68,cornice=0xf8d79f,light=0xd4c2a8;
       m.box(0,.077,0,3.27,.154,3.405,0xb29d83);
       m.box(0,.83,0,1.32,1.42,3.014,light);
       m.box(0,.58,0,2.205,.833,2.71,lime);
       m.box(0,.874,-.239,2.822,1.45,.881,light);
       for(const [a,z,w,d] of [[0,0,1.45,3.15],[pi/2,-.239,1.02,2.94]]){
          m.at(0,1.52,z,a,1,()=>{
             m.block(0,.265,0,w,.57,d,roof,.041,d);
             m.box(0,.554,0,.054,.042,d+.018,brass);
             for(const j of [-1,1]){
                const Z=j*(d/2+.003);
                m.poly([[-w/2,0,Z],[w/2,0,Z],[0,.554,Z]],light);
                for(const k of [-1,1]){
                   m.beam([0,.596,Z],[k*(w*.5+.05),-.023,Z],.035,cornice,4);
                   for(let l=0;l<4;l++)m.box(k*(.089+l*.14),.556*(1-(.089+l*.14)/(w*.5))+.055,Z,.05,.111,.054,cornice)
                }
             }
          })
       }
       for(const j of [-1,1]){
          // Transept and clerestory glass.
          m.at(j*1.417,0,-.239,j*pi/2,1,()=>{rose(m,0,1.149,.004,.319,false);lancet(m,0,.284,.005,.152,.468,1,false)});
          m.at(j*1.09,0,0,j*pi/2,1,()=>{
             for(const [i,q] of [-1.14,-.775,.447,.812,1.174].entries()){
                const x=j*q;
                lancet(m,x,.33,.027,.132,.582,i,false);
                lancet(m,x,1.068,-.422,.112,.412,i+1,false);
                m.box(x-.154,.57,.021,.046,.89,.092,light);
             }
          });
          for(let i=0;i<6;i++){
             const z=-1.333+.53*i,x=j*1.238;
             if(Math.abs(z+.239)<.243)continue;
             m.block(x,.773,z,.231,1.291,.179,stone,.119,.136);
             m.block(x,1.486,z,.186,.287,.191,roof,.006,.006);
             m.box(x,1.307,z,.185,.074,.175,cornice);
             const a=[];
             for(let k=0;k<=5;k++){
                const u=k/5;a.push([j*(1.224-u*.55),1.122+.346*Math.sqrt(u),z])
             }
             curve(m,a,.053,cornice);
             m.beam([x,1.303,z],[j*.68,1.548,z],.035,light,4)
          }
          m.block(j*.87,.993,1.367,.42,1.785,.405,lime,.385,.358);
          for(const y of [.236,.906,1.51,1.866]){
             m.box(j*.87,y,1.367,.491,.068,.469,cornice)
          }
          for(const k of [-1,1]){
             const x=j*.87+k*.181;
             m.box(x,1.023,1.562,.063,1.87,.073,bone);
             m.block(x,2.039,1.562,.087,.248,.093,brass,0,0)
          }
          lancet(m,j*.87,1.551,1.585,.105,.256,3,false);
          m.block(j*.87,2.195,1.367,.476,.641,.476,roof,.05,.052);
          m.ball(j*.87,2.534,1.367,.054,.061,.054,lamp,6,3)
       }
       // Recessed entrance and a carved surround in front of the two bell towers.
       for(let i=0;i<4;i++)m.box(0,.032*i+.019,1.876-i*.086,1.318-i*.11,.055,.179,light);
       m.box(0,.398,1.544,.589,.537,.048,ink);
       m.poly([[-.272,.607,1.567],[0,.89,1.567],[.272,.607,1.567]],oak);
       for(let j of [-1,1]){
          for(let k=0;k<8;k++){
             const y=.261+k*.189;
             m.box(j*.868,y,1.581,.367,.007,.006,0x90786d);
             if(k<6)m.box(j*.496,y,1.513,.397,.008,.011,grout)
          }
          m.box(j*.14,.401,1.575,.266,.512,.063,oak);
          for(let h=1;h<6;h++)m.box(j*h*.047,.4,1.611,.006,.505,.011,0x491f22);
          for(let k=0;k<3;k++){
             const x=.324+j*0+k*.056;
             m.cyl(j*x,.38,1.554-k*.018,.031,.553,bone,7,.022);
             m.cyl(j*x,.628,1.555-k*.018,.042,.053,brass,7,.051);
             if(j===-1)arch(m,0,.622,1.551-k*.017,x,.264+k*.044,.031,[stone,brass,bone][k],7)
          }
          for(let y of [.211,.485,.617]){
             m.box(j*.173,y,1.616,.212,.023,.018,metal);
             for(let u of [.071,.251])m.ball(j*u,y,1.633,.011,.013,.016,brass,5,3)
          }
          m.box(j*.038,.386,1.62,.012,.097,.018,gold);
          for(let h of [.352,1.003])lancet(m,j*.87,h,1.595,.111,h>.8?.406:.46,2,true);
          for(let h of [.93,1.872])m.box(j*.86,h,1.601,.472,.027,.046,brass);
          for(let i=0;i<4;i++){
             m.box(j*(.5+.052*i),.918,1.546,.038,.29,.073,stone);
             m.block(j*(.5+.052*i),1.13,1.547,.051,.124,.057,slate,0,0)
          }
          m.box(j*.468,.41,1.604,.034,.312,.056,metal);
          m.box(j*.475,.605,1.62,.085,.144,.088,lamp);
          m.block(j*.475,.719,1.62,.136,.105,.109,slate,.022,.018)
       }
       rose(m,0,1.336,1.615,.339,true);
       lens(m,0,1.813,1.586,.069,brass,10);
       hoop(m,0,1.813,1.604,.076,.014,bone,12);
       m.box(0,.844,.001,.42,.11,1.43,brass);
       // Standing seams catch a thin line of sun on either slope of the roof.
       for(let i of [-1,1]){
          for(let j=0;j<14;j++){
             const p=j*.234-1.536;
             if(Math.abs(p+.25)<.474)continue;
             m.beam([.718*i,1.531,p],[0,2.094,p],.008,0x657892,4)
          }
          for(let k of [1,2,3]){
             let x=i*.158*k;
             m.box(x,2.118-Math.abs(x)*.791,1.584,.065,.107,.069,brass)
          }
       }
       // The open octagonal lantern holds the tide clock's counterweight.
       m.cyl(0,2.053,-.239,.468,.482,lime,8,.419,pi/8);
       m.cyl(0,2.347,-.239,.49,.122,cornice,8,.452,pi/8);
       for(let i=0;i<8;i++){
          const a=i*pi/4;
          m.at(0,0,-.239,a,1,()=>{
             m.box(0,2.141,.415,.165,.236,.032,ink);
             m.box(0,2.131,.438,.049,.201,.012,lamp);
             m.block(.15,2.314,.368,.089,.182,.086,stone,.04,.032)
          })
       }
       m.at(0,2.408,-.239,0,1,()=>Sky.belfry.deck(m));
       m.cyl(0,3.603,-.239,.467,1.445,roof,8,.016,pi/8);
       m.cyl(0,4.408,-.239,.017,.42,brass,6);
       m.ball(0,4.412,-.239,.074,.075,.074,lamp,8,4);
       for(let k=0;k<3;k++)m.box(0,4.542+k*.053,-.239,.295-.071*k,.054,.028,[0xc84f31,0xf9793f,0xf3d596][k])
    })
 }
 function pier(m,x,z,solid){
   solid(x,z,1.17,1.17);
   for(let s=0;s<2;s++){
      const y=s?3.448:.025,b=s?.55:.685;
      m.cyl(x,y+.16,z,b,.298,grout,8,b*.865,.393);
      m.cyl(x,y+.318,z,b*.971,.085,stone,8,b*.971,.393);
      m.cyl(x,y+.41,z,b*.86,.12,bone,10,b*.692)
   }
   m.cyl(x,2.036,z,.39,3.386,lime,10,.382);
   m.cyl(x,3.356,z,.429,.314,bone,10,.534);
   for(let j=0;j<8;j++){
      let a=j*pi/4,dx=sin(a)*.377,dz=cos(a)*.377;
      const height=dx*x<-.17?base:3.45;
      m.cyl(x+dx,(height+.378)*.5,z+dz,.106,height-.37,tint(bone,.914+.093*(j%2)),7,.093);
      if(height===base){
         for(const y of [4.009,6.335,8.857])m.cyl(x+dx,y,z+dz,.144,.125,y>7?brass:lime,7,.178);
      }
   }
   for(let i=0;i<5;i++)m.cyl(x,.781+i*.547,z,.503,.017,grout,12);
   m.cyl(x,base-.18,z,.469,.248,stone,8,.642);
   m.cyl(x,base-.06,z,.652,.117,bone,8,.652)
 }
 function vault(m,z){
   const N=6;
   const rune=(x,y,z,r)=>m.poly([[x-r,y,z],[x,y+.134,z-.04],[x+r,y,z],[x,y-.134,z+.04]],lamp);
   for(const s of [-1,1]){
      const nodes=[];
      for(let i=0;i<=11;i++){
         const x=R*(1-(i/11)**2),y=base+archY(x,R,tall-base);
         nodes.push([s*x,y,z])
      }
      for(let j=-1;j<=1;j++)curve(m,nodes.map(v=>[v[0],v[1]-.108+(j===0?0:.071),z+j*.118]),j===0?.126:.062,j===0?bone:brass,5);
      for(const f of [-1,1]){
         if(Math.abs(z+f)>end)continue;
         const peak=z+f*step/2,q=step/2;
         // Curves from the impost to the common key. The vault has its own
         // second diagonal, not a texture projected onto a barrel.
         const web=(u,v)=>[s*R*u,base+archY(Math.min(u,v)*R,R,tall-base)-.001,peak-f*v*q];
         for(let i=0;i<N;i++)for(let k=0;k<N;k++){
            const a=i/N,b=k/N,c=(i+1)/N,d=(k+1)/N;
            const A=web(a,b),B=web(c,b),C=web(c,d),D=web(a,d);
            const col=tint(0x33466a,1-.124*((i+k+1)%2));
            m.poly([A,B,C],col);m.poly([A,C,D],col);
            if((i+k)%2===0&&k>0&&i>0){
               const [x,y,t]=web(a+.052,b+.028);
               rune(x,y-.186,t,.052)
            }
         }
         const spiral=nodes.map(([x,y])=>[x,y-.084,peak-f*q*Math.abs(x)/R]);
         curve(m,spiral,.096,stone,6);
         curve(m,spiral.map(([x,y,z])=>[x,y-.076,z-.025]),.032,brass);
         for(let j=1;j<3;j++){
            const w=j/3,d=spiral.map(([x,y,z])=>[x,y-.046,z*w+(1-w)*peak]);
            curve(m,d,.04,brass,4)
         }
         for(let i=0;i<5;i++){
            const a=i/5;
            m.box(s*(R+.039),11.796,peak-f*(a+.1)*q,.217,5.825,q*.203,lime)
         }
      }
   }
   m.cyl(0,tall-.12,z,.198,.194,brass,10,.24);m.ball(0,tall-.236,z,.162,.172,.165,lamp,7,3)
 }
 function aisle(m,z,side){
   m.at(side*R,0,z,-side*pi/2,1,()=>{
      // A double-height arcaded aisle, a recessed triforium and a high
      // clerestory, all at the same bay spacing as the vaults.
      const b=step*.5,rise=2.716,y=3.624;
      for(const f of [-1,1]){
         for(let i=0;i<10;i++){
            const u=f*b*i/10,v=f*b*(i+1)/10;
            const u0=archY(u,b,rise),v0=archY(v,b,rise);
            const face=[[u,y+u0,.051],[v,y+v0,.051],[v,6.738,.051],[u,6.738,.051]];
            m.poly(face,tint(lime,.964+(i%2)*.04));
            m.poly([face[0],face[1],[v,y+v0,-.48],[u,y+u0,-.48]],grout);
         }
      }
      for(let j=0;j<3;j++)arch(m,0,y,.098+j*.124,b-j*.156,rise-j*.157,[.123,.072,.109][j],[bone,brass,stone][j]);
      m.box(0,6.623,-.04,step,.228,.58,stone);
      m.box(0,6.82,-.02,step,.124,.673,bone);
      m.box(0,7.847,-.114,step,2.016,.262,grout);
      for(let j=-2;j<=2;j++){
         const x=j*.739;
         m.box(x,7.466,.044,.625,1.111,.05,0x343348);
         m.box(x-.304,7.42,.163,.093,1.131,.186,stone);
         arch(m,x,7.874,.171,.341,.479,.075,bone,5);
         m.box(x+.124,7.36,.106,.033,.745,.053,brass)
      }
      m.box(0,8.665,.013,step,.18,.726,bone);
      m.box(0,8.78,.017,step,.093,.402,brass);
      for(let j of [-1,0,1])lancet(m,j*.991,9.061,.244,.428,3.128-Math.abs(j)*.46,Math.round((z+16)+j+1));
      arch(m,0,11.384,.172,1.723,2.149,.137,bone);
      rose(m,0,12.785,.245,.551,false);
      // Cut stone blocks, one bay deep, with a lancet in each side chapel.
      m.box(0,3.359,-3.258,step,6.77,.211,stone);
      for(let j=-1;j<=1;j++)lancet(m,j*.883,1.309,-3.111,.376,3.409-Math.abs(j)*.3,Math.round(19+z+j));
      for(let j=0;j<8;j++)m.box(0,j*.746+.348,-3.14,step,.038,.021,grout);
      m.box(0,1.17,-3.095,step,.149,.23,bone);
      m.box(0,.401,-3.113,step,.789,.147,oak);
      m.box(0,6.632,-1.692,step,.194,3.46,0x594944);
      for(let j of [-1,1]){
         m.box(j*(b-.109),3.38,-2.994,.283,6.7,.386,lime);
         m.beam([j*b,4.483,-.153],[j*b,6.617,-1.7],.114,bone)
      }
   })
 }
 function ends(m,solid,sign){
   for(let f of [-1,1])m.at(0,0,f*end,f===-1?0:pi,1,()=>{
      m.box(0,7.796,-.38,15.446,16,.471,grout);
      for(let j=0;j<16;j++){
         const n=j%2?.42:0;
         for(let i=-5;i<=5;i++){
            const x=(i+n)*1.551;
            if(Math.abs(x)>8)continue;
            m.box(x,.49+j*.984,-.126,1.527,.956,.178,tint(stone,.788+.057*(i%2)+.034*(j%3)))
         }
      }
      rose(m,0,roseY,.029,roseR,true);
      arch(m,0,8.41,.257,3.821,5.823,.177,bone,14);
      for(let i of [-1,1]){
         for(let j=0;j<2;j++)lancet(m,i*(5.237+j),1.789,.091,.423,3.712,4+j);
         m.box(i*4.518,3.454,.19,.549,6.883,.562,lime)
      }
      if(f<0){
        for(let i=-3;i<=3;i++)lancet(m,i*.958,.806,.088,.41,4.68-Math.abs(i)*.054,4+i);
        // A mechanical astrolabe in front of the dawn window.
        m.cyl(0,.173,1.59,1.674,.352,grout,24,1.47);
        m.cyl(0,.372,1.59,1.393,.155,stone,24,1.329);
        m.cyl(0,.727,1.456,.945,.636,oak,12,.471);
        m.cyl(0,1.08,1.456,.656,.182,brass,12,.875);
        lens(m,0,2.374,1.529,1.369,dark,64);
        m.ring(0,2.374,1.555,1.413,.122,.263,brass,56);
        m.ring(0,2.374,1.624,1.119,.04,.156,gold,56);
        for(let j=0;j<60;j++){
           const a=j*tau/60;
           const b=j%5===0;
           m.at(1.252*sin(a),2.374+1.252*cos(a),1.602,0,1,()=>{
              m.box(0,0,0,.044,b?.172:.051,.06,b?lamp:gold)
           },-a)
        }
        sign(m,'TIDES',0,1.789,1.596,.043,paper);
        solid(0,-end+1.439,3.045,3)
      }else{
        for(let h of [-1,1]){
           m.box(h*.914,1.95,.021,1.818,3.888,.173,oak);
           for(let j=0;j<8;j++)m.box(h*(.082+j*.233),1.884,.116,.043,3.794,.061,0xaa7244);
           for(let j=0;j<4;j++)m.box(h*.903,.553+j*.916,.127,1.836,.129,.092,metal);
           m.box(h*.236,1.341,.216,.064,.712,.132,brass)
        }
        arch(m,0,3.429,.167,2.093,2.206,.155,bone,12);
        sign(m,'QUAY',0,4.256,.204,.094,gold)
      }
   });
 }
 function corona(m,x,y,z){
   m.cyl(x,y+3.77,z,.016,7.54,metal,5);
   for(let j=0;j<24;j++){
      const a=j*tau/24,b=(j+1)*tau/24;
      const point=(a,y,r=1.12)=>[x+sin(a)*r,y,z+r*cos(a)];
      m.poly([point(a,y+.104),point(b,y+.104),point(b,y-.095),point(a,y-.095)],brass);
      if(j%2)continue;
      const [u,,v]=point(a,y);
      if(j%6===0)m.beam([u,y,v],[x,y+1.39,z],.021,metal,4);
      m.cyl(u,y+.238,v,.044,.285,paper,7);m.ball(u,y+.448,v,.048,.113,.051,lamp,7,4);
      m.ball(u,y-.113,v,.044,.146,.043,gold,5,3)
   }
 }
 function interior(m,solid,sign){
   const random=rng(76537);
   m.box(0,-.141,0,15.31,.265,31.83,0x392f35);
   for(let i=-10;i<10;i++)for(let j=-21;j<21;j++){
      let u=i*.75,v=j*.75;
      const border=Math.abs(i+.5)>5.5;
      m.poly([[u,0,v],[u,0,v+.736],[u+.736,0,v+.736],[u+.736,0,v]],tint(border?0xa38973:0xdac6ac,.884+.136*random()));
      m.poly([[u-.108,.003,v],[u,.003,v+.108],[u+.108,.003,v],[u,.003,v-.108]],(i+j)%2?0x62414a:0x282636)
   }
   for(let j of [-1,1]){
      for(const [x,w,c] of [[3.728,.081,oak],[3.912,.131,slate],[1.504,.063,brass]])
        m.box(x*j,.003,0,w,.008,end*2,c);
      for(let k of [-11.2,-9.7,4.65,6.23,7.81,9.39,10.97]){
         let x=2.608*j;
         solid(x,k,1.914,.594);
         m.box(x,.48,k,1.93,.116,.557,oak);
         m.box(x,.827,k+.216,1.96,.501,.144,0x542f29);
         m.box(x,1.072,k+.221,1.992,.103,.164,brass);
         for(let a of [-1,1]){
            m.box(x+a*.86,.589,k,.153,1.136,.529,oak);
            m.cyl(x+a*.86,1.199,k+.131,.125,.132,metal,6,.068)
         }
      }
   }
   m.at(0,.015,.547,0,1,()=>{
      lens(m,0,0,0,3.446,0xcab18b,96);
      for(let j=1;j<12;j++){
         const gap=j%2===0?.11:-.11;
         hoop(m,0,0,.012,j*.278+.067,.029,0x332b33,84,gap>0?gap:pi-gap,(gap>0?0:pi)+tau-Math.abs(gap));
      }
      for(const d of [-1,1])for(let j=0;j<6;j++)m.box(d*.088,.614+j*.491,.02,.028,.224,.018,metal);
      for(const [r,w,c] of [[3.285,.07,ink],[3.382,.096,brass],[.414,.061,metal]])hoop(m,0,0,.019,r,w,c,84);
      for(let k=0;k<12;k++){
         const a=k*pi/6;
         const p=(b,r)=>[r*sin(b),r*cos(b),.032];
         m.poly([p(a,.663),p(a+.221,.282),p(a,.121),p(a-.221,.282)],k%2?brass:oak)
      }
   },0,-pi*.5);
   for(let i=0;i<=7;i++){
      const z=i*step-end;
      vault(m,z);
      for(const side of [-1,1]){
        pier(m,R*side,z,solid);
        if(i<7)aisle(m,z+step/2,side)
      }
   }
   ends(m,solid,sign);
   for(let z of [-9,0,9])for(let j of [-1,1])corona(m,j*2.628,5.785,z);
 }
 function live(m,r,t){
    const a=1.503+r.count*.94-.94*Math.exp(-Math.max(0,t-r.at)*4)*(r.count?1:0);
    m.at(0,2.374,-end+1.802,0,1,()=>{
       for(let i=0;i<2;i++){
          const length=i?.984:.733;
          m.at(0,0,i*.068,0,1,()=>{
             m.block(0,.36*length,0,.105,length,.073,i?lamp:gold,.021,.041);
             m.ball(0,length*.79,0,.066,.092,.064,i?star:brass,8,4)
          },-(i?a:a*.23+1.42))
       }
       m.ball(0,0,.157,.136,.136,.061,brass,10,5)
    });
    for(let k=0;k<102;k++){
       const p=sin(k*62.47)*2.727+.251*cos(t*.5+k*4),q=(k*.82+t*.153)%7.24,v=-6.756+sin(k*57.656)*8.36+.131*tau*sin(.27*t+k);
       const size=.0038+.0062*(.5+.5*sin(t*1.1+k));
       m.poly([[p-size,q-size,v],[p,q+size,v],[p+size,q-size,v]],k%2?lamp:star)
    }
 }
 // Swifts turn in a loose thermal over the spire. Wing tips lag each shoulder.
 function swifts(t,cam){
    if(cam?.room||cam?.street&&!cam.test(-12.4,3.85,-2,6))return null;
    const m=new Sky.mesh.Mesh();
    for(let i=0;i<21;i++){
       const radius=1.26+i%6*.462,angle=t*(.541+sin(12*i)*.054)+i*2.492;
       const y=3.45+cos(angle*1.417+i)*.61+i%4*.196,dx=sin(angle)*radius,dz=cos(angle)*radius;
       const beat=(t*16.84+i*1.63),strength=.133+.724*Math.max(0,cos(t*1.22+i));
       m.at(-12.34+dx,y,-2.641+dz,-angle+pi*.5,.085+(i%7)*.008,()=>{
          m.poly([[-.074,0,-.28],[0,.017,.427],[.074,0,-.28]],0x252336);
          m.poly([[-.14,-.05,-.456],[0,.01,-.08],[.153,-.06,-.457]],0x3f404a);
          for(let s of [-1,1]){
             const angle=.282+sin(beat)*strength;
             const elbow=[s*.395*cos(angle),.39*sin(angle),.12];
             const tail=[elbow[0]*.82,elbow[1],-.096];
             const a=angle-.423+.572*sin(beat-.853)*strength;
             const tip=[elbow[0]+s*cos(a)*.543,elbow[1]+sin(a)*.544,-.236];
             m.poly([[0,0,.251],elbow,tail,[0,0,-.148]],0x3e4451);
             m.poly([elbow,tip,tail],0x2a3047)
          }
       },.253*cos(t+i))
    }
    return m.finish()
 }
 return {exterior,interior,live,rose,lancet,arch,swifts}
})();
