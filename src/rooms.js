'use strict';
Sky.rooms=(()=>{
 const {Mesh,tau,sin,cos,rng,shine:L,tint}=Sky.mesh,pi=Math.PI,half=pi/2;
 const gold=0xf8bd5c,oak=0x965339,walnut=0x512c2c,pale=0xffecc9,black=0x112132,slate=0x2d4a66,ivory=0xe6f0f2;
 const cyan=L(0x64fff6),ice=L(0xd9ffff),flame=L(0xffb03f),lamp=L(0xffeda9),grass=0x43905a;
 const cache=new Map();
 // Cast letters cut in small runs into the face of a sign or a book.
 const alphabet={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61747',3:'61216',4:'55711',5:'74616',6:'34652',7:'71122',8:'25252',9:'25716','-':'00700','%':'41234',',':'00012','/':'11244','·':'00200'};
 function sign(m,word,x,y,z,d,c){
    let k=x-(word.length*4-1)*d/2;
    for(const ch of word){
       const rows=alphabet[ch];
       if(rows)for(let j=0;j<5;j++){
          const row=+rows[j];
          for(let i=0;i<3;){
             if(!(row&(4>>i))){i++;continue}
             const left=k+i*d,h=y+(2.5-j)*d;
             while(i<3&&row&(4>>i))i++;
             const right=k+i*d;
             m.poly([[left,h,z],[left,h-d,z],[right,h-d,z],[right,h,z]],c)
          }
       }
       k+=4*d
    }
 }
 function horizontal(m,x,y,z,r,w,h,c,N=28){
    m.at(x,y,z,0,1,()=>m.ring(0,0,0,r,w,h,c,N),0,half)
 }
 // A finer stamped typeface for the small lettering on objects.
 function stamp(m,word,x,y,z,d,c){
    const glyph={
       G:[14,17,16,23,17,17,14],W:[17,17,17,17,21,21,10],C:[14,17,16,16,16,17,14],
       H:[17,17,17,31,17,17,17],O:[14,17,17,17,17,17,14],U:[17,17,17,17,17,17,14],
       R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],1:[4,12,4,4,4,4,14],
       0:[14,17,19,21,25,17,14],8:[14,17,17,14,17,17,14],
       '%':[24,25,2,4,8,19,3],',':[0,0,0,0,0,4,8]
    };
    let start=x-(word.length*6-1)*d/2;
    for(let ch of word){
       const rows=glyph[ch];
       if(rows)for(let j=0;j<7;j++)for(let i=0;i<5;){
          if(!(rows[j]&(16>>i))){i++;continue}
          const u=start+d*i,h=y+d*(3.5-j);
          while(i<5&&(rows[j]&(16>>i)))i++;
          const v=start+d*i;
          m.poly([[u,h,z],[u,h-d,z],[v,h-d,z],[v,h,z]],c)
       }
       start+=6*d
    }
 }
 function plant(m,x,z,s=1,c=ivory){
   m.at(x,0,z,0,s,()=>{
     m.cyl(0,.29,0,.255,.56,c,9,.354);m.cyl(0,.56,0,.368,.086,c,9);m.cyl(0,.607,0,.327,.012,walnut,9);
     for(let i=0;i<15;i++){
        const a=i*2.4,b=.173+.371*(i%5)/5,h=1.848-.78*b+.104*cos(i),p=[sin(a)*b,h,cos(a)*b],q=[p[0]*1.43,h-.252,p[2]*1.43];
        const l=[p[0]-.135*cos(a),h-.131,p[2]+.135*sin(a)],r=[p[0]+.135*cos(a),h-.131,p[2]-.135*sin(a)];
        const col=[0x82cd59,0x2bb587,0x569d40,0x6ec792][i%4];
        m.poly([[0,.54,0],l,p],col);m.poly([[0,.54,0],p,r],tint(col,.86));m.poly([l,q,p],col);m.poly([p,q,r],col)
     }
   })
 }
 function seat(m,x,z,yaw,c=0x378388,s=1){
    m.at(x,0,z,yaw,s,()=>{
      m.box(0,.48,0,.704,.124,.588,c);m.box(0,.771,-.257,.689,.563,.128,c);
      for(let i of [-1,1]){
         m.box(i*.334,.401,0,.078,.737,.584,walnut);
         m.box(i*.334,.771,0,.095,.064,.616,gold)
      }
    })
 }
 function commode(m,x,z,w=1.8,y=.91,d=.81,c=oak){
    m.box(x,y*.5,z,w-.226,y-.066,d-.142,c);
    m.box(x,y-.07,z,w,.137,d,tint(c,1.22));m.box(x,.074,z,w-.12,.127,d-.068,tint(c,.74));
    m.box(x,y-.147,z,w-.12,.038,d-.064,gold)
 }
 function cityVista(m,id){
    // The windows have depth. Buildings, trees and water sit outside the room.
    const random=rng(71+id),tall=id===6||id===12||id===8,green=id===5;
    m.cyl(0,-3.9,0,76,.21,tall?0x72bfe9:0x82bd72,24);
    for(let j=0;j<3;j++)m.at(0,0,0,(j-1)*half,1,()=>{
       for(let k=-5;k<=5;k++){
          const height=.58+random()*10,dy=tall?5.1:id===4?5.6:0,x=k*4.6+random(),z=-20-random()*7;
          const c=[0x5487aa,0xa6cedd,0x5287a2,0x88abc1,0xb6cdce][Math.floor(random()*5)];
          m.box(x,(height-7)/2-dy,z,3.54,height+7,3.65,c);
          for(let i=-6;i<height-1;i+=.935)m.box(x,i-dy,z+1.832,3.49,.413,.045,random()<.117?lamp:0x315c86);
          m.box(x,height+.245-dy,z,1.84,.53,1.8,0x6b8597)
       }
       if(!tall)for(let k=-6;k<=6;k++){
          const x=k*2.832,z=-9-random()*5,c=[0x52b76e,0x469b69,0x9ac665][(k+6)%3];
          m.cyl(x,.62,z,.16,4,0x715649,5);
          m.ball(x,1.2+random()*2.9,z,1.872,green?2.55:1.77,1.56,c,6,4)
       }
    })
 }
 function pendant(m,x,z,y,c,old){
    m.cyl(x,(5.95+y)/2,z,.018,5.95-y,black,6);
    m.cyl(x,y+.12,z,.286,.28,old?gold:slate,8,.067);
    m.ball(x,y-.035,z,.179,.19,.179,c,8,4);
    if(old)m.cyl(x,y-.239,z,.08,.077,oak,8,.147)
 }
 function rose(m,x,y,z,r){
    m.at(x,y,z,0,r,()=>{
      m.ring(0,0,0,1,.093,.273,gold,24);
      for(let i=0;i<16;i++)m.at(0,0,0,0,1,()=>{
         const a=[-.185,.46,0],b=[.185,.46,0],q=[0,.964,0],p=[0,.09,0];
         m.poly([p,b,q,a],L([0x47e5ed,0xffb441,0xe7575e,0x498dde][i%4]));
         m.poly([q,[.373,.893,0],b],L(0x236793));
         m.beam(a,q,.023,black,4);m.beam(p,b,.023,black,4);m.beam([0,0,.019],q,.011,gold,4)
      },i*pi/8);
      m.ring(0,0,.02,.519,.047,.075,gold,16);
      m.ball(0,0,.048,.237,.237,.098,lamp,12,4)
    })
 }
 function hall(m,s,id,solid){
    const old=id<4||id===11,future=id===7||id===8||id===9,green=id===5,lounge=id===12,castle=id===3;
    const dark=future||id===6||id===10;
    const floor=old?id===1?0x806563:id===3?0xb19c90:0xc98b52:dark?0x334a5c:green?0xd8e1ce:lounge?0xeca876:0xe8dfce;
    const trim=old?0x593327:green?0x406355:future?0x1b374f:0x36506a;
    const top=future?0x97b7cc:old?0xad7754:0xf3e1c9;
    const facing=id===7?flame:id===9?L(0x9f91ff):dark?cyan:gold;
    const random=rng(7878);
    m.box(0,-.082,0,13,.135,13,trim);
    const size=(old&&!castle||lounge)?.531:1.061;
    // Thin strips of grout and a double track of brass at the aisle.
    for(let i=-6;i<6;i++)for(let j=0;j<Math.ceil(12.78/size);j++){
       const a=i*1.067,b=j*size-6.43;
       m.poly([[a,0,b],[a,0,b+size-.011],[a+1.056,0,b+size-.011],[a+1.056,0,b]],tint(floor,.887+.17*random()))
    }
    for(let h of [-1,1]){
       const x=h*2.03;
       m.box(x,.006,0,.028,.008,12.6,facing);
       m.box(x+.087*h,.006,0,.018,.008,12.6,gold);
       if(dark)for(let i=-5;i<=5;i++)m.box(x+.296*h,.01,i*1.062,.281,.015,.055,facing)
    }
    if(!old&&id!==9)cityVista(m,id);
    const ceiling=6.02,custom=Sky.halls.ceiling(id);
    if(custom)Sky.halls.roof(m,s,id,sign);
    else{
    if(!green)m.box(0,ceiling+.11,0,12.91,.21,12.94,old?walnut:dark?black:ivory);
    for(let i=-3;i<=3;i++){
       const z=2.09*i;
       m.box(0,5.834,z,12.7,.347,.226,trim);
       if(old){
          for(let j of [-1,1]){
             m.beam([j*6.16,3.86,z],[j*4,5.9,z],.142,oak,4);
             m.beam([j*6,3.55,z],[j*3.54,5.91,z],.052,gold,4)
          }
       }else{
          m.box(0,5.651,z,11.8,.033,.063,i%2?lamp:facing);
          if(green)m.box(z,5.963,0,.073,.133,12.81,trim)
       }
    }
    }
    for(let side=0;side<4;side++)m.at(0,0,0,side*half,1,()=>{
       const blank=old||side===2||id===4&&side!==0;
       const wall=old?castle?0xb9ac9c:0xe2bb86:0x65738a;
       if(blank){
          m.box(0,3,-6.46,12.94,6,.27,wall);
          if(old){
             for(let j=0;j<10;j++){
                const y=j*.583+.364;
                m.box(0,y,-6.312,12.7,.011,.036,tint(wall,.65));
                for(let k=-4;k<4;k++)m.box(k*1.54+.74*(j%2),y+.291,-6.318,.011,.58,.03,tint(wall,.68))
             }
          }
       }
       m.box(0,.213,-6.23,12.72,.424,.36,trim);m.box(0,.44,-6.216,12.75,.063,.369,top);
       m.box(0,5.34,-6.214,12.75,.28,.331,trim);m.box(0,5.153,-6.19,12.75,.073,.367,facing);
       for(let i=-3;i<=3;i++){
          const x=i*2.086;
          if(i===0&&side===2)continue;
          if(blank&&i===0&&side===0)continue;
          const span=old?.277:.14;
          m.box(x,2.988,-6.215,span,5.991,.296,trim);
          if(old){
             m.box(x,.55,-6.162,span+.094,1.073,.357,oak);
             for(let y of [.23,1.08,4.82,5.1])m.box(x,y,-6.149,span+.173,.079,.397,gold)
          }else{
             m.box(x,2.917,-6.028,.047,4.71,.107,top);
             if(i<3&&side!==2)m.box(x+1.03,4.347,-6.23,2.088,.053,.091,trim)
          }
          if(i===3)continue;
          if(old&&side%2&&i%2===-1||old&&side%2&&i===1){
             const u=x+1.03;
             m.ring(u,3.79,-6.119,.799,.148,.13,oak,14,-half,half);
             for(let a of [-1,1])m.box(u+a*.797,2.687,-6.12,.144,2.24,.154,oak);
             m.box(u,2.68,-6.159,1.499,2.27,.037,L(0x679bbc));
             m.ball(u,3.786,-6.155,.734,.728,.051,L(0xffe7a5),12,4);
             m.box(u,3.026,-6.059,.067,2.912,.061,walnut);
             m.box(u,2.65,-6.06,1.49,.071,.076,walnut);
             m.box(u,1.54,-6.113,1.738,.15,.37,pale);
             m.box(u,3.815,-6.059,1.49,.071,.061,walnut)
          }
       }
       if(side===2){
          m.box(0,1.564,-6.077,2.61,3.12,.27,trim);
          for(let i of [-1,1]){
             m.box(.579*i,1.461,-5.914,1.118,2.92,.104,old?oak:slate);
             m.box(.579*i,1.866,-5.837,.908,1.65,.05,old?walnut:0x528aa8);
             m.box(.157*i,1.306,-5.744,.064,.565,.124,gold)
          }
          m.box(0,3.448,-6.084,1.58,.52,.265,0x226758);
          sign(m,'EXIT',0,3.448,-5.943,.06,ice)
       }
    });
    if(!custom&&!old&&!green)for(let i=-2;i<=2;i++){
       m.box(i*1.118,5.906,0,.733,.224,11.89,dark?slate:ivory);
       m.box(i*1.118,5.778,0,.043,.057,11.616,facing)
    }
    for(let j of [-1,1]){
       if(!custom)for(let k of [-2,1])pendant(m,j*3.55,k*1.95,3.615,old?flame:lamp,old);
       if(!old&&id!==4)for(let i of [-1,1]){
          plant(m,j*5.22,i*4.94,1.37,top);solid(j*5.22,i*4.94,1.13,1.13)
       }
    }
 }
 function scene(s,r){
    const key=r.key;
    if(cache.has(key))return cache.get(key);
    const m=new Mesh(),bounds=[];
    const solid=(x,z,w,d)=>bounds.push([x-w/2-.246,z-d/2-.246,x+w/2+.246,z+d/2+.246]);
    if(r.id===11)Sky.abbey.interior(m,solid,sign);
    else{hall(m,s,r.id,solid);decorate(m,s,r.id,solid)}
    const result={parts:[{key,n:-200,data:m.finish(),fx:[]}],fx:[],bounds};
    if(cache.size>=3)cache.delete(cache.keys().next().value);
    cache.set(key,result);return result
 }
 function dynamic(s,r,t){
    const m=new Mesh(),id=r.id,on=r.active,a=Math.max(0,t-r.at);
    const k=Math.min(1,a*1.92),p=(1-cos(k*pi))*.5;
    const power=r.count===0?(on?1:0):on?p:1-p;
    if(id===11)Sky.abbey.live(m,r,t);else live(m,s,id,r,t,a,power);
    return m.finish()
 }
 function decorate(m,s,id,solid){
    if(id<4||id===11)historic(m,id,solid);
    else if(id===9||id===8||id===7)advanced(m,id,solid);
    else modern(m,s,id,solid)
 }
 function live(m,s,id,r,t,a,u){
    if(id<4||id===11)oldLive(m,id,r,t,a,u);
    else if(id===9||id===8||id===7)futureLive(m,id,r,t,a,u);
    else cityLive(m,s,id,r,t,a,u)
 }
 function rug(m,x,z,w,d,c){
    m.box(x,.021,z,w,.028,d,c);
    for(let j of [-1,1]){
       m.box(x+j*(w/2-.13),.038,z,.046,.009,d-.168,gold);
       m.box(x,.038,z+j*(d/2-.11),w-.208,.009,.052,gold);
       for(let i=1;i<=9;i++)m.at(x+j*(w/2-.27),.043,z-d/2+d*i/10,pi/4,1,()=>m.box(0,0,0,.082,.011,.082,pale))
    }
 }
 function book(m,x,y,z,w,h,d,c,word=''){
    m.box(x,y,z,w,h,d,c);
    m.box(x,y,z-.024,w+.016,h-.036,d-.037,pale);
    m.box(x,y,z+d/2,w,.055*h,.014,gold);
    if(word){
       m.box(x,y,z+d/2,w*.745,h*.921,.026,c);
       stamp(m,word,x,y,z+d/2+.016,Math.min(w*.699/(word.length*6-1),h*.098),0xffd995)
    }
 }
 function books(m,x,z,w=1.74,c=oak){
    m.box(x,1.41,z,w,2.829,.552,walnut);
    const random=rng((x+z+13)*3211);
    for(let k=0;k<6;k++){
       const y=.102+.537*k;
       m.box(x,y,z+.058,w+.094,.093,.726,c);
       if(k===5)break;
       for(let i=0;i<8;i++){
          const h=.214+random()*.222,xx=x-w/2+.16+i*(w-.178)/8;
          m.box(xx,y+.046+h/2,z+.315,.142,h,.174,[0x1e655d,0xb0523a,0x2b4361,0xe2a050,0x715747][(i+2*k)%5]);
          m.box(xx,y+.134,z+.405,.141,.025,.011,gold)
       }
    }
    for(let i of [-1,1])m.box(x+i*w/2,1.41,z+.068,.073,2.842,.724,c)
 }
 function cask(m,x,z,s=1){
   m.at(x,0,z,0,s,()=>{
     m.cyl(0,.247,0,.327,.49,oak,12,.395);
     m.cyl(0,.735,0,.395,.49,0xb96832,12,.327);
     m.cyl(0,.966,0,.324,.055,oak,12);
     for(let y of [.086,.39,.62,.881])m.cyl(0,y,0,y<.2||y>.8?.361:.403,.055,0x484047,12)
   })
 }
 function firebox(m,x,y,z,w){
    m.at(x,y,z,0,w,()=>{
       m.box(0,2.776,-.67,2.91,4.43,.971,0xa57356);
       m.box(0,1,-.14,3.58,1.94,.968,0x4b3232);
       for(let i of [-1,1]){
          for(let k=0;k<6;k++)m.box(i*1.412,.181+.329*k,.436,.714,.294,.856,k%2?0x97836b:0xcfb29a)
       }
       m.box(0,2.018,.274,3.645,.242,1.31,pale);
       m.box(0,2.264,.248,3.922,.265,1.382,0x6c443d);
       for(let i=-2;i<=2;i++)m.box(i*.401,.094,.922,.384,.187,1.587,0x6e5661);
       for(let i=-3;i<=3;i++)m.beam([i*.28,.176,.9],[i*.17,.399+i%2*.11,.712],.106,walnut,6);
       m.box(0,.103,.977,2.138,.296,.136,0x281a1d)
    })
 }
 function fire(m,x,y,z,t,u,scale=1){
    m.at(x,y,z,0,scale,()=>{
       m.box(0,.061,0,1.808,.111,.236,u>.125?L(0xff671f):0x3c1918);
       for(let i=-4;i<=4;i++){
          const h=(.155+.771*u)*(1+.164*sin(t*4+i)+.267*cos(t*7-i*1.7))*(1-.033*Math.abs(i));
          const v=i*.203;
          m.tube([v,0,-.011],[v+.092*sin(i+t*5),h,0],.141,0,L(i%2?0xff6925:0xff9815),5);
          m.tube([v,.014,.097],[v-.089*cos(i+t*4),h*.67,.131],.119,0,lamp,5)
       }
       if(u>.2)for(let i=0;i<15;i++){
          const a=(t*.932+i*.6)%1;
          m.box(.839*sin(i*1.71+a),.414+1.188*a,.059,.023,.037,.02,flame)
       }
    })
 }
 function flag(m,x,y,z,c){
   m.box(x,y+.737,z,1.451,.053,.059,gold);
   m.box(x,y-.249,z,1.212,1.941,.051,c);
   m.poly([[x-.609,y-1.2,z],[x,y-1.84,z],[x+.609,y-1.2,z]],c);
   for(let i of [-1,1])m.box(x+.51*i,y-.249,z+.04,.036,1.894,.018,gold);
   m.at(x,y-.224,z+.038,0,1,()=>{
      m.box(0,0,0,.465,.465,.016,gold);m.box(0,0,.021,.31,.31,.02,pale)
   },pi/4)
 }
 function gear(m,x,y,z,r,c,ang,n=12){
    m.at(x,y,z,0,r,()=>{
       m.ring(0,0,0,.808,.255,.164,c,n*2);
       for(let j=0;j<n;j++)m.at(0,0,0,0,1,()=>{
          m.box(0,.993,0,.226,.171,.146,c);
          if(j%2===0)m.box(0,.361,0,.105,.713,.126,c)
       },j*tau/n);
       m.tube([0,0,-.11],[0,0,.136],.213,.143,gold,8)
    },ang)
 }
 function historic(m,id,solid){
    for(let j of [-1,1]){
       if(id!==2){
          if(id===3||id===11)books(m,j*4.66,-5.665);
          else{cask(m,j*4.661,-5.184,1.233);cask(m,j*3.787,-5.027,.872);cask(m,j*4.526,-4.218)}
          solid(j*4.516,-5,2.12,1.936);
          flag(m,j*3.022,4.166,-5.866,id===11?0x183f72:id===0?0x196651:0xb7273e)
       }
       if(id!==2){
          m.at(j*5.011,0,-.09,-j*half,1,()=>{
            commode(m,0,0,3.089);
            for(let i of [-1,1]){
               const x=i*.904;
               m.cyl(x,1.044,0,.081,.23,gold,6,.044);m.cyl(x,1.187,0,.079,.19,gold,7,.129);
               m.cyl(x,1.38,0,.08,.24,pale,9);
               m.ball(x,1.581,0,.046,.111,.046,lamp,6,3)
            }
            for(let i=0;i<3;i++)book(m,0,.973+.133*i,.05,.619,.13,.418,[0x255565,0xbc5147,0x665079][i])
          });
          solid(j*5,-.08,1.146,3.243);
          seat(m,j*3.922,1.058,-j*half,0x7a292b);solid(j*3.922,1.058,.78,.77)
       }
    }
    if(id===3){
       rug(m,0,.915,3.84,9.87,0x9b1834);
       firebox(m,0,0,-4.612,1.19);solid(0,-4.54,4.61,3.58);
       rose(m,0,4.154,-4.768,1.177);
       for(let j of [-1,1]){
          m.at(j*2.721,0,-2.376,-j*.455,1,()=>{
             seat(m,0,0,0,0xad2647,1.54);
             m.box(0,1.686,-.393,1.143,1.652,.176,oak);
             m.box(0,1.786,-.26,.841,1.168,.141,0xb92c41);
             for(let i of [-1,1]){
                m.cyl(.554*i,1.575,-.393,.083,2.412,gold,6);
                m.ball(.554*i,2.821,-.393,.135,.153,.135,gold)
             }
             m.cyl(0,2.627,-.414,.505,.414,gold,5,.034)
          });
          solid(j*2.721,-2.407,1.55,1.512)
       }
       horizontal(m,0,4.547,-.631,1.41,.098,.162,walnut);
       for(let j=0;j<12;j++){
          const x=sin(j*pi/6)*1.42,z=cos(j*pi/6)*1.42-.631;
          m.cyl(x,4.646,z,.045,.326,gold,7);
          m.ball(x,4.876,z,.07,.114,.07,lamp,6,3);
          if(j%3===0)m.beam([x,4.54,z],[0,5.906,-.631],.022,walnut,4)
       }
    }else if(id===0){
       m.box(0,2.712,-5.977,4.819,4.611,.159,walnut);
       for(let j of [-1,1]){
          m.box(j*2.29,2.5,-4.044,.236,5.01,.49,oak);
          m.beam([j*2.23,.241,-4.15],[0,2.374,-2.741],.134,oak,4)
       }
       commode(m,0,-2.826,4.99,.636,1.609,walnut);
       m.tube([0,2.391,-5.935],[0,2.391,-1.623],.244,.167,walnut,9);
       m.box(0,5.003,-4.042,5.256,.303,.597,oak);
       for(let j of [-1,1])for(let i=0;i<4;i++){
          const x=j*(2.75+.58*(i%2)),z=-1.743-Math.floor(i/2)*.646;
          m.ball(x,.58,z,.383,.582,.383,0xd9b988);
          m.cyl(x,1.096,z,.149,.193,0xe8ce9a,7,.209);m.cyl(x,1.04,z,.161,.061,walnut,7);
          for(let k=0;k<8;k++)m.beam([x,1.128,z],[x+.412*cos(k*2),1.4+.241*sin(k*2.42),z+.26*sin(k)],.038,0xe5c44b,4)
       }
       solid(0,-3.362,5.04,3.49);for(let i of [-1,1])solid(i*3.01,-2.002,1.265,1.47)
    }else if(id===1){
       firebox(m,0,0,-4.675,1.22);solid(0,-4.647,4.941,3.81);
       m.at(0,4.118,-4.668,0,1,()=>{
          for(let i of [-1,1])m.at(0,0,0,0,1,()=>{
             m.box(0,0,0,.095,2.456,.112,walnut);
             m.block(0,.7,0,.674,.681,.143,0xadbdc6,.761,.141,.057);
             m.box(0,.791,.145,.112,.49,.103,gold)
          },i*.739)
       });
       m.cyl(-.521,.46,-.873,.627,.94,oak,10,.481);
       m.cyl(-.521,.791,-.873,.517,.129,black,10);
       m.block(-.521,1.124,-.873,.944,.413,.515,black,.578,.382);
       m.block(-.521,1.395,-.873,.614,.26,.537,slate,1.382,.536);
       m.box(-.521,1.55,-.873,1.498,.093,.591,0x819399);
       m.tube([-1.19,1.47,-.873],[-1.893,1.532,-.873],.156,.011,slate);
       solid(-.521,-.873,2.669,1.187);
       cask(m,2.116,-2.287,1.32);solid(2.116,-2.287,1.183,1.165);
       for(let i=0;i<7;i++)m.beam([2.09,.662,-2.29],[1.76+.14*i,1.841+.355*sin(i*1.372),-2.26+.183*cos(i)],.046,slate,6)
    }else if(id===2){
       rug(m,0,.667,3.811,9.555,0x22647d);
       for(let j=-1;j<=1;j++){
          const z=j===0?-4.111:-.083,x=3.773*j;
          m.at(x,0,z,-j*1.267,1,()=>{
             const cloth=[0xad2249,0x188b91,0xe99722][j+1];
             commode(m,0,0,4.245,1.011,1.535);
             for(let k of [-1,1])m.box(k*1.94,1.667,-.407,.131,3.314,.161,walnut);
             for(let i=0;i<13;i++){
                const v=(i-6)*.356,c=i%2?pale:cloth;
                m.poly([[v-.181,3.44,-.963],[v-.181,2.856,1.15],[v+.181,2.856,1.15],[v+.181,3.44,-.963]],c);
                m.box(v,2.733,1.151,.356,.248,.058,c);m.ball(v,2.614,1.151,.179,.164,.039,c,6,3)
             }
             for(let k=0;k<4;k++){
                const b=k-1.5,c=[0xf66b3f,0xfbc146,0x8f4fa3,0x99c52b][(k+1+j)%4];
                m.cyl(b,1.126,.16,.389,.23,0xb2683b,10,.493);
                for(let a=0;a<7;a++){
                   m.ball(b+.272*sin(a*.911),1.29,.16+.252*cos(a*.911),.133,.141,.135,c,5,3)
                }
                m.ball(b,1.438,.16,.156,.154,.153,c,6,3)
             }
             m.box(0,.664,.795,3.746,.457,.036,cloth);
             sign(m,['SPICE','ORCHARD','CITRUS'][j+1],0,.685,.82,.057,lamp)
          });
          solid(x,z,j?2.59:4.33,j?4.72:1.737)
       }
    }else{
       rug(m,0,.931,3.714,8.711,0x1c515b);
       m.box(0,2.728,-3.539,4.865,5.419,.861,walnut);
       m.box(0,2.707,-3.076,4.391,5.138,.175,0x244055);
       for(let j of [-1,1])m.cyl(j*2.191,2.538,-3.041,.156,5.13,oak,8);
       m.tube([0,3.146,-3.024],[0,3.146,-2.784],1.836,1.836,0x162032,48);
       m.ring(0,3.146,-2.773,1.804,.136,.272,gold,48);
       m.ring(0,3.146,-2.739,1.459,.031,.112,pale,48);
       for(let j=0;j<60;j++)m.at(0,3.146,-2.706,0,1,()=>m.box(0,1.604,0,j%5?.029:.073,j%5?.068:.193,.08,j%5?gold:lamp),j*pi/30);
       m.box(0,1.013,-2.921,1.148,.247,.236,0x805138);
       stamp(m,'80,000 HOURS',0,1.011,-2.791,.0124,0xe1ab60);
       for(let j of [-1,1])gear(m,j*1.62,.825,-2.759,.55,gold,0);
       solid(0,-3.632,4.931,2.186)
    }
 }
 function oldLive(m,id,r,t,a,u){
    if(id===0){
       const angle=r.active?t*.863:0;
       for(const z of [-2.6,-3.934]){
          m.ring(0,2.391,z,1.685,.147,.233,oak,30);
          m.ring(0,2.391,z+.128,1.66,.045,.052,gold,30)
       }
       for(let i=0;i<12;i++)m.at(0,2.391,-3.27,0,1,()=>{
          m.box(0,1.611,0,.316,.143,1.438,0xc6844a);
          if(i%2===0)for(const z of [-.66,.66])m.box(0,.85,z,.117,1.7,.151,oak)
       },angle+i*pi/6);
       gear(m,0,2.391,-2.432,.794,gold,angle);gear(m,1.209,2.391,-2.432,.442,oak,-angle*2);
       if(r.active)for(let i=0;i<54;i++){
          const b=(i*.539+t*.72)%1;
          m.box(1.07+.62*sin(i*7+b),2.156-b*1.53,-2.267+.121*cos(i),.054,.068,.048,lamp)
       }
    }else if(id===1){
       fire(m,0,.282,-3.513,t,u,1.203);
       const phase=t*5.15,h=1.889+.53*(1+sin(phase))*u;
       m.at(-.494,h,-.85,0,1,()=>{
          m.box(0,0,0,.491,.544,.445,0x32405a);
          m.box(0,-.272,0,.518,.065,.461,0x859ba7);
          m.box(.88,0,0,1.981,.115,.129,oak)
       },u*.36*(1+sin(phase)));
       m.box(-.461,1.635,-.873,.942,.07,.324,u>.22?flame:0x8e8583);
       if(u>.6&&sin(phase)<-.34)for(let j=0;j<18;j++){
          const b=(phase+1.552+tau)%tau;
          if(b<1.55)m.box(-.46+b*sin(j*2.4),1.73+b*(1+.4*cos(j*1.02))-b*b*.368,-.69+b*.38*cos(j*2.4),.033,.042,.036,lamp)
       }
    }else if(id===2){
       for(let i=-3;i<=3;i++)for(let k=-1;k<=1;k++){
          const x=i*1.558,z=k*2.713-.921,y=3.62+i*i*.083+.162*sin(t+i*2+k*4);
          const c=[L(0xff6c45),L(0xf7da4c),L(0xff878c),L(0x5ef4fc)][(i+4+k)%4];
          m.cyl(x,(y+5.821)/2,z,.013,5.91-y,walnut,4);
          m.ball(x,y,z,.342,.444,.337,u>.15?c:0xc35841,8,4);
          m.cyl(x,y-.407,z,.129,.114,gold,8);m.cyl(x,y-.617,z,.042,.324,0xa91937,5);
          m.cyl(x,y+.372,z,.163,.098,gold,8)
       }
    }else if(id===3){
       fire(m,0,.298,-3.511,t,u,1.19);
       if(u>.38){
          for(let i=0;i<14;i++){
             const x=sin(i*2.41)*.951,b=(i*.599+t*.434)%1;
             m.ball(x+b*.279,1+2.52*b,-2.991+b,.018,.041,.018,flame,4,2)
          }
       }
    }else{
       const b=Math.min(a,1),f=r.count?b*(2-b):0;
       const hours=t*.012+1.36+(r.count?f+r.count-1:0)*pi*.5;
       for(let i=0;i<2;i++)m.at(0,3.146,-2.536+i*.101,0,1,()=>{
          m.box(0,i?.574:.415,0,i?.053:.106,i?1.55:1.21,.101,i?lamp:gold);
          m.box(0,i?1.342:1.004,0,.223,.223,.109,gold)
       },-(i?hours*12:hours));
       gear(m,0,3.146,-2.234,.409,gold,t*.317+f*tau,10);
       m.at(0,1.685,-2.158,0,1,()=>{
          m.box(0,-.526,0,.046,1.244,.097,gold);
          m.tube([0,-1.072,0],[0,-1.072,.24],.223,.257,gold,12)
       },sin(3.14*t)*.537)
    }
 }
 function bench(m,x,z,w,yaw=0,light=cyan,desk=false){
   m.at(x,0,z,yaw,1,()=>{
      commode(m,0,0,w,1.077,.951,desk?0x91634b:slate);
      for(let j of [-1,1]){
         m.box(w*.255*j,1.328,-.167,.09,.528,.094,black);
         m.box(w*.255*j,1.609,-.167,w*.411,.681,.074,black);
         m.box(w*.255*j,1.609,-.124,w*.379,.633,.03,L(0x153556));
         m.box(w*.255*j,1.081,.215,w*.276,.043,.276,black);
         for(let i=0;i<11;i++){
            const h=.107+.283*Math.abs(sin(i*.41+j*.746));
            m.box(w*(.255*j+(i-5)*.031),1.378+h/2,-.1044,w*.018,h,.014,i%3===0?lamp:light)
         }
         m.box(w*.255*j,1.862,-.105,w*.312,.036,.014,light);
         for(let i=0;i<3;i++)m.box(w*.255*j,1.107,.141+.059*i,w*.226,.006,.023,ivory)
      }
      m.box(0,.898,.429,w-.33,.037,.04,light)
   })
 }
 function skiff(m){
    m.at(0,1.825,-1.285,-.539,1,()=>{
       // Faceted fuselage built from short, asymmetric cross sections.
       const rows=[[-3.669,.153,.109,.285],[-1.694,.584,.456,.08],[.218,.831,.667,.064],[1.76,.641,.505,0],[2.328,.367,.277,-.126],[2.836,.031,.044,-.255]];
       const sections=rows.map(([z,w,h,y])=>Array.from({length:12},(_,i)=>[w*sin(i*pi/6),y+h*cos(i*pi/6),z]));
       for(let j=0;j<sections.length-1;j++)for(let i=0;i<12;i++){
          const u=(i+1)%12;
          m.poly([sections[j][i],sections[j][u],sections[j+1][u],sections[j+1][i]],(i===3||i===8)?0xf2762f:i===4||i===7?slate:ivory,[0,0,0])
       }
       m.ball(0,.498,.803,.662,.608,1.188,0x195079,12,7);
       m.at(0,.508,.822,0,1,()=>m.ring(0,0,0,.644,.044,.069,ivory,18,-half,half),0,-.286);
       m.box(0,.995,1.02,.066,.045,1.322,slate);
       for(let j of [-1,1]){
          m.poly([[.238*j,.02,1.125],[4.326*j,.258,-1.655],[4.399*j,.258,-2.365],[.171*j,-.011,-1.833]],ivory,[0,-1,0]);
          m.poly([[4.326*j,.258,-1.655],[4.616*j,1.199,-2.398],[4.399*j,.258,-2.365]],0xec6036);
          m.beam([.271*j,.021,1.118],[4.326*j,.261,-1.655],.062,0x7acddd,5);
          m.beam([.318*j,.038,-1.148],[4.38*j,.28,-2.173],.068,0xff6944,5);
          m.poly([[.147*j,.272,-2.292],[1.695*j,.653,-3.556],[1.436*j,.659,-3.764],[.07*j,.238,-3.405]],ivory,[0,-1,0]);
          m.poly([[.275*j,.165,-2.191],[.913*j,1.746,-3.62],[.94*j,1.871,-3.971],[.294*j,.162,-3.51]],0xff7439);
          m.tube([j*1.813,-.215,.452],[j*1.813,-.18,-1.19],.437,.277,ivory,14);
          m.ring(j*1.813,-.215,.481,.374,.055,.135,cyan,18);
          m.tube([j*1.813,-.215,.45],[j*1.813,-.215,.487],.354,.35,black,14);
          m.ball(j*1.813,-.215,.514,.103,.103,.146,ice,8,4);
          m.ball(4.381*j,.267,-1.682,.075,.074,.171,j===1?flame:cyan)
       }
       m.cyl(0,-1.207,0,.117,1.225,black,8,.243);
       m.cyl(0,-1.702,0,1.253,.202,slate,16,.546);
       m.cyl(0,-1.726,0,1.375,.053,cyan,16)
    })
 }
 function advanced(m,id,solid){
    const sun=id===7,lab=id===9,c=sun?flame:lab?L(0xb694ff):cyan;
    for(let j of [-1,1]){
       bench(m,j*4.552,1.711,2.622,-j*1.116,c);
       solid(j*4.552,1.711,1.956,2.805);
       if(id===8)continue;
       m.at(j*3.826,0,-3.364,0,1,()=>{
          m.cyl(0,2.469,0,.456,4.883,black,10);
          m.cyl(0,2.469,0,.498,3.3,sun?0xb7712e:0x38788a,12);
          for(let i=0;i<=11;i++)m.cyl(0,.803+i*.292,0,.52,.031,c,12);
          for(let y of [.2,.766,4.116,4.698]){
             m.cyl(0,y,0,.69,.277,slate,10,.615);
             m.cyl(0,y+.161,0,.649,.062,ivory,10)
          }
          for(let k=0;k<6;k++)m.at(0,0,0,k*pi/3,1,()=>m.box(0,2.548,.514,.15,4.31,.155,slate));
          m.beam([0,4.811,0],[0,5.713,-1.818],.196,0xb6cae2,7)
       });
       solid(j*3.826,-3.364,1.417,1.417)
    }
    if(id===8){
       skiff(m);solid(0,-1.294,6.734,3.364);solid(-1.081,.355,1.831,2.427);
       m.box(0,4.074,-5.996,5.103,.811,.223,black);sign(m,'DEPARTURES',0,4.074,-5.874,.107,ice);
       for(let i=0;i<11;i++)for(let j of [-1,1])m.box(2.45*j,.031,i*.913-4.469,.032,.03,.207,cyan);
       return
    }
    const z=-1.275;
    solid(0,z,4.144,4.122);
    for(let j of [-1,1]){
       m.box(j*2.638,.062,z-.026,.145,.11,4.93,slate);
       m.box(j*2.638,.125,z-.026,.079,.025,4.719,c)
    }
    for(let j=0;j<3;j++){
       m.cyl(0,.164+j*.263,z,2.311-j*.368,.273,slate,24,2.22-j*.369);
       m.cyl(0,.307+j*.263,z,2.255-j*.369,.054,c,24)
    }
    m.cyl(0,.943,z,1.421,.227,black,24,1.198);
    m.cyl(0,1.074,z,1.171,.101,sun?gold:0x5883a9,24);
    horizontal(m,0,1.135,z,.913,.052,.039,ice,26);
    for(let i=0;i<3;i++)horizontal(m,0,5.543-i*.136,z,2.276-i*.574,.128,.166,i%2?c:slate,28);
    if(sun){
       for(let j=0;j<10;j++)m.at(0,2.826,z,j*pi/5,1,()=>{
          m.beam([0,-2.233,-1.612],[0,-1.336,-1.661],.184,ivory);
          m.beam([0,-1.372,-1.661],[0,-.836,-1.266],.171,slate);
          m.beam([0,-.881,-1.301],[0,-.655,-1.101],.13,gold);
          m.beam([0,2.699,-1.727],[0,1.335,-1.645],.086,slate)
       });
       m.ring(0,2.91,z-.317,1.746,.312,.352,0xf89237,40);
       m.ring(0,2.91,z-.141,1.654,.071,.058,lamp,40)
    }
 }
 function futureLive(m,id,r,t,a,u){
    if(id===8){
       m.at(0,1.825,-1.285,-.539,1,()=>{
          for(let j of [-1,1])for(let i=0;i<8;i++)m.at(1.813*j,-.215,.519,0,1,()=>{
             m.box(0,.187,0,.068,.296,.027,i%2?slate:0x5d8497)
          },2.184*t*j+i*pi/4)
       });return
    }
    const z=-1.275,mag=1+.21*sin(t*1.318),spin=(r.active?a-.26*u:0)*1.345;
    if(id===7){
       const size=.461+.479*u+.043*sin(3.16*t);
       m.ball(0,2.91,z,size,size,size,u>.22?L(0xffbd44):0x97384c,17,9,t*.188);
       for(let i=0;i<3;i++)m.at(0,2.91,z,t*.214+i*pi/3,1,()=>{
          m.ring(0,0,0,size+.213,.048,.049,i===0?ice:flame,24)
       },t*.204+spin,i*.61+spin);
       for(let i=0;i<29;i++){
         const a=t*.389+i*tau/29+spin,k=size+.063;
         const v=1+.213*sin(t*2.13+i*3.425);
         m.tube([.67*k*sin(a),.67*k*cos(a),0].map((p,j)=>p+[0,2.91,z][j]),[k*v*sin(a),2.91+k*v*cos(a),z+.262],.126,.007,u>.16?lamp:0xd05637,4);
         if(u>.3)m.ball(.819*k*cos(a)*cos(i),2.91+.815*k*sin(a),z+.864*k*cos(a)*sin(i),.063,.133,.071,ice,5,3)
       }
       if(u>.17)for(let i=0;i<47;i++){
          const a=t*1.75+i*.982;
          m.box((1.261+.471*cos(i))*sin(a),2.916+.743*sin(a+i*.943),z+1.459*cos(a),.039,.049,.036,i%2?flame:ice)
       }
    }else{
       Sky.halls.stars(m,t,u);
       const p=2.785+sin(t*1.943)*.102;
       const metals=[L(0x9871f2),cyan,L(0xffc978),L(0xe38efa)];
       m.ball(0,p,z,.342*mag,.341*mag,.339*mag,ice,10,5);
       for(let i=0;i<4;i++){
          const a=t*(.237+i*.032)+spin*(i%2?1:-1),b=i*1.271+t*.142,d=.821+i*.294;
          m.at(0,p,z,i*.916+a,1,()=>{
              m.ring(0,0,0,d,.017+.014*u,.028,i%2?ivory:metals[i],30);
              m.ring(0,0,0,d+.064,.019,.028,metals[i],8,a,a+1.927);
              for(let k of [0,1]){
                 const h=(a*2.36+pi*k),x=d*sin(h),y=d*cos(h),s=.063+.105*(1-k);
                 m.ball(x,y,0,s,s,s,metals[i],8,4)
              }
          },b,i*.934+a*.327)
       }
       if(u>.01)for(let i=0;i<39;i++){
          const h=(i/39+t*.394)%1,b=h*5.123+t+i*.759;
          m.box(sin(b)*2.286*h,1.186+h*3.444,z+cos(b)*2.286*h,.037,.055,.037,metals[i%4])
       }
    }
 }
 function stationCoach(m){
   // A double-width boarding door with a partial carriage on either side.
   for(let side of [-1,1])m.box(side*3.663,.452,-5.221,5.038,.842,1.653,0x316686);
   m.box(0,.194,-5.376,2.461,.365,1.287,0x466676);
   m.box(0,2.821,-5.221,12.312,.724,1.653,ivory);
   for(let i=-2;i<=2;i++){
      const x=i*2.624;
      for(let j of [-1,1])m.box(x+1.167*j,1.435,-5.224,.304,2.577,1.628,ivory);
      m.box(x,1.416,-5.973,2.414,2.61,.081,0x295571);
      if(i){
         m.box(x,.778,-5.641,1.641,.52,.482,0x3671aa);
         m.box(x,.524,-5.288,1.643,.173,.536,0x5087c7)
      }
      m.cyl(x+.945,1.55,-5.207,.025,2.843,gold,6)
   }
   for(let i of [-1,1]){
      const x=3.915*i;
      m.box(x,.919,-4.351,5.539,.089,.11,0x15c8c6);
      m.box(x,.302,-4.351,5.539,.104,.11,gold);
      m.box(x,2.548,-4.411,5.392,.207,.177,0x22767f)
   }
   // Recessed entry, warm vestibule with a line diagram, shallow lit treads.
   m.box(0,1.325,-5.877,1.747,2.234,.076,0xa5c7c2);
   m.box(0,1.787,-5.818,1.627,.825,.073,0x11253b);
   m.box(0,1.836,-5.77,1.397,.045,.059,cyan);
   for(let i=-2;i<=2;i++){
      const x=i*.31;
      m.tube([x,1.836,-5.731],[x,1.836,-5.681],.064,.064,i===-1?gold:lamp,10);
      m.box(x,1.628,-5.763,.191,.056,.049,i===-1?gold:ivory)
   }
   m.box(0,2.387,-5.318,1.691,.069,.134,lamp);
   for(let j=0;j<3;j++){
      const z=-4.186-.243*j,y=.102+j*.12;
      m.box(0,y-.063,z,2.126,.128,.258,j%2?black:slate);
      m.box(0,y,z+.11,2.119,.043,.047,gold)
   }
   for(let s of [-1,1]){
      m.cyl(s*.858,1.384,-4.534,.033,2.213,gold,8);
      m.box(s*.931,.633,-4.527,.179,.124,.188,cyan)
   }
   for(let i of [-1,1]){
      m.box(i*1.198,1.461,-4.191,.236,2.909,.291,black);
      m.box(i*1.198,1.41,-4.025,.051,2.791,.045,cyan)
   }
 }
 function station(m,solid){
   m.box(0,.014,-3.268,12.09,.012,.421,0xfed048);
   for(let i=-31;i<=31;i++)for(let k of [0,1])m.cyl(i*.191,.031,-3.166-k*.181,.047,.017,0xad7f30,5);
   for(let h of [-2.26,1.411])m.box(h,4.745,-3.757,.035,1.879,.035,black);
   m.box(0,3.975,-3.755,6.721,1.008,.204,black);
   m.box(-2.772,3.975,-3.642,.823,.818,.019,0x1c83aa);
   sign(m,'1',-2.782,3.982,-3.613,.112,ice);sign(m,'MERIDIAN',.21,3.977,-3.633,.116,ice);
   m.box(2.718,3.964,-3.623,.553,.086,.049,cyan);
   for(let i of [-1,1])m.at(2.89,3.977+i*.101,-3.612,0,1,()=>m.box(0,0,0,.342,.083,.064,cyan),-i*.823);
   solid(0,-4.924,13,2.77);
   for(let j of [-1,1]){
      for(let i=-3;i<=2;i++)seat(m,j*5.11,i*.814,-j*half,0xd68931);
      solid(j*5.111,-.412,.923,4.876);
      m.box(j*3.545,1.03,1.673,.817,2.05,.612,0x156996);
      m.box(j*3.545,1.351,2,.672,.709,.061,black);
      m.box(j*3.545,1.347,2.035,.565,.574,.014,cyan);
      m.box(j*3.545,.743,2.041,.524,.104,.062,slate);
      sign(m,'PASS',j*3.545,1.838,1.99,.037,lamp);
      solid(j*3.545,1.67,.827,.711)
   }
 }
 function lounge(m,solid){
    rug(m,0,-1.546,6.147,4.353,0x9b4b37);
    for(let i of [-1,1]){
       for(let j=0;j<3;j++)seat(m,4.963*i,j*.786+1.568,-i*half,0xb4452e,1.271);
       solid(4.963*i,2.3,1.278,2.736);
       m.cyl(3.68*i,.657,2.334,.306,1.31,slate,8,.12);
       m.cyl(3.68*i,1.315,2.334,.574,.131,oak,16);solid(3.68*i,2.341,1.153,1.153);
       m.cyl(3.68*i,1.437,2.334,.23,.098,pale,10);
       m.cyl(3.68*i,1.576,2.334,.114,.23,ivory,9,.151);
       m.cyl(3.68*i,1.694,2.334,.125,.013,walnut,10);
       m.at(5.5*i,0,-2.91,-i*half,1,()=>books(m,0,0,2.71));
       solid(i*5.44,-2.91,.763,2.757)
    }
    m.at(0,0,-.782,-.217,1,()=>{
       const form=[[-1.79,.35],[-1.67,-2.31],[-1.456,-2.702],[-1,-2.889],[-.459,-2.782],[.065,-2.229],[.598,-1.772],[1.29,-1.525],[1.701,-1.459],[1.815,.359]];
       for(let i of [-1,1,0]){
          const x=i===0?-1.133:i*1.629,z=i===0?-2.24:.113;
          m.block(x,.621,z,.127,1.118,.119,black,.286,.286);
          m.cyl(x,.084,z,.091,.167,gold);
          if(i)m.box(.127*i,.146,.545,.117,.086,.446,gold)
       }
       function lid(y,c,h){
          for(let j=0;j<form.length;j++){
             const [x,z]=form[j],[u,v]=form[(j+1)%form.length];
             m.poly([[x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z]],c,[0,y,-.54]);
             m.poly([[x,y+h,z],[u,y+h,v],[-.773,y+h,-.777]],c,[0,y,-.578])
          }
       }
       lid(1.058,black,.498);lid(1.562,0x9e5b2e,.041);
       m.at(0,1.662,-2.872,0,1,()=>{
          m.at(0,0,2.872,0,1,()=>lid(0,black,.072))
       },0,-.401);
       m.beam([1.41,1.626,-.361],[1.395,2.643,.04],.029,gold,7);
       m.box(0,.981,.58,3.772,.176,.578,black);
       for(let j of [-1,1])m.box(j*1.833,1.161,.533,.164,.445,.672,black);
       m.box(0,1.369,.361,3.514,.045,.058,gold);
       sign(m,'NOCTURNE',0,1.471,.362,.021,lamp);
       // Damper rail, felt strip, lid lip and shortened bass strings.
       m.box(0,1.174,.354,3.452,.018,.026,0xbc3042);
       m.box(0,1.606,.326,3.522,.018,.038,walnut);
       for(let j=-10;j<=10;j++){
          const q=j*.103;
          m.beam([-.341+q,1.611,.046],[-.789+j*.028,1.611,-2.437],.0061,j<0?0xe39747:pale,4);
          m.cyl(-.341+q,1.624,.063,.012,.044,walnut,6)
       }
       for(const k of [-1,1]){
          m.box(k*1.834,1.383,.531,.147,.011,.64,walnut);
          m.box(k*1.834,1.062,.881,.152,.028,.016,gold)
       }
       // At the left end of the piano, a banker's lamp and dangling pull.
       m.at(-1.374,1.618,.05,0,1,()=>{
          m.cyl(0,.025,0,.159,.05,walnut,12,.127);
          m.cyl(0,.055,0,.127,.017,gold,12,.094);
          m.cyl(0,.229,0,.032,.364,gold,10);
          m.beam([0,.387,0],[0,.423,.138],.029,gold);
          m.block(0,.452,.162,.568,.151,.263,0x128273,.441,.132);
          m.box(0,.374,.162,.576,.024,.267,gold);
          m.box(0,.359,.162,.525,.019,.217,lamp);
          m.box(0,.516,.162,.429,.022,.123,0x2ab6a0);
          m.beam([.201,.361,.198],[.201,.187,.198],.0055,gold);
          m.ball(.201,.173,.198,.017,.026,.017,gold)
       });
       // The blue ticket doubles as a page marker.
       m.at(.096,1.601,.295,0,1,()=>{
          m.box(0,.017,0,1.117,.069,.13,walnut);
          m.box(0,.034,.053,1.123,.025,.055,gold);
          for(const k of [-1,1]){
             m.at(0,.055,0,-k*.103,1,()=>{
                m.box(k*.238,.292,0,.476,.585,.046,0x803738);
                m.box(k*.231,.296,.029,.454,.553,.03,0xffedbd);
                for(let j=0;j<3;j++)for(let i=0;i<5;i++)m.box(k*.232,.129+.149*j+.014*i,.046,.374,.004,.002,0x9e6540);
                m.box(k*.239,.512,.046,.219,.016,.003,walnut)
             })
          }
          m.box(-.373,.218,.111,.104,.307,.008,0x2c8fbe);
          m.box(-.373,.216,.117,.075,.233,.006,0x65d0ec);
          m.box(-.373,.129,.121,.076,.025,.005,ivory)
       },0,-.236);
       m.box(0,.501,1.641,1.724,.109,.658,walnut);
       m.block(0,.601,1.641,1.708,.123,.646,0x852b47,1.652,.612);
       for(let i of [-1,1]){
          m.box(i*.848,.595,1.641,.017,.012,.613,gold);
          m.box(0,.595,1.641+i*.323,1.655,.012,.016,0xd28a59);
          for(let j=-3;j<4;j++)m.cyl(.222*j,.664,1.641+i*.12,.02,.007,0x622132,7);
          for(let j of [-1,1]){
             m.block(i*.748,.237,1.64+j*.226,.081,.478,.082,black,.126,.119);
             m.cyl(i*.748,.089,1.64+j*.226,.072,.093,gold,8)
          }
       }
    });
    solid(0,-1.653,4.112,3.865);solid(-.378,.981,1.994,.852)
 }
 function blossom(m,x,z,c,size,u,phase){
    m.at(x,0,z,phase,size,()=>{
       m.cyl(0,.573,0,.036,1.151,grass,6,.025);
       for(let i=0;i<2;i++)m.at(0,.39+.191*i,0,i*pi,1,()=>{
          m.poly([[0,0,0],[.23,.061,-.119],[.62,.449,0],[.217,.096,.116]],0x59bc68)
       });
       for(let k=0;k<9;k++)m.at(0,1.123,0,k*2.396,1,()=>{
          const b=(k%3)*.077,h=.797-.36*u-b,d=.239+.626*u-b;
          m.poly([[0,0,0],[-.241,h*.742,d*.621],[0,h,d],[.236,h*.757,d*.64]],c,[0,.36,0]);
          m.poly([[0,0,0],[0,h*.785,d*.63],[0,h,d],[.236,h*.757,d*.64]],tint(c,1.162),[0,.51,0])
       });
       m.ball(0,1.441,0,.154,.16,.156,lamp,6,4)
    })
 }
 function exchange(m,solid){
    for(let j of [-1,1]){
       for(let i of [-1,1]){
          const x=j*4.116,z=i*2.419;
          bench(m,x,z,2.97,-j*.404,cyan,true);solid(x,z,3.112,1.975);
          seat(m,x+.027*j,z+1.357,pi-.264*j,0x385777);solid(x,z+1.357,.849,.77)
       }
       m.box(j*2.196,2.211,-2.936,.155,4.454,.345,gold);
       m.box(j*2.191,2.257,-2.741,.055,4.167,.114,lamp)
    }
    const z=-2.881;
    m.box(0,3.356,z,4.219,1.739,.473,black);
    m.box(0,4.388,z,4.608,.369,.538,0x125476);sign(m,'MERIDIAN',0,4.388,z+.291,.057,ice);
    m.box(0,2.464,z,4.526,.123,.573,gold);
    for(let j=0;j<7;j++)m.box(0,2.686+j*.208,z+.244,3.991,.013,.012,slate);
    commode(m,0,-.935,3.922,1.217,1.474,0x82503e);
    m.box(0,.673,-.25,3.286,.621,.057,0x164164);
    sign(m,'EXCHANGE',0,.672,-.201,.074,lamp);
    m.cyl(0,1.278,-.938,.587,.14,black,20);
    m.cyl(0,1.437,-.938,.481,.236,gold,16,.256);
    m.cyl(0,1.739,-.938,.193,.436,gold,12,.112);
    m.cyl(0,1.925,-.938,.377,.117,gold,16);
    m.cyl(0,2.046,-.938,.226,.224,gold,14,.134);
    book(m,1.317,1.302,-.664,.788,.163,.592,0x314265);
    m.at(1.421,1.441,-.639,1.28,1,()=>book(m,0,0,0,.602,.121,.496,0x127286,'GWWC 10%'));
    book(m,-1.226,1.282,-.687,.794,.119,.614,walnut);
    m.box(-1.216,1.353,-.68,.736,.01,.549,pale);
    m.at(-1.196,1.382,-.736,-.514,1,()=>m.cyl(0,0,0,.022,.417,slate,6),pi/2);
    solid(0,-1.647,4.516,2.99)
 }
 function modelTable(m,s,solid){
    const z=-.637;
    commode(m,0,z,5.687,.559,6.824,slate);
    Sky.maquette.model(m,s,sign);
    solid(0,z,5.739,6.972);
    m.box(0,3.89,-5.871,6.13,.723,.241,black);sign(m,'MERIDIAN BAY',0,3.89,-5.74,.094,ice);
    for(let i of [-1,1]){
       bench(m,i*5.083,-.216,3.186,-i*half,cyan);
       solid(i*5.083,-.216,1.092,3.22)
    }
 }
 function modern(m,s,id,solid){
    if(id===4)station(m,solid);
    if(id===6)exchange(m,solid);
    if(id===10)modelTable(m,s,solid);
    if(id===12)lounge(m,solid);
    if(id===5){
       for(let j of [-1,1]){
          m.box(j*4.283,.384,-.441,1.821,.776,7.397,pale);
          m.box(j*4.283,.775,-.441,1.704,.042,7.24,0x684435);
          m.box(j*4.283,.744,-.441,1.88,.127,7.436,0x2e7c60);
          solid(j*4.283,-.441,1.876,7.489);
          for(let i=-3;i<=2;i++){
             const x=j*(4.427+.256*cos(i*1.696)),z=i*1.161;
             m.at(x,.756,z,0,1,()=>plant(m,0,0,.987+.156*cos(i+1),0xad5930));
             for(let k=0;k<4;k++)m.ball(j*3.795,.952,z-.46+.258*k,.17,.175,.18,[0xf47662,0xf49155,0xe2e842,0xce588c][(k+i+4)%4],6,3)
          }
       }
       m.cyl(0,.207,-1.797,1.939,.411,0x295d4c,26,2.126);
       m.cyl(0,.499,-1.797,2.218,.197,pale,28);
       m.cyl(0,.602,-1.797,2.033,.034,0x276666,28);
       m.cyl(0,.652,-1.797,1.541,.133,0x38784b,24,1.377);
       solid(0,-1.797,3.678,3.756);
       for(let i=0;i<8;i++){
          const x=1.694*sin(i*pi/4),z=-1.797+1.694*cos(i*pi/4);
          m.cyl(x,.653,z,.269,.048,0x67b035,6)
       }
    }
 }
 function cityLive(m,s,id,r,t,a,u){
    if(id===4){
       Sky.halls.train(m,t,r,stationCoach,sign);
    }else if(id===6){
       const z=-2.569;
       for(let i=0;i<28;i++){
          const x=(i-13.5)*.141,h=.157+.129*cos(i*.68)+.064*sin(t*2.363+i)+.117*(1+i/28)+u*(.165+i*.024);
          const col=i%4===1?flame:r.active?cyan:0x4287b7;
          m.box(x,2.686+h/2,z,.087,h,.072,col);
          m.box(x,2.756+h,z,.036,.142,.043,col)
       }
       const ring=r.count?sin(19*a)*Math.exp(-2*a)*.441:0;
       m.at(0,1.921,-.944,0,1,()=>{
          m.cyl(0,-.332,0,.618,.682,0xec9b22,24,.242);
          m.cyl(0,-.674,0,.708,.121,gold,24,.631);
          m.cyl(0,-.563,0,.585,.043,lamp,24);
          m.cyl(0,-.132,0,.319,.049,pale,24)
       },ring);
       if(a<1&&r.count)for(let j of [-1,1])m.ring(0,1.714,-.93,.823+.712*a,.026,.039,lamp,12,j*half-.523,j*half+.523)
    }else if(id===10){
       Sky.maquette.live(m,s,r,t,u);
       if(u<.01){
          const n=s.lastSite>=0?s.lastSite:17,p=Sky.rules.spots[n];
          const x=p.x*.094,z=p.z*.094-.637,y=1.976+sin(t)*.113;
          m.tube([x,y-.144,z],[x,y+.042,z],.002,.087,lamp,6)
       }
    }else if(id===12){
       const f=!r.duet&&r.count&&a<1.63?Math.floor(a/.117):-1;
       const note=r.note>=0&&t-r.noteAt<.374?r.note:-1;
       m.at(0,0,-.782,-.217,1,()=>{
          for(let i=0;i<35;i++){
             const x=(i-17)*.098;
             const pressed=r.duet&&(i===r.high||i===r.low)||note===i*2||f>=0&&(i===7+((f*2)%17)||i===12+(f*3)%20);
             m.box(x,pressed?1.068:1.105,.608,.091,.085,.479,pressed?lamp:ivory);
             const sharp=note===i*2+1;
             if(![2,6].includes(i%7))m.box(x+.049,sharp?1.139:1.171,.545,.054,.071,.261,sharp?gold:black)
          }
          if(r.duet&&r.score){
             // The four notes on the page are exactly the player's call.
             m.at(.096,1.601,.295,0,1,()=>{
                m.at(0,.055,0,-.103,1,()=>{
                   for(let j=0;j<r.score.length;j++){
                      const x=.094+j*.091,y=.287+Number(r.score[j])*.008;
                      const c=r.beat===j?flame:walnut;
                      m.ball(x,y,.051,.016,.01,.004,c,7,3);
                      m.box(x+.014,y+.031,.051,.006,.062,.005,c)
                   }
                })
             },0,-.236)
          }
          if(!r.duet&&r.count&&a<3)for(let j=0;j<12;j++){
             const v=(j*.266+a*.735)%1;
             const x=1.32*sin(j*7+v),y=1.54+1.67*v,z=.512+v*.429;
             m.ball(x,y,z,.059,.04,.023,lamp,6,3);
             m.box(x+.042,y+.076,z,.013,.157,.015,lamp)
          }
       })
    }else if(id===5){
       m.at(0,.697,-1.797,0,1,()=>{
          blossom(m,0,0,0xe24e89,1.791,u,t*.112);
          for(let i=0;i<7;i++)blossom(m,1.157*sin(i*tau/7),1.157*cos(i*tau/7),i%2?0xff9737:0xfc829d,.658+.241*cos(i),u,t*.096+i)
       });
       for(let i=0;i<8;i++){
          const x=sin(t*.584+i*1.715)*1.989,y=2.436+.327*sin(t+i)+.135*i,z=-1.717+cos(t*.648+i*1.185)*1.517;
          for(let j of [-1,1])m.poly([[x,y,z],[x+j*.111,y+.118*cos(t*16+i),z+.09],[x+j*.145,y+.035,z-.081]],i%2?lamp:0x5ef6fc)
       }
    }
 }
 return {scene,dynamic}
})();
