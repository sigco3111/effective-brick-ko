'use strict';
// Garden scale is in city units. Fine trim, plants, hedge leaves and the
// outdoor stage are built only when a street camera can actually see them.
Sky.parklife=(()=>{
 const {sin,cos,tau,tint,shine,rng}=Sky.mesh,{tile,line,leaf,clamp}=Sky.world,R=Sky.rules;
 const cream=0xf8edcf,teal=0x137b7d,navy=0x214263,iron=0x2e5361,plum=0xab445a;
 const lime=0x92c942,oak=0xba7954,gold=0xf1b242,grass=0x558340;
 const bulbs=shine(0xffda84),white=shine(0xfff4c8),H=tau*.25;
 const marble=[0xd74e51,0xde783a,0xf1af39,0x89c14a,0x21a795,0x2389b5,0x6955a4,0xb25088];
 const pitches=[48,51,53,55,58,60,63,65],start=.352,spacing=.434;
 const hasLyre=(s,n)=>R.openCity(s)&&s.slots[n]===-1&&Sky.utopia.gardens(n)[0]==='The Lyre';
 function patch(m,x,z,w,d=1,col=teal){
    m.at(x,0,z,d===1?0:Math.PI,1,()=>{
       m.box(0,.047,0,w,.073,.116,oak);
       for(let i=-2;i<=2;i++){
          const u=i*w*.172;
          m.block(u,.112,0,.072,.083,.094,i%2?grass:lime,.041,.054);
          m.cyl(u,.17,0,.026,.041,i%2?cream:col,5,.031)
       }
    })
 }
 function bank(m,r,x,z,a){
    m.at(x,0,z,a,1,()=>{
       for(let i=0;i<7;i++){
          const u=(r()-.5)*.328,ht=.054+r()*.161,v=.038+r()*.069;
          m.poly([[u-.014,.018,v],[u+.018,.018,v],[u-.032,ht,v-.031]],i%3===1?0xb1b842:0x709751);
          if(i%3===0){
             m.beam([u,.027,v],[u+.026,.019+ht,v],.004,0x76873a,3);
             m.cyl(u+.026,.039+ht,v,.012,.054,i%2?0x793f24:0x8d4e2e,5)
          }
       }
    })
 }
 function herb(m,r,x,z,h,c){
    for(let i=0;i<3;i++){
       const a=tau*i/3+r()*.299,w=.099+.041*r();
       const tip=[x+sin(a)*w,h+.031+r()*.056,z+cos(a)*w];
       const bot=[x,h-.012,z];
       for(let d of [-1,1])m.poly([bot,[x+(.52*sin(a)+d*.33*cos(a))*w,h+.055,z+(.52*cos(a)-d*.33*sin(a))*w],tip],tint(c,1+d*.138))
    }
 }
 function hedgeLeaves(m,r){
    for(const [x,z,len,a] of Sky.hedge.walls)m.at(x,0,z,a,1,()=>{
       const w=Sky.hedge.D*len;
       for(let k=0;k<len;k++)for(let d of [-1,1]){
          const xx=(k-(len-1)*.5)*Sky.hedge.D;
          for(let i=0;i<20;i++){
             const u=xx+(r()-.5)*.824,y=.131+r()*.117,v=d*.092,dir=i%2?1:-1;
             const col=i%7===1?0x419966:0x2f7650;
             const high=[u+.024*dir,y+.031,v+d*.005],low=[u-.021*dir,y-.012,v+d*.003];
             m.poly([low,[u+.017*dir,y+.002,v+d*.016],high],tint(col,1.04+r()*.23));
             m.poly([low,[u-.011*dir,y+.021,v+d*.013],high],tint(col,.82+r()*.15));
             if(i%8===0)m.poly([[u-.007,y,v+.016*d],[u+.006,y-.004,v+.017*d],[u+.003,y+.008,v+.022*d]],i===0?0xe9aa4a:0xf7e0ca)
          }
          m.box(xx,.104,.097*d,.022,.041,.009,0x72452b);
          m.box(xx,.106,.103*d,.008,.012,.005,0xffce61);
          for(let j=0;j<14;j++){
             const u=xx+(r()-.5)*.812,v=d*(.145+r()*.077);
             m.poly([[u-.014,.019,v],[u+.009,.019,v],[u-.013,.033+r()*.042,v+d*.014]],tint(grass,.77+r()*.48))
          }
       }
    });
    for(let j=0;j<81;j++){
       const [x,z]=Sky.hedge.cell(j);
       const lum=j%2?0xcab185:0xdabe8a;
       for(let d of [-1,1]){
          tile(m,x+.194*d,.023,z,.008,.389,lum);
          tile(m,x,.023,z+.194*d,.39,.009,lum)
       }
    }
 }
 function arcade(m,r,len,h){
    // Portholes, edge drains, rain awnings and small planter rails.
    for(let d of [-1,1]){
       const depth=d*H*2;
       m.at(0,0,0,d<0?depth:0,1,()=>{
          for(let j=-2;j<=2;j++){
             const x=j*len*.186;
             m.box(x,.133,.332,.048,.235,.029,cream);
             m.box(x,.128,.349,.018,.182,.008,teal);
             m.box(x,.233,.376,.044,.014,.105,bulbs)
          }
          m.box(0,.135,.36,.221,.241,.043,navy);
          m.box(0,.141,.382,.176,.211,.009,teal);
          m.box(0,.132,.391,.007,.211,.008,cream);
          m.box(0,.261,.394,.329,.041,.146,0xc56136);
          m.box(0,.257,.472,.27,.021,.009,white);
          for(let side of [-1,1]){
             const x=side*len*.305;
             patch(m,x,.389,.234,side,plum);
             m.box(x,.152,.318,.179,.034,.017,r()<.51?teal:cream)
          }
          for(let y=.342;y<h-.052;y+=.357){
             for(let j=-2;j<=2;j++){
                const x=(j+.38)*len*.185;
                m.box(x,y,.311,len*.118,.09,.012,j===1||j===-2?0x71b3c6:0x49869a);
                m.box(x,y+.064,.335,len*.121,.015,.046,cream)
             }
          }
       })
    }
 }
 function keyboard(m){
    // Eight inlaid paving stones in the aisle. Each is playable on foot.
    for(let i=0;i<8;i++){
       const z=start+(7-i)*spacing,w=.347+Math.min(1,(z-.23)/1.234)*.014;
       const width=Math.min(w,.171+z*.117);
       m.box(0,.029,z,width,.032,.359,navy);
       tile(m,0,.046,z,width-.016,.322,marble[i]);
       tile(m,0,.047,z,width-.043,.263,cream);
       for(let j=0;j<=i;j++)tile(m,(j-i*.5)*.022,.048,z,.011,.077,0xaa7738)
    }
 }
 function detail(m,r,n,kind){
    if(kind===6){hedgeLeaves(m,r);return}
    if(kind===0){
       for(let i=0;i<43;i++){
          const a=tau*i/43,k=1+.142*cos(3*a)+.081*sin(a*5)+.043*sin(2*a);
          const x=3.119*k*cos(a)-.31,z=2.561*k*sin(a)+.09;
          if(Math.abs(x-(z>0?.97:-1.44))>.514)bank(m,r,x,z,-a);
       }
       for(let i=0;i<97;i++){
          const x=(r()-.5)*4.58,z=(r()-.5)*2.863;
          tile(m,x,.031+i*.000009,z,.022+r()*.114,.014+r()*.015,i%5?0x378e9f:0x76babe)
       }
    }else if(kind===1){
       for(let i=0;i<20;i++){
          const x=-1.679+i*.177;
          m.box(x,.041,-1.341,.172,.031,1.069,i%2?0xb57343:0xbf8858);
          const z=-.669,h=.47+.661*(.5+.5*sin(i*1.037));
          m.cyl(x,h*.5+.017,-1.51,.034,h,0xc4ccbb,5);
          m.cyl(x,h+.014,-1.51,.038,.028,bulbs,5);
          m.box(x,.08,z,.032,.067,.046,bulbs)
       }
       for(let d of [-1,1]){
          patch(m,d*.831,-.568,.772,1,0xe36970);
          m.box(d*1.208,.594,-.527,.018,1.177,.034,iron);
          for(let i=0;i<5;i++)m.box(d*1.208,.862+i*.066,-.482,.115,.031,.047,shine(marble[(i+2)%8]))
       }
       for(let j=0;j<20;j++){
          const x=.311+Math.floor(j/5)*.248,z=.844+(j%5)*.451;
          for(let d of [-1,1])tile(m,x*d,.022,z,.015,.203,0xa69468)
       }
    }else if(kind===2){
       for(let dir=0;dir<4;dir++)m.at(0,0,0,dir*H,1,()=>{
          for(let i=-4;i<=4;i++)if(i)patch(m,i*.769,3.004,.374,1,i%2?plum:0xefc63b)
       })
    }else if(kind===4){
       for(let j=0;j<32;j++){
          const a=j*tau/32;
          m.at(sin(a)*2.368,.043,cos(a)*2.368,a,1,()=>{
             tile(m,0,0,0,.018,j%4===0?.299:.145,j%4?0xb89151:gold);
             if(j%4===0)m.cyl(0,.042,0,.033,.082,bulbs,5)
          })
       }
       for(let d of [-1,1])patch(m,d*.432,3.18,.403,1,plum)
    }else if(kind===5){
       for(let dir=0;dir<4;dir++)m.at(0,0,0,dir*H,1,()=>{
          for(let j=0;j<4;j++){
             const x=.682+j*.732;
             for(let i=0;i<5;i++){
                const z=.676+i*.422;
                for(let k=-1;k<=1;k++)herb(m,r,x+.083*k,z,.274,j===1?0x93b44a:0x579e41)
             }
             m.box(x,.197,.346,.041,.298,.028,oak);
             m.box(x,.307,.316,.193,.091,.029,cream);
             for(let k=0;k<3;k++)tile(m,x+k*.018,.355,.32,.013,.011,grass)
          }
       })
    }
 }
 function seats(p){
    const k=Sky.utopia.gardens(p.n)[0],list=[];
    const point=(x,y,z,yaw,role='',id=-1)=>list.push({x:p.x+x,y,z:p.z+z,yaw,role,id});
    if(k==='The Lyre'){
       for(let j=0;j<12;j++){
          const a=((j%2?1:-1)*(2+(j*3)%8)+.5)*.123,step=(j*19)%5;
          const rad=1.589+.284*step;
          point(rad*sin(a),.187+.092*step,rad*cos(a)-.442,a+Math.PI,'audience')
       }
       for(let i=-1;i<=1;i++)point(i*.377,.058,-1.073-.137*Math.abs(i),-i*.4,'recital',i===0?12:-1)
    }
    if(k==='The Orangery')for(let i of [-1,1])point(.125*i,.024,1.563+.071*i,-i*H);
    if(k==='Solstice Court')for(let i of [-1,1])point(-.782,.033,2.092+.098*i,-.263);
    if(k==='Rain Garden')for(let i of [-1,1])point(.957+i*.139,.055,1.548+i*.049,i*H);
    return list
 }
 function place(g){
    const a=g.trip;if(!a||a.room||a.fly||a.car||a.wheel||a.ride||a.meet||a.map||a.guide)return -1;
    const n=Sky.footpaths.siteAt(a.x,a.z);
    return hasLyre(g.s,n)?n:-1
 }
 function button(n,x,z){
    const p=R.spots[n],u=x-p.x,v=z-p.z;
    if(Math.abs(u)>.193||v<.16||v>3.571)return -1;
    const k=clamp(Math.round((v-start)/spacing),0,7);
    return Math.abs(v-start-k*spacing)<.208?7-k:-1
 }
 function sound(g,n,id){
    if(n<0||!pitches[id])return false;
    g.trip.lyre={n,id,at:g.now};
    Sky.game.cue(g,'key'+pitches[id]);return true
 }
 function walk(g){
    const r=g.trip,n=place(g);
    if(n<0){r.stepKey=-1;return}
    const i=button(n,r.x,r.z);
    if(i>=0&&r.stepKey!==i&&(r.lyre?.id!==i||g.now-r.lyre.at>.29))sound(g,n,i);
    r.stepKey=i
 }
 function target(g,eye,d){
    const n=place(g);if(n<0||d[1]>=-.011)return;
    const t=(.046-eye[1])/d[1];if(t<.01||t>4.98)return;
    const j=button(n,eye[0]+d[0]*t,eye[2]+d[2]*t);
    if(j<0)return;
    const p=R.spots[n],edge=Math.abs(eye[0]-p.x);
    if(edge>.224&&eye[2]-p.z>1)return;
    return {title:'Play stone '+(j+1),run:()=>sound(g,n,j)}
 }
 function performance(m,cam){
    const a=cam.lyre;
    if(!a||a.age>1.21)return;
    const p=R.spots[a.n],z=start+(7-a.id)*spacing;
    const x=p.x,y=p.z+z,light=shine(marble[a.id]);
    if(a.age<.432)tile(m,x,.049,y,.192,.235,light);
    const beat=1-Math.min(1,a.age/1.21);
    for(let i=0;i<8;i++){
       const w=(i-3.5)*.269,h=.173+.37*(1+cos(i*1.91+a.age*8))*beat;
       m.box(x+w,h*.5+.114,p.z-1.434,.021,h,.023,i===a.id?bulbs:light)
    }
 }
 return {arcade,detail,seats,keyboard,hasLyre,place,sound,walk,target,performance}
})();
