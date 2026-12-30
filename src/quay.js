'use strict';
// The six old pontoon berths can become a second, walkable high street.
// One mesh per possible reply. Nothing is allocated for an unopened letter.
Sky.quay=(()=>{
 const {Mesh,tau,sin,cos,shine,tint,rng}=Sky.mesh;
 const pi=tau/2,H=pi/2;
 const ink=0x1f2546,navy=0x214066,azure=0x307bb5,teal=0x248c93,leaf=0x528b48,fern=0x25997b,
    sky=0x94dceb,glaze=0x4b788f,cream=0xffedbf,white=0xfff9e4,rose=0xe35773,red=0xb62d37,
    orange=0xea6628,mint=0x83daaf,butter=0xffd061,brass=0xe49c39,oak=0xbd8460,wood=0x763f36,
    violet=0x7f559f,berry=0xac3d69,lilac=0xe2adfa,steel=0x386172;
 const ice=shine(0x9feffe),hot=shine(0xffb648),lamp=shine(0xffeb9a),neon=shine(0xff7992),snow=shine(0xfff5dd);
 const sides=[-1,1],cache=new Map();
 const hosts=[12,0,5,7,11,13],accent=[rose,orange,fern,azure,teal,red];
 // Positions coincide with the fixed timber piers in the harbor model.
 const piers=[[1.18,1,17],[-3.7,1,17],[-9.56,1,16],[1.5,-1,22],[8.88,-1,23],[-9.89,-1,21]]
   .map(([x,d,n],i)=>({x,d,n,i,z:d===1?5.799:14.201,yaw:d===1?0:pi}));
 const route=(s,i)=>((s.quay||0)>>(i*2))&3;
 const center=(p,u,v)=>[p.x+p.d*u,p.z+p.d*v];
 // The display sits on the existing letter box, outside the walking lane.
 const giftAt=(s,i)=>((s.parcels>>>(4*i))&15)-1;
 function arrival(i,display=false){
    const p=piers[i],[x,z]=display?center(p,.091,-.092):center(p,.245,-.198);
    if(display)return {x,z,yaw:p.yaw-.39,pitch:.269,y:.129};
    return {x,z,yaw:p.yaw-.162,pitch:[.204,.237,.158,.267,.235,.193][i],y:.129}
 }
 function near(s,x,z){
    for(const p of piers){
       if(!route(s,p.i))continue;
       const u=p.d*(x-p.x),v=p.d*(z-p.z);
       if(Math.abs(u)<.94&&v>-.42&&v<1.805)return p.i
    }
    return -1
 }
 function walk(s,x,z){
    if(!s.quay)return false;
    for(const p of piers){
       const u=(x-p.x)*p.d,v=(z-p.z)*p.d;
       if(v<-.04||v>1.676||Math.abs(u)>.69||!route(s,p.i))continue;
       if(v>.88&&Math.abs(u)<.586)return false;
       if(v>.54&&Math.abs(u)>.558)return false;
       if(v>.35&&u<-.313&&u>-.472&&v<.598)return false;
       return true
    }
    return false
 }
 const resident=(s,i)=>giftAt(s,i)>=0?center(piers[i],.036,.51):center(piers[i],-.241,.626);
 function folk(s,cam,t,add){
    for(const p of piers){
       if(!route(s,p.i)||cam.eye&&!cam.test(p.x,.12,p.z+p.d*.63,1.18))continue;
       const display=giftAt(s,p.i)>=0;
       const [x,z]=resident(s,p.i),id=hosts[p.i];
       const o={id,name:Sky.dotModel.cast[id].name,scale:.0685,seed:90301+p.i,walk:0,host:true};
       add(x,.025,z,p.yaw+pi-(display?.09:.5),o,0,0,-40-p.i);
       if(cam.eye&&cam.festival&&p.i%2===0){
          const [u,v]=center(p,.452,.669),guest=[4,0,7,0,6][p.i];
          add(u,.025+.006*Math.max(0,sin(t*5)),v,p.yaw+pi+.36,
             {...o,host:false,seed:90400+p.i,id:guest,name:Sky.dotModel.cast[guest].name,scale:.056},0,0,-40-p.i)
       }
    }
 }
 const font={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
    I:'72227',J:'71152',K:'55655',L:'44447',M:'57755',N:'57755',O:'75557',P:'65644',Q:'25573',R:'65655',
    S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',
    0:'75557',1:'26227',2:'61247',3:'71617',4:'55711',5:'74616',6:'34752',7:'71122',8:'25252',9:'25716',':':'02020',' ':'00000'};
 function sign(m,msg,x,y,z,w,edge=brass,face=ink,lit=lamp){
    const unit=Math.min(.021,w/(msg.length*4+2)),h=unit*7.26;
    m.box(x,y,z,w,h+.018,.037,edge);m.box(x,y,z-.019,w-.019,h,.009,face);
    for(let i=0;i<msg.length;i++){
       const rows=font[msg[i]]||font[' '];
       for(let j=0;j<5;j++){
          const b=+rows[j];
          for(let k=0;k<3;k++)if(b&(4>>k)){
             const u=x+((msg.length-1)*2-i*4+1-k)*unit,v=y+(2-j)*unit,d=unit*.489;
             m.poly([[u-d,v+d,z-.025],[u+d,v+d,z-.025],[u+d,v-d,z-.025],[u-d,v-d,z-.025]],lit)
          }
       }
    }
 }
 function deck(m,i){
    const r=rng(743+i);
    m.box(0,-.037,.873,1.546,.074,1.746,wood);
    for(let j=0;j<24;j++){
       const v=.034+j*.0725;
       m.box(0,.011,v,1.512,.025,.071,tint(i===3?0xb9917e:0xc48d67,.918+r()*.147));
       if(!(j%3))for(const d of sides)m.box(.67*d,.024,v,.016,.002,.012,steel)
    }
    m.box(0,.011,-.003,1.502,.008,.06,brass);
    for(const d of sides){
       m.box(.759*d,-.014,.866,.034,.092,1.736,cream);
       m.box(.762*d,-.045,.866,.036,.032,1.736,accent[i]);
       for(const v of [.073,.686,1.683]){
          const x=.722*d;
          m.cyl(x,-.142,v,.032,.58,wood,7);
          m.cyl(x,.145,v,.04,.029,ink,7);
          m.cyl(x,.168,v,.032,.029,brass,7);
          if(v>.16)m.cyl(x,.193,v,.027,.041,lamp,7)
       }
       for(const y of [.08,.137])for(const [u,v] of [[.073,.686],[.686,1.683]]){
          const a=.722*d;
          m.beam([a,y,u],[a,y-.022,(u+v)/2],.007,y>.1?cream:navy,4);
          m.beam([a,y-.022,(u+v)/2],[a,y,v],.007,y>.1?cream:navy,4)
       }
       boxFlowers(m,.61*d,.731,i)
    }
    // Small red letter box and a narrow brass mail slot.
    m.cyl(-.407,.094,.477,.032,.147,navy,6);
    m.cyl(-.407,.031,.477,.069,.026,brass,8);
    m.box(-.407,.182,.477,.129,.132,.088,red);
    m.block(-.407,.269,.477,.157,.044,.114,orange,.096,.064);
    m.box(-.407,.193,.431,.087,.038,.009,cream);
    m.box(-.407,.208,.423,.083,.009,.012,ink);
    m.box(-.469,.214,.479,.009,.091,.012,brass);
    m.box(-.49,.26,.479,.047,.033,.014,hot)
 }
 function boxFlowers(m,x,z,i){
    m.block(x,.092,z,.145,.149,.178,teal,.178,.227);
    m.box(x,.16,z,.18,.028,.24,cream);
    for(let j=-1;j<=1;j++){
       m.ball(x,.19,z+j*.072,.101,.083,.083,j?leaf:fern,6,3);
       m.ball(x+j*.043,.252,z+j*.069,.042,.039,.041,[neon,hot,cream,lilac,lamp,butter][(i+j+6)%6],5,3)
    }
 }
 function panes(m,x,y,z,w,h,color=lamp){
    m.box(x,y,z,w+.029,h+.03,.034,ink);
    m.box(x,y,z-.018,w,h,.018,color);
    m.box(x,y,z-.034,.011,h+.02,.012,wood);
    m.box(x,y+.024,z-.038,w+.019,.013,.011,wood);
    m.box(x,y-h*.5-.011,z-.043,w+.067,.022,.068,cream)
 }
 function post(m,x,z,h,col=navy){
    m.cyl(x,.026+h/2,z,.025,h,col,8);
    m.cyl(x,.055,z,.045,.061,brass,8,.035);
    m.cyl(x,h-.009,z,.035,.048,brass,8,.046)
 }
 function shade(m,y,c1,c2=cream,w=1.016){
    m.box(0,y+.046,1.269,w,.035,.658,ink);
    for(let j=0;j<11;j++){
       const x=(j-5)*w/11,a=j%2?c1:c2;
       m.block(x,y+.133,1.256,w/11,.187,.757,a,w/11,.178);
       m.box(x,y+.026,.878,w/11,.066,.054,a);
       m.tube([x,y,.846],[x,y,.899],w*.044,w*.044,a,8)
    }
    m.box(0,y+.225,1.256,w+.025,.026,.161,c1)
 }
 function dial(m,x,y,z,r,col=teal){
    m.tube([x,y,z],[x,y,z-.033],r,r,col,20);
    m.tube([x,y,z-.03],[x,y,z-.044],r*.86,r*.86,lamp,20);
    for(let j=0;j<12;j++){
       const a=pi*j/6;
       m.box(x+sin(a)*r*.696,y+cos(a)*r*.696,z-.046,r*.08,r*.095,.009,ink)
    }
    const o=[x,y,z-.054];
    m.beam(o,[x+r*.218,y+r*.463,z-.055],r*.057,ink,5);
    m.beam(o,[x+r*.661,y+r*.22,z-.055],r*.041,red,4);
    m.cyl(x,y,z-.056,r*.079,r*.184,navy,5)
 }
 function bench(m,x,z){
    for(const d of sides)m.box(x+d*.159,.068,z,.028,.088,.091,navy);
    for(let j=0;j<4;j++)m.box(x,.103,z+j*.023-.035,.423,.021,.021,oak);
    m.box(x,.151,z+.049,.426,.076,.02,wood);
    m.box(x,.19,z+.049,.45,.014,.028,brass)
 }
 function station(m,bus){
    const tint=bus?red:teal;
    if(bus){
       m.box(0,.281,1.495,.939,.5,.047,navy);
       for(let j=-2;j<=2;j++)m.box(.184*j,.292,1.464,.157,.414,.021,j===1?cream:glaze);
       for(let j=0;j<7;j++)m.box(.182,.462-j*.032,1.448,j%2?.091:.115,.009,.011,tint);
       for(const d of sides){
          post(m,.455*d,1.037,.539,tint);
          post(m,.455*d,1.48,.539,tint);
          bench(m,.222*d,1.296)
       }
       m.block(0,.565,1.254,1.096,.089,.726,tint,1.012,.656);
       m.box(0,.518,1.258,1.088,.025,.731,cream);
       m.box(0,.508,1.052,.812,.023,.033,lamp);
       sign(m,'12:10',0,.649,.928,.478,cream,red,snow);
       post(m,.51,.935,.74,navy);m.tube([.51,.735,.946],[.51,.735,.902],.11,.11,cream,16);
       sign(m,'88',.51,.735,.88,.176,red,red,snow)
    }else{
       m.box(0,.279,1.291,.937,.511,.469,tint);
       for(let j=-1;j<=1;j++)panes(m,.316*j,.279,1.045,.221,.262,j?lamp:ice);
       for(const d of sides)post(m,.459*d,.94,.557);
       m.box(0,.545,1.263,1.14,.058,.723,navy);
       m.block(0,.627,1.26,1.119,.137,.728,tint,.944,.161);
       m.box(0,.702,1.26,.989,.028,.138,brass);
       m.block(0,.732,1.26,.402,.236,.401,cream,.301,.348);
       m.cyl(0,.87,1.26,.322,.149,navy,8,.156);
       m.ball(0,.97,1.26,.053,.053,.053,brass);
       dial(m,0,.752,1.054,.125,brass);
       sign(m,'NIGHT LINE',0,.504,.877,.777);
       bench(m,.267,.893)
    }
 }
 function bakery(m,boat){
    if(boat){
       for(const d of sides){post(m,d*.421,1.044,.47,red);post(m,d*.421,1.49,.47,red)}
       shade(m,.479,orange,cream);
       m.box(0,.202,1.386,.762,.307,.133,wood);
       for(let j=0;j<4;j++)panes(m,(j-1.5)*.191,.278,1.302,.13,.165,j%2?ice:lamp)
    }else{
       m.cyl(0,.368,1.33,.402,.706,cream,10,.308);
       m.cyl(0,.794,1.33,.431,.258,red,10,.069);
       m.cyl(0,.704,1.33,.423,.056,wood,10,.406);
       for(const d of sides)panes(m,d*.171,.453,1.037,.091,.156);
       m.cyl(0,.972,1.33,.019,.146,brass,8);
       m.box(-.063,1.014,1.33,.129,.064,.014,red)
    }
    m.block(0,.131,1.036,.832,.176,.227,boat?red:oak,.921,.303);
    m.box(0,.216,1.032,.951,.027,.312,cream);
    for(let j=0;j<7;j++){
       const x=(j-3)*.119;
       m.ball(x,.258,1.023,.06,.05,.085,j%2?brass:orange,6,4);
       for(let k=0;k<3;k++)m.box(x,.301,.983+.041*k,.039,.006,.011,butter)
    }
    sign(m,boat?'ROLLS':'FLOUR',0,boat?.524:.127,.825,.553,brass,wood)
 }
 function glass(m,roseWindow){
    const green=roseWindow?violet:fern;
    for(const d of sides)for(const e of sides)post(m,d*.39,1.276+e*.235,.491,green);
    m.box(0,.468,1.285,.966,.052,.643,green);
    for(let j=0;j<9;j++){
       const x=(j-4)*.104;
       m.block(x,.587,1.285,.099,.192,.628,roseWindow?[neon,orange,ice,lilac][j%4]:j%2?mint:glaze,.099,.139)
    }
    m.box(0,.683,1.285,.979,.029,.129,brass);
    for(let i=-3;i<=3;i++){
       const x=i*.128,y=.178+.065*cos(i*1.86);
       m.cyl(x,.101,1.13,.092,.156,orange,7,.106);
       m.cyl(x,.194,1.13,.109,.032,cream,7);
       m.cyl(x,.225+y*.23,1.13,.014,y*.55,leaf,5);
       m.ball(x,.217,1.132,.081,.062,.1,fern,6,3);
       for(let j=0;j<6;j++){
          const a=j*pi/3;
          m.ball(x+sin(a)*.044,.27+y*.382+cos(a)*.044,1.093,.039,.039,.033,roseWindow?[lilac,neon,ice][(i+3)%3]:snow,5,3)
       }
       m.ball(x,.27+y*.382,1.057,.027,.027,.025,brass)
    }
    sign(m,roseWindow?'GLASS':'BLOOM',0,.511,.936,.597,cream,green,snow);
    for(let j=0;j<4;j++)m.ball(.303-.202*j,.411,.997,.022,.043,.022,lamp)
 }
 function light(m,mirror){
    m.cyl(0,.107,1.271,.413,.159,navy,12,.352);
    m.cyl(0,.203,1.271,.372,.051,cream,12,.377);
    if(mirror){
       for(let j=0;j<6;j++)m.cyl(0,.292+.112*j,1.27,.242-.018*j,.114,j%2?white:red,12,.221-.018*j);
       m.cyl(0,.914,1.27,.248,.064,teal,12);
       m.cyl(0,1.027,1.27,.101,.181,lamp,10);
       m.cyl(0,1.15,1.27,.219,.126,teal,12,.048);
       for(let j=0;j<6;j++)m.cyl(.148*sin(j*pi/3),1.017,1.27+.148*cos(j*pi/3),.013,.226,ink,5);
       m.ball(0,1.221,1.27,.039,.039,.039,brass)
    }else{
       m.cyl(0,.32,1.27,.216,.21,azure,8,.141);
       m.ring(0,.394,1.27,.167,.022,.033,ice,12);
       m.ball(0,.759,1.27,.16,.16,.16,lamp,12,6);
       for(const d of sides)m.beam([.361*d,.25,1.27],[.327*d,.74,1.27],.028,brass,6);
       m.at(0,.759,1.27,0,1,()=>m.ring(0,0,0,.322,.023,.033,brass,24),0,H)
    }
    for(const d of sides){
       m.cyl(d*.473,.17,1.07,.036,.289,navy,7);
       m.ball(d*.473,.35,1.07,.073,.075,.073,lamp)
    }
    sign(m,mirror?'WICK':'SOL',0,.159,.865,.376,cream,navy,ice)
 }
 function clock(m,tide){
    m.box(0,.105,1.267,.782,.173,.607,tide?teal:red);
    for(const d of sides)for(const j of sides)post(m,.302*d,1.267+.19*j,.822,wood);
    m.box(0,.846,1.267,.793,.051,.606,cream);
    m.block(0,.961,1.267,.897,.191,.72,tide?teal:red,.361,.199);
    m.box(0,1.067,1.267,.405,.039,.224,brass);
    if(tide){
       m.box(0,.53,1.299,.552,.624,.24,navy);
       dial(m,0,.568,1.136,.268,brass);
       for(let j=0;j<6;j++)m.box(.245-j*.092,.248+.022*sin(j*1.65),1.135,.094,.03,.033,ice)
    }else{
       m.cyl(0,.711,1.271,.118,.204,brass,14,.089);
       m.cyl(0,.54,1.271,.206,.181,brass,14,.117);
       m.cyl(0,.437,1.271,.234,.044,butter,14,.19);
       m.cyl(0,.414,1.271,.236,.022,wood,14);
       m.cyl(0,.695,1.271,.127,.045,butter,14,.123)
    }
    sign(m,tide?'TIDE':'CHIME',0,.157,.928,.589,brass,navy)
 }
 function theatre(m,cinema){
    for(const d of sides)post(m,.455*d,1.347,.779,red);
    if(cinema){
       m.box(0,.553,1.337,.975,.526,.049,ink);
       m.box(0,.557,1.302,.913,.468,.024,cream);
       // A little cut-paper view of the last ferry on the bay.
       m.box(0,.553,1.283,.846,.404,.018,navy);
       m.tube([.247,.638,1.273],[.247,.638,1.251],.088,.088,lamp,16);
       m.box(.0,.405,1.258,.852,.103,.022,azure);
       m.block(-.067,.445,1.24,.32,.082,.026,red,.41,.031);
       m.box(-.081,.516,1.234,.261,.077,.024,snow);
       m.box(-.105,.576,1.235,.06,.073,.028,red);
       for(let j=0;j<5;j++)m.box(-.184+j*.052,.522,1.217,.029,.029,.017,teal)
    }else{
       m.cyl(0,.168,1.301,.373,.243,azure,12,.311);
       m.cyl(0,.293,1.301,.324,.039,cream,12);
       m.cyl(0,.497,1.301,.021,.42,brass,8);
       for(let j=0;j<3;j++){
          m.ball(.149-j*.157,.402,1.301,.115,.106,.13,white,7,4);
          m.ball(.215-j*.165,.433,1.3,.107,.086,.111,cream,6,3)
       }
    }
    sign(m,cinema?'PICTURES':'CLOUD 9',0,.859,1.274,.846,brass,red,snow);
    for(let k=-4;k<5;k++)m.ball(k*.095,.766,1.261,.027,.026,.029,k%2?lamp:ice,5,3);
    for(const d of sides)bench(m,.234*d,1.073)
 }
 // Each souvenir fits on the same shelf. The mail window photographs the
 // same meshes here, so even the chosen reel matches what appears in town.
 function miniature(m,id){
    if(id===0){
       // Echo’s upright, with a tiny pair of brass pedals.
       m.box(0,.086,.024,.221,.162,.057,navy);
       m.box(0,.125,-.008,.208,.063,.012,teal);
       m.box(0,.164,.023,.237,.016,.079,brass);
       m.box(0,.077,-.021,.203,.023,.074,ink);
       for(const d of sides){
          m.box(d*.103,.05,-.032,.018,.098,.039,wood);
          m.box(d*.011,.012,-.023,.013,.008,.049,brass)
       }
       for(let j=-5;j<=5;j++){
          m.box(j*.017,.094,-.034,.015,.018,.052,white);
          if(j<5&&![0,3,7].includes(j+4))m.box(j*.017+.009,.105,-.029,.008,.012,.032,ink)
       }
       for(let j=0;j<3;j++)m.box(0,.123+j*.006,-.015,.06,.002,.005,brass)
    }else if(id===1){
       // Two decks, two headlamps and the number twelve.
       m.box(0,.076,0,.264,.105,.106,red);
       m.block(0,.138,0,.27,.021,.117,cream,.235,.098);
       m.box(0,.087,0,.267,.007,.108,butter);
       for(const d of sides){
          for(const x of [-.082,.083]){
             m.tube([x,.03,d*.043],[x,.03,d*.06],.03,.03,ink,10);
             m.tube([x,.03,d*.06],[x,.03,d*.062],.014,.014,cream,8)
          }
          for(let j=-2;j<=2;j++)for(const y of [.064,.108])
             m.box(j*.049,y,d*.054,.041,.029,.004,j===0||j===-2?glaze:ice);
          m.box(.133,.063,d*.023,.005,.03,.039,navy);
          m.box(.133,.038,d*.041,.006,.01,.014,lamp)
       }
       m.at(.131,.109,0,-H,.556,()=>sign(m,'12',0,0,0,.087,red))
    }else if(id===2){
       // A floured crust with three tapered cuts following its dome.
       m.block(0,.008,0,.217,.016,.117,teal,.267,.142);
       m.box(0,.017,0,.263,.004,.138,white);
       for(const d of sides)m.box(d*.12,.019,0,.008,.003,.139,azure);
       m.ball(0,.066,0,.121,.062,.071,brass,14,8);
       for(const cut of [-.46,0,.46]){
          let prev;
          for(let j=0;j<=8;j++){
             const a=j*.29-1.28,b=.018+.072*sin(pi*j/8);
             const row=sides.map(side=>{
                const x=cut+.125*sin(a)+side*b,q=Math.sqrt(1-x*x);
                return [.121*x,.066+.063*q*cos(a),.072*q*sin(a)]
             });
             if(j)m.poly([prev[0],prev[1],row[1],row[0]],cream,[0,.066,0]);
             prev=row
          }
       }
    }else if(id===3){
       m.block(0,.034,0,.182,.063,.066,azure,.27,.118);
       m.box(0,.066,0,.271,.014,.122,white);
       for(const side of sides){
          for(const d of sides)m.box(side*.076,.101,d*.04,.008,.073,.008,wood);
          for(let j=0;j<3;j++)m.ball((j-1)*.056,.083,side*.031,.031,.022,.026,brass,7,3)
       }
       for(let j=-3;j<=3;j++){
          m.block(j*.029,.149,0,.03,.028,.133,j%2?red:white,.03,.021);
          m.box(j*.029,.129,0,.029,.013,.135,j%2?rose:cream)
       }
    }else if(id===4||id===5){
       const rose=id===5;
       m.cyl(0,.033,0,.038,.066,rose?teal:orange,9,.052);
       m.cyl(0,.062,0,.056,.014,cream,9);
       m.cyl(0,.071,0,.044,.005,wood,9);
       m.cyl(0,.113,0,.007,.087,fern,6);
       for(const d of sides)m.at(d*.031,.115,0,0,1,()=>m.ball(0,0,0,.043,.017,.024,rose?mint:fern,5,3),d*.417);
       for(let j=0;j<(rose?5:7);j++)m.at(0,.177,0,0,1,()=>{
          if(rose){
             m.block(0,.031,0,.045,.076,.043,j%2?berry:neon,.07,.025,0,-.014);
             m.block(.008,.034,-.023,.021,.047,.026,j%2?neon:lilac,.05,.017,0,-.011)
          }else m.ball(0,.035,0,.027,.044,.015,snow,6,3)
       },j*tau/(rose?5:7));
       m.ball(0,.177,-.021,.035,.035,.024,rose?red:brass,8,4);
       m.ball(-.008,.185,-.042,.008,.008,.006,lamp,5,3)
    }else if(id===6){
       m.cyl(0,.016,0,.08,.032,navy,10,.064);
       m.cyl(0,.035,0,.05,.011,brass,10);
       m.ball(0,.118,0,.068,.068,.068,lamp,10,5);
       for(let j=0;j<12;j++)m.at(0,.118,0,0,1,()=>{
          m.cyl(0,.089,0,.017,.035,j%2?hot:brass,5,.001)
       },j*tau/12)
    }else if(id===7){
       m.cyl(0,.012,0,.077,.024,steel,10,.069);
       for(let j=0;j<4;j++)m.cyl(0,.04+j*.033,0,.057-j*.006,.034,j%2?red:white,10,.051-j*.006);
       m.cyl(0,.159,0,.064,.014,navy,10);
       m.cyl(0,.182,0,.037,.042,lamp,8);
       m.cyl(0,.218,0,.056,.042,red,10,.011);
       for(const d of sides)m.cyl(d*.036,.182,0,.005,.043,navy,4);
       m.box(0,.046,-.055,.024,.042,.012,ink);
       m.cyl(0,.244,0,.005,.028,brass,6)
    }else if(id===8){
       m.ring(0,.184,0,.022,.011,.014,wood,10);
       m.cyl(0,.109,0,.07,.119,brass,14,.052);
       m.cyl(0,.159,0,.057,.028,butter,14,.033);
       m.cyl(0,.047,0,.101,.05,butter,14,.066);
       m.cyl(0,.026,0,.104,.014,brass,14);
       m.cyl(0,.076,0,.069,.008,lamp,14);
       m.ball(0,.022,-.058,.021,.021,.021,ink,6,3)
    }else if(id===9){
       for(const d of sides){
          m.beam([d*.062,.006,0],[d*.038,.047,0],.012,brass,6);
          m.at(d*.064,.179,0,0,1,()=>m.cyl(0,0,0,.043,.027,red,9,.03),-d*.663)
       }
       m.box(0,.184,0,.1,.014,.02,steel);
       dial(m,0,.103,.018,.087,teal)
    }else if(id===10){
       m.at(0,.017,0,-.873,1,()=>{
          m.tube([-.112,.066,0],[.094,.066,0],.012,.036,red,8);
          m.box(-.099,.085,0,.039,.051,.016,cream);
          m.ball(-.014,.091,0,.022,.021,.022,sky,7,3);
          m.box(-.096,.068,0,.046,.009,.093,red);
          m.box(.019,.049,0,.068,.013,.236,red);
          m.box(.019,.123,0,.071,.014,.271,red);
          for(const d of sides){
             m.box(.02,.085,d*.089,.012,.078,.013,cream);
             m.beam([.043,.012,d*.021],[.028,.056,0],.005,navy,4);
             m.tube([.043,.012,d*.021],[.043,.012,d*.034],.029,.029,ink,9);
             m.tube([.043,.012,d*.033],[.043,.012,d*.035],.012,.012,steel,7);
             m.box(.02,.124,d*.111,.072,.015,.015,butter)
          }
          m.tube([.089,.066,0],[.102,.066,0],.032,.028,cream,9);
          m.at(.103,.066,0,H,1,()=>m.box(0,0,0,.013,.138,.011,brass),0,.61);
          m.ball(.107,.066,0,.019,.019,.019,lamp,7,3)
       })
    }else{
       // A still from the ending the player picked. A real moon behind
       // the screen made two of them in the last shot.
       m.box(0,.092,0,.256,.184,.028,brass);
       m.box(0,.092,-.016,.238,.165,.008,cream);
       m.box(0,.092,-.021,.21,.138,.006,navy);
       m.box(0,.047,-.025,.21,.044,.004,teal);
       if(id===12){
          for(const d of sides){
             m.tube([d*.044,.112,-.025],[d*.044,.112,-.032],.032,.032,d>0?lamp:ice,16);
             for(let j=0;j<3;j++)m.box(d*.044,.057-j*.011,-.028,.052-j*.013,.005,.004,d>0?lamp:ice)
          }
       }else{
          m.block(0,.065,-.03,.098,.027,.008,rose,.147,.008);
          m.box(0,.09,-.03,.092,.025,.008,cream);
          m.box(-.025,.11,-.03,.017,.021,.008,red);
          for(let j=-1;j<=1;j++)m.box(j*.025,.09,-.036,.015,.011,.004,ink);
          m.tube([.068,.126,-.025],[.068,.126,-.032],.019,.019,lamp,12)
       }
       for(const d of sides)m.box(d*.067,.005,-.001,.019,.011,.072,wood)
    }
 }
 function display(i,id){
    const key='parcel/'+i+'/'+id;
    if(cache.has(key))return cache.get(key);
    const m=new Mesh(),p=piers[i],from=Math.min(id,11)>>1;
    m.at(p.x,0,p.z,p.yaw,1,()=>m.at(-.407,.309,.477,-.591,1,()=>{
       m.block(0,-.02,0,.168,.031,.11,wood,.307,.171);
       m.box(0,-.006,0,.307,.012,.177,brass);
       const label=['ECHO','OAT','CLOVER','SOL','TICK','SUNDAE'][from];
       sign(m,label,0,-.037,-.079,label.length===3?.17:.218,accent[from],navy,snow);
       // The low profile toys sit on a sloped stand to expose their
       // silhouette from a child's eye height.
       if([0,2,3,8,10,11,12].includes(id)){
          m.box(0,.009,0,.164,.019,.044,wood);
          m.at(0,.029,0,0,1,()=>{
             m.box(0,-.006,0,.294,.012,.172,navy);
             miniature(m,id)
          },0,-.232)
       }else miniature(m,id)
    }));
    const part={key,n:-50-i,data:m.finish(),fx:[],x:p.x,z:p.z,leaves:[]};
    cache.set(key,part);return part
 }
 function model(i,way){
    const k=i*2+way-1;
    if(cache.has(k))return cache.get(k);
    const m=new Mesh(),p=piers[i];
    m.at(p.x,0,p.z,p.yaw,1,()=>{deck(m,i);[station,bakery,glass,light,clock,theatre][i](m,way===2)});
    const v={key:'quay/'+k,n:-40-i,data:m.finish(),fx:[],x:p.x,z:p.z,leaves:[]};
    cache.set(k,v);return v
 }
 function parts(s,parts){
    if(s.quay)for(const p of piers){
       const a=route(s,p.i);
       if(!a)continue;
       parts.push(model(p.i,a));
       const id=giftAt(s,p.i);
       if(id>=0&&id<=12&&p.i!==(Math.min(id,11)>>1))parts.push(display(p.i,id))
    }
 }
 function animate(s,out,cam,t){
    if(!s.quay||cam.room)return;
    const moving=new Mesh();
    for(const p of piers){
       const i=p.i,style=route(s,i);
       if(!style||cam.eye&&(!cam.test(p.x,.574,p.z+p.d*1.22,1.24)||Math.abs(cam.eye[0]-p.x)>22))continue;
       const key=i*2+style-1;
       moving.at(p.x,0,p.z,p.yaw,1,()=>{
          if(key===2){
             moving.at(0,.674,.966,0,1,()=>{
                for(let j=0;j<4;j++)moving.at(0,0,0,0,1,()=>{
                   moving.box(.0,.176,0,.022,.347,.022,wood);
                   moving.box(.041,.217,0,.071,.263,.016,cream);
                   for(let a=1;a<5;a++)moving.box(.048,.077+.048*a,-.011,.066,.009,.008,brass)
                },j*H);
                moving.ball(0,0,-.021,.047,.047,.048,brass)
             },t*.638)
          }
          if(key===6)moving.at(0,.759,1.27,t*.436,1,()=>{
             moving.ring(0,0,0,.274,.018,.018,ice,18);
             moving.ball(.274*sin(t*1.2),0,.274*cos(t*1.2),.039,.04,.04,hot)
          },.67,.36);
          if(key===8){
             const x=.072*sin(t*1.4);
             moving.beam([0,.479,1.27],[x,.344,1.27],.018,wood);
             moving.ball(x,.344,1.27,.036,.041,.036,brass)
          }
          if(key===10)moving.at(0,.672+.045*sin(t*2),1.244,t*.77,1,()=>{
             moving.ball(0,0,0,.052,.063,.261,red,8,4);
             moving.box(0,.011,.025,.667,.026,.124,butter);
             moving.block(0,.053,-.205,.03,.109,.087,red,.026,.058);
             moving.box(0,.016,-.183,.21,.014,.064,red);
             moving.box(0,.057,-.023,.069,.051,.077,ice)
          },.13,-.052)
       })
    }
    if(moving.data.length)out.push(moving.finish())
 }
 return {piers,route,arrival,near,walk,resident,folk,parts,model,animate,sign,dial,miniature}
})();
