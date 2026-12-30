'use strict';
// Trim, street-front joinery, stone carving and small shop interiors.
// Layers marked here are baked only when a player comes within a block.
Sky.atelier=(()=>{
 const {Mesh,tau,sin,cos,tint,shine,rng}=Sky.mesh,H=tau/4;
 const limestone=0xf4dfba,chalk=0xfff1d8,steel=0x38536b,iron=0x203149,mortar=0xa08772,bronze=0xc88844,gold=0xf5b752,
    glass=0x386882,mint=shine(0x77ffec),lamp=shine(0xffc06b),coral=0xbe4931,jade=0x0e8b87,night=0x18283b,oak=0x805136;
 const cache=new Map();
 // Tree bark keeps its diffuse colour. Only leaf triangles carry an
 // additional material id in the WebGL upload. The same mesh works on CPU.
 function cover(m,start,evergreen=false){
    if(start<m.data.length)(m.leaves??=[]).push([start,m.data.length,evergreen?2:1])
 }
 function clump(m,x,y,z,w,h,d,c,a,n=5){
    const low=[x-w*.16,y-h,z+d*.08],top=[x+w*.127,y+h,z-d*.174];
    const p=[],q=[];
    for(let j=0;j<n;j++){
       const t=a+j*tau/n,scale=1+.133*sin(t*7.56+a);
       p.push([x+sin(t)*w*scale,y+h*(-.275+.131*sin(t*4.17)),z+cos(t)*d*scale]);
       q.push([x+w*(sin(t+.284)*.806-.05),y+h*(.483+.114*cos(t*3.8)),z+d*(cos(t+.284)*.904+.104)])
    }
    for(let j=0;j<n;j++){
       const k=(j+1)%n;
       m.poly([p[k],p[j],low],tint(c,.748));
       m.poly([p[j],p[k],q[k],q[j]],tint(c,1+.064*sin(a*2+j*5)));
       m.poly([q[j],q[k],top],tint(c,1.086+.044*cos(a+j*5)))
    }
 }
 function leafTips(m,r,x,y,z,h,radius,ever,a,c){
    const start=m.data.length;
    if(ever){
       for(let j=0;j<9;j++){
          const q=j*tau/9+a,dx=h*radius*sin(q),dz=h*radius*cos(q),v=y+h*(.472+j%3*.13);
          const u=(j%3===0?1.15:j%3===1?.975:.716);
          const p=[x+u*dx,v,z+u*dz];
          m.poly([[x+dx*.4-dz*.313,v+h*.162,z+dz*.4+dx*.313],p,[x+dx*.513+dz*.413,v+h*.064,z+dz*.513-dx*.413]],tint(c,.814+r()*.348),[x,y+h*.576,z])
       }
    }else{
       // Two secondary boughs and scattered pairs of dihedral leaf cards.
       for(const j of [-1,1]){
          const q=a+j*.901,dx=sin(q)*radius*h,dz=cos(q)*radius*h;
          const cy=y+h*(.604+.083*j);
          const x1=x+dx*.739,z1=z+dz*.739;
          const w=h*.161;
          clump(m,x1,cy,z1,w,h*.166,w*.947,tint(c,.849+r()*.258),q,4)
       }
       for(let i=0;i<12;i++){
          const q=a+i*2.398,h0=r()*.326,dx=h*radius*sin(q),dz=h*radius*cos(q);
          const x1=x+dx*(.91-h0*.318),z1=z+dz*(.91-h0*.318),v=y+h*(.515+h0);
          const base=[x1,v,z1],tip=[x1+.229*dx,v+h*.067,z1+.229*dz];
          const left=[x1-.133*dz,v+h*.015,z1+.133*dx],right=[x1+.127*dz,v+h*.032,z1-.127*dx];
          m.poly([base,left,tip],tint(c,1.27),[x,y+h*.633,z]);
          m.poly([base,tip,right],tint(c,.853),[x,y+h*.633,z])
       }
    }
    cover(m,start,ever)
 }
 function tree(m,x,y,z,h,c,kind=0,remote=false){
    const a=x*8.173+z*3.417+h*27.137,ever=kind===1;
    const radius=ever?.205:kind===2?.351:.304,dx=sin(a)*h*.033,dz=cos(a)*h*.033;
    const color=ever?tint(c,.826):c;
    const mid=[x+dx,y+h*.544,z+dz];
    if(remote){
       m.poly([[x-h*.041,y,z],[x+h*.041,y,z],[mid[0]+.019*h,mid[1],mid[2]],[mid[0]-.019*h,mid[1],mid[2]]],oak);
       m.poly([[x,y,z-h*.041],[x,y,z+h*.041],[mid[0],mid[1],mid[2]+.019*h],[mid[0],mid[1],mid[2]-.019*h]],0x52402d)
    }else{
       m.tube([x,y,z],mid,h*.043,h*.021,0x624436,4,a,false);
       if(!ever&&h>.356){
          const u=[x+dx*.607,y+h*.332,z+dz*.607];
          m.tube(u,[x+sin(a+.901)*h*.227,y+h*.597,z+cos(a+.901)*h*.227],.017*h,.009*h,oak,3,a,false)
       }
    }
    const start=m.data.length;
    if(ever){
       for(let j=0;j<3;j++){
          const r=h*radius*(1-j*.181);
          const v=y+h*(.273+j*.186);
          const low=[x+dx,v,z+dz],high=[x+dx*1.115,v+h*.362,z+dz*1.11];
          m.tube(low,high,r,0,tint(color,.862+.133*j),5,a+j*.443,false)
       }
    }else clump(m,mid[0],y+h*.704,mid[2],h*radius,h*.296,h*radius*.971,color,a,5);
    cover(m,start,ever);
    if(!remote&&h>=.35)pin(m,leafTips,mid[0],y,mid[2],h,radius,ever,a,color)
 }

 function pin(m,job,...args){
    if(m.parking==null)return;
    (m.atelier??=[]).push({m:m.m,job,args})
 }
 function face(m,x,y,z,w,h,c){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2;
    m.poly([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],c)
 }
 function stroke(m,a,b,z,t,col){
    const k=t*.5/(Math.hypot(b[0]-a[0],b[1]-a[1])||1),x=(b[1]-a[1])*k,y=(a[0]-b[0])*k;
    m.poly([[a[0]+x,a[1]+y,z],[b[0]+x,b[1]+y,z],[b[0]-x,b[1]-y,z],[a[0]-x,a[1]-y,z]],col)
 }
 function disk(m,x,y,z,r,col,n=10){
    m.poly(Array.from({length:n},(_,i)=>[x+cos(i*tau/n)*r,y+sin(i*tau/n)*r,z]),col)
 }
 function lozenge(m,x,y,z,r,h,col){
    m.poly([[x-r,y,z],[x,y-h,z],[x+r,y,z],[x,y+h,z]],col)
 }
 // Hanging sign emblems. Wheat, navigators' star, a steaming bowl, a
 // pair of scales, vinyl record and the one-brick foundation.
 function badge(m,k,c){
    const d=(x,y,r)=>disk(m,x,y,.003,r,c,8),l=(x,y,u,v,t=.086)=>stroke(m,[x,y],[u,v],.003,t,c);
    switch(k){
      case 0:
        l(0,-.639,0,.52);
        for(const s of [-1,1])for(let i=0;i<3;i++)l(0,.18*i-.28,.294*s,.18*i-.043,.15);
        lozenge(m,0,.49,.003,.106,.181,c);break;
      case 1:
        lozenge(m,0,0,.003,.142,.744,c);lozenge(m,0,0,.003,.666,.138,c);d(0,0,.208);
        for(let i=0;i<4;i++)d(i%2?.378:-.378,i<2?.378:-.378,.061);break;
      case 2:
        m.poly([[-.548,-.008,.003],[-.243,-.428,.003],[.243,-.428,.003],[.548,-.008,.003]],c);
        l(-.31,-.527,.31,-.527);for(let i=-1;i<=1;i++)l(i*.237-.064,.176,i*.237+.058,.482);break;
      case 3:
        l(-.53,.239,.53,.239);l(0,-.453,0,.429);l(-.273,-.531,.273,-.531);d(0,.42,.11);
        for(const x of [-.399,.399]){
           l(x,.238,x,-.087,.046);m.poly([[x-.228,-.066,.003],[x,-.302,.003],[x+.228,-.066,.003]],c)
        }break;
      case 4:
        disk(m,0,0,.003,.592,c,16);disk(m,0,0,.018,.479,night,16);
        disk(m,0,0,.034,.183,lamp,10);stroke(m,[-.366,.031],[-.08,.36],.034,.063,c);break;
      default:
        face(m,-.166,.23,.003,.541,.311,c);face(m,.156,-.19,.003,.562,.311,c);l(-.612,-.532,-.187,.588,.063)
    }
 }
 function vines(m,x,y,z,width,fall,r){
    const n=6;
    for(let j=0;j<n;j++){
       const u=x+width*((j+.5)/n-.5),h=fall*(.236+r()*.764),v=(r()-.5)*width*.127;
       m.poly([[u-.021,y,z],[u+v,y-h,z+.019],[u+.027,y,z]],j%2?0x4b8f41:0x314f36);
       lozenge(m,u+v*.6,y-.457*h,z+.016,width*.082,.022,j%3===1?0xa3c745:0x639b38)
    }
 }
 // Hand lettering on a five-row grid. Each uninterrupted stroke is one quad.
 // These signs ride on the street-only detail mesh and need no texture atlas.
 const type={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',
    H:'55755',I:'72227',J:'71152',K:'55655',L:'44447',M:'57755',N:'57555',
    O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55552',
    V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247'
 };
 function letters(m,name,x,y,z,unit,lit){
    let u=x-(name.length*4-1)*unit*.5;
    for(const a of name){
       const glyph=type[a];
       if(glyph)for(let i=0;i<5;i++){
          const row=+glyph[i];
          for(let b=0;b<3;){
             if(!(row&(4>>b))){b++;continue}
             const first=b++;
             while(b<3&&(row&(4>>b)))b++;
             face(m,u+unit*(b+first)*.5,y+(2-i)*unit,z,(b-first)*unit,unit,lit)
          }
       }
       u+=unit*4
    }
 }
 function plaque(m,title,y,z,w,body,lit,h=.068){
    const u=Math.min(w/(title.length*4+3),h/7.74);
    const size=(title.length*4+3)*u;
    face(m,0,y,z,size+.024,h+.012,iron);
    face(m,0,y,z+.002,size+.013,h,body);
    for(const s of [-1,1]){
       face(m,0,y+s*h*.47,z+.003,size+.018,.0045,bronze);
       face(m,s*(size*.5+.001),y,z+.004,.0055,.006,lit)
    }
    letters(m,title,0,y,z+.0045,u,lit)
 }
 const shops=['OATS','LUMEN','NOODLE','PENNY','B SIDE','SUNSET'];
 const offices=['DAYBREAK','NORTH','ORBIT','ATLAS','GATE','MARGIN','BAYES','OPAL','FLUX','OASIS','DAWN','FINCH'];
 function tenant(m,names){
    // Same tenant from both sides of an entrance, independent of paint order.
    return names[Math.abs(Math.round(m.m[9]*71+m.m[11]*27))%names.length]
 }
 // End walls face the cross streets. Keep their plan unchanged: projecting
 // sills and window baskets sit above the sidewalk.
 function endWall(m,r,w,d,floors,old,shop){
    const z=w*.5,shade=old?0x1d5f65:0x226481;
    const plant=rng(Math.round(m.m[9]*717+m.m[11]*121));
    for(const s of [-1,1]){
       face(m,s*d*.449,.115,z+.004,.043,.218,old?0x996244:mortar);
       face(m,s*d*.449,.101*floors+.041,z+.005,.021,.199*floors,old?oak:0xbdb69f)
    }
    for(let k=0;k<floors;k++){
       const y=.198*k+.133;
       for(let i=-1;i<=1;i++){
          const x=d*.27*i;
          face(m,x,y+.052,z+.014,.132,.014,old?oak:limestone);
          face(m,x,y-.053,z+.021,.143,.014,limestone);
          face(m,x,y-.004,z+.006,.006,.093,bronze);
          face(m,x,y+.014,z+.006,.092,.006,bronze);
          for(const s of [-1,1]){
             face(m,x+s*.05,y,z+.005,.008,.102,iron);
             if(k===0&&!old)continue;
             face(m,x+s*.073,y,z+.009,.032,.102,shade);
             for(const h of [-1,1])face(m,x+s*.073,y+h*.035,z+.011,.03,.006,iron)
          }
          if(k===1&&i!==0){
             face(m,x,y-.069,z+.024,.141,.027,0x9b4b2f);
             vines(m,x,y-.053,z+.026,.118,.061,plant);
             for(let j=0;j<3;j++)lozenge(m,x+j*.035-.036,y-.043+plant()*.01,z+.046,.013,.011,j===1?chalk:0xff9f49)
          }
       }
    }
    if(shop&&d>.78){
       const u=d*.14;
       face(m,u,.146,z+.007,.128,.194,iron);
       face(m,u,.146,z+.01,.116,.183,limestone);
       face(m,u,.147,z+.012,.105,.168,0x305381);
       disk(m,u,.173,z+.014,.041,0xff9650,13);
       for(let j=0;j<7;j++){
          const h=[.041,.062,.018,.079,.031,.049,.021][j];
          face(m,u+(j-3)*.013,.107+h*.5,z+.016,.013,h,j%3?0x152942:0x246181)
       }
       letters(m,'LIVE',u,.086,z+.017,.0056,shine(0xffdd75))
    }
 }
 // A glass mantle and flared iron foot finish the simple map lamps.
 function lantern(m,r,x,y,z,classic,future){
    const metal=classic?0x57372c:0x2a4c34;
    m.block(x,y+.019,z,.039,.046,.039,metal,.022,.022);
    if(classic){
       m.block(x,y+.303,z,.021,.022,.021,metal,.066,.058);
       m.block(x,y+.33,z,.043,.039,.043,shine(0xffbc57),.055,.055);
       m.block(x,y+.36,z,.079,.026,.079,metal,.013,.013);
       for(const i of [-1,1])for(const j of [-1,1]){
          m.tube([x+i*.021,y+.313,z+j*.021],[x+i*.028,y+.35,z+j*.028],.004,.004,metal,3,0,false)
       }
    }else{
       m.block(x,y+.31,z,.035,.01,.034,metal,.078,.065);
       m.box(x,y+.324,z,.068,.016,.055,future?mint:lamp);
       m.block(x,y+.336,z,.082,.011,.071,metal,.067,.056)
    }
 }
 function treeWell(m,r,x,z){
    const {tile}=Sky.world;
    tile(m,x,.045,z,.153,.144,0x36504c);
    tile(m,x,.046,z,.132,.121,0x634630);
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
       tile(m,x+s*.051,.047,z+j*.031,.031,.011,0x967957)
    }
 }
 // The Exchange clock hangs from the skybridge, with both dials set to
 // 12:12. Keep the casing and hands in the same cached mesh as the shops.
 function exchangeClock(m){
    // Green enamel and charcoal hands stay opaque under the glass shader.
    const enamel=0x135e4a,ink=0x281f1e,rim=0xed9146,edge=0xffc278,ivory=shine(0xffda91);
    const y=.861;
    // Winged ballast and suspension rods. The short return at each end
    // hides the cut edge when walking directly under the clock.
    for(const s of [-1,1]){
       m.box(s*.378,2.02,0,.013,2.32,.019,enamel);
       m.box(s*.378,1.004,0,.031,.136,.034,rim);
       m.box(s*.378,1.081,0,.032,.011,.038,ivory);
       m.box(s*.4,y+.012,0,.46,.107,.052,enamel);
       m.box(s*.495,y+.062,0,.316,.015,.055,rim);
       for(const side of [-1,1]){
          for(let i=0;i<3;i++){
             const w=.39-.061*i;
             face(m,s*(.204+w/2),y+.033-.031*i,side*.028,w,.012,i===1?ivory:edge)
          }
       }
    }
    m.tube([0,y,-.036],[0,y,.036],.232,.232,ink,40,0,false);
    for(const a of [0,H*2])m.at(0,y,0,a,1,()=>{
       m.tube([0,0,.036],[0,0,.047],.232,.221,rim,40,0,false);
       disk(m,0,0,.047,.221,edge,40);
       disk(m,0,0,.048,.211,enamel,40);
       disk(m,0,0,.05,.188,rim,40);
       disk(m,0,0,.052,.182,ivory,40);
       for(let i=0;i<60;i++){
          const t=tau*i/60,big=i%5===0,base=big?.136:.161;
          stroke(m,[sin(t)*base,cos(t)*base],[sin(t)*.172,cos(t)*.172],.054,big?.013:.0035,i%15?ink:0xb23820)
       }
       // A three-brick maker's mark just above six.
       face(m,0,-.066,.055,.026,.012,coral);
       for(const s of [-1,1])face(m,s*.015,-.081,.055,.026,.012,coral);
       for(const [t,r,w] of [[tau/60,.108,.021],[tau/5,.144,.013]]){
          stroke(m,[-sin(t)*.029,-cos(t)*.029],[sin(t)*r,cos(t)*r],.057,w,ink)
       }
       disk(m,0,0,.059,.02,ink,14);
       disk(m,0,0,.061,.012,shine(0xd73516),12)
    })
 }
 // Shop windows are recessed behind the oak surround. Work at a unit
 // width here so short cottages get the same displays as the long rows.
 function display(m,r,kind,side){
    const paper=shine(0xffdf94),tomato=shine(0xe94d28),coal=0x281e21;
    const back=[0x75362a,0x18334a,0x802b26,0x234b43,0x352a41,0x3d5777][kind];
    face(m,0,0,0,.239,.122,oak);
    face(m,0,0,.001,.219,.111,back);
    face(m,0,-.041,.004,.213,.023,coal);
    face(m,0,-.027,.006,.217,.008,bronze);
    face(m,0,.047,.003,.204,.007,lamp);
    if(kind===0){
       // Bread just out of the oven, with three cuts in each crust.
       for(const x of [-.051,.051]){
          m.poly([[x-.042,-.009,.008],[x-.034,-.022,.008],[x+.034,-.022,.008],[x+.042,-.009,.008],
             [x+.036,.011,.008],[x+.017,.02,.008],[x-.017,.02,.008],[x-.036,.011,.008]],x*side<0?0xe58130:0xfaac42);
          for(let j=-1;j<=1;j++)stroke(m,[x+j*.018-.006,0],[x+j*.018+.003,.017],.01,.006,paper)
       }
    }else if(kind===2){
       for(const x of [-.049,.049]){
          m.poly([[x-.038,.005,.008],[x-.018,-.021,.008],[x+.018,-.021,.008],[x+.038,.005,.008]],paper);
          face(m,x,.002,.01,.071,.006,tomato);
          for(let j of [-1,1])stroke(m,[x+j*.013-.005,.014],[x+j*.013+.005,.034],.009,.005,limestone)
       }
    }else{
       // Keep the three seeded height samples so neighboring shopkeepers,
       // shutters and balconies retain their established variations.
       for(let i=-1;i<=1;i++){
          const x=i*.062,v=r(),h=.029+v*.026;
          const color=[0xff8244,0x85dac0,0xf7bf43,0xdc4d67,0x72c1e9][i+2+side];
          if(kind===1){
             const y=.019-v*.016;
             face(m,x,.028,.007,.004,.039,bronze);
             disk(m,x,y,.009,.024,i?lamp:tomato,8);
             face(m,x,y-.022,.011,.019,.006,coal)
          }else if(kind===3){
             face(m,x,h-.021,.007,.014,.024,bronze);
             face(m,x,h*.5-.022,.009,.036,h,color);
             face(m,x,h*.5-.022,.011,.027,.012,paper)
          }else if(kind===4){
             face(m,x,.005,.007,.055,.055,color);
             disk(m,x,.005,.009,.023,coal,10);
             face(m,x,.005,.011,.012,.012,paper)
          }else{
             face(m,x,.005,.007,.054,.068,limestone);
             face(m,x,.008,.009,.046,.052,color);
             disk(m,x,.016,.011,.012,paper,8);
             m.poly([[x-.023,-.018,.012],[x+.023,-.018,.012],[x+side*.009,.005,.012]],coal)
          }
       }
    }
    face(m,side*.069,-.041,.009,.034,.013,paper)
 }
 function merchant(m,r,w,d,stories,old,shop,canvas){
    const kind=Math.floor(r()*6),z=d*.5+.006,y0=.335;
    const fabric=[0xb44632,0x266588,0x188284,0xd78c2c,0x9880ab,0x96583a][kind];
    // Divided lights and tiny hinged shutters on the second storey.
    for(const s of [-1,1]){
       const x=s*w*.239;
       if(stories>=2){
          face(m,x,y0,z+.022,w*.018,.114,limestone);
          face(m,x,y0+.019,z+.024,w*.19,.008,limestone);
          for(const a of [-1,1]){
             const k=x+a*w*.125;
             face(m,k,y0,z+.019,w*.063,.122,fabric);
             for(let j of [-1,1])face(m,k,y0+.036*j,z+.021,w*.057,.007,iron)
          }
          if(r()>.35){
             m.block(x,.273,z+.038,w*.236,.036,.062,coral,w*.259,.067);
             for(let j=-2;j<=2;j++){
                const u=x+j*w*.044;
                lozenge(m,u,.3,z+.054,.023,.021+r()*.012,j%2?0x428447:0x7db13f);
                if(j%2)lozenge(m,u,.314,z+.062,.013,.011,kind===2?0xfd8797:gold)
             }
          }
       }
       face(m,s*w*.385,.103,z+.015,.018,.197,oak)
    }
    if(!shop)return;
    const width=w*.166;
    // Projecting scallop valance, hung with a medallion and wrought iron tie.
    for(let i=-2;i<=2;i++){
       const x=i*width;
       const c=i%2?chalk:canvas;
       m.poly([[x-width/2,.2,z+.214],[x-width/2,.174,z+.214],[x-width*.356,.161,z+.214],[x,.154,z+.214],[x+width*.356,.161,z+.214],[x+width/2,.174,z+.214],[x+width/2,.2,z+.214]],c)
    }
    for(let j of [-1,1]){
       m.tube([j*.361*w,.116,z+.015],[j*.361*w,.207,z+.209],.006,.006,bronze,4,0,false);
       m.at(j*w*.239,.111,z+.027,0,w,()=>display(m,r,kind,j));
    }
    face(m,0,.095,z+.031,w*.167,.183,oak);
    face(m,0,.137,z+.032,w*.128,.061,glass);
    face(m,0,.137,z+.033,.006,.068,limestone);
    face(m,0,.157,z+.033,w*.126,.006,limestone);
    face(m,0,.038,z+.032,w*.121,.029,0x503326);
    face(m,0,.159,z+.034,w*.113,.011,lamp);
    face(m,w*.057,.075,z+.035,.011,.025,gold);
    // Enamel crest above the canopy, a brass mail slot and two warm lamps.
    for(const s of [-1,1])m.box(s*.054,.279,z+.04,.014,.049,.073,oak);
    plaque(m,shops[kind],.302,z+.079,Math.min(.299,w*.371),kind%2?0x154451:0x73382d,shine(0xffedac),.066);
    face(m,0,.073,z+.036,w*.074,.008,bronze);
    for(const s of [-1,1]){
       face(m,s*.115*w,.123,z+.041,.019,.043,iron);
       face(m,s*.115*w,.124,z+.042,.011,.03,lamp)
    }
    const u=w*(old?.371:-.373);
    m.at(u,.334,z+.116,H,1,()=>{
       face(m,0,.109,0,.265,.012,iron);
       stroke(m,[.106,.162],[-.063,.106],0,.011,iron);
       face(m,-.043,.067,0,.008,.059,iron);
       face(m,.043,.067,0,.008,.059,iron);
       disk(m,0,0,0,.083,bronze,12);
       for(const a of [0,H*2])m.at(0,0,0,a,.069,()=>{
          disk(m,0,0,.001,1,kind%2?jade:iron,12);badge(m,kind,kind%3?chalk:lamp)
       })
    })
 }
 // A pendant-lit teller's counter, a terminal and a palm behind the
 // glass. Narrow shops keep their three compact display bays.
 function reception(m,r,x,z,a,s,lit){
    face(m,x,.138,z,1.738*a,.168,0x173243);
    for(let j=-1;j<=1;j++){
       face(m,x+j*a*.538,.139,z+.002,.522*a,.147,r()>.58?0x43767e:0x235564)
    }
    const desk=x-s*.442*a,pot=x+s*.409*a;
    face(m,desk,.187,z+.003,.004,.049,iron);
    m.poly([[desk-.041,.16,z+.005],[desk+.041,.16,z+.005],[desk+.021,.18,z+.005],[desk-.021,.18,z+.005]],bronze);
    face(m,desk,.159,z+.006,.084,.008,lamp);
    if(s<0){
       face(m,desk,.118,z+.003,.073,.037,night);
       face(m,desk,.119,z+.004,.058,.021,lit)
    }else{
       for(let j=-1;j<=1;j++){
          const h=j===1?.031:.043;
          face(m,desk+j*.023,.105+h*.5,z+.004,.02,h,j<0?coral:j?jade:limestone)
       }
    }
    for(const i of [-1,0,1]){
       const v=pot+.036*i,y=i?.154:.184;
       const u=pot+.025*i;
       m.poly([[pot,.1,z+.006],[u+.013,y-.023,z+.006],[v,y,z+.006],[u-.013,y-.023,z+.006]],i?0x70bc65:0x1b905a)
    }
    face(m,pot,.098,z+.008,.058,.039,0xc7653e);
    face(m,x,.089,z+.01,1.708*a,.026,oak);
    face(m,x,.103,z+.012,1.725*a,.007,limestone);
    face(m,x,.064,z+.01,1.726*a,.009,lit);
    face(m,x,.139,z+.014,.012,.167,iron)
 }
 function lobby(m,r,w,z,h,accent,lit,shop){
    if(w<.364)return;
    const u=Math.min(.147,w*.158),y=Math.min(.19,h*.78);
    const tone=shop?accent:bronze;
    for(let s of [-1,1]){
       face(m,s*u*.496,y*.497,z+.021,u*.84,y*.909,steel);
       face(m,s*u*.496,y*.583,z+.023,u*.791,y*.662,0x28769a);
       face(m,s*u*.136,y*.479,z+.026,.008,.058,tone);
       face(m,s*u*.095,y*.6,z+.026,.006,.604*y,0x81bfd1);
       const x=(u*.5+w*.25)*s;
       if(w<.659)continue;
       const a=(w*.5-u)*.5;
       if(!shop&&w>1.18&&h>.28){reception(m,r,x,z+.02,a,s,lit);continue}
       face(m,x,.106,z+.02,1.738*a,.101,0x213c53);
       for(let j=-1;j<=1;j++){
          const k=x+j*a*.489;
          face(m,k,.09,z+.022,.417*a,.034,r()>.58?lit:0x427c91);
          face(m,k,.122,z+.023,.416*a,.021,tone)
       }
       face(m,x,.069,z+.024,1.738*a,.006,lit);
       face(m,x,.117,z+.026,.011,.134,iron)
    }
    if(shop&&w>.68){
       plaque(m,tenant(m,shops),.193,z+.169,.358,0x143449,shine(0xffedbb),.05)
    }else if(!shop&&w>.809&&h>.28){
       plaque(m,tenant(m,offices),.251,z+.16,.402,0x163149,shine(0xffde85),.068);
       for(const s of [-1,1]){
          const x=s*(u+.071);
          face(m,x,.215,z+.152,.009,.039,bronze);
          face(m,x,.192,z+.154,.026,.012,lit);
          face(m,x,.068,z+.033,.051,.084,steel);
          face(m,x,.082,z+.036,.037,.028,lit);
          face(m,x,.044,z+.037,.031,.008,bronze)
       }
    }
    if(!shop&&w>.847&&h>.275){
       const x=(r()>.5?-1:1)*w*.338;
       disk(m,x,h*.746,z+.019,.057,steel);
       m.at(x,h*.746,z+.021,0,.051,()=>badge(m,r()>.9?5:3,lit))
    }
 }
 function balcony(m,r,w,d,floors,code){
    // Screen walls, deep side returns and coloured planter trays turn a flat
    // south face into usable loggias. Leave the original curtain wall visible.
    if(w<1.11||!floors)return;
    const sign=code===1||code===2?-1:1;
    const n=Math.min(7,floors);
    const length=Math.min(.672,w*.419);
    for(let i=0;i<n;i++){
       const y=.282+i*.185,x=w*.223*sign,z=d*.5+.069;
       if((code===1||code===2)&&i%2===0){
          if(i>0)vines(m,x,y+.063,z+.112,length*.687,.118,r);
          continue
       }
       if(i%3===1&&code!==2)continue;
       m.box(x,y+.003,z,length,.031,.128,i%4?chalk:coral);
       for(let s of [-1,1]){
          face(m,x+s*.469*length,y+.057,z+.07,.015,.101,steel);
          m.poly([[x+s*.487*length,y,z+.069],[x+s*.487*length,y+.106,z+.069],[x+s*.487*length,y+.106,z-.054],[x+s*.487*length,y,z-.054]],0xb6cbd6)
       }
       face(m,x,y+.032,z+.07,length,.046,0x76a2b4);
       face(m,x,y+.093,z+.073,length,.012,steel);
       const x0=x+length*.184*(i%2?1:-1);
       face(m,x0,y+.081,z+.074,length*.416,.048,code===5?bronze:coral);
       for(let k=-1;k<=1;k++)lozenge(m,x0+k*length*.131,y+.119,z+.074,.061,.042,r()>.51?0x538644:0x7db24d);
       if(i%3===0)vines(m,x0,y+.092,z+.077,length*.38,.152,r)
    }
 }
 function nearby(part){
    const key='craft/'+part.key;
    if(!part.studios?.length)return null;
    if(cache.has(key))return cache.get(key);
    const m=new Mesh(),r=rng(1171+part.n*199+part.id*69);
    for(const p of part.studios){m.m=p.m;p.job(m,r,...p.args)}
    const val={key,n:-83,x:part.x,z:part.z,leaves:m.leaves,data:m.finish(),fx:[]};
    if(cache.size>=26)cache.delete(cache.keys().next().value);
    cache.set(key,val);return val
 }
 // Castle gatehouses are stone load-bearing arches with alternating
 // voussoirs, an inner iron grille and narrow guard windows on the flanks.
 function gate(m,roof,lit){
    const z=4.269,slate=0x47596a;
    for(const s of [-1,1]){
       const x=s*.752;
       m.block(x,.099,3.963,.624,.198,.654,0xb09a83,.564,.608);
       m.box(x,.661,3.963,.589,.051,.612,limestone);
       m.box(x,1.14,3.963,.624,.043,.641,mortar);
       m.box(x,1.204,3.963,.654,.063,.678,limestone);
       // Slate dormer slits and a finial on each steep roof.
       for(let i=0;i<3;i++)m.block(x,1.267+.164*i,3.963,.671-.182*i,.028,.683-.182*i,slate,.636-.182*i,.648-.182*i);
       m.cyl(x,1.862,3.963,.018,.137,bronze,5,.009);
       m.cyl(x,1.943,3.963,.032,.047,lamp,6,.011);
       for(let i=0;i<6;i++){
          const y=.223+i*.14;
          for(const j of [-1,1]){
             const w=(i+j)%2?.074:.112;
             face(m,x+j*(.29-w*.5),y,z,w,.114,i%3?0xd4bb96:0xb49a7b)
          }
          if(i%2===1)face(m,x,y+.062,z-.006,.54,.005,0xc7a87f)
       }
       for(const j of [-1,1]){
          face(m,x+j*.071,.826,z+.008,.028,.199,limestone);
          stroke(m,[x+j*.077,.92],[x,1.012],z+.01,.03,limestone);
          face(m,x+j*.131,.431,z+.009,.019,.147,slate)
       }
       face(m,x,.732,z+.012,.21,.032,mortar);
       face(m,x,.829,z+.013,.011,.168,gold);
       face(m,x,.854,z+.014,.093,.011,gold);
       face(m,x,.586,z+.002,.247,.072,roof);
       lozenge(m,x,.573,z+.009,.108,.105,roof);
       lozenge(m,x,.582,z+.012,.054,.067,lit?mint:gold);
       // Bracketed lanterns at the portal are above all pedestrian paths.
       m.box(x,.372,z+.07,.017,.018,.157,iron);
       m.block(x,.306,z+.116,.054,.128,.054,lamp,.082,.084);
       m.block(x,.385,z+.116,.102,.056,.104,iron,.02,.022);
       m.block(x,.233,z+.116,.023,.028,.023,iron,.076,.074);
       for(let j=0;j<3;j++){
          const u=(1.359+.856*j)*s;
          m.block(u,.329,4.109,.123,.658,.141,0xcbb38e,.099,.084);
          face(m,u,.729,4.144,.111,.027,limestone)
       }
    }
    for(const a of [0,H*2])m.at(0,0,3.96,a,1,()=>{
       const v=.207;
       // Arc crown, eight carved wedge stones and a keystone.
       for(let i=0;i<10;i++){
          const pos=(t,r)=>[r*sin(t),.592+r*cos(t),v];
          const low=(i/10-.5)*2.974,hi=low+.285;
          m.poly([pos(low,.433),pos(low,.49),pos(hi,.49),pos(hi,.433)],i%2?limestone:0xc4a985);
          if(i===0||i===9)continue;
          m.poly([pos(low,.431),pos(hi,.431),[...pos(hi,.431).slice(0,2),.112],[...pos(low,.431).slice(0,2),.112]],mortar,[0,1.096,0])
       }
       for(let i=-3;i<=3;i++){
          const h=.227-Math.abs(i)*.018;
          face(m,i*.084,1.022-h*.5,.096,.021,h,iron);
          lozenge(m,i*.084,1.024-h,.099,.025,.046,iron);
          face(m,.134*i,1.244,v,.089,.089,limestone)
       }
       face(m,0,.901,.098,.618,.023,iron);
       m.block(0,1.02,v+.015,.118,.179,.054,chalk,.169,.067);
       lozenge(m,0,1.027,v+.044,.042,.055,bronze)
    })
 }
 function guild(m,w,d,h){
    const n=Math.max(2,Math.floor(w/.721));
    for(let r=0;r<4;r++)m.at(0,0,0,r*H,1,()=>{
       const a=r%2?d:w,z=(r%2?w:d)*.5+.026;
       const count=Math.floor(a/.296),v=a/count;
       face(m,0,.261*h,z,a,.026,0x87402e);
       face(m,0,.974*h,z,a+.041,.059,bronze);
       face(m,0,.951*h,z+.004,a+.056,.021,iron);
       for(let j=0;j<count;j++){
          const x=(j-(count-1)/2)*v;
          face(m,x,h*.67,z,v*.581,.017,0x713925);
          face(m,x,h*.34,z,.78*v,.024,limestone);
          if(j%2)continue;
          for(let side of [-1,1])stroke(m,[x+side*.352*v,h*.699],[x,h*.808],z,.025,0xf2bf86);
          m.block(x,.228*h,z,.068,.411*h,.128,0x8c482a,.041,.051)
       }
       if(r%2===0){
          for(let i=0;i<n;i++){
             const l=(i/n-.5)*w,r=l+w/n;
             for(let k=1;k<5;k++){
                const x=l+(r-l)*k/5;
                face(m,x,h+k*.027,z,.014,k*.054,limestone)
             }
          }
          for(let sign of [-1,1]){
             const x=.443*sign;
             m.tube([x,.087,0],[x,.087,z+.101],.036,.036,steel,7,0,false);
             m.tube([x,.086,z+.101],[x,.793*h,z+.101],.038,.036,bronze,8,0,false);
             for(let k=0;k<3;k++)m.cyl(x,.14+.252*h*k,z+.101,.044,.032,steel,6);
             m.tube([x,.79*h,z+.101],[x,.854*h,z-.023],.036,.029,bronze,6,0,false)
          }
       }
    });
    // Glazed saw-tooth lanterns.
    for(let j=0;j<n;j++){
       const x=((j+1)/n-.5)*w+.004;
       for(let k=-3;k<=3;k++){
          const z=d*k*.137;
          m.poly([[x,h+.021,z-.054*d],[x,h+.259,z-.054*d],[x,h+.259,z+.054*d],[x,h+.021,z+.054*d]],k%3===0?lamp:0x3c7b99,[0,h,z])
       }
    }
 }
 function market(m,future){
    for(let q=0;q<4;q++)m.at(0,0,0,q*H,1,()=>{
       const z=1.334;
       for(let j=-2;j<=2;j++){
          const x=j*.47;
          // Ring of star-cut jewel lights beneath the onion dome.
          for(const s of [-1,1]){
             stroke(m,[x+s*.153,.827],[x,.957],z,.027,bronze);
             stroke(m,[x+s*.168,.782],[x,.93],z+.003,.009,limestone);
             face(m,x+s*.103,.58,z,.01,.311,mortar)
          }
          lozenge(m,x,.767,z+.008,.077,.079,lamp);
          lozenge(m,x,.767,z+.009,.05,.053,jade);
          lozenge(m,x,.767,z+.01,.032,.032,future?mint:chalk);
          const u=x+.211;
          m.cyl(u,.614,z,.029,.531,0xeaba7b,6);
          m.cyl(u,.91,z,.067,.074,limestone,6,.084)
       }
       m.box(0,1.051,1.33,2.675,.044,.096,bronze);
       m.box(0,1.231,1.405,2.741,.031,.054,jade);
       for(let i=-6;i<=6;i++){
          const x=i*.18;lozenge(m,x,1.18,1.412,.054,.041,i%2?bronze:jade)
       }
    });
    m.orbit(1.124,j=>{
       for(const a of [-1,1])face(m,a*.097,1.397,0,.019,.235,limestone);
       lozenge(m,0,1.39,.001,.052,.083,j%2?lamp:0x5ecbe5)
    },16)
 }
 function needle(m,r0,h,width,sign,future){
    const u=future?mint:gold;
    for(let j of [-1,1]){
       const x=sign*(width*.5-.068),z=j*(r0-.055);
       m.block(x,h+.16,z,.154,.352,.146,steel,.09,.083);
       m.cyl(x,h+.487,z,.038,.303,limestone,5,.011);
       m.cyl(x,h+.638,z,.023,.047,lamp,6,.009);
       // Stepped setbacks follow the twin silver sails.
       const X=sign*width*.386;
       const Z=r0+.074;
       m.at(0,0,0,j>0?0:2*H,1,()=>{
          for(let i=0;i<3;i++){
             const p=X*j-sign*j*i*.084;
             const y=h-.141-.112*i,b=h-1.291-i*.216;
             m.block(p,(y+b)*.5,Z,.068,y-b,.083,0x326083,.057,.067);
             face(m,p,(y+b)*.5,Z+.042,.016,y-b,i===1?u:chalk)
          }
          for(let i=0;i<3;i++){
             const f=i/3,b=width*.85;
             stroke(m,[-X*j,b+f*1.371],[-X*j+.348*j*sign,b+f*1.371+.433],Z,.029,u);
             stroke(m,[-X*j+.348*j*sign,b+f*1.371],[-X*j,b+f*1.371+.433],Z,.018,steel)
          }
       })
    }
 }
 function sails(m,w,d,y,sign,b){
    const code=b.m.parking??12,side=d*.5+.037;
    needle(m,d*.5,y+.546,w,sign,b.future);
    for(let q=0;q<2;q++)m.at(0,0,0,q*2*H,1,()=>{
       const sense=sign*(q?-1:1),x=sense*w*.231;
       const glow=b.future?mint:lamp;
       for(const j of [0,1,2]){
          const h=.73+.986*j;
          if(h>y-1.3)break;
          stroke(m,[x,h],[x-.476*w*sense,h+.995],side+.016,.047,q?steel:chalk);
          stroke(m,[x-.476*w*sense,h],[x,h+.995],side+.017,.035,0x5b9dc2);
          face(m,0,h,side+.019,.548*w,.025,j?steel:glow)
       }
       if(code%3!==1)for(let i=-1;i<=1;i++){
          const h=y-.834-i*.157;
          face(m,i*.227,y-.172,side+.006,.119,.203,steel);
          stroke(m,[i*.227-.113,h],[i*.227+.113,h-.149],side+.011,.024,glow)
       }
    });
    if((code+(sign<0?1:0))%3===0){
       const h=y+.443;
       m.cyl(0,h,0,.292,.289,glass,10,.245);
       m.cyl(0,h+.178,0,.303,.086,limestone,10,.216);
       m.cyl(0,h+.379,0,.104,.453,steel,7,.04);
       m.cyl(0,h+.805,0,.046,.632,bronze,6,.002);
       m.cyl(0,h+1.13,0,.029,.061,lamp,5,.014)
    }
 }
 function civic(m,y,future){
    // Patinated lantern finials on the four major setbacks.
    for(let i of [-1,1])for(let k of [-1,1]){
       for(const [x,h,z,s] of [[1.155,1.834,1.032,1],[.94,2.602,.856,.851],[.795,5.229,.692,.718],[.593,6.108,.517,.615]]){
          m.at(i*x,h,k*z,0,s,()=>{
             m.block(0,.105,0,.191,.229,.192,limestone,.114,.112);
             m.cyl(0,.253,0,.083,.073,bronze,6,.057);
             m.cyl(0,.37,0,.061,.165,future?mint:lamp,6,.049);
             m.cyl(0,.575,0,.087,.254,0x248482,6,.003)
          })
       }
    }
    for(let j=0;j<4;j++)m.at(0,0,0,j*H,1,()=>{
       const z=(j%2?1.261:1.135)+.034;
       // Clock with the four cardinal marks and inlaid brass hands.
       disk(m,0,1.202,z,.32,steel,16);disk(m,0,1.202,z+.005,.299,gold,16);
       disk(m,0,1.202,z+.011,.258,limestone,16);
       for(let i=0;i<12;i++){
          const a=i*tau/12;
          stroke(m,[sin(a)*.237,1.202+cos(a)*.237],[sin(a)*(i%3?.21:.174),1.202+cos(a)*(i%3?.21:.174)],z+.019,.021,steel)
       }
       stroke(m,[0,1.202],[.132,1.33],z+.026,.023,oak);
       stroke(m,[0,1.202],[-.122,1.274],z+.026,.032,steel);
       disk(m,0,1.202,z+.031,.017,coral,6);
       for(const s of [-1,1]){
          const x=s*.343;
          face(m,x,1.195,z,.025,.836,bronze);
          lozenge(m,x,1.607,z+.004,.049,.07,lamp);
          const d=j%2?.909:.784;
          m.block(.591*s,5.158,d,.104,.479,.087,bronze,.038,.049);
          face(m,.59*s,4.744,d+.031,.022,.665,future?mint:gold)
       }
       lozenge(m,0,1.612,z+.027,.091,.096,steel);
       lozenge(m,0,1.616,z+.032,.041,.041,gold)
    })
 }
 function terrace(m,x,z,w,d,y,k){
    // Railings return around the corner. Cedar shades at generous intervals.
    const v=x+w*.5-.019,l=z+d*.5-.203;
    for(let i=0;i<2;i++){
       m.poly([[v,y+.04+i*.078,l],[v,y+.04+i*.078,z-d*.49],[v,y+.06+i*.078,z-d*.49],[v,y+.06+i*.078,l]],i?limestone:steel)
    }
    for(let i=-2;i<=2;i++)face(m,v,y+.079,z+i*d*.194,.025,.149,steel);
    if(k%2)return;
    m.at(v-.117,y,l-.229,H,1,()=>{
       for(const a of [-1,1])m.box(.283*a,.164,0,.026,.348,.036,oak);
       for(let i=-3;i<=3;i++)m.box(i*.078,.345,.037,.051,.034,.276,i%2?bronze:chalk);
       face(m,0,.329,.129,.621,.039,steel)
    })
 }
 function bank(m){
    // The river bank. Blue pennants and fan-shaped keystones on the side
    // elevations are meant to be seen down the length of Finance Row.
    for(const s of [-1,1])m.at(0,0,0,H*s,1,()=>{
       const x=.211*s;
       for(let i=-1;i<=1;i++){
          const a=x+i*.381;
          for(const d of [-1,1]){
             face(m,a+d*.097,.565,1.187,.009,.393,0x4b93ac);
             stroke(m,[a,.736],[a+d*.102,.802],1.191,.012,limestone)
          }
          lozenge(m,a,.885,1.187,.036,.057,0xffedc4);
          face(m,a,.89,1.189,.022,.051,gold)
       }
       for(let v of [-1,1]){
          const a=x+v*.57;
          face(m,a,.767,1.239,.131,.018,bronze);
          face(m,a,.573,1.243,.112,.357,0x0d5361);
          m.poly([[a-.056,.408,1.244],[a,.334,1.244],[a+.056,.408,1.244]],0x0d5361);
          for(let k of [-1,1])face(m,a+.045*k,.574,1.245,.005,.343,gold);
          m.at(a,.584,1.246,0,.069,()=>badge(m,3,shine(0xffcc67)));
          face(m,a,.458,1.247,.06,.008,limestone)
       }
    });
    // Carved Ionic capitals, flutes and two bronze front doors.
    for(let j=0;j<6;j++){
       const x=(j-2.5)*.423;
       m.cyl(x,.206,.765,.095,.047,limestone,10,.08);
       m.cyl(x,.942,.765,.083,.087,0xd3b991,8,.104);
       for(let a of [-1,1]){
          disk(m,x+a*.066,.996,.874,.044,bronze,9);
          disk(m,x+a*.066,.996,.875,.023,limestone,8)
       }
       for(let k=-2;k<=2;k++)face(m,x+k*.021,.579,.839-Math.abs(k)*.008,.009,.603,0xdbc9aa)
    }
    for(let j=-12;j<=12;j++)m.box(j*.096,1.123,.944,.056,.058,.056,limestone);
    for(let i=-5;i<=5;i++){
       if(!i)continue;
       stroke(m,[Math.sign(i)*.173,1.29-.016*Math.abs(i)],[i*.183,1.192],1.004,.023,bronze)
    }
    disk(m,0,1.29,1.01,.115,bronze);
    m.at(0,1.29,1.014,0,.119,()=>badge(m,3,lamp));
    for(let j of [-1,1]){
       face(m,.071*j,.278,.462,.122,.27,0x6b4832);
       face(m,.071*j,.311,.466,.094,.138,0x2f7c8a);
       face(m,.029*j,.236,.474,.014,.075,gold)
    }
 }
 function mill(m){
    // Circular half-timbered gallery. The sail plane stays in front of it.
    m.orbit(.908,(i)=>{
       const x=.207;
       stroke(m,[-x,1.104],[x,1.251],.027,.023,oak);
       stroke(m,[-x,1.25],[x,1.104],.028,.023,oak);
       face(m,0,1.097,.034,.485,.022,bronze);
       face(m,0,1.273,.031,.489,.029,oak);
       if(i%3!==0)face(m,0,.847,-.084,.192,.024,limestone);
       if(i%2===0)face(m,0,1.32,.031,.027,.092,gold)
    },12,H/6);
    for(let j=0;j<4;j++){
       const y=2.917+.091*j,r=.572-.091*j;
       m.cyl(0,y,0,r,.029,0xa53729,14,r-.017)
    }
    m.ring(0,2.332,.679,.276,.054,.049,bronze,14);
    for(let i=0;i<8;i++){
       const a=i*tau/8;
       stroke(m,[sin(a)*.142,2.332+cos(a)*.142],[sin(a)*.267,2.332+cos(a)*.267],.661,.031,steel)
    }
 }
 return {pin,nearby,tree,lantern,treeWell,exchangeClock,merchant,endWall,balcony,lobby,market,gate,guild,mill,bank,sails,civic,terrace}
})();
