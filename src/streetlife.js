'use strict';
// Street furniture for street-level views.
// Keep the footways clear for the routes in dots.js.
Sky.streetlife=(()=>{
 const {Mesh,rng,tau,sin,cos,tint,shine}=Sky.mesh;
 const {spots,cards,openCity}=Sky.rules;
 const {tile}=Sky.world;
 const quarter=tau*.25,half=tau*.5,stone=0xb4babc,navy=0x12344c,white=0xf8f3de;
 const black=0x2b3942,oak=0xb57444,porcelain=0xe8eee9,curb=.043;
 const lit=shine(0xf7ffe9),mint=shine(0x6bfff1),gold=shine(0xffc868);
 const districts=new Map();
 const fills=[0xb93f2f,0xd38727,0x19937d,0x3157a3,0xe84831,0x319857,0x167bb8,0x139da7,0x4268bf,0x804fbc,0x1b8f97,0xc25236,0x3b866c,0xe25241];
 const glyphs={
    A:[6,9,9,15,9,9],B:[14,9,14,9,9,14],C:[7,8,8,8,8,7],D:[14,9,9,9,9,14],E:[15,8,14,8,8,15],
    1:[2,6,2,2,2,7],2:[14,1,1,6,8,15],3:[14,1,6,1,1,14],4:[2,6,10,10,15,2],5:[15,8,14,1,1,14],6:[7,8,14,9,9,6]
 };
 function panel(m,x,y,z,w,h,c){
   const a=w/2,b=h/2;
   m.poly([[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],c)
 }
 function code(m,site,x,y,z,unit,col){
   // Coalesce contiguous pixels into strips. This is the actual map address.
   for(let i=0;i<2;i++){
      const rows=glyphs[site.name[i]];
      for(let c=0;c<4;c++){
         const mask=8>>c;
         for(let j=0;j<6;){
           if(!(rows[j]&mask)){j++;continue}
           let q=j+1;
           while(q<6&&rows[q]&mask)q++;
           panel(m,x+(i*5.3+c-4.15)*unit,y+(3-(j+q)/2)*unit,z,unit*1.018,unit*(q-j),col);j=q
         }
      }
   }
 }
 function sign(m,p,era,color,ut){
   const wood=era===0,trim=wood?0x643c2a:era===2?0xa6cbd7:black;
   const light=ut||era===2?mint:wood?gold:lit;
   m.block(0,.094,0,.017,.188,.017,trim,.011,.011);
   m.box(0,.016,0,.029,.032,.029,trim);
   m.box(0,.152,0,.145,.085,.018,wood?0x4a3226:navy);
   m.box(0,.184,0,.147,.018,.019,color);
   m.box(0,.199,0,.153,.008,.037,trim);
   if(wood)m.block(0,.21,0,.16,.016,.047,oak,.105,.008);
   else m.box(0,.205,0,.143,.005,.024,light);
   for(let k=0;k<2;k++)m.at(0,0,0,k*half,1,()=>{
      panel(m,.051,.143,.01,.022,.054,color);
      code(m,p,-.013,.143,.0105,.0074,light);
      for(let j=0;j<3;j++)panel(m,.051,.133+j*.01,.0106,.011,.004,white);
      panel(m,0,.179,.0105,.136,.003,lit)
   })
 }
 function pennant(m,era,color,ut){
   const trim=era===0?0x724c34:era===1?black:stone;
   const light=ut||era===2?mint:gold;
   m.block(0,.144,0,.013,.288,.013,trim,.009,.009);
   m.box(0,.018,0,.021,.036,.021,trim);
   m.box(.036,.261,0,.106,.009,.009,trim);
   m.box(0,.278,0,.031,.027,.031,light);
   m.block(0,.298,0,.048,.015,.048,trim,.015,.015);
   m.box(.046,.203,0,.062,.108,.004,color);
   m.poly([[.015,.149,0],[.046,.122,0],[.077,.149,0]],color);
   for(let j of [-1,1]){
      let z=j*.003;
      panel(m,.046,.248,z,.059,.005,white);
      panel(m,.046,.156,z,.059,.005,white);
      if(era===0){
         m.poly([[.023,.215,z],[.025,.187,z],[.046,.172,z],[.067,.187,z],[.069,.215,z]],gold);
         for(let i=0;i<3;i++)panel(m,.028+.018*i,.218,z,.009,.012,gold)
      }else if(era===1){
         for(let i=0;i<3;i++)panel(m,.029+.017*i,.18+[.017,.027,.021][i],z,.011,[.034,.054,.042][i],lit)
      }else{
         m.poly([[.046,.172,z],[.021,.201,z],[.046,.23,z],[.071,.201,z]],mint);
         m.poly([[.046,.187,z*1.2],[.033,.201,z*1.2],[.046,.215,z*1.2],[.059,.201,z*1.2]],navy)
      }
   }
 }
 function shelter(m,color,ut){
   // Bench, line diagram, folded canopy and under-canopy light.
   const trim=ut?porcelain:navy;
   for(const d of [-1,1]){
     m.box(.137*d,.078,-.045,.011,.156,.011,trim);
     m.box(.042*d-.039,.014,-.014,.01,.028,.031,trim)
   }
   m.box(0,.12,-.045,.275,.038,.008,color);
   m.box(-.039,.028,-.014,.144,.008,.037,oak);
   m.box(-.039,.046,-.032,.144,.031,.008,oak);
   m.block(0,.152,0,.317,.015,.126,trim,.301,.106,0,-.005);
   m.box(0,.145,.047,.309,.008,.012,ut?mint:lit);
   m.box(0,.161,0,.298,.006,.094,0x286184);
   for(let i=-3;i<=3;i++)tile(m,.041*i,.1647,0,.003,.089,stone);
   m.box(.09,.079,-.04,.067,.121,.011,trim);
   panel(m,.09,.079,-.033,.058,.103,porcelain);
   panel(m,.09,.118,-.032,.058,.02,color);
   panel(m,.079,.069,-.032,.005,.059,0xc34329);
   for(let k=0;k<4;k++){
      panel(m,.079,.046+.015*k,-.031,.009,.009,navy);
      panel(m,.099,.046+.015*k,-.031,k%2?.023:.017,.004,navy)
   }
 }
 function stall(m,color){
   // Striped canvas, open front ledge, fruit baskets and a small hanging lantern.
   for(let s of [-1,1])m.box(s*.13,.078,-.016,.009,.156,.009,0x76432c);
   m.box(0,.027,0,.248,.054,.089,oak);
   m.box(0,.056,.009,.272,.008,.102,0xe1b277);
   for(let j=0;j<9;j++){
      const x=(j-4)*.035,cloth=j%2?white:color;
      m.poly([[x-.0175,.139,.07],[x+.0175,.139,.07],[x+.0175,.168,-.026],[x-.0175,.168,-.026]],cloth);
      m.poly([[x-.0175,.168,-.026],[x+.0175,.168,-.026],[x+.0175,.143,-.068],[x-.0175,.143,-.068]],cloth);
      panel(m,x,.132,.07,.035,.014,cloth);
      m.poly([[x-.0175,.125,.07],[x,.117,.07],[x+.0175,.125,.07]],cloth)
   }
   m.box(0,.161,-.026,.312,.009,.009,0x77462c);
   for(let j=-1;j<=1;j++){
      const x=.081*j;
      m.block(x,.068,.019,.061,.016,.048,0x895436,.071,.055);
      m.block(x,.079,.019,.065,.014,.048,[0xf19e26,0xdd4424,0x76b939][j+1],.048,.027)
   }
   m.box(.128,.114,.004,.019,.027,.023,gold)
 }
 function gateway(m,color,era,ut,id){
    // A street celebration in the old quarter. At transport and lab
    // entrances, the same clear span carries an illuminated route marker.
    const wood=era===0,light=ut||era===2?mint:gold;
    const width=.498;
    for(const j of [-1,1]){
       m.block(j*width,.181,0,.019,.362,.019,wood?0x835336:navy,.012,.012);
       m.box(j*width,.359,0,.029,.024,.029,light)
    }
    if(wood||id===13){
       const flags=[color,0xf5b341,0xfff3d2,0x26958f,0xe65838];
       const arc=u=>.291+.055*u*u;
       for(let i=-5;i<5;i++){
          const u=i*.2,v=u+.2,x=u*width,y=arc(u),z=v*width,h=arc(v);
          m.tube([x,y,0],[z,h,0],.0023,.0023,0x6f5142,3,0,false);
          m.poly([[x+.017,y+.14*(h-y),0],[(x+z)*.5,(y+h)*.5-.063,.01],
                 [z-.017,h+.14*(y-h),0]],flags[(i+5)%5])
       }
    }else{
       for(const j of [-1,1]){
          m.block(j*width,.31,0,.025,.083,.039,porcelain,.057,.044,-j*.086);
          m.box(j*.411,.355,0,.132,.016,.043,color)
       }
       m.box(0,.368,0,.842,.021,.037,porcelain);
       m.box(0,.356,0,.689,.009,.023,light);
       for(let j=-2;j<=2;j++){
          const x=j*.144;
          m.box(x,.329,0,.11,.043,.034,navy);
          for(let s of [-1,1]){
             const y=.018*s;
             m.poly([[x-.036,.341,y],[x,.317,y],[x+.036,.341,y],[x,.332,y]],light)
          }
       }
    }
 }
 function flowerBox(m,era,color,r){
   m.block(0,.022,0,.153,.044,.055,era===0?oak:porcelain,.173,.062);
   m.box(0,.047,0,.171,.016,.063,0x317143);
   for(let j=-2;j<=2;j++){
      const h=.009+r()*.019;
      m.block(j*.031,.053+h/2,0,.039,h,.054,j%2?0x68aa42:0x489346,.024,.028);
      const x=.031*j+.009*(r()-.5);
      m.poly([[x-.014,.052,.004],[x,.063+h,.004],[x+.012,.055,.004]],0x235e34);
      panel(m,x,.065+h,.005,.013,.012,j%2?color:0xffd54e)
   }
 }
 function paving(m,era,ut){
    // Tactile paving, recessed drains, a dashed wayfinding stripe and arrows.
    const accent=ut?mint:era===0?0xae834a:0xeab745;
    for(let i=0;i<4;i++)m.at(0,0,0,i*quarter,1,()=>{
       for(let s of [-1,1]){
         for(let k of [.441,4.156]){
            tile(m,s*.289,.0449,k,.045,.13,accent);
            for(let j=-1;j<=1;j++)tile(m,s*.289,.0457,k+.037*j,.036,.007,era===0?0x744620:navy)
         }
         for(let k=0;k<5;k++)tile(m,s*.273,.0448,.933+.687*k,.015,.218,accent);
       }
       tile(m,-.198,.0144,3.504,.062,.169,black);
       for(let j=-2;j<=2;j++)tile(m,-.198,.0149,3.504+.032*j,.054,.012,stone);
       for(let j of [-1,1])m.poly([[.13,.014,1.166],[.13+j*.051,.014,1.089],[.13+j*.031,.014,1.089],[.13,.014,1.126]],white,[.13,-1,1])
    })
 }
 // Reserve pavement rectangles by querying this exact district variant. Space
 // for the sidewalk circuit is held back even where no building fills the lot.
 function planner(m,part){
    const starts=[],t=part.data;
    for(let i=0;i<t.length;i+=10){
       const lo=Math.min(t[i+1],t[i+4],t[i+7]),hi=Math.max(t[i+1],t[i+4],t[i+7]);
       if(hi<.056||lo>.383)continue;
       starts.push([Math.min(t[i],t[i+3],t[i+6])-part.x,Math.max(t[i],t[i+3],t[i+6])-part.x,
                    Math.min(t[i+2],t[i+5],t[i+8])-part.z,Math.max(t[i+2],t[i+5],t[i+8])-part.z])
    }
    return function install(x,z,turn,w,d,draw,reserve=true){
       const a=(turn%2?d:w)*.5+.012,b=(turn%2?w:d)*.5+.012;
       if(Math.abs(x)-a<.45||Math.abs(z)-b<.45||Math.abs(x)+a>4.386||Math.abs(z)+b>4.386)return false;
       for(let j=0;j<starts.length;j++){
          const e=starts[j];if(x+a>e[0]&&x-a<e[1]&&z+b>e[2]&&z-b<e[3])return false
       }
       if(reserve){
          starts.push([x-a,x+a,z-b,z+b]);
          m.at(x,curb,z,turn*quarter,1,draw)
       }
       return true
    }
 }
 function block(s,n){
    const p=spots[n],ut=openCity(s),id=s.slots[n],key='street/'+n+'/'+id+'/'+Number(ut);
    if(districts.has(key))return districts.get(key);
    const m=new Mesh();
    if(p&&id>=0){
       const era=cards[id]?.era??(id===11?0:1),r=rng(715+n*939+id*347);
       const color=fills[id],install=planner(m,Sky.world.district(id,n,ut));
       m.at(p.x,0,p.z,0,1,()=>{
          paving(m,era,ut);
          if(id===4)for(const x of [-.313,.313]){
            // Raised timber walking strips across the rails, with sloped ends.
            tile(m,x,.074,-2.12,.105,.80,0xb69a7c);
            for(let j of [-1,1]){
               const a=-2.12+.4*j,b=a+.14*j;
               m.poly([[x-.052,.074,a],[x+.052,.074,a],[x+.052,.043,b],[x-.052,.043,b]],0xad896d,[x,0,a])
            }
            for(let k=-4;k<=4;k++)tile(m,x,.0746,-2.12+k*.086,.104,.008,0x896853)
          }
          for(let i=0;i<4;i++){
             const place=(u,v,turn,w,d,draw,reserve=true)=>{
               const x=[u,v,-u,-v][i],z=[v,-u,-v,u][i];return install(x,z,(i+turn)%4,w,d,draw,reserve)
             };
             for(const j of [3.641,3.322,4.203,2.89,2.412,1.913,1.67,1.44,.81,.654]){
                if(place(.562,j,0,.16,.051,()=>sign(m,p,era,color,ut)))break
             }
             for(const j of [.704,.961,1.366,1.847,2.256,2.639,3.03,3.681,4.063]){
                if(place(-.562,j,0,.172,.049,()=>pennant(m,era,color,ut)))break
             }
             if((i+n)%2===0){
                const draw=()=>era===0?stall(m,color):shelter(m,color,ut||era===2);
                for(const j of [1.61,2.539,3.294,1.132,2.216,3.84,2.963,1.973]){
                  if(place(-j,4.255,0,.32,.141,draw)||place(j,4.255,0,.32,.141,draw)||place(j,.545,2,.32,.141,draw))break
                }
             }
             for(const j of [1.426,2.72,3.831,1.931,3.197,.759]){
                if(place(-j,.532,2,.178,.065,()=>flowerBox(m,era,color,r)))break
             }
             if((i+n)%2===0&&(era!==1||id===4||id===13)){
                for(let z of [1.824,2.841,2.361,1.46,3.17,3.769]){
                   if(id===4&&i===2&&Math.abs(z-2.12)<.487)continue;
                   if(!place(.498,z,0,.03,.03,null,false)||!place(-.498,z,0,.03,.03,null,false))continue;
                   m.at(0,curb,0,i*quarter,1,()=>m.at(0,0,z,0,1,()=>gateway(m,color,era,ut,id)));
                   break
                }
             }
          }
       })
    }
    const result={key,n:-82,data:m.finish(),fx:[]};
    if(districts.size>=67)districts.delete(districts.keys().next().value);
    districts.set(key,result);return result
 }
 return {block}
})();
