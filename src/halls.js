'use strict';
// Architectural studies. The square footprint is inherited from the street
// room, but each hall has its own section, structure, daylight and machinery.
Sky.halls=(()=>{
 const {Mesh,tau,sin,cos,shine,tint,rng}=Sky.mesh,pi=Math.PI,H=pi/2;
 const bronze=0xa86737,gold=0xdfac51,bright=shine(0xffdf9c),lamp=shine(0xffeeca),opal=0xe9e8d8,
    ink=0x132938,blue=0x225574,iron=0x24515c,steel=0x507484,patina=0x287672,dark=0x252531,wood=0x73412c,
    nut=0x4e2925,ochre=0xb8783b,velvet=0x7f142d,scarlet=0xb6283a,white=shine(0xe7faff),ice=shine(0x6cfff7);
 const clamp=u=>Math.min(1,Math.max(0,u)),ease=v=>{let u=clamp(v);return u*u*(3-2*u)};
 const ceiling=id=>id===3||id===4||id===9||id===12;
 function face(m,x,y,z,r,c,n=32){
    m.tube([x,y,z-.042],[x,y,z+.042],r,r,c,n)
 }
 function terminal(m,sign){
    // Riveted barrel trusses. The glass just catches the sky between spans.
    const arch=(i,h,z)=>[6.313*sin(i*pi/28),5.324+4.678*cos(i*pi/28)+h,z];
    for(let bay=-3;bay<=3;bay++){
       const z=bay*2.086;
       for(let i=-14;i<14;i++){
          const a=arch(i,0,z),b=arch(i+1,0,z),u=arch(i,.47,z),v=arch(i+1,.47,z);
          const mid=arch(i+.5,.244,z);
          m.tube(a,b,.077,.081,iron,6,0,false);
          m.tube(u,v,.059,.059,patina,5,0,false);
          m.tube(a,u,.025,.025,bronze,4,0,false);
          m.tube(i%2?u:a,i%2?b:v,.031,.031,gold,4,0,false);
          m.tube(arch(i,-.112,z),arch(i+1,-.112,z),.019,.019,i%3?patina:lamp,5,0,false);
          if(bay!==3){
             const c=arch(i+1,.499,z+2.086),d=arch(i,.499,z+2.086);
             if(Math.abs(i)>8||bay===2||bay===-3){
                m.poly([u,v,c,d],(i+bay)%3?0x7fb4c7:0x53959d,[0,0,z-1])
             }else if((i+bay)%4===0){
                m.poly([u,v,c,d],0x98c9ca,[0,0,z-1])
             }
             if(i%2===0)m.beam(u,d,.039,iron,5)
          }
          if(Math.abs(bay)===3){
             if(i%2===0)m.beam(a,[a[0],5.25,z],.049,iron,5);
             if(bay===3)m.poly([a,b,[b[0],5.289,z],[a[0],5.289,z]],0x70adbc,[0,2,0]);
             if(i%3===0)m.ball(...mid,.042,.042,.042,bright,6,3)
          }
       }
       for(let s of [-1,1]){
          const x=s*6.054;
          m.cyl(x,3.031,z,.203,5.39,iron,9,.142);
          m.cyl(x,.481,z,.276,.957,ink,8,.204);
          for(let y of [.78,.83,4.577,4.697,5.18,5.24])m.cyl(x,y,z,.223,.066,gold,10);
          m.beam([x,4.76,z],[s*4.504,8.498,z],.112,patina,7);
          m.beam([x,5.027,z],[s*3.593,9.177,z],.039,bright,6);
          m.beam([x,5.201,z],[s*3.242,7.346,z],.044,iron,5);
          m.at(s*5.166,6.964,z,0,1,()=>m.ring(0,0,0,.419,.071,.087,gold,18));
          if(bay%2){
             m.cyl(s*3.537,6.701,z,.018,4.512,iron,6);
             m.ball(s*3.537,4.478,z,.268,.373,.268,lamp,12,6);
             m.cyl(s*3.537,4.801,z,.234,.111,bronze,12,.104)
          }
       }
    }
    for(let j of [-1,1]){
       m.box(0,5.178,6.13*j,12.584,.133,.179,patina);
       m.box(0,5.291,6.03*j,12.584,.06,.145,gold);
       for(let k of [-1,1])m.at(j*5.99,0,k*3.042,-j*H,1,()=>{
          m.box(0,2.871,.064,3.07,1.664,.122,ink);
          m.box(0,2.876,.136,2.967,1.562,.024,0x10283a);
          for(let i=-2;i<=2;i++){
             const y=2.871-.268*i;
             m.box(0,y,.163,2.83,.24,.012,i%2?0x0f4053:0x1c5869);
             sign(m,['NORTH','CIVIC','HARBOR','MARKET','AIRPORT'][i+2],-.645,y,.178,.0315,i===0?ice:white);
             sign(m,['01','03','07','12','16'][i+2],1.009,y,.178,.033,i===0?bright:lamp)
          }
       })
    }
    // The great clock. The brass curve rises from the old departure board.
    m.at(0,6.065,-3.684,0,1,()=>{
       m.cyl(0,2.59,0,.061,2.634,iron,9);
       for(let i of [-1,1]){
          m.beam([i*1.294,3.639,0],[i*.651,.999,0],.028,gold,5);
          m.beam([i*2.167,-1.579,0],[i*.566,-.93,0],.086,iron,6);
          for(let k=1;k<4;k++){
             const n=k-1;
             m.block(i*(1.277+n*.33),-.458-n*.192,0,.358,1.371-n*.251,.336,patina,.245,.223);
             m.box(i*(1.268+n*.33),-.603-n*.193,.169,.088,.955-n*.217,.034,gold)
          }
       }
       face(m,0,0,0,1.363,iron,52);
       face(m,0,0,.054,1.229,0xfff2c9,52);
       for(const [r,w,z,c] of [[1.32,.057,.067,bronze],[1.21,.099,.117,gold],[1.129,.045,.129,ink],[.818,.014,.126,patina]]){
          m.ring(0,0,z,r,w,.057,c,52)
       }
       for(let k=0;k<60;k++)m.at(0,0,.145,0,1,()=>{
          m.box(0,1.029,0,k%5?.022:.05,k%5?.084:.186,.022,ink)
       },-k*tau/60);
       for(let k=1;k<=12;k++)sign(m,''+k,.847*sin(k*tau/12),.847*cos(k*tau/12),.173,.035,ink);
       sign(m,'BAY',0,-.361,.187,.023,bronze)
    });
    // Rails visible while a train pulls away.
    m.box(0,-.002,-5.653,12.96,.014,3.779,0x344657);
    for(let i=-11;i<=11;i++)m.box(i*.573,.011,-5.157,.241,.026,2.23,nut);
    for(let s of [-1,1])m.box(0,.058,-5.134+.833*s,12.96,.079,.081,iron);
    for(let s of [-1,1]){
       m.box(4.641*s,.044,-3.827,3.217,.08,.057,ink);
       m.box(4.641*s,.863,-3.827,3.217,.067,.076,iron);
       for(let k=0;k<13;k++)m.box(s*(3.099+k*.24),.467,-3.829,.036,.838,.035,patina)
    }
 }
 function schedule(t,room){
    const b=room?.still?0:Math.max(0,t-(room?.arrival||0))%16;
    const doors=1-ease((b-7.98)/.917)+ease((b-14.961)/.931);
    const x=b<11.957?14.203*clamp((b-9.194)/2.763)**2:-14.203*(1-clamp((b-11.957)/2.791))**2;
    return {doors,x,b}
 }
 let coach=null;
 function train(m,t,room,build,sign){
    const {doors,x,b}=schedule(t,room);
    if(!coach){
       const g=new Mesh();build(g);
       for(let i=-2;i<=2;i++){
          const u=i*2.624;
          g.box(u,3.167,-5.221,2.619,.135,1.523,0xd8ece8);
          g.box(u,3.308,-5.33,1.521,.233,.839,steel);
          g.box(u,2.927,-4.375,2.614,.063,.037,iron);
          for(let j=-4;j<=4;j++)g.box(u+j*.162,3.338,-4.897,.047,.115,.046,ink);
          g.box(u,.186,-4.387,2.516,.173,.116,0xffa438);
          for(let s of [-1,1]){
             g.box(u+.876*s,1.587,-4.396,.056,1.322,.081,patina);
             g.box(u+.941*s,2.492,-4.287,.179,.167,.094,gold);
             g.tube([u+.941*s,2.496,-4.286],[u+.941*s,2.498,-4.212],.047,.047,white,9)
          }
          if(i){
             g.box(u,2.102,-4.395,1.91,.057,.078,opal);
             g.box(u,.991,-4.422,1.924,.062,.122,ink)
          }
          if(Math.abs(i)===2){
             const a=i>0?6.162:-6.162;
             g.box(a,1.601,-5.183,.481,2.973,1.821,iron);
             g.box(a,1.631,-4.257,.383,1.217,.067,ink);
             g.box(a,.713,-4.23,.332,.176,.054,i>0?lamp:shine(0xff4b2f))
          }
       }
       coach=g.finish()
    }
    for(let i=0;i<coach.length;i+=10){
       m.data.push(coach[i]+x,coach[i+1],coach[i+2],coach[i+3]+x,coach[i+4],coach[i+5],coach[i+6]+x,coach[i+7],coach[i+8],coach[i+9])
    }
    m.at(x,0,0,0,1,()=>{
       const open=.011+.989*doors;
       for(let i of [-1,1]){
          const x=i*(.547+open*.98);
          m.box(x,1.367,-4.081,1.086,2.65,.116,0xece8cb);
          m.box(x,1.727,-4.004,.86,1.279,.071,0x2d4a66);
          m.box(x,.266,-3.993,1.087,.136,.027,0x30a1a3);
          m.box(x-i*.458,1.353,-3.943,.077,.684,.048,ink);
          m.box(x,.82,-3.995,1.061,.029,.073,bronze);
          m.box(x,2.564,-3.993,.381,.058,.073,open>.52?ice:bright)
       }
    });
    const a=room?.still?0:t;
    for(let i=0;i<3;i++)m.at(0,6.065,-3.493+.037*i,0,1,()=>{
       m.box(0,i===2?.361:i?.44:.266,0,i===2?.022:.067,i===2?1.362:i?1.008:.741,.026,i===2?scarlet:ink)
    },-(i===2?a*tau/60:i?1.081+a*tau/3600:4.911+a*tau/43200));
    face(m,0,6.065,-3.396,.089,gold,13);
    m.box(2.075,3.513,-3.627,.69,.067,.022,b>7.3&&b<14.91?shine(0xff6037):ice)
 }
 function harness(m){
    // Parade armour on a low stone plinth. The visor, fauld, spaulders,
    // gauntlets and lance are separate pieces.
    const tin=0x788fa1,edge=0xc0ccce;
    m.block(0,.164,0,.863,.328,.814,0xbfa585,.723,.682);
    for(let s of [-1,1]){
       m.block(.132*s,.627,0,.149,.623,.184,steel,.214,.179);
       m.block(.153*s,1.049,.019,.188,.433,.186,tin,.226,.224);
       m.ball(.136*s,.827,.103,.116,.144,.092,edge,8,4);
       m.block(.151*s,.374,.085,.195,.144,.399,steel,.179,.161);
       for(let i=0;i<3;i++)m.box(.156*s,.416-i*.012,.163+i*.048,.177,.044,.016,tin)
    }
    for(let j=0;j<4;j++)m.cyl(0,1.114+j*.079,0,.366-j*.032,.097,j%2?steel:tin,10,.337-j*.032);
    m.block(0,1.581,0,.487,.531,.361,tin,.593,.451);
    m.ball(0,1.619,.104,.311,.239,.221,tin,10,5);
    m.box(0,1.553,.308,.027,.382,.037,gold);
    m.cyl(0,1.934,0,.258,.188,steel,10,.161);
    for(let s of [-1,1]){
       for(let i=0;i<3;i++)m.cyl(s*.347,1.687+i*.089,.007,.199,.105,i===2?gold:steel,9,.154);
       m.ball(.326*s,1.881,0,.196,.116,.211,tin,8,5);
       m.beam([.352*s,1.714,0],[.381*s,1.421,.036],.11,tin,9);
       m.beam([.381*s,1.421,.036],[s>.1?.426:-.21,1.403,.309],.087,edge,9);
       m.ball(s>.1?.426:-.21,1.396,.323,.102,.121,.113,steel,9,4)
    }
    m.ball(0,2.132,0,.217,.239,.211,steel,12,6);
    m.block(0,2.116,.177,.153,.242,.13,tin,.374,.148);
    m.box(0,2.153,.244,.294,.041,.023,ink);
    for(let j=-2;j<=2;j++)m.box(j*.037,2.067,.248,.014,.088,.024,ink);
    m.box(0,2.306,.086,.038,.107,.286,gold);
    m.ball(0,2.573,-.101,.079,.237,.177,scarlet,7,5);
    m.cyl(.437,1.502,.343,.034,2.659,nut,6);
    m.cyl(.437,2.968,.343,.109,.364,edge,5,.006);
    m.cyl(.437,2.771,.343,.079,.096,gold,8);
    m.at(-.293,1.232,.378,-.236,.69,()=>{
       const figure=[[0,-.703],[.431,-.231],[.433,.393],[0,.563],[-.433,.393],[-.431,-.231]];
       for(let j=0;j<3;j++)m.poly(figure.map(([x,y])=>[x*(1-.099*j),y*(1-.083*j),j*.019]),[nut,gold,0x30557c][j]);
       m.box(.081,.117,.053,.427,.151,.041,gold);m.box(-.091,-.081,.053,.417,.146,.041,opal)
    })
 }
 function castle(m){
    // Hammer beams, king posts and gilded foliate corbels. Planks run
    // lengthwise with an alternating dark and warm timber finish.
    for(let side of [-1,1]){
       for(let k=0;k<23;k++){
          const a=k/23,b=(k+1)/23;
          const p=(u,z)=>[6.499*side*u,10.38-u*4.91,z];
          m.poly([p(a,-6.45),p(a,6.45),p(b,6.45),p(b,-6.45)],tint(wood,.769+.042*(k%5)),[0,4,0])
       }
       m.poly([[-6.529,5.86,side*6.284],[0,10.577,6.284*side],[6.529,5.86,side*6.284]],0x947059,[0,4.2,0]);
       for(let i=-3;i<=3;i++){
          const h=4.461-.911*Math.abs(i);
          m.box(1.34*i,5.643+h*.5,6.228*side,.157,h,.171,nut)
       }
       for(let j=1;j<=5;j++){
          const u=j/6;
          m.box(6.438*side*u,10.149-u*4.943,0,.142,.217,12.637,nut)
       }
       for(let z of [-5.37,-2.363,2.046,5.221]){
          m.at(side*5.991,0,z,-side*H,1,()=>{
             m.cyl(0,2.663,0,.201,5.329,0x998571,9,.176);
             for(let y of [.298,1.369,4.19,4.457,4.849,5.137])m.cyl(0,y,0,.259,.11,y>4.389?gold:0xcdb696,9,.243);
             m.block(0,4.692,.199,.419,.722,.364,0xb4a28e,.507,.729,0,.163);
             m.cyl(0,2.337,.263,.041,1.37,nut,6);
             m.cyl(0,3.066,.284,.106,.205,gold,8,.17);
             m.ball(0,3.331,.283,.131,.257,.128,lamp,8,4);
             m.ball(.057,3.406,.356,.066,.159,.061,shine(0xff9444),6,3)
          })
       }
       for(let z of [-6.111,-3.274,-.631,2.252,5.32]){
          m.at(0,0,z,side<0?pi:0,1,()=>{
             m.beam([.02,10.014,0],[6.247,5.404,0],.209,nut,5);
             m.beam([.028,9.802,0],[6.082,5.297,0],.046,gold,4);
             m.beam([6.11,3.843,0],[3.931,6.271,0],.158,wood,4);
             m.beam([6.066,3.621,0],[3.327,6.064,0],.048,gold,5);
             m.box(4.765,6.123,0,2.845,.249,.318,nut);
             m.box(4.765,6.265,0,2.878,.061,.34,bronze);
             m.box(3.512,6.591,0,.17,1.96,.222,wood);
             m.cyl(3.512,5.644,0,.17,.37,bronze,7,.121);
             m.ball(3.512,5.433,0,.113,.114,.114,gold,8,4);
             m.beam([3.512,6.7,0],[1.582,8.767,0],.108,wood,5);
             m.beam([3.52,6.255,0],[.181,8.091,0],.087,bronze,6);
             for(let j=1;j<=4;j++){
                const x=j*.694,y=8.151-.553*x,v=9.86-.741*x;
                m.box(x,(y+v)/2,0,.053,v-y,.069,wood)
             }
          });
          if(side>0){
             m.cyl(0,8.968,z,.166,2.26,nut,8);
             m.cyl(0,8.041,z,.251,.248,bronze,9);
             m.ball(0,7.822,z,.153,.357,.148,gold,7,5)
          }
       }
       m.at(side*3.391,0,-4.573,-side*.43,.947,()=>harness(m));
       // Swagged red and gold standard.
       for(let k=0;k<18;k++){
          const fabric=(i,y)=>[side*(2.111+1.695*i/18),y+.201*cos(i*pi/9),-5.443+sin(i*1.056)*.074];
          const top=k===1||k===16?gold:k%2?velvet:scarlet;
          m.poly([fabric(k,7.715),fabric(k,4.699),fabric(k+1,4.699),fabric(k+1,7.715)],top,[side*2.971,5.274,-6.2]);
          if(k%2===0)m.poly([fabric(k,4.699),fabric(k+1,4.309),fabric(k+2,4.699)],gold)
       }
       m.beam([side*1.873,7.81,-5.283],[side*4.063,7.81,-5.283],.062,gold,6);
       m.at(side*2.945,6.083,-5.301,0,1,()=>{
          m.ring(0,0,0,.476,.043,.038,gold,21);
          m.box(.073,.102,0,.451,.151,.046,gold);
          m.box(-.073,-.092,0,.451,.151,.046,opal)
       })
    }
    m.beam([0,5.815,-.631],[0,8.098,-.631],.029,gold,6);
    m.block(0,6.485,-5.388,3.409,1.626,1.328,0xa87952,2.611,1.031);
    for(let i of [2.971,5.634,5.913,6.179,7.251])m.box(0,i,-4.777,i<6?3.649:3.193,.177,.451,nut);
    for(let s of [-1,1])for(let k=0;k<3;k++){
       m.cyl(s*(1.341+.136*k),4.37,-4.601,.072,2.522,bronze,6);
       m.cyl(s*(1.341+.136*k),5.611,-4.601,.106,.167,gold,8)
    }
    for(let i=0;i<20;i++){
       const a=i*tau/20;
       m.ball(1.271*sin(a),4.154+1.271*cos(a),-4.517,.061,.061,.056,i%2?bright:gold,7,4)
    }
 }
 function sphere(a,b,r,z=0){
    return [r*sin(a)*cos(b),r*sin(b)+2.85,z-r*cos(a)*cos(b)]
 }
 function planet(m){
    // A black glass dome, real three-dimensional star fields and a cutaway
    // eclipse. Every constellation is a short generated path on the sphere.
    const violet=shine(0x9c8dff),navy=0x0e213f;
    const r=rng(311090);
    for(let i=0;i<36;i++)for(let j=0;j<10;j++){
       const a=i*tau/36,b=j*.167-.061,k=10.18;
       const tint=[0x193b64,0x152c55,0x101f47,0x0b1b3f,0x091733][Math.min(4,j>>1)];
       m.poly([sphere(a,b,k),sphere(a+tau/36,b,k),sphere(a+tau/36,b+.169,k),sphere(a,b+.169,k)],shine(tint))
    }
    m.tube([0,-2.781,0],[0,2.713,0],10.171,10.171,shine(0x16375b),36,0,false);
    for(let j=0;j<21;j++){
       let a=j*tau/21+1.861,b=.269+.911*r(),last;
       for(let k=0;k<3+(j%6);k++){
          a+=(r()-.411)*.401;b+=(r()-.497)*.352;
          b=Math.min(1.46,Math.max(.067,b));
          const p=sphere(a,b,9.34);
          if(last)m.tube(p,last,.008,.008,shine(0x416caa),4,0,false);
          m.ball(...p,k%2?.042:.067,.044,.058,k%3?white:bright,5,3);
          last=p
       }
    }
    for(let i=0;i<1524;i++){
       const a=tau*r(),b=Math.asin(r()),sz=.004+.021*r()**4,d=9.109+r()*.601;
       const p=sphere(a,b,d);
       const s=sz*1.044;
       m.poly([[p[0]-s,p[1],p[2]],[p[0],p[1]-s,p[2]+s],[p[0]+s,p[1],p[2]],[p[0],p[1]+s,p[2]-s]],[violet,bright,ice,white][i%4])
    }
    m.at(-2.27,6.921,-5.517,.47,1,()=>{
       m.ball(0,0,0,1.39,1.39,1.39,0x5e69ad,32,13);
       m.ball(.035,-.037,.068,1.347,1.347,1.347,0x283b77,28,14);
       for(let k of [-3,-2,-1,0,1,2,3]){
          const y=.34*k,d=Math.sqrt(1.392**2-y*y);
          m.cyl(0,y,0,d,.082,r()>.473?0x8688d0:0x555f9c,32,d-.009)
       }
       m.at(0,0,0,-.216,1,()=>{
          for(const [i,w,c] of [[1.771,.058,blue],[1.932,.207,0x4885b7],[2.118,.107,violet],[2.224,.049,ice],[2.361,.041,bright]]){
             m.ring(0,0,0,i,w,.014,c,56)
          }
       },.568,1.326)
    });
    // A revolving slit in a classic observatory dome, left open to the sky.
    for(let i=0;i<6;i++)m.at(0,0,0,pi/4+i*tau/6,1,()=>{
       const p=(u,z)=>[0,5.029+5.213*sin(u*H),z*cos(u*H)];
       for(let j=0;j<9;j++){
          m.tube(p(j/9,6.421),p((j+1)/9,6.421),.081,.081,steel,6,0,false);
          m.tube(p(j/9,6.297),p((j+1)/9,6.297),.021,.021,ice,4,0,false)
       }
    });
    for(let i of [-1,1]){
       m.at(i*4.166,0,-5.762,0,1,()=>{
          m.box(0,2.668,0,2.799,3.02,.231,ink);
          m.box(0,2.663,.132,2.65,2.879,.072,shine(0x173a5a));
          for(let k=0;k<8;k++)m.box(0,1.634+.276*k,.188,2.349,.011,.028,0x38637b);
          for(let k=-11;k<=11;k++){
             const v=.369+r()*1.461;
             m.box(.102*k,1.64+v/2,.206,.062,v,.039,k%3===0?violet:ice);
             m.box(.102*k,1.753+v,.209,.062,.081,.044,bright)
          }
          face(m,0,3.63,.239,.301,blue,19);
          m.ring(0,3.63,.293,.317,.023,.018,ice,26)
       })
    }
    for(let i=0;i<18;i++)m.at(0,0,-1.275,i*tau/18,1,()=>{
       m.box(0,5.517,2.288,.156,.114,.388,steel);
       m.box(0,5.521,2.503,.141,.081,.071,violet);
       if(i%3===0)m.beam([0,5.499,2.335],[0,8.459,4.726],.027,steel,5)
    })
 }
 function stars(m,t,u){
    const k=.353+.285*u;
    for(let j=0;j<23;j++){
       const a=j*2.416+t*.073,b=.217+.618*(.5+.5*sin(j*3.441));
       const s=.073+.043*sin(t*1.62+j*.157);
       m.at(...sphere(a,b,7.71),-a,1,()=>{
          m.box(0,0,0,s*.191,k*s*3,.013,ice);
          m.box(0,0,0,s*1.422,s*.161,.013,white)
       },.19,b)
    }
 }
 function organ(m){
    // Slatted reflectors, acoustic petals and a full pipe organ behind
    // the piano. No accompaniment is attached to the organ controls.
    const maple=0xb8703f;
    for(let i=-14;i<=14;i++){
       const x=.437*i,y=7.269+.367*sin(i*.627);
       m.at(x,y,0,0,1,()=>{
          m.box(0,0,0,.381,.213,13.237,i%2?wood:maple);
          if(i%2===0)m.box(0,-.119,0,.043,.028,12.72,bright)
       },.366*sin(i*.35));
    }
    for(let j of [-1,1]){
       if(j===1)for(let i=0;i<4;i++)m.at(0,0,0,i*H,1,()=>{
          m.box(0,6.212,-6.239,12.748,1.496,.191,wood);
          m.box(0,5.587,-6.119,12.682,.138,.163,gold);
          for(let k=-5;k<5;k++){
             m.box(k*1.196+.61,6.177,-5.989,1.116,.911,.134,velvet);
             m.box(k*1.196+.61,6.177,-5.912,.943,.792,.074,scarlet);
             for(let h of [-1,1])m.box(k*1.196+.61+h*.51,6.193,-5.899,.036,.936,.033,gold)
          }
       });
       m.at(j*4.135,0,-5.544,-j*.234,1,()=>{
          for(let i=0;i<10;i++){
             const x=(i-4.5)*.204,y=5.12+.138*cos(i*1.83);
             m.cyl(x,y*.5,0,.158,y,i%2?0x72182e:0x9c1936,8,.122);
             m.box(x,.141,.154,.193,.051,.044,gold)
          }
          m.box(0,5.19,0,2.297,.244,.405,bronze);
          m.box(0,5.281,.178,2.389,.082,.094,bright);
          for(let k=-1;k<=1;k++)m.box(k*.597,2.469,.201,.501,.041,.144,gold)
       })
    }
    m.box(0,2.894,-5.993,6.417,5.793,.314,nut);
    m.box(0,1.629,-5.653,6.561,.233,.658,bronze);
    m.box(0,1.806,-5.574,6.617,.172,.691,wood);
    for(let j=-17;j<=17;j++){
       const x=j*.172,h=2.24+1.483*Math.abs(cos(pi*j/11))+.649*Math.exp(-j*j*.074),y=1.891;
       const shade=j%3===0?gold:j%3===1?0xb49c76:0xd8c7a1;
       m.cyl(x,y+h/2,-5.527,.079,h,shade,10);
       m.cyl(x,y+h,-5.527,.086,.083,bronze,10);
       m.box(x,y+.426,-5.446,.092,.108,.019,dark);
       m.box(x,y+.352,-5.443,.103,.047,.041,gold);
       m.cyl(x,y+.152,-5.527,.023,.379,bronze,8,.078)
    }
    for(let k of [-1,0,1]){
       const x=k*1.957;
       m.ring(x,4.789,-5.289,1.01,.119,.175,bronze,24,-H,H);
       m.ring(x,4.789,-5.203,.954,.043,.044,bright,24,-H,H);
       for(let j of [-1,1]){
          m.box(x+j*.969,3.274,-5.319,.079,3.021,.168,wood);
          m.box(x+j*.969,3.308,-5.21,.041,2.977,.059,gold)
       }
    }
    for(let j=-4;j<=4;j++){
       const u=j*.694;
       m.box(u,.775,-5.716,.634,1.379,.211,wood);
       m.box(u,.796,-5.564,.512,1.21,.124,ochre)
    }
    for(let s of [-1,1])for(let k=-2;k<=2;k++){
       const y=4.183+.427*Math.cos(k*.9);
       m.cyl(3.696*s,(6.873+y)/2,k*2,.018,6.873-y,ink,6);
       m.ball(3.696*s,y,k*2,.24,.501,.234,lamp,9,5);
       for(let j of [-1,1])m.cyl(3.696*s,y+j*.379,k*2,.189,.121,bronze,9)
    }
 }
 function roof(m,s,id,sign){
    if(id===4)terminal(m,sign);
    if(id===3)castle(m);
    if(id===9)planet(m);
    if(id===12)organ(m)
 }
 return {ceiling,roof,train,schedule,stars}
})();
