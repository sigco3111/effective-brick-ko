'use strict';
// Two outlying boardwalks, modelled at the same scale as the canal. Their
// decking grows out of the existing quay so they work on foot as well as
// from a vessel. Local X on the west stage increases toward screen right.
Sky.bay=(()=>{
 const {Mesh,shine,tint,matrix,cos,sin,tau,rng}=Sky.mesh;
 const {bake,place}=Sky.boatyard;
 const half=tau/4,pi=tau/2,ink=0x142939,blue=0x16496b,mid=0x366276,brass=0xe6a44d,
     sand=0xeed6ac,bone=0xfff3d7,milk=0xfff5ec,copper=0x267c79,sea=0x19a6ae,
     iron=0x2b4456,slate=0x718b98,oak=0xa26339,teak=0xc2844f,pine=0xdec18c,ivory=0xf9e8c9,
     green=0x368668,red=0xd93f2f,vermilion=0xfa5944,brick=0x933524,
     glass=0x123753,lit=shine(0xffe991),neon=shine(0x6cffe9),coral=shine(0xff7343),white=shine(0xffffdf);
 const sides=[-1,1],west=-31.6,east=31.6;
 const house=[east,0,6.977],screen=[west,0,13.596];
 const destination=(n,water=false)=>n===31?water?{x:-30.41,z:10.06}:{x:-30.4,z:11.982,yaw:-.532,pitch:.361}:
    water?{x:30.17,z:9.967}:{x:30.2,z:7.918,yaw:2.4,pitch:.624};
 function near(x,z){
    if(x>=-34.59&&x<=-28.19&&z>=11.535&&z<15.286)return 31;
    if(x>=28.79&&x<=34.59&&z>=4.71&&z<8.468)return 32;
    return -1
 }
 function port(x,z){
    return x<-28.67&&z>=8?31:x>28.67&&z<12.16?32:-1
 }
 function walk(x,z){
    // Mirror the two decks into a shared plan north of the channel.
    if(!(Math.abs(x)<=34.412)||!(Math.abs(x)>25.42))return false;
    const positive=x>0,u=Math.abs(x),v=positive?z:20-z;
    if(v<4.802||v>8.133)return false;
    if(v<5.765){
       const j=Math.round(x/.493),tx=j*.493;
       if(Math.abs(x-tx)<.072&&(j%8===0&&Math.abs(v-5.66)<.065||j%4===1&&Math.abs(v-5.492)<.064))return false;
       return true
    }
    // A public promenade runs round the ticket kiosk at Paradise Pier.
    // Keep the bollards, corner lamp and counter out of the through lane.
    if(u<(positive?29.164:28.334)||u>34.151)return false;
    if(Math.abs(v-7.869)<.13&&(u<(positive?29.497:28.67)||u>33.86))return false;
    if(positive){
       if(Math.hypot(x-east,z-house[2])<.754)return false;
       if(u>29.41&&u<30.524&&v>5.913&&v<6.817)return false;
       if(u>32.817&&u<33.92&&v>6.277&&v<6.902)return false;
       if(u>32.954&&u<33.56&&v<6.186)return false
    }else{
       if(v>5.916&&v<6.705&&Math.abs(u-east)<1.844)return false;
       if(v>6.191&&v<7.016&&(u>29.079&&u<29.844||u>33.438))return false;
       if(v>7.09&&v<7.84&&Math.abs(u-east)<.947&&Math.abs(u-east)>.101)return false
    }
    return true
 }
 function bollard(m,x,y,z){
    m.cyl(x,y+.021,z,.049,.045,iron,8,.036);
    m.cyl(x,y+.053,z,.03,.052,ink,8);
    m.cyl(x,y+.081,z,.052,.027,brass,8)
 }
 function lamp(m,x,z,y=.032,size=1){
    m.at(x,y,z,0,size,()=>{
       m.cyl(0,.033,0,.036,.066,ink,7,.021);
       m.cyl(0,.218,0,.013,.348,iron,7,.009);
       m.cyl(0,.39,0,.026,.033,brass,7);
       m.cyl(0,.442,0,.036,.086,lit,7,.046);
       m.cyl(0,.496,0,.065,.039,ink,7,.014);
       m.ball(0,.53,0,.016,.02,.016,brass)
    })
 }
 function rope(m,x1,x2,z,h,y=.034,c=bone){
    const sections=Math.ceil((x2-x1)/.404);
    for(let j=0;j<=sections;j++){
       const x=x1+(x2-x1)*j/sections;
       m.box(x,y+h*.5,z,.021,h,.021,c);
       m.box(x,y+h,z,.03,.017,.03,brass)
    }
    for(let a of [.47,1])m.box((x1+x2)/2,y+h*a,z,x2-x1,.012,.014,c)
 }
 function deck(m,d){
    const r=rng(77);
    m.at(29.883*d,.032,10-d*4.719,0,1,()=>{
       m.box(0,-.03,0,9.3,.046,.994,teak);
       m.box(0,-.01,0,9.255,.021,.961,0xc9a675);
       for(const a of sides){
          m.box(0,.001,a*.45,9.245,.01,.033,bone);
          for(let j=0;j<46;j++)m.box(-4.579+.199*j,.001,a*.409,.118,.009,.016,j%3===0?brass:ivory)
       }
       m.at(2.083*d,0,-d*.542,0,1,()=>rope(m,-2.407,2.41,0,.127,.0,iron))
    });
    m.at(east*d,0,10-d*3.046,d===1?0:pi,1,()=>{
       const promenade=d<0?.83:0,center=-promenade*.5;
       m.box(center,-.149,0,5.278+promenade,.297,2.644,iron);
       m.box(center,-.282,0,5.294+promenade,.059,2.676,copper);
       m.box(center,-.039,0,5.285+promenade,.102,2.672,oak);
       m.box(center,.001,0,5.277+promenade,.032,2.696,ivory);
       for(let i=d<0?-41:-31;i<=31;i++){
          const x=i*.083;
          m.box(x,.023,0,.0821,.023,2.626,tint(pine,.891+r()*.183));
          if(i%4===0)for(const v of [-1,1])m.box(x,.035,v*1.189,.019,.003,.017,0x715749)
       }
       for(const v of sides){
          const side=v<0?-promenade:0;
          m.box(2.592*v+side,.039,0,.036,.025,2.626,ivory);
          m.at(2.592*v+side,0,.203,half,1,()=>rope(m,-1.092,1.097,0,.119,.031,iron));
          for(let j=0;j<=8;j++)m.cyl(v*2.638+side,-.181,-1.291+j*.32,.051,.45,teak,6);
          lamp(m,2.326*v+side,.916);
          lamp(m,2.323*v+side,-1.061,.032,.72)
       }
       if(promenade)for(let j=0;j<10;j++)m.box(-2.737,.036,-1.032+j*.24,.027,.006,.122,j%2?brass:ivory);
       for(let j=d<0?-9:-7;j<=7;j++){
          const x=j*.366;
          m.cyl(x,-.162,1.321,.058,.497,0x6e513d,7);
          m.cyl(x,.06,1.321,.063,.037,j%2?milk:brass,7);
          m.cyl(x,-.076,1.321,.062,.025,ink,7);
          if(j%2===0)m.ring(x,-.159,1.337,.116,.037,.04,ink,12);
          if(j%3===0)bollard(m,x,.037,1.218)
       }
       for(let j=0;j<3;j++){
          m.box(-1.337,-.026-j*.116,1.356+j*.109,.816,.112,.244,teak);
          m.box(-1.337,.031-j*.116,1.412+j*.109,.831,.018,.172,pine)
       }
       for(const v of sides){
          m.beam([-1.337+v*.454,.181,1.16],[-1.337+v*.454,-.179,1.53],.018,ivory);
          m.cyl(-1.337+v*.454,-.074,1.18,.026,.536,teak,7)
       }
    })
 }
 function window(m,x,y,z,w,h,shutters=false){
    m.box(x,y,z,w,h,.042,ink);
    m.box(x,y,z+.018,w*.852,h*.883,.023,lit);
    m.box(x,y,z+.033,w,.02,.018,mid);
    m.box(x,y,z+.033,.014,h,.017,mid);
    for(const d of sides){
       m.box(x,y+d*h*.522,z+.02,w+.062,.025,.094,ivory);
       if(shutters){
          m.box(x+d*w*.73,y,z,w*.325,h*.918,.03,copper);
          for(let j=1;j<=3;j++)m.box(x+d*w*.73,y-h*.482+j*h*.229,z+.018,w*.325,.012,.016,sea)
       }
    }
 }
 function beacon(m){
    m.at(...house,0,1,()=>{
       // Octagonal stone drum and brass-faced gallery steps.
       for(let j=0;j<4;j++)m.cyl(0,.061+j*.052,0,.694-j*.027,.056,j%2?slate:ivory,16);
       m.cyl(0,.416,0,.569,.434,0xdfcbb1,16,.521);
       const radius=y=>.54-.091*(y-.49);
       for(let i=0;i<7;i++){
          const h=.361,y=.562+h*i;
          m.cyl(0,y+h*.5,0,radius(y),h+.0005,i%2?red:milk,20,radius(y+h));
          if(i%2===1)m.cyl(0,y,0,radius(y)+.005,.031,brick,20);
          for(let k=0;k<3;k++){
             const a=k*tau/3+i*.792+.2;
             const r=radius(y+h/2);
             m.at(sin(a)*r,y+h*.566,cos(a)*r,a,1,()=>{
                m.box(0,0,.01,.095,.167,.034,ink);
                m.box(0,.006,.029,.059,.127,.017,i>1?lit:glass);
                m.box(0,.007,.044,.063,.011,.01,ink);
                m.box(0,-.088,.021,.116,.025,.064,i%2?ivory:copper)
             })
          }
       }
       m.cyl(0,.567,0,.558,.057,slate,20);
       m.cyl(0,.531,0,.552,.024,ink,20);
       m.box(0,.363,.558,.261,.311,.028,copper);
       m.box(0,.36,.576,.183,.247,.028,ink);
       m.box(0,.354,.593,.141,.231,.023,blue);
       m.box(0,.476,.598,.193,.045,.02,lit);
       m.box(.049,.337,.612,.034,.014,.02,brass);
       m.tube([0,.74,.51],[0,.74,.549],.079,.076,copper,12);
       m.tube([0,.74,.55],[0,.74,.576],.066,.054,lit,12);
       m.orbit(.376,()=>{
          m.beam([0,2.883,-.064],[0,3.127,.184],.026,copper,5);
          m.beam([0,3.128,.173],[0,3.128,-.1],.02,brick,5)
       },12);
       m.cyl(0,3.084,0,.325,.141,brick,20,.375);
       m.cyl(0,3.159,0,.597,.082,copper,24,.612);
       m.cyl(0,3.2,0,.615,.041,bone,24);
       m.cyl(0,3.249,0,.344,.063,ink,24);
       m.cyl(0,3.292,0,.358,.037,brass,20);
       m.cyl(0,3.865,0,.413,.049,copper,20,.431);
       m.orbit(.339,()=>m.box(0,3.552,0,.024,.597,.027,copper),10);
       m.orbit(.568,()=>{
          m.box(0,3.306,0,.013,.184,.015,ink);
          m.ball(0,3.422,0,.02,.019,.02,brass,6,3)
       },24);
       for(let i=0;i<2;i++)m.at(0,3.348+i*.061,0,0,1,()=>m.ring(0,0,0,.577,.017,.013,i?copper:iron,24),0,half);
       m.cyl(0,3.881,0,.453,.047,ink,20);
       m.cyl(0,3.94,0,.438,.101,copper,20,.313);
       m.cyl(0,4.037,0,.318,.124,0x225a64,20,.136);
       m.cyl(0,4.107,0,.154,.072,copper,16,.062);
       m.ball(0,4.181,0,.08,.082,.08,brass);
       m.cyl(0,4.37,0,.012,.351,iron,6,.006);
       m.ball(0,4.568,0,.022,.022,.022,coral,6,3)
    });
    m.at(29.972,0,6.367,0,1,()=>{
       m.box(0,.291,0,.978,.518,.706,ivory);
       m.block(0,.686,0,1.066,.306,.816,red,1.034,.051);
       for(let j=-3;j<=3;j++)m.block(j*.158,.701,0,.012,.312,.82,brick,.012,.002);
       m.box(0,.86,0,1.074,.035,.083,brick);
       m.box(.379,.778,-.077,.133,.49,.127,red);
       m.box(.379,1.021,-.077,.159,.047,.145,sand);
       for(const d of sides)window(m,.287*d,.318,.354,.157,.211,true);
       m.box(0,.202,.367,.146,.333,.025,copper);
       m.box(0,.376,.384,.22,.034,.155,blue);
       m.box(0,.269,.388,.106,.078,.017,glass);
       m.box(.058,.186,.39,.02,.019,.026,brass)
    });
    m.at(33.318,.038,6.529,0,1,()=>{
       m.cyl(0,.102,0,.312,.195,tint(iron,1.073),10,.37);
       m.cyl(0,.214,0,.383,.041,bone,10);
       m.cyl(0,.248,0,.261,.06,copper,10);
       m.cyl(0,.728,0,.049,.963,teak,8,.021);
       for(let d of sides)m.beam([0,1.193,0],[d*.356,.23,0],.008,ivory,4);
       m.box(0,.947,0,.582,.021,.026,brass);
       for(let j=-1;j<=1;j++){
          m.beam([j*.245,.949,0],[j*.245,.393,0],.006,ivory,4);
          m.box(j*.245,.826,0,.173,.125,.017,j===1?blue:j?red:bone);
          m.box(j*.245,.827,.011,.169,.034,.012,j===1?lit:neon)
       }
    })
 }
 // Bent tubes for the cinema canopy, set out by hand on a sign painter's
 // five by eight grid. All letters are strokes in 3D.
 const glyphs={
    P:[[[0,0],[0,8],[4,8],[5,7],[5,5],[4,4],[0,4]]],
    A:[[[0,0],[0,6],[2,8],[3,8],[5,6],[5,0]],[[0,3],[5,3]]],
    R:[[[0,0],[0,8],[4,8],[5,7],[5,5],[4,4],[0,4]],[[2,4],[5,0]]],
    D:[[[0,0],[0,8],[3,8],[5,6],[5,2],[3,0],[0,0]]],
    I:[[[1,8],[4,8]],[[2.5,8],[2.5,0]],[[.7,0],[4.3,0]]],
    S:[[[5,7],[4,8],[1,8],[0,7],[0,5],[1,4],[4,4],[5,3],[5,1],[4,0],[1,0],[0,1]]],
    E:[[[5,8],[0,8],[0,0],[5,0]],[[0,4],[4,4]]],
    T:[[[0,8],[5,8]],[[2.5,8],[2.5,0]]],
    C:[[[5,7],[4,8],[1,8],[0,7],[0,1],[1,0],[4,0],[5,1]]],
    K:[[[0,0],[0,8]],[[5,8],[0,3]],[[2.5,5],[5,0]]]
 };
 function sign(m,title,x,y,z,s,col){
    const start=x-(title.length*8-3)*s*.5;
    for(let i=0;i<title.length;i++)for(let l of glyphs[title[i]]||[]){
       const locate=j=>[start+(l[j][0]+8*i)*s,y+(l[j][1]-4)*s,z];
       for(let j=1;j<l.length;j++)m.beam(locate(j-1),locate(j),s*.531,col,5)
    }
 }
 function chair(m,x,z,d){
    m.at(x,.041,z,pi,1,()=>{
       for(let j of sides){
          m.box(j*.061,.044,0,.013,.093,.113,iron);
          m.box(j*.062,.087,0,.029,.014,.129,sand)
       }
       m.box(0,.051,0,.135,.029,.117,red);
       m.block(0,.122,-.051,.142,.139,.029,d,.136,.033,0,-.021)
    })
 }
 function filmHouse(m){
    m.at(...screen,pi,1,()=>{
       // Tiled parapet. The hand-rolled screen stands clear of the crown.
       m.box(0,.999,-.122,3.39,1.946,.378,blue);
       m.box(0,.972,.073,2.781,1.762,.079,iron);
       m.box(0,1.097,.117,2.551,1.435,.047,ink);
       m.box(0,1.097,.144,2.432,1.287,.029,shine(0x2c5485));
       m.box(0,.217,.078,2.667,.22,.036,copper);
       for(let j=0;j<18;j++)m.box(-1.244+j*.146,.216,.104,.012,.193,.035,brass);
       m.box(0,.347,.097,2.817,.043,.16,bone);
       for(let j=0;j<25;j++)m.box(-1.322+j*.11,.32,.172,.032,.027,.022,j%3?lit:coral);
       for(let d of sides){
          const x=d*1.49;
          m.box(x,1.127,.027,.391,2.181,.443,copper);
          m.box(x,1.093,.273,.293,2.116,.071,glass);
          m.box(x,1.049,.323,.062,1.751,.037,neon);
          for(const b of sides){
             m.box(x+.138*b,1.11,.32,.016,1.963,.017,lit);
             m.box(x+.187*b,1.118,.267,.052,2.269,.084,ivory)
          }
          for(let i=0;i<4;i++)m.box(x,2.123+i*.071,.069,.417-.061*i,.067,.447-.046*i,i%2?brass:bone);
          m.cyl(x,2.471,.077,.037,.298,brass,8,.019);
          m.ball(x,2.629,.081,.051,.061,.057,coral,8,4);
          for(let j=0;j<4;j++){
             let y=1.517-j*.263;
             m.at(x,y,.362,0,1,()=>m.box(0,0,0,.13,.139,.031,j%2?lit:sea),pi*.25)
          }
          m.box(x,.19,.275,.413,.321,.167,vermilion);
          for(let i=0;i<3;i++)m.box(x,.281-i*.071,.368,.418,.021,.026,ivory)
       }
       m.box(0,1.842,.111,2.773,.087,.242,ivory);
       m.box(0,1.881,.13,2.803,.019,.249,lit);
       m.box(0,2.061,.011,2.842,.361,.277,red);
       for(let j=0;j<4;j++)m.box(0,2.23+j*.055,.014,2.022-j*.392,.062,.24,j%2?sea:brass);
       for(let j=0;j<2;j++)m.box(0,1.927+j*.265,.169,2.647,.028,.04,lit);
       sign(m,'PARADISE',0,2.059,.18,.0254,white);
       for(let d of sides){
          for(let j=0;j<3;j++)m.box((.869+.09*j)*d,2.06,.191,.026,.069+.04*j,.012,neon);
          for(let j=0;j<4;j++)m.box((1.123+j*.062)*d,2.056,.169,.029,.037,.024,lit)
       }
       // Entrance pavilions. Ticket seller to starboard, coffee to port.
       for(let d of sides)m.at(d*2.134,0,.169,0,1,()=>{
          m.box(0,.368,0,.607,.69,.541,brick);
          m.box(0,.219,.289,.602,.369,.05,vermilion);
          for(const l of sides){
             m.box(l*.277,.432,.281,.048,.701,.113,brass);
             m.box(l*.214,.249,.313,.039,.281,.027,ivory)
          }
          m.box(0,.512,.294,.519,.294,.03,glass);
          m.box(0,.374,.407,.662,.042,.303,oak);
          m.box(0,.399,.407,.682,.014,.305,sand);
          for(let i=0;i<7;i++){
             m.block(-.293+i*.097,.712,.292,.098,.16,.509,i%2?milk:red,.098,.124,0,-.174);
             m.cyl(-.293+i*.097,.611,.529,.049,.098,i%2?ivory:red,8)
          }
          m.box(0,.878,.006,.658,.206,.557,blue);
          for(const y of [.779,.988])m.box(0,y,0,.729,.063,.595,brass);
          if(d<0)sign(m,'TICKETS',0,.888,.306,.0104,lit);
          else{
             m.tube([0,.89,.279],[0,.89,.326],.076,.077,red,14);
             m.cyl(0,.89,.362,.051,.071,milk,8,.066)
          }
          const h=d<0?0xf64231:0x25bdae;
          m.box(0,.438,.344,.218,.061,.066,h);
          m.box(.118,.465,.371,.019,.128,.034,lit);
          for(let j=0;j<3;j++)m.cyl(-.191+.054*j,.449,.397,.022,.081,j%2?red:bone,7,.028)
       });
       for(let j=0;j<3;j++)for(let i=1;i<=4;i++)for(const d of sides){
          chair(m,(.138+i*.165)*d,.869+j*.224,j===2?vermilion:red)
       }
       for(const d of sides)for(let j=0;j<5;j++){
          m.box(.966*d,.041,.753+.163*j,.041,.012,.065,lit)
       }
       // Cardboard popcorn stars in a pair of period flood lamps.
       for(const d of sides)m.at(d*1.784,0,.226,0,1,()=>{
          m.cyl(0,.633,0,.041,1.179,ink,8);
          m.cyl(0,1.16,0,.086,.152,brass,8);
          for(let j=0;j<3;j++){
             m.tube([0,1.234+j*.133,0],[0,1.234+j*.133,.14],.069,.087,sea,9);
             m.tube([0,1.234+j*.133,.135],[0,1.234+j*.133,.151],.074,.076,j===1?coral:lit,9)
          }
       })
    })
 }
 function build(m){
    deck(m,1);deck(m,-1);beacon(m);filmHouse(m)
 }
 function lens(m){
    // Segmented Fresnel optic. Only the two apertures are bright.
    m.cyl(0,.016,0,.141,.413,brass,16);
    for(let j=-3;j<=3;j++)m.cyl(0,.016+j*.056,0,.162-Math.abs(j)*.013,.041,lit,14);
    for(const d of sides){
       m.tube([0,0,d*.083],[0,0,d*.255],.091,.186,ink,12);
       m.tube([0,0,d*.245],[0,0,d*.28],.189,.192,brass,12);
       m.tube([0,0,d*.275],[0,0,d*.311],.158,.149,white,14);
       m.box(d*.217,.012,0,.041,.391,.24,sea)
    }
 }
 function lantern(m,i){
    const fabric=[0xffad25,0x22ccba,red][i],rim=[red,blue,brick][i];
    const bands=[[-.364,.11],[-.198,.229],[.013,.307],[.144,.314],[.284,.239],[.379,.107],[.391,.02]];
    const seam=(j,k)=>{
       const a=j*tau/16,[y,r]=bands[k];return [r*sin(a),y,r*cos(a)]
    };
    for(let j=0;j<16;j++){
       for(let k=0;k<bands.length-1;k++){
          const a=seam(j,k),b=seam(j+1,k),c=seam(j+1,k+1),d=seam(j,k+1);
          const col=k===0?rim:k===5?brass:j%4===0?milk:j%2?tint(fabric,1.012):tint(fabric,.86);
          m.poly([a,b,c,d],col,[0,0,0]);
          if(j%2===0)m.tube(a,d,.0034,.0036,ivory,4,0,false)
       }
       const u=seam(j,2),v=seam(j+1,2);
       m.tube(u,v,.0104,.0104,j%2===0?white:lit,5,0,false)
    }
    m.cyl(0,-.369,0,.114,.048,iron,12,.123);
    m.cyl(0,-.399,0,.074,.034,lit,10);
    m.orbit(.085,()=>m.beam([0,-.386,0],[0,-.542,-.025],.0057,ink,5),4,.782);
    m.cyl(0,-.574,0,.066,.089,oak,8,.084);
    m.cyl(0,-.541,0,.089,.018,brass,8);
    m.ball(0,-.506,0,.039,.033,.04,lit,7,4);
    m.beam([0,.39,0],[0,.533,0],.005,ink);
    m.poly([[0,.53,0],[0,.446,0],[.241,.467,0]],rim)
 }
 function satellite(m){
    m.box(0,0,0,.396,.304,.451,bone);
    m.cyl(0,.163,0,.179,.063,brass,9);
    m.cyl(0,.239,0,.059,.107,iron,8);
    m.cyl(0,.309,0,.046,.041,milk,12,.213);
    m.cyl(0,.335,0,.201,.009,lit,12);
    for(let d of sides){
       m.beam([d*.17,0,0],[d*.388,0,0],.028,mid);
       m.box(d*.782,0,0,.87,.031,.453,ink);
       for(let j=0;j<4;j++)for(let k of sides)m.box(d*(.461+j*.212),0,.112*k,.198,.039,.205,blue);
       m.ball(d*1.221,0,0,.03,.03,.03,neon,6,4)
    }
    m.ball(0,0,-.231,.054,.056,.036,white,8,5);
    m.box(0,0,.236,.14,.071,.051,coral)
 }
 function extra(out,cam,t){
    if(cam.pier?.flight){
       const p=cam.pier.flight;
       place(out,bake('lantern'+p.style,m=>lantern(m,p.style)),matrix(p.x,p.y,p.z,p.turn,p.scale,p.tilt))
    }
    if(cam.pier?.shows&2){
       const a=t*.087,x=17*sin(a),z=10+17*cos(a),y=14.6+1.4*sin(2*a);
       if(!cam.test||cam.test(x,y,z,1.4))place(out,bake('orbital',satellite),matrix(x,y,z,a+half,.783,a+.704,a*.42))
    }
 }
 const fresnel=[east,3.57,house[2]],sweep=t=>t*.954;
 let lastFrame=null;
 function moving(out,cam,t){
    if(cam.pier)extra(out,cam,t);
    if(!cam.eye||cam.test(east,3.58,house[2],1.06)){
       place(out,bake('fresnel',lens),matrix(...fresnel,sweep(t)));
       if(cam.eye&&Math.abs(cam.eye[0]-east)<21){
          const pennant=new Mesh();
          pennant.at(east,4.452,house[2],0,1,()=>{
             for(let j=0;j<5;j++){
                const f=n=>[-n*.091,sin(t*2+n*.33)*.023,-.02*n+sin(t*7+.631*n)*.032];
                const a=f(j),b=f(j+1);
                pennant.poly([a,b,[b[0],b[1]-.113,b[2]],[a[0],a[1]-.113,a[2]]],j%2?bone:0xd84641)
             }
          });
          out.push(pennant.finish())
       }
    }
    if(Sky.picture&&(!cam.eye||cam.test(west,1.11,screen[2],1.744))&&(!cam.eye||Math.abs(cam.eye[0]-west)<41)){
       // Each plate of the film holds for several game frames. Cache only
       // the current mesh, so a pause never re-tessellates the same scene.
       const next=Sky.picture.frame(cam,t);
       if(!lastFrame||next.t!==lastFrame.t||next.reel!==lastFrame.reel||next.fine!==lastFrame.fine){
          const film=new Mesh();
          film.at(west,1.097,13.431,pi,1,()=>Sky.picture.show(film,cam,t,next));
          lastFrame={...next,mesh:film.finish()}
       }
       out.push(lastFrame.mesh)
    }
 }
 return {walk,near,port,build,moving,destination,east,west,screen,house,lamp:fresnel,sweep}
})();
