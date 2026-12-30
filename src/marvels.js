'use strict';
// Three endings, each with its own skyline and working machinery. The
// river below is kept completely clear for ferries and the nine pilot gates.
Sky.marvels=(()=>{
 const W=Sky.world,{Mesh,tau,sin,cos,shine,tint,rng}=Sky.mesh;
 const pi=Math.PI,H=pi/2,origin=[-5.75,8.12,9.05],cache=[];
 const cream=0xffedc4,shell=0xe4f5ef,steel=0x315673,ink=0x0d304a,
       copper=0xb9602a,brass=0xf2a736,warm=shine(0xffcf73),window=shine(0xffefae),
       turquoise=0x109698,ice=shine(0x5dfaff),sky=0x299ac3,fan=0xd3e6e2;
 const pebble=0x6f9e56,cedar=0x22745b,lime=0x99c948,leaf=[0x73ae49,0x48b756,0x158563,0xa5ca3c,0xe38129,0x16756c];
 const hoop=(m,y,r,w,h,c,n=48)=>m.at(0,y,0,0,1,()=>m.ring(0,0,0,r,w,h,c,n),0,-H);
 function axis(m,rings,n,material){
    // Turn an airship profile on the X axis. Smooth ribs and double
    // livery stripes follow the profile without intersecting the hull.
    let last;
    rings.forEach(([x,r],i)=>{
       const pts=Array.from({length:n},(_,j)=>[x,r*cos(tau*j/n),r*.936*sin(tau*j/n)]);
       if(last)for(let j=0;j<n;j++){
          const k=(j+1)%n;
          m.poly([last[j],pts[j],pts[k],last[k]],material(i,j),[x,0,0])
       }
       last=pts
    })
 }
 function liner(m){
    const hull=[[-3.58,.031],[-3.35,.318],[-3.09,.516],[-2.73,.728],[-2.21,.949],[-1.58,1.113],
       [-.821,1.21],[-.024,1.251],[.887,1.251],[1.522,1.189],[2.132,1.021],[2.61,.811],
       [2.958,.548],[3.146,.314],[3.216,.161],[3.23,.011]];
    const shades=[0xfbe1a9,0xffe7b1,0xffedc4,0xfff0c7,0xeed291];
    axis(m,hull,36,(i,j)=>{
       const d=Math.min(j,35-j);
       if(i<=2||i>=14)return copper;
       if(i===3||i===13)return brass;
       if(d===8||d===11)return brass;
       if(d===9||d===10||d>=16)return d===10?0x144766:0x115170;
       return shades[(j*7+2)%5]
    });
    for(let i=2;i<=13;i++){
       const [x,r]=hull[i];
       const metal=i===6||i===10||i===3||i===12;
       m.at(x,0,0,H,1,()=>{
          // Narrow foil hoops around the envelope.
          axisAlong(m,r,metal?.059:.018,metal?copper:0xc6a469,36);
          if(metal)axisAlong(m,r+.009,.015,brass,36)
       })
    }
    for(let s of [-1,1]){
       for(let i=3;i<=11;i++){
          const [x,r]=hull[i],[b,u]=hull[i+1];
          const n=i===3||i===11?2:3;
          for(let j=0;j<n;j++){
             const f=(j+.5)/n,v=r+(u-r)*f;
             const p=[x+(b-x)*f,-.143*v,s*v*.936*.991];
             m.tube([p[0],p[1],p[2]-s*.021],[p[0],p[1],p[2]+s*.022],.062,.057,brass,9);
             m.tube([p[0],p[1],p[2]+s*.024],[p[0],p[1],p[2]+s*.028],.041,.041,(i+j)%4===0?ice:window,8)
          }
       }
       m.at(.274,.419,s*1.122,s<0?pi:0,1,()=>{
          m.ring(0,0,.026,.217,.042,.068,brass,24);
          m.ball(0,0,.064,.148,.148,.046,ink,14,6);
          m.box(.031,.038,.107,.139,.052,.017,cream);
          m.box(-.031,-.037,.111,.139,.052,.017,cream)
       });
       // Suspension cables down to the glass promenade.
       for(let j of [-1.919,-1.13,-.277,.577,1.379,2.025]){
          const d=Math.abs(j-.2);
          m.beam([j,-.531,s*(1.052-d*d*.047)],[j*.737,-1.522,s*.406],.014,steel,4);
          if(j<1.9)m.beam([j,-.531,s*(1.052-d*d*.047)],[j*.737+.408,-1.527,s*.406],.009,brass,4)
       }
    }
    // Four stabilisers with stitched trailing panels.
    for(let j=0;j<4;j++)m.at(-2.858,0,0,0,1,()=>{
       const outline=[[-.531,.179],[-.94,1.272],[-.438,1.343],[.761,.832],[.85,.392]];
       for(const k of [-1,1]){
          m.poly(outline.map(([a,b])=>[a,b,.042*k]),turquoise,[0,.74,0]);
          m.poly([[-.741,.792,.044*k],[-.549,1.309,.044*k],[-.223,1.23,.044*k],[.06,.608,.044*k]],cream,[0,.71,0]);
          m.poly([[-.738,.853,.046*k],[-.6,1.296,.046*k],[-.446,1.319,.046*k],[-.423,.802,.046*k]],brass,[0,.71,0])
       }
       for(let i=0;i<4;i++){
          const a=outline[i],b=outline[i+1];
          m.poly([[...a,.043],[...a,-.043],[...b,-.043],[...b,.043]],copper);
          m.beam([...a,0],[...b,0],.027,brass,5)
       }
    },0,j*H);
    // A ventral passenger lounge, observation cupola and twin screw pods.
    m.block(.151,-1.55,0,2.377,.496,.591,ink,3.135,.898);
    m.block(.213,-1.757,0,1.896,.208,.489,copper,2.55,.677);
    m.box(.126,-1.336,0,3.129,.067,.925,brass);
    for(let s of [-1,1]){
       for(let i=-7;i<=7;i++){
          const x=.143+i*.177;
          m.at(x,-1.513,.399*s,0,1,()=>{
             m.box(0,0,0,.144,.199,.015,i%4===0?0x1a9caf:window);
             m.box(.078,0,0,.021,.255,.027,copper)
          },0,.46*s)
       }
       m.box(.123,-1.635,s*.389,2.832,.027,.106,brass);
       for(let i=0;i<13;i++)m.box(i*.218-1.182,-1.571,s*.445,.013,.119,.013,steel);
       m.box(.126,-1.504,s*.447,2.827,.008,.011,steel);
       m.beam([-.553,-.862,s*.573],[-.738,-1.041,s*1.464],.066,steel,6);
       m.beam([-.318,-1.521,s*.389],[-.478,-1.012,s*1.474],.036,brass,6);
       m.at(-.618,-1.041,s*1.436,H,1,()=>{
          m.tube([0,0,-.469],[0,0,.371],.152,.229,turquoise,16);
          m.ring(0,0,.311,.229,.033,.058,brass,18);
          m.ring(0,0,-.327,.171,.028,.041,cream,18);
          m.ball(0,0,.404,.18,.18,.143,copper,12,6);
          m.cyl(0,.19,.029,.051,.071,window,6)
       })
    }
    m.ball(1.56,-1.391,0,.373,.238,.302,0x189ab0,16,7);
    m.at(1.589,-1.393,0,H,1,()=>m.ring(0,0,0,.244,.022,.059,brass,20));
    for(let x of [-.9,1.23]){
       m.cyl(x,1.191,0,.084,.271,brass,9,.063);
       m.cyl(x,1.391,0,.019,.387,steel,6);
       m.ball(x,1.598,0,.04,.04,.04,warm,6,4)
    }
    m.beam([-.9,1.543,0],[1.23,1.543,0],.004,steel,3)
 }
 function axisAlong(m,r,w,c,n){
    const pt=(a,z)=>[(r*.936+.013)*sin(a),(r+.013)*cos(a),z];
    for(let i=0;i<n;i++){
       const a=i*tau/n,b=(i+1)*tau/n;
       m.poly([pt(a,-w/2),pt(b,-w/2),pt(b,w/2),pt(a,w/2)],c,[0,0,0])
    }
 }
 function screws(m,t){
    for(let s of [-1,1])m.at(-1.128,-1.041,s*1.436,H,1,()=>{
       for(let j=0;j<4;j++)m.at(0,0,0,0,1,()=>{
          m.poly([[-.039,.02,-.012],[-.088,.31,-.027],[-.031,.495,-.012],[.059,.46,.016],[.046,.192,.02]],j%2?brass:steel);
          m.poly([[-.045,.45,.017],[-.031,.495,.017],[.049,.469,.017]],cream)
       },tau*j/4+t*s*15.6);
       m.ball(0,0,0,.109,.109,.082,brass,7,4)
    })
 }
 function crown(m){
    // A tiled mirror dish below a suspended stellar engine.
    m.cyl(0,-2.53,0,.44,.839,ink,18,.865);
    m.cyl(0,-2.914,0,.468,.075,ice,18,.5);
    m.cyl(0,-2.044,0,1.182,.309,brass,30,1.463);
    m.cyl(0,-1.947,0,1.588,.147,ink,36,1.616);
    hoop(m,-1.93,1.665,.087,.091,ice);
    for(let j=0;j<18;j++)m.at(0,0,0,j*tau/18,1,()=>{
       m.beam([0,-2.884,.411],[0,-1.92,1.601],.038,brass,5);
       m.box(0,-2.018,1.368,.269,.229,.047,window);
       m.at(0,-1.859,1.857,0,1,()=>{
          m.block(0,0,0,.608,.101,1.41,steel,.524,1.371);
          for(let x of [-.131,.131])for(let i=-2;i<=2;i++)m.box(x,.072,i*.266,.252,.02,.252,i%2?0x1987ae:0x1a5585);
          m.box(0,.088,0,.022,.011,1.324,ice);
          m.box(0,-.027,.714,.614,.12,.033,brass)
       },0,-.185);
       m.beam([0,-2.37,.668],[0,-1.782,2.56],.027,copper,5)
    });
    for(let y of [-1.979,-1.89,-1.802])hoop(m,y,.61+(y+2.015)*2.711,.067,.069,copper,36);
    // Double equatorial ribs. A gap between the discs lets sunlight through.
    for(let s of [-1,1]){
       m.ring(0,.316,.298*s,2.638,.118,.111,brass,72);
       m.ring(0,.316,.298*s,2.745,.064,.041,ink,72);
       m.ring(0,.316,.359*s,2.632,.032,.023,warm,72);
       m.ring(0,.316,.22*s,2.276,.078,.092,copper,72,-.811,3.81)
    }
    for(let i=0;i<48;i++){
       const a=i*tau/48;
       m.at(0,.316,0,0,1,()=>{
          m.box(0,2.645,0,.047,.102,.669,steel);
          m.box(0,2.745,0,.204,.084,.299,i%2?brass:copper);
          m.box(0,2.801,.03,.177,.05,.19,ice);
          if(i%2===0){
             m.block(0,2.268,0,.13,.469,.178,brass,.026,.111);
             m.box(0,2.448,.024,.021,.242,.34,ice)
          }
          if(i%4===0){
             m.block(0,2.947,0,.207,.285,.321,copper,.107,.132);
             m.block(0,3.164,0,.106,.156,.132,brass,.006,.012);
             m.ball(0,3.254,0,.063,.063,.063,warm,8,4)
          }
       },-a)
    }
    for(let i of [-1,1]){
       m.at(0,.316,0,H,1,()=>{
          m.tube([0,0,i*2.643],[0,0,i*1.458],.264,.143,steel,12);
          for(let j=0;j<5;j++){
             const z=i*(1.396+j*.156);
             m.ring(0,0,z,.179+.014*j,.055,.066,j%2?ice:brass,18)
          }
       });
       m.beam([0,-1.989,0],[i*2.397,-.827,.16],.133,shell,9);
       m.beam([i*.827,-1.885,-.596],[i*2.427,-.78,-.264],.059,brass,6)
    }
    m.ball(0,.316,.04,.822,.822,.822,shine(0xffd15a),28,14);
    m.ball(0,.316,.236,.752,.749,.762,shine(0xffec9b),26,14);
    m.at(0,.316,0,0,1,()=>{
       m.ring(0,0,0,1.713,.048,.116,brass,56);
       m.ring(0,0,.062,1.697,.023,.024,window,56);
       m.ring(0,0,-.062,1.697,.024,.023,ice,56)
    },.621,.793)
 }
 function orbit(m,t){
    // Solar jets rise and fold back along magnetic loops. The two gyros
    // turn in opposite directions, each with its own captive moon.
    m.at(0,.316,0,0,1,()=>{
       for(let i=0;i<23;i++){
          const a=i*tau/23+t*.021,d=.924+.197*sin(t*2.2+i*5.77);
          const pts=[[sin(a)*.711,cos(a)*.712,.233],[sin(a+.117)*d,cos(a+.117)*d,-.028],
              [sin(a+.183)*.999,cos(a+.183)*.999,.07],[sin(a+.274)*.751,cos(a+.274)*.751,.097]];
          m.poly(pts,i%2?warm:shine(0xffac35))
       }
       for(let j=0;j<2;j++)m.at(0,0,0,.317+(j?-.49:.267)*t,1,()=>{
          const r=1.197+j*.803;
          m.ring(0,0,0,r,.062,.054,j?copper:brass,40);
          m.ring(0,0,.032,r,.028,.011,j?ice:window,40);
          const a=t*(j?-.612:.871)+2*j;
          m.at(sin(a)*r,cos(a)*r,0,0,1,()=>{
             m.ball(0,0,0,.186,.186,.186,j?0x2087bc:0xe38026,10,5);
             m.ring(0,0,0,.211,.037,.044,cream,13)
          },t*.31,.84)
       },j?-.400:.652,j?.309:-.185)
    })
 }
 function grove(m){
    const r=rng(94625);
    // An inverted hill with an aquifer beneath. Basalt keels taper into
    // porcelain lift engines. Leafy islands form the rim of the promenade.
    m.cyl(0,-1.747,0,.418,1.229,steel,22,1.922);
    m.cyl(0,-1.119,0,1.959,.227,turquoise,36,2.299);
    m.cyl(0,-.987,0,2.299,.116,brass,36,2.302);
    m.cyl(0,-.754,0,2.267,.46,pebble,36,2.126);
    m.cyl(0,-.49,0,2.114,.105,0x6dbc55,36);
    m.cyl(0,-.436,0,1.712,.084,0x21b6b4,36);
    m.cyl(0,-.359,0,1.082,.139,lime,28,.908);
    for(const [y,s,w,h,c] of [[-1.407,1.699,.113,.134,shell],[-1.522,1.508,.048,.049,ice],
       [-1.603,1.391,.101,.095,copper],[-.995,2.355,.089,.089,ice],[-.893,2.365,.111,.111,shell],[-.399,1.736,.107,.075,cream]])hoop(m,y,s,w,h,c,48);
    for(let i=0;i<12;i++)m.at(0,0,0,i*tau/12,1,()=>{
        m.block(0,-1.551,1.812,.242,1.405,.271,shell,.164,.208,0,.321);
        m.block(0,-1.564,1.923,.047,1.308,.079,ice,.054,.077,0,.324);
        m.cyl(0,-2.34,1.827,.124,.286,brass,8,.187);
        m.cyl(0,-2.506,1.827,.123,.058,ice,8);
        m.ball(0,-.612,2.233,.621,.329,.856,cedar,8,4);
        m.ball(.046,-.553,2.359,.538,.387,.69,pebble,9,4);
        for(let j=0;j<5;j++)W.tree(m,(r()-.5)*.734,2.18+r()*.654,.466+r()*.451,leaf[i%6],r,-.296);
        for(let k=-3;k<=3;k++){
           const x=.119*k,z=3.003-.745*x*x,q=.236+r()*.861;
           m.beam([x,-.519,z],[x+.037,-.519-q,z-.055],.019,cedar,3);
           for(let j=1;j<=4;j++)m.poly([[x+.012,-.56-j*q*.189,z],[x+.093*(j%2?1:-1),-.49-j*q*.189,z],[x+.025,-.426-j*q*.189,z+.072]],leaf[(i+j)%4])
        }
        if(i%3===0){
           m.box(0,-.366,1.407,.274,.073,1.052,0xb7714e);
           for(let j=0;j<9;j++)m.box(0,-.324,.984+.104*j,.301,.017,.095,0xf3c287);
           for(let k of [-1,1])m.box(.144*k,-.276,1.436,.019,.023,1.016,brass);
           m.cyl(0,-.056,2.701,.38,.224,shell,14,.372);
           m.ball(0,.099,2.701,.349,.392,.348,sky,13,6);
           m.cyl(0,.132,2.701,.36,.032,ice,14);
           m.cyl(0,.491,2.701,.058,.158,brass,8,.03)
        }
    });
    // A real branching crown inside a lattice of twelve discontinuous
    // ogives. Leave the faces open to see both sides of the hanging garden.
    const wood=0x9f602d;
    m.tube([0,-.36,0],[.067,.868,.03],.349,.216,wood,10);
    m.tube([.067,.868,.03],[-.083,1.499,0],.239,.139,wood,10);
    for(let j=0;j<18;j++){
       const a=j*2.3989,x=sin(a),z=cos(a),h=.649+(j%4)*.308+r()*.339,d=1.58-h*.442;
       m.tube([.07,h*.48,0],[x*d*.705,h*.824,z*d*.636],.116,.056,wood,6);
       m.tube([x*d*.705,h*.824,z*d*.636],[x*d,h,z*d],.069,.037,0x8c512a,6);
       for(let k=0;k<3;k++){
          const side=(k-1)*.274;
          m.ball(x*d+z*side,h+.114+r()*.21,z*d-x*side,.422,.273+r()*.251,.401,leaf[(j+k)%5],7,4)
       }
       m.ball(x*d*.785,h-.133,z*d*.782,.081,.094,.079,warm,7,4);
       if(j%2===1)m.tube([x*.056,.249,z*.048],[x*.836,-.296,z*.816],.163,.046,wood,6)
    }
    m.ball(.063,2.242,.036,.617,.469,.581,lime,10,6);
    for(let i=0;i<12;i++){
       let a=i*tau/12;
       const p=(j,twist=0)=>{
          const u=j/9,w=2.05*Math.pow(Math.max(.004,1-u*u),.696)+.072;
          return [w*sin(a+.358*u+twist),-.457+u*3.561,w*cos(a+.358*u+twist)]
       };
       for(let j=0;j<9;j++){
          m.tube(p(j),p(j+1),.049,.052,j>6?brass:shell,6,0,false);
          if(j===1||j===3||j===5||j===7)m.beam(p(j),p(j+1,tau/12),.017,brass,4);
          if(j>6){
             m.poly([p(j),p(j+1),p(j+1,tau/12),p(j,tau/12)],i%2?sky:0x48b6b2,[0,0,0])
          }
          if(j===5||j===7)m.ball(...p(j),.086,.086,.086,window,7,4)
       }
    }
    m.cyl(0,3.111,0,.193,.219,brass,12,.095);
    m.cyl(0,3.308,0,.067,.542,steel,9,.023);
    m.ball(0,3.608,0,.091,.124,.091,ice,10,5)
 }
 function leaves(m,t){
    for(let j=0;j<44;j++){
       const f=(t*.277+j*.3577)%1,a=t*.093+j*4.672,r=2.521+sin(5.83*f)*.31;
       m.at(sin(a)*r,-.645-f*2.89,cos(a)*r,t*1.87+j,.42+.577*sin(f*pi),()=>{
          m.poly([[-.094,0,0],[0,.055,.024],[.081,0,0],[0,-.041,0]],leaf[j%6])
       },sin(6*f+j)*.9)
    }
    for(let i=0;i<6;i++){
       const a=t*.412+i*tau/6,d=2.625+.242*cos(t*.739+i*3.4);
       m.at(sin(a)*d,1.265+sin(t*.776+i*4)*.816,cos(a)*d,a+H,1,()=>{
          const y=.118*sin(t*10+i*2);
          for(let k of [-1,1]){
             m.poly([[0,0,.103],[k*.147,-y,-.039],[0,0,-.079]],cream);
             m.poly([[k*.147,-y,-.039],[k*.248,y*.411,-.133],[k*.098,-y*.347,-.128]],brass)
          }
       })
    }
 }
 function yaw(id){return [-.145,.09,.47][id]}
 function monument(id){
    if(cache[id])return cache[id];
    const m=new Mesh();
    m.at(...origin,yaw(id),1,()=>[liner,crown,grove][id](m));
    return cache[id]={key:'monument/'+id,n:-27,data:m.finish(),fx:id===1?[{type:'sun',v:origin}]:[]}
 }
 function live(s,t,cam){
    const id=s.charter?.goal;
    if(!(id>=0)||cam.eye&&!cam.test(...origin,4.22))return;
    const m=new Mesh();m.at(...origin,yaw(id),1,()=>[screws,orbit,leaves][id](m,t));return m.finish()
 }
 function vista(g){
    if(!Sky.rules.openCity(g.s)||!(g.s.charter?.goal>=0))return false;
    Sky.roam.enter(g,30);
    const r=g.trip;
    r.fly=true;r.light=g.s.charter.goal===1?2:1;r.zoom=.958;
    r.vista={time:0};position(r,g.still,0);
    return true
 }
 function position(r,still,dt){
    if(!r.vista)return false;
    if(!r.fly||r.lens||r.stick||r.keys.size||r.tap||r.car||r.ride||r.wheel||r.room){
       r.vista=null;return false
    }
    if(!still)r.vista.time+=dt;
    const t=r.vista.time,angle=.192+.617*sin(t*.164-.22),rad=7.07+.931*cos(t*.263);
    r.x=origin[0]+rad*sin(angle);r.z=origin[2]+rad*cos(angle);
    r.y=r.height=origin[1]+.683+1.008*cos(t*.234);
    r.yaw=pi+angle;r.pitch=-Math.atan2(r.height-origin[1]-.079,rad);
    return true
 }
 return {monument,live,vista,position,origin}
})();
