'use strict';
// Invited residents bring a little business to the first district built
// with their plan. Positions are measured from the northwest curb cut.
// Keep a clear walking lane along the road, in front of the cart.
Sky.opening=(()=>{
 const M=Sky.mesh,{Mesh,sin,cos,shine}=M,Q=Sky.quay;
 const pi=Math.PI,both=[-1,1],black=0x161837,steel=0x385071,brass=0xffb239,
    wood=0x873936,rim=0xffdb7a,paper=0xfff2d6,milk=0xfff8ea,sea=0x0f7484,
    cherry=0xde4362,blue=0x3378c3,leaf=0x369871,ink=0x252346;
 const light=shine(0xffeb9a),neon=shine(0x9feeff),red=shine(0xff6177);
 const colors=[0x863171,0x7140a6,0xb33a33,0xd7552d,0x288664,0x248795,0xbb6422,0x304889,0x7b342d,0x29527d,0xcc414a,0x3d3986];
 const owners=[12,0,5,7,11,13];
 const signs=['ENCORE','NIGHT BUS','THE MILL','HOT ROLLS','MOON SEED','GLASS','SUN SHOP','WICK','BELLS','TIDE','AIR SHOW','MATINEE'];
 const seed=98320;
 function spot(o){
    const p=Sky.rules.spots[o.n];
    return {x:p.x-.511,z:p.z-.985}
 }
 function guest(o){
    const a=spot(o),id=owners[o.k>>1];
    return {x:a.x+.038,y:.043,z:a.z+.201,yaw:pi*.602,id,scale:.0645,name:Sky.dotModel.cast[id].name,
       host:true,walk:0,seed:seed+o.k,n:-121}
 }
 function view(o){
    const a=spot(o);
    return {x:a.x+.309,y:.153,z:a.z+.17,yaw:-pi*.5-.203,pitch:-.087}
 }
 function blocks(o,x,z){
    const a=spot(o);
    return Math.abs(x-a.x)<.083&&Math.abs(z-a.z)<.136
 }
 function wheels(m){
    for(const side of both)for(const q of both){
       const x=side*1.064,y=.302,z=q*.602;
       const circle=(r,h,c)=>m.tube([x,y,z-q*.028],[x,y,z+q*h],r,r,c,14);
       circle(.301,.052,black);circle(.242,.059,paper);circle(.205,.065,steel);
       for(let i=0;i<8;i++){
          const a=i*pi/4;
          m.beam([x,y,z+q*.073],[x+sin(a)*.202,y+cos(a)*.202,z+q*.073],.014,rim,4)
       }
       circle(.072,.099,brass)
    }
 }
 function cart(m,k){
    const color=colors[k],dark=M.tint(color,.572);
    wheels(m);
    m.box(0,.389,0,2.989,.207,1.085,ink);
    m.box(0,.718,0,2.93,.619,1.057,dark);
    for(let j=0;j<8;j++)m.box((j-3.5)*.352,.717,-.535,.326,.503,.072,j%2?color:M.tint(color,.86));
    for(const s of both){
       m.box(1.49*s,.719,0,.068,.655,1.18,brass);
       m.box(1.379*s,1.859,.464,.072,2.349,.076,wood);
       m.box(1.371*s,2.939,.15,.082,.083,1.36,brass);
       m.box(1.379*s,.897,-.602,.118,.12,.06,light)
    }
    m.box(0,.439,0,3.053,.073,1.183,rim);
    m.box(0,1.013,0,3.069,.102,1.225,wood);
    m.box(0,1.085,0,3.193,.092,1.293,paper);
    m.box(0,2.058,.53,2.809,1.861,.077,dark);
    m.box(0,2.035,.488,2.5,1.556,.041,ink);
    for(let j=0;j<9;j++){
       const x=(j-4)*.374,c=j%2?paper:color;
       m.beam([x,3.213,.517],[x,2.959,-.689],.259,c,4);
       m.box(x,2.887,-.699,.372,.236,.112,c);
       m.tube([x,2.812,-.762],[x,2.812,-.636],.185,.185,c,10);
       m.ball(x,2.608,-.601,.048,.07,.048,j%2?light:neon,6,3)
    }
    for(const s of both)m.box(.927*s,3.211,-.533,.058,.48,.071,brass);
    m.at(0,3.511,-.638,0,4.41,()=>Q.sign(m,signs[k],0,0,0,.591,brass,ink,k%2?neon:light));
    m.at(0,.735,-.552,0,2.37,()=>Q.sign(m,'BAY 88',0,0,0,.643,rim,dark,light))
 }
 function music(m,k){
    m.box(0,1.588,.185,2.47,.887,.366,black);
    m.box(0,1.684,-.021,2.315,.052,.064,brass);
    m.box(0,1.276,-.203,2.49,.209,.765,wood);
    m.box(0,1.304,-.596,2.43,.112,.029,brass);
    for(let j=0;j<15;j++){
       const x=(j-7)*.149;
       m.box(x,1.409,-.294,.139,.121,.571,shine(0xfff6cc));
       if(j%7!==2&&j%7!==6&&j<14)m.box(x+.074,1.517,-.211,.091,.109,.393,black)
    }
    if(!k){
       for(const s of both)m.at(s*.27,2.029,.097,-s*.12,1,()=>{
          m.box(0,0,0,.551,.68,.04,paper);
          for(let j=0;j<6;j++)m.box(0,(j-2.5)*.087,-.026,.441,.013,.019,steel);
          for(let j=0;j<4;j++)m.ball(-.146+.091*j,sin(j+2*s)*.157,-.058,.042,.027,.015,ink,6,3)
       },s*.048,-.28)
    }else{
       m.box(0,2.215,.134,1.61,.357,.388,0x3e86b9);
       m.box(0,2.127,-.071,1.636,.061,.035,light);
       m.box(.657,2.071,-.105,.102,.04,.017,red);
       m.box(0,2.412,.134,1.65,.065,.414,rim);
       for(let j=-2;j<=2;j++)m.box(.303*j,2.25,-.066,.245,.156,.026,neon);
       for(const x of [-.531,.531])m.tube([x,2.043,-.086],[x,2.043,-.157],.102,.102,black,9)
    }
 }
 function rolls(m,k){
    m.box(0,1.806,.374,2.55,.077,.368,wood);
    for(const b of [0,1])for(let i=-2;i<=2;i++){
       const x=i*.505,y=b?2:1.341,z=b?.112:-.261;
       if(b&&k===2&&Math.abs(i)===2){
          m.cyl(x,y+.015,z,.19,.391,paper,8,.164);m.cyl(x,y+.23,z,.087,.074,brass,8);m.box(x,y,z-.178,.227,.117,.021,red);continue
       }
       m.ball(x,y,z,.251,.196,b?.239:.347,0xe29442,8,5);
       for(let j=-1;j<=1;j++)m.box(x+j*.083,y+.123,z-(b?.129:.214),.038,.052,.094,rim)
    }
    m.box(0,1.156,-.563,2.746,.051,.125,wood);
    m.at(0,2.431,.266,0,2.64,()=>Q.sign(m,k===2?'FLOUR':'OAT',0,0,0,.67,brass,wood))
 }
 function garden(m,k){
    for(let j=-2;j<=2;j++){
       const x=j*.505,z=j%2?-.324:.099,h=1.94+.266*cos(j*2.512);
       m.cyl(x,1.347,z,.145,.436,wood,8,.235);
       m.cyl(x,1.532,z,.25,.093,cherry,8);
       m.cyl(x,(h+1.53)*.5,z,.023,h-1.53,leaf,5);
       for(const s of both)m.ball(x+s*.097,h-.184,z,.101,.046,.061,0x62c456,6,3);
       for(let i=0;i<6;i++){
          const a=pi*i/3;
          m.ball(x+.127*cos(a),h+.127*sin(a),z,.087,.088,.069,k===4?milk:[neon,0xff829f,0x9370fc][(j+2)%3],6,3)
       }
       m.ball(x,h,z-.061,.096,.096,.072,light,7,4)
    }
 }
 function lamp(m,k){
    for(let j=-1;j<=1;j++){
       const x=j*.836,h=2.032-.179*Math.abs(j);
       m.cyl(x,1.232,0,.31,.211,brass,9,.247);
       m.cyl(x,1.505,0,.086,.461,sea,9);
       if(k===6){
          m.ball(x,h,0,.257,.257,.257,light,9,5);
          for(let i=0;i<8;i++){
             const a=pi*i*.25;
             m.beam([x+.296*cos(a),h+.296*sin(a),0],[x+.393*cos(a),h+.393*sin(a),0],.032,brass)
          }
       }else{
          m.cyl(x,1.497,0,.202,.587,paper,9,.128);
          m.cyl(x,1.504,0,.184,.159,cherry,9,.162);
          m.cyl(x,1.811,0,.284,.081,steel,10);
          m.cyl(x,1.995,0,.137,.278,neon,8);
          m.cyl(x,2.247,0,.233,.212,cherry,9,.043)
       }
    }
 }
 function chime(m,k){
    if(k===8){
       m.box(0,2.449,.125,2.473,.133,.188,wood);
       for(const s of both)m.box(s*1.122,1.817,.125,.092,1.329,.114,rim);
       for(let j=-1;j<=1;j++){
          const x=j*.682;
          m.cyl(x,2.196,.094,.046,.464,steel,6);
          m.cyl(x,1.878,.094,.266,.427,brass,12,.137);
          m.cyl(x,1.677,.094,.349,.141,rim,12,.236);
          m.cyl(x,1.635,.094,.341,.037,light,12);
          m.ball(x,1.589,.094,.103,.119,.103,brass)
       }
    }else{
       m.at(0,1.861,.255,0,5.73,()=>Q.dial(m,0,0,0,.114,sea));
       for(const s of both)m.at(.962*s,1.493,-.06,0,3.07,()=>Q.dial(m,0,0,0,.113,brass))
    }
 }
 function pictures(m,k){
    if(k===10){
       m.cyl(0,1.495,0,.06,.731,brass,7);
       m.at(0,1.878,0,.501,1,()=>{
          m.ball(0,0,0,.216,.203,.561,cherry,8,5);
          m.box(0,.228,.088,2.32,.075,.361,light);
          m.box(0,-.161,.055,2.121,.065,.376,cherry);
          for(const s of both)m.box(.772*s,.046,.091,.034,.361,.036,wood);
          m.box(0,0,-.608,.064,.773,.052,shine(0xffe891));m.ball(0,0,-.664,.086,.086,.108,brass);
          m.box(0,.274,.4,.067,.375,.163,red);
          for(const s of both)m.ball(s*1.104,.228,.063,.064,.053,.12,s<0?neon:red)
       },-.196)
    }else{
       m.box(0,1.64,-.076,1.546,.657,.557,steel);
       m.box(-.83,1.657,-.076,.327,.375,.411,black);
       m.box(-1.081,1.657,-.076,.181,.443,.502,brass);
       for(const s of both){
          const x=s*.416;
          m.tube([x,2.177,-.042],[x,2.177,-.329],.375,.375,black,16);
          for(let j=0;j<6;j++){
             const a=pi*j/3,u=x+.236*sin(a),v=2.177+.236*cos(a);
             m.tube([u,v,-.318],[u,v,-.344],.076,.076,neon,7)
          }
       }
       m.at(.05,1.604,-.353,0,2.168,()=>Q.sign(m,'88',0,0,0,.417,brass,steel))
    }
 }
 // Only the player at the counter pays for the little moving props. Each
 // cue is a local response to one press. During a walk the static geometry
 // stays in the city cache, including its shadow and pickable triangles.
 const verbs=['Play','Play','Mill','Bake','Bloom','Bloom','Glow','Signal','Ring','Wind','Fly','Show film'];
 const sounds=['key65','key62','gear','board','ack','ack','gate','gate','chime1','gear','gate','reel'];
 function animate(o,out,cam,t){
    const a=cam.social;
    if(a?.meet!==-121||a.key!==seed+o.k||a.still||!a.act)return;
    const dt=t-a.at;
    if(dt<=0||dt>=2.22)return;
    const {k}=o,m=new Mesh(),p=spot(o);
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    const raise=ease(dt*4)*ease((2.22-dt)*4);
    const pulse=(delay,span)=>{const u=(dt-delay)/span;return u<0||u>=1?0:sin(u*pi)};
    const pop=(x,y,z,w,c)=>m.at(x,y,z,0,w,()=>{
       m.box(0,0,0,.048,.265,.026,c);m.box(0,0,0,.221,.05,.026,c)
    },dt*.32);
    m.at(p.x,.043,p.z,-pi/2,1/17,()=>{
       if(k<2){
          for(let j=0;j<4;j++){
             const q=pulse(j*.201,1.46);if(q<.003)continue;
             const v=dt-.201*j;
             m.at(.852*cos(j*2.66+v),1.581+v*.703,-.663-.12*v,.27,q,()=>{
                const c=[light,neon,red][j%3];
                m.ball(0,0,0,.123,.086,.059,c,7,4);
                m.box(.098,.186,0,.045,.386,.064,c);
                m.box(.168,.342,0,.182,.064,.062,c)
             },.28*cos(v*4+j))
          }
       }else if(k<4){
          for(let j=-1;j<=1;j++){
             const v=dt-.244*(j+1),q=pulse(.244*(j+1),1.63);
             if(q<.002)continue;
             if(k===2){
                for(let i=0;i<6;i++){
                   const a=pi/3*i+v*3.6;
                   m.ball(.775*j+q*.218*sin(a),1.85+.25*q+q*.249*cos(a),-.632,.038*q,.072*q,.041*q,light,5,3)
                }
             }else{
                // Three curling wisps over the tray, following the rolls.
                for(let i=0;i<7;i++){
                   const a=.59*i-v*5.5+j,x=j*.736+.079*sin(a)+.029*v,y=1.51+.094*i+.285*v;
                   m.beam([x,y,-.677],[j*.736+.079*sin(a+.59)+.029*v,y+.096,-.677],.024*q,shine(milk),4)
                }
             }
          }
       }else if(k<6){
          for(let j=0;j<3;j++){
             const v=dt-.26*j,q=pulse(.26*j,1.637);if(q<.004)continue;
             const x=(j-1)*.785+.197*sin(v*4.32+j),y=1.894+q*.408-.112*cos(v*6.34+j);
             m.at(x,y,-.521-.344*q,.41*sin(v*2.7),q,()=>{
                m.ball(0,0,0,.034,.131,.054,black,5,3);
                for(const sign of both)m.at(0,0,0,sign*.896*sin(23*v),1,()=>{
                   m.ball(sign*.123,.071,0,.138,.121,.026,j===1?red:light,6,3);
                   m.ball(sign*.096,-.062,0,.097,.084,.024,neon,6,3)
                })
             },.469*sin(v*3.4+j))
          }
       }else if(k<8){
          for(let j=-1;j<=1;j++){
             const q=pulse(.23*(j+1),1.65);if(!q)continue;
             for(let i=0;i<6;i++){
                const a=i*pi/3+dt*1.328+j;
                const h=k===6?2.032-.179*Math.abs(j):1.974;
                pop(j*.831+(.27+.182*q)*sin(a),h+(.27+.238*q)*cos(a),-.388,.864*q,(i+j)%2?neon:light)
             }
          }
       }else if(k===8){
          for(let j=-1;j<=1;j++){
             const v=dt-.193*(j+1);if(v<0||v>1.693)continue;
             for(const s of both)for(let i=0;i<3;i++){
                const w=pulse(.193*(j+1),1.693)*(.766+.158*sin(v*12+i));
                const a=s*(.464+i*.659);
                m.at(j*.703+.359*cos(a),1.831+.395*sin(a),-.248,0,w,()=>m.box(0,0,0,.16,.064,.086,light),a)
             }
          }
       }else if(k===9){
          const a=dt*5.68;
          m.beam([0,1.86,-.152],[.524*raise*sin(a),1.86+.524*raise*cos(a),-.152],.046*raise,red,6);
          m.ball(0,1.86,-.152,.074*raise,.074*raise,.074*raise,light,7,4);
          for(let i=0;i<2;i++)pop(.924*(2*i-1),2.162,-.108,raise,light)
       }else if(k===10){
          // The miniature's propeller turns and leaves two curling trails.
          for(let i=0;i<13;i++){
             const v=dt*4-i*.212,q=raise*(1-i/15);
             for(const s of both)m.ball(s*(1.132+.035*i),1.773+.353*sin(v+s)-i*.023,-.514-.027*i,.044*q,.048*q,.061*q,paper,5,3)
          }
          m.at(-.35,1.942,-.617,.48,raise,()=>m.box(0,0,0,.065,.798,.058,light),dt*20)
       }else{
          // The little screen plays the ending chosen on Paradise Pier.
          m.at(-.027,2.013,-.816,.12,raise,()=>{
             m.box(0,0,0,2.437,1.273,.043,brass);
             m.box(0,0,-.032,2.344,1.163,.044,shine(ink));
             m.box(0,-.411,-.059,2.331,.337,.013,shine(0x3374ac));
             for(let i=0;i<8;i++)m.box(i*.258-.92,.32+.118*sin(i*2),-.062,.027,.036,.022,light);
             if(a.film===2){
                const v=.58*ease(dt*.759);
                m.tube([0,v-.258,-.061],[0,v-.258,-.086],.238,.238,light,20);
                for(let j=0;j<3;j++)m.box(.086*cos(j+dt*3),-.346-j*.066,-.083,.349-j*.09,.033,.012,light)
             }else{
                m.at(-.606+.695*dt,-.224+.042*sin(dt*7),-.088,0,1,()=>{
                   m.box(0,0,0,.836,.137,.058,red);
                   m.box(-.036,.154,0,.611,.181,.058,shine(milk));
                   m.box(-.178,.305,0,.121,.157,.056,red);
                   for(let j=0;j<4;j++)m.box(-.232+j*.126,.15,-.041,.07,.078,.03,steel)
                });
                for(let j=0;j<4;j++)m.box(.363*j-.62,-.417+.022*cos(dt*6+j),-.084,.24,.033,.011,neon)
             }
          })
       }
    });
    if(m.data.length)out.push(m.finish())
 }
 let cached;
 function display(o){
    const key='opening/'+o.k+'/'+o.n;
    if(cached?.key===key)return cached;
    const m=new Mesh(),a=spot(o);
    m.at(a.x,.043,a.z,-pi/2,1/17,()=>{
       cart(m,o.k);
       [music,rolls,garden,lamp,chime,pictures][o.k>>1](m,o.k)
    });
    return cached={...a,key,stall:true,data:m.finish(),n:o.n,leaves:[],fx:[]}
 }
 return {spot,seed,guest,view,display,blocks,owners,animate,verbs,sounds}
})();
