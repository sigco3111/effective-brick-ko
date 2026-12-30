'use strict';
// Public works leave marks on the street as well as in the council accounts.
Sky.emblems=(()=>{
 const {Mesh,tau,sin,cos,tint,shine}=Sky.mesh,{spots}=Sky.rules;
 const navy=0x173754,aluminum=0xc5d8dc,porcelain=0xfff6d9,steel=0x426375,
       mint=shine(0x5cffe7),amber=shine(0xffc453),lime=shine(0xc8ff44),red=shine(0xff4939);
 const ink=[0x145a71,0xbd5222,0x6e47bb],lights=[lime,amber,shine(0xe6abff)],H=tau/4;
 const surface=new Map();
 function signature(c){
    if(!c)return '';
    return [c.owner.join(''),c.retro.map(Number).join(''),c.facility?.join('')||'',c.strain.join('.'),+c.allies[0],+c.allies[1],+!!c.shortage,c.goal,c.piers?.join('.')||'',c.zones?.join('')||'',c.filled?.join('')||''].join('|')
 }
 function mast(m,fx,p,owner,friend,stressed,off){
    const home=owner===0,signal=stressed?red:off?amber:lights[owner];
    // The mast extends an existing lamp standard at the north gate.
    m.block(0,.588,0,.029,.545,.029,steel,.018,.018);
    m.box(0,.756,0,.042,.025,.043,friend?mint:porcelain);
    m.cyl(0,.878,0,.026,.087,signal,6,.007);
    m.box(0,.42,0,.087,.169,.071,navy);
    for(let i=0;i<3;i++)m.box(0,.39+i*.04,0,.089,.021,.073,stressed||off&&i>0?signal:mint);
    if(home&&p.core<0&&!stressed)return;
    fx.push({type:'standard',v:m.point(0,.845,0),side:owner,friend,id:p.n})
 }
 function canopy(m,ok){
    const shade=ok?mint:amber,blue=0x254468;
    // Overhead solar bus stop. Nothing crosses the footpath at street level.
    m.beam([.364,.304,0],[.364,.591,0],.014,steel,5);
    m.beam([.364,.422,0],[-.177,.588,0],.019,aluminum,5);
    for(let j of [-1,1]){
       m.beam([j*.364,.54,0],[j*.228,.614,0],.013,aluminum,5);
       m.box(j*.362,.537,0,.046,.031,.156,shade)
    }
    m.block(0,.6,0,.783,.044,.419,aluminum,.897,.494);
    m.box(0,.571,.183,.662,.022,.031,shade);
    m.at(0,.656,0,0,1,()=>{
       m.box(0,0,0,.842,.039,.446,blue);
       for(let i=-3;i<=3;i++){
          m.box(.119*i,.023,0,.114,.007,.437,i%2?0x245999:0x2d6299);
          m.box(.119*i,.029,0,.004,.005,.442,aluminum)
       }
       for(let i=-1;i<=1;i++)m.box(0,.029,.115*i,.847,.005,.006,aluminum)
    },0,-.173);
    m.box(0,.504,.211,.291,.101,.011,navy);
    m.box(0,.565,.2,.042,.084,.019,steel);
    for(let i=-1;i<=1;i++){
       const x=i*.085;
       for(let j of [-1,1])m.beam([x+j*.032,.466,.216],[x,.503,.216],.009,lime,4)
    }
 }
 // An open tram-side dispensary and a book exchange hang off the existing
 // lamp. Keep 44 cm of model clearance for Dots and street cameras below.
 function kiosk(m,library,full){
    const sea=0x155783,rose=0xaa454a,paper=0xffe0ac,iced=shine(0x85f3ff);
    const color=library?sea:rose,light=library?iced:shine(0xff8075);
    const b=(...a)=>m.box(...a);
    b(.364,.46,0,.026,.29,.026,steel);
    b(.225,.56,0,.293,.029,.022,aluminum);
    b(.123,.556,0,.207,.19,.052,color);
    for(const face of [1,-1])m.at(.123,.556,face*.027,face>0?0:H*2,1,()=>{
       if(library){
          for(const j of [-1,1])m.at(j*.038,0,0,0,1,()=>{
             b(0,0,.006,.071,.103,.014,paper);
             for(const y of [-.018,.002,.021])b(0,y,.014,.05,.004,.004,sea)
          },j*.219)
       }else{
          const heart=[[0,-.063],[-.068,.012],[-.062,.044],[-.034,.056],[0,.031],[.034,.056],[.062,.044],[.068,.012]];
          for(let i=0;i<8;i++){
             const pts=[heart[i],heart[(i+1)%8]].map(([x,y])=>[x,y,.002]);
             m.poly([[0,0,.002],...pts],shine(0xffe4cf))
          }
       }
    });
    if(!full)return;
    b(.024,.674,0,.738,.034,.343,porcelain);
    for(let j=-4;j<=4;j++){
       m.at(.082*j,.697,0,0,1,()=>{
          b(0,0,0,.082,.026,.387,j%2?color:paper);
          b(0,-.026,.184,.081,.043,.018,j%2?color:paper)
       },0,.092)
    }
    b(.024,.65,.144,.665,.008,.016,light);
    b(-.188,.548,0,.323,.169,.083,color);
    b(-.188,.55,.044,.297,.148,.012,navy);
    if(library){
       const cloth=[0xe4a332,0xdc5845,0x65a2be,0x80cc9d,0xdbcec3];
       for(let i=0;i<11;i++){
          const h=.082+(i*i%7)*.009;
          b(-.317+i*.025,.492+h/2,.061,.022,h,.04,cloth[i%5]);
          b(-.317+i*.025,.49+h*.76,.084,.017,.005,.006,paper)
       }
       b(-.19,.48,.039,.312,.024,.113,paper)
    }else{
       const points=[[-.32,.54],[-.262,.54],[-.235,.581],[-.21,.495],[-.162,.606],[-.137,.54],[-.06,.54]];
       for(let j=1;j<points.length;j++){
          m.beam([...points[j-1],.052],[...points[j],.052],.006,mint,4)
       }
    }
 }
 function works(s){
    const c=s.charter,key='civic/'+signature(c);
    if(surface.has(key))return surface.get(key);
    const m=new Mesh(),fx=[];
    for(const p of spots){
       const owner=c.owner[p.n];if(owner<0)continue;
       const ally=owner>0&&c.allies[owner-1],heavy=c.strain.includes(p.n);
       m.at(p.x,0,p.z,0,1,()=>{
          m.at(.364,.043,4.338,0,1,()=>mast(m,fx,p,owner,ally,heavy,!owner&&c.shortage));
          if(c.zones?.[p.n])Sky.arcades.build(m,c.zones[p.n],c.filled[p.n]);
          const type=c.facility?.[p.n]||0;
          if(c.retro[p.n])for(const side of [0,1,2,3]){
             m.at(0,.043,0,side*H,1,()=>m.at(0,0,4.338,0,1,()=>type?kiosk(m,type===2,side===0):canopy(m,!heavy)))
          }
       })
    }
    c.piers?.forEach((n,i)=>{if(n>=0)Sky.harbor.port(m,n,i)});
    const part={key,fx,n:-23,data:m.finish()};
    if(surface.size>5)surface.delete(surface.keys().next().value);
    surface.set(key,part);return part
 }
 function standards(fx,t,cam,omit){
    let m=null;
    for(const ev of fx){
       if(ev.type!=='standard'||ev.id===omit)continue;
       const [x,y,z]=ev.v;
       if(cam.eye&&!cam.test(x,y,z,.59))continue;
       const large=cam.eye&&Math.abs(cam.eye[0]-x)+Math.abs(cam.eye[2]-z)<7;
       const a=ev.side,trim=ev.friend?mint:lights[a],count=large?10:5;
       m??=new Mesh();
       const point=(u,v,front=0)=>{
          const f=u*7.61-t*4.91+ev.id*8.71;
          return [x+.414*u,y-.214*v+u*(.015*sin(f*.83)+.012*sin(f*1.33)-.031),
             z+.016+u*(.081+.061*sin(f)+.029*sin(f*1.82))+.009*sin(f*.62)+front]
       };
       const patch=(l,r,b,d,color)=>m.poly([point(l,b),point(l,d),point(r,d),point(r,b)],color);
       for(let j=0;j<count;j++){
          const l=j/count,r=(j+1)/count;
          patch(l,r,.1,.905,tint(ink[a],1+.175*cos(t*4.91-j*.805)));
          patch(l,r,.903,1.012,trim);patch(l,r,0,.11,trim)
       }
       // A sun for the foundry, a sail for Violet, two rising courses of brick for home.
       const mark=(pts,col)=>m.poly(pts.map(([l,r])=>point(l,r,.009)),col);
       if(a===1){
          const p=[];
          for(let j=0;j<12;j++){
             const phase=tau*j/12,r=j%2?.153:.269;
             p.push([.347+sin(phase)*r*.58,.521+cos(phase)*r])
          }
          mark(p,porcelain)
       }else if(a===2){
          mark([[.32,.181],[.32,.66],[.133,.66]],porcelain);
          mark([[.362,.24],[.48,.66],[.362,.66]],trim);
          mark([[.091,.723],[.526,.723],[.44,.821],[.147,.821]],porcelain)
       }else{
          mark([[.196,.249],[.433,.249],[.433,.449],[.196,.449]],porcelain);
          mark([[.082,.535],[.335,.535],[.335,.741],[.082,.741]],porcelain)
       }
    }
    return m?.finish()
 }
 return {signature,works,standards}
})();
