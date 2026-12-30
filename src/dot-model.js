'use strict';
// Meridian Bay residents. Coordinates in metres, front is +Z. A character
// has one rest mesh per detail level. The same fifteen transforms drive street
// crowds, the district host, the miniature portraits and the CPU renderer.
Sky.dotModel=(()=>{
 const M=Sky.mesh,{tau,sin,cos,unit,cross}=M,pi=Math.PI;
 const clamp=Sky.world.clamp;
 const coat=-2,fur=-1,trim=-3;
 const ivory=0xfff6de,white=0xf8fbff,navy=0x182747,coal=0x101832,brass=0xffb733,red=0xcc3941,denim=0x304674;
 const cloth=0,fuzz=1,leather=2,eye=3,glint=4,metal=5,rubber=6,shade=7,thread=8;
 const cast=[
   // first name, occupation, plush, coat, detail, boots
   ['Oat','Baker',0xffad45,0x689bc1,0xe54838,0x983f25],
   ['Ember','Smith',0xf45d35,0x39516c,0xffb532,0x6b3422],
   ['Fig','Spice trader',0xed4993,0x247888,0xffb430,0x812848],
   ['Pip','Keeper of the keys',0xe94965,0x7d2454,0xffb731,0x402544],
   ['Skip','Conductor',0x19b0bd,0x254273,0xe74342,0x20233c],
   ['Clover','Gardener',0x5fce63,0xffb536,0x167c6b,0x174547],
   ['Penn','Bell ringer',0x2676ed,0x86b8df,0x183e79,0xb52b30],
   ['Sol','Solar engineer',0xff9130,0x176779,0xffd449,0x24445f],
   ['Jet','Pilot',0x39b6f0,0xf2eddf,0xe14930,0x5b3d32],
   ['Quill','Physicist',0x9765f0,0xdeeef6,0x26999a,0x312452],
   ['Atlas','City planner',0x2384f6,0x5bbfca,0x144377,0xa33435],
   ['Tick','Clockmaker',0xffbf45,0x6d4352,0x138986,0x723824],
   ['Echo','Pianist',0xf046a4,0x48235e,0xff7c36,0x632966],
   ['Sundae','Wheel operator',0x27c4a8,0xe53755,0xffbb22,0x832742]
 ].map(([name,job,plush,coat,trim,shoe],id)=>({name,job,plush,coat,trim,shoe,id}));
 // Scout is the visitor, separate from the set of fourteen hosts.
 const scout={name:'Scout',plush:0xffbd30,coat:0xe43e26,trim:0x163762,shoe:0x215478,id:14};
 const swatches=[0x2689ff,0xfa507c,0x19c5ab,0xff9c29,0x9b70ff,0xe83a46,0x84ce46,0xfc689f,0x29c0fa,0xffcd39,0x7c71f3,0x42cfcd];
 const cache=new Map(),heads=[];
 function has(id,level){return cache.has(id*4+level)}
 function store(id,level,mesh){if(!has(id,level))cache.set(id*4+level,mesh)}
 function transfer(id,level){
    const mesh=build(id,level);
    cache.delete(id*4+level);
    return mesh
 }
 // Rotate around a pivot, with the transform stored in column-major order.
 function join(a,b){
    const m=[];
    for(let j=0;j<12;j+=3)for(let i=0;i<3;i++)m.push(a[i]*b[j]+a[i+3]*b[j+1]+a[i+6]*b[j+2]+(j===9?a[i+9]:0));
    return m
 }
 function pivot(x,y,z,yaw,roll,pitch,dx=0,dy=0,dz=0,sy=1){
    const m=M.matrix(0,0,0,yaw,1,roll,pitch);
    m[3]*=sy;m[4]*=sy;m[5]*=sy;
    for(let j=0;j<3;j++)m[9+j]=[x+dx,y+dy,z+dz][j]-x*m[j]-y*m[j+3]-z*m[j+6];
    return m
 }
 const transform=(a,x,y,z)=>[a[0]*x+a[3]*y+a[6]*z,a[1]*x+a[4]*y+a[7]*z,a[2]*x+a[5]*y+a[8]*z];
 function build(id,level){
    const key=id*4+level;
    if(cache.has(key))return cache.get(key);
    const actor=id===14?scout:cast[id],t=[],high=level>=3,med=level>=2,lo=!med;
    const segments=(a,b,c)=>high?a:med?b:c;
    const plain=segments(12,7,4),wide=segments(28,14,7);
    let bone=0,mt=M.matrix(0,0,0),ao=1;
    function switched(x,y,z,yaw,roll,pitch,fn){
       const before=mt;
       mt=join(mt,M.matrix(x,y,z,yaw,1,roll,pitch));fn();mt=before
    }
    function v(x,y,z,nx,ny,nz,w=1){
       return [...M.pos(mt,x,y,z),...transform(mt,nx,ny,nz),w*ao]
    }
    function tri(a,b,c,color,mat=cloth){
       for(const q of [a,b,c])t.push(q[0],q[1],q[2],bone,q[3],q[4],q[5],q[6],color,mat)
    }
    function flat(points,color,mat=cloth){
       const [a,b,c]=points;
       const n=unit(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
       const pts=points.map(p=>v(...p,...n));
       for(let j=2;j<pts.length;j++)tri(pts[0],pts[j-1],pts[j],color,mat)
    }
    function band(a,b,col,mat,omit0,omit1){
      for(let i=0;i<a.length;i++){
         const j=(i+1)%a.length;
         if(!omit0)tri(a[i],a[j],b[j],col,mat);
         if(!omit1)tri(a[i],b[j],b[i],col,mat)
      }
    }
    function oval(x,y,z,w,h,d,col,mat=cloth,n=plain,r=Math.max(3,Math.ceil(n*.54))){
      let prev;
      for(let j=0;j<=r;j++){
         const p=(j/r-.5)*pi,u=sin(p),s=cos(p),row=[];
         for(let i=0;i<n;i++){
           const a=tau*i/n,l=sin(a)*s,f=cos(a)*s;
           row.push(v(x+l*w,y+u*h,z+f*d,...unit([l/w,u/h,f/d]),.97+.03*u))
         }
         if(prev)band(prev,row,col,mat,j===1,j===r);prev=row
      }
    }
    // Profiles are authored from sole to rim. Each station can have a
    // separate depth, front offset and baked occlusion.
    function lathe(x,z,rows,col,mat=cloth,n=wide,caps=true){
       let prev;
       for(let j=0;j<rows.length;j++){
          const [y,w,d=w,front=0,light=1]=rows[j];
          const before=rows[Math.max(j-1,0)],after=rows[Math.min(j+1,rows.length-1)];
          const row=[],h=after[0]-before[0],slope=(before[1]-after[1])/Math.max(.0001,h);
          for(let i=0;i<n;i++){
             const a=tau*i/n,r=sin(a),f=cos(a);
             row.push(v(x+r*w,y,z+front+f*d,...unit([r,slope,f*w/d]),light))
          }
          if(prev)band(prev,row,col,mat,false,false);prev=row
       }
       if(caps)for(const sign of [-1,1]){
          const [y,w,d=w,front=0]=rows[sign===-1?0:rows.length-1];
          const mid=v(x,y,z+front,0,sign,0);
          for(let i=0;i<n;i++){
             const pt=j=>v(x+w*sin(tau*j/n),y,z+front+d*cos(tau*j/n),0,sign,0);
             tri(mid,pt(i),pt(i+1),col,mat)
          }
       }
    }
    function pipe(a,b,r,rt,col,mat=cloth,n=plain,cap=true){
       const axis=unit(b.map((v,i)=>v-a[i])),u=unit(cross(axis,Math.abs(axis[2])<.94?[0,0,1]:[0,1,0])),q=cross(u,axis);
       const len=Math.hypot(...b.map((v,i)=>v-a[i]))||1,bot=[],top=[];
       for(let j=0;j<n;j++){
          const ang=tau*j/n,ray=u.map((x,i)=>x*cos(ang)+q[i]*sin(ang));
          const norm=unit(ray.map((x,i)=>x+axis[i]*(r-rt)/len));
          bot.push(v(...a.map((x,i)=>x+ray[i]*r),...norm));
          top.push(v(...b.map((x,i)=>x+ray[i]*rt),...norm))
       }
       band(bot,top,col,mat,!r,!rt);
       if(cap)for(let i=0;i<n;i++){
          const k=(i+1)%n;
          if(r)tri(v(...a,...axis.map(x=>-x)),bot[i],bot[k],col,mat);
          if(rt)tri(v(...b,...axis),top[i],top[k],col,mat)
       }
    }
    function hoop(x,y,z,w,h,r,col,mat=metal,n=segments(30,16,8)){
       const e=segments(7,4,3);
       let prev;
       for(let i=0;i<=n;i++){
          const a=tau*i/n,u=cos(a),v0=sin(a),row=[];
          for(let j=0;j<e;j++){
             const b=tau*j/e,c=cos(b),s=sin(b);
             row.push(v(x+u*(w+c*r),y+v0*(h+c*r),z+s*r,u*c,v0*c,s))
          }
          if(prev)band(prev,row,col,mat);prev=row
       }
    }
    function strip(points,r,c,mat=metal,n=6){
       for(let j=1;j<points.length;j++)pipe(points[j-1],points[j],r,r,c,mat,n,false)
    }
    function badge(x,y,z,r,c=brass){
       oval(x,y,z,r,r,.013,c,metal,segments(11,7,5),4);
       if(high)flat([[x-r*.57,y,z+.012],[x,y-r*.65,z+.017],[x+r*.56,y,z+.012],[x,y+r*.68,z+.017]],ivory,glint)
    }
    // A single, continuously shaded six-lobed surface, parameterised from
    // front to back. The lobes flatten near the face, leaving a soft brow.
    function cloud(a,p){
       // Snap both poles. PI * 13 / 13 may round beyond PI, which would
       // otherwise raise a tiny negative radius to a fractional power.
       const s=p<=0||p>=pi?0:sin(p),c=cos(p),u=sin(a),b=cos(a);
       const R=1+(.098*cos(6*a)-.015*cos(12*a))*s**3.25;
       const q=s*R;
       const y=1.36+q*b*.605,under=clamp((1.197-y)*4.9);
       const tuck=1-.211*under*under*(3-2*under);
       return [q*u*.791*(1-.046*q*b)*tuck,y,(.628*c*(1+.038*cos(6*a)*s**4)+.029)*tuck]
    }
    function normal(a,p){
       if(p<.0002||p>pi-.0002)return [0,0,cos(p)];
       const d=(u,w)=>[u[0]-w[0],u[1]-w[1],u[2]-w[2]];
       return unit(cross(d(cloud(a+.001,p),cloud(a-.001,p)),d(cloud(a,p+.001),cloud(a,p-.001))))
    }
    bone=2;
    if(!heads[level]){
       const n=segments(72,36,18),m=segments(30,13,7);
       let prev;
       for(let j=0;j<=m;j++){
          const p=pi*j/m,row=[];
          for(let i=0;i<n;i++){
             const a=tau*i/n,pt=cloud(a,p),s=normal(a,p);
             const oc=.67+.33*clamp((pt[1]-1.017)*3.06)-.135*Math.exp(-42*((Math.abs(pt[0])-.182)**2+(pt[1]-1.395)**2))*clamp(pt[2]*2);
             row.push(v(...pt,...s,oc))
          }
          if(prev)band(prev,row,fur,fuzz,j===1,j===m);prev=row
       }
       // Fine, tapered tufts soften the contour at portrait distances.
       if(high){
          const r=M.rng(112337);
          for(let j=0;j<3300;j++){
             const a=tau*r(),p=Math.acos(2*r()-1),pt=cloud(a,p);
             if(pt[1]<1.028||pt[2]>.537&&Math.abs(pt[0])<.354&&pt[1]<1.573)continue;
             const n=normal(a,p),z=unit(cross(n,[r()-.5,r()-.5,r()-.5]));
             const f=.009+.012*r(),d=.0012+.0037*r();
             const tuft=(k,h)=>v(...pt.map((x,i)=>x+z[i]*k+(n[i]+[.16,-.34,0][i])*h),...n,.945+r()*.08);
             tri(tuft(-d,-.006),tuft(d,-.006),tuft(-d*.51,f),fur,fuzz)
          }
       }
       heads[level]=new Float32Array(t);t.length=0
    }
    bone=3;
    for(const j of [-1,1]){
       const x=j*.181;
       oval(x,1.391,.633,.061,.099,.048,0x081123,eye,segments(24,12,7),segments(14,6,4));
       oval(x-.016,1.434,.676,.015,.019,.008,0xffffff,glint,segments(8,5,4),segments(5,3,2));
       if(med)oval(x+.022,1.409,.676,.007,.008,.005,0xb1f4ff,glint,6,3)
    }
    const office=id===6||id===10,apron=id===0||id===1||id===5,bandana=id===2||id===8||id===11||id===13;
    const dark=0x20253e;
    // Two-colour shoes, rolled socks and cropped trousers. Shoes have their
    // own transforms to keep the soles planted while the knees rise.
    for(let j=0;j<2;j++){
       const sign=j?1:-1,x=.237*sign;
       bone=6+j;
       oval(x,.358,0,.201,.18,.184,id===6?0xe9c288:navy,cloth,plain,segments(7,4,3));
       bone=13+j;
       if(med){
          pipe([x,.147,.021],[x,.287,.016],.114,.106,ivory,cloth,plain,false);
          pipe([x,.186,.02],[x,.212,.02],.116,.112,trim,cloth,plain,false)
       }
       bone=8+j;
       if(med){
          lathe(x,.067,[[.004,.144,.224],[.016,.17,.238],[.046,.172,.24],[.051,.163,.235]],coal,rubber,segments(20,10,6));
          lathe(x,.067,[[.044,.173,.241],[.066,.172,.24]],ivory,rubber,segments(20,10,6),false);
          lathe(x,.045,[[.064,.171,.235,.023],[.11,.173,.239,.028],[.149,.144,.212,.019],[.17,.123,.138,-.024],[.199,.12,.124,-.025]],actor.shoe,leather,segments(20,10,6));
          if(high)for(let i=0;i<2;i++)pipe([x-.068,.174-i*.013,.1+i*.055],[x+.068,.174-i*.013,.1+i*.055],.009,.009,ivory,cloth,6)
       }else oval(x,.095,.052,.17,.097,.242,actor.shoe,leather,6,3)
    }
    bone=1;
    lathe(0,0,lo?[[.374,.406,.324],[.678,.587,.447],[.991,.637,.546]]:
     [[.34,.371,.294,0,.79],[.413,.469,.367,0,.88],[.48,.497,.397],[.553,.547,.423],[.684,.596,.474],[.829,.634,.518],[.966,.646,.546,0,.83],[1.024,.612,.511,0,.68]],coat,cloth);
    const belt=id===1||id===3||office||id===11||id===4;
    if(belt){
       lathe(0,0,[[.388,.455,.361],[.403,.486,.395],[.473,.511,.414],[.483,.506,.409]],id===1||id===11?0x703817:dark,leather,wide,false);
       if(med){
          flat([[-.085,.391,.4],[.085,.391,.4],[.085,.484,.424],[-.085,.484,.424]],brass,metal);
          flat([[-.053,.412,.41],[.054,.412,.41],[.054,.461,.424],[-.053,.461,.424]],coal,leather);
          for(let i of [-1,1])switched(i*.282,.433,.332,.545*i,0,0,()=>{
             flat([[-.021,-.05,0],[.021,-.05,0],[.021,.056,.031],[-.021,.056,.031]],brass,leather)
          })
       }
    }else lathe(0,0,[[.372,.451,.358],[.421,.492,.386]],trim,cloth,wide,false);
    if(apron){
       const a=id===0?ivory:id===5?0x166659:0x884732;
       lathe(0,0,[[.345,.475,.396],[.541,.548,.433],[.664,.603,.486]],a,cloth,wide,false);
       flat([[-.251,.613,.4],[0,.613,.478],[0,.906,.559],[-.224,.906,.5]],a);
       flat([[.251,.613,.4],[0,.613,.478],[0,.906,.559],[.224,.906,.5]],a);
       if(med){
          for(let j of [-1,1]){pipe([.186*j,.775,.498],[.35*j,1.009,.451],.04,.044,a,cloth,plain,false);badge(.18*j,.825,.536,.026)}
          flat([[-.14,.44,.424],[.14,.44,.424],[.14,.607,.478],[-.14,.607,.478]],id===0?0xd5b084:trim)
       }
    }
    if(id===13)for(let i=0;i<3;i++){
       const y=.514+i*.136;
       lathe(0,0,[[y,.544+.052*i,.427+.048*i],[y+.061,.57+.05*i,.462+.047*i]],ivory,cloth,wide,false)
    }
    if(id===7||id===9){
       const light=id===7?0x81fffa:0x60dbed;
       lathe(0,0,[[.476,.518,.415],[.521,.54,.428]],light,glint,wide,false);
       if(med){
          strip([[-.032,.476,.413],[-.032,.724,.498],[-.032,.968,.55]],.018,navy,cloth);
          for(let z=0;z<3;z++)badge(.039,.592+.104*z,.46+.038*z,.022,navy);
          flat([[.117,.667,.481],[.328,.667,.416],[.328,.829,.456],[.117,.829,.53]],trim);
          flat([[.143,.762,.516],[.315,.762,.467],[.315,.798,.48],[.143,.798,.527]],light,glint)
       }
    }
    if(id===14){
       const teal=0x158e94,tan=0xa55732;
       // Weatherproof satchel, brass clasp, leather straps and rolled map.
       lathe(0,-.485,[[.346,.245,.108],[.387,.354,.168],[.483,.38,.191],[.785,.383,.204],[.925,.343,.172],[.959,.27,.119]],teal,cloth,wide);
       lathe(0,-.498,[[.668,.393,.211],[.749,.416,.217],[.897,.393,.19],[.938,.332,.165]],0x37b9ae,cloth,wide,false);
       for(const j of [-1,1]){
          strip([[.367*j,.457,-.282],[.439*j,.694,-.368],[.412*j,.961,-.426],[.412*j,1.009,.442],[.353*j,.749,.412],[.378*j,.469,.262]],.041,tan,leather);
          if(med){
             strip([[.201*j,.415,-.631],[.217*j,.699,-.683],[.204*j,.858,-.658]],.036,tan,leather);
             oval(.211*j,.626,-.706,.047,.044,.023,brass,metal,plain,5);
             badge(.351*j,.788,.448,.041)
          }
       }
       oval(0,.714,-.715,.099,.099,.025,brass,metal,plain,6);
       hoop(0,.714,-.741,.073,.073,.014,ivory,leather,plain);
       pipe([-.478,.907,-.636],[.468,.907,-.636],.075,.075,ivory,cloth,plain);
       for(const j of [-1,1]){
          pipe([.233*j,.907,-.636],[.31*j,.907,-.636],.078,.078,tan,leather,plain);
          if(med)pipe([.481*j,.907,-.636],[.469*j,.907,-.636],.037,.037,0x8c5538,cloth,plain)
       }
       // The front pocket carries an enamel miniature of the city mark.
       flat([[-.158,.521,.439],[.16,.521,.439],[.16,.777,.514],[-.158,.777,.514]],navy);
       if(med)for(let i=0;i<3;i++){
          const x=-.122+i*.083,y=.592+(.066*(i===1));
          flat([[x,y,.471+.023*(i===1)],[x+.068,y,.471+.023*(i===1)],[x+.068,y+.051,.49+.023*(i===1)],[x,y+.051,.49+.023*(i===1)]],i===1?brass:ivory)
       }
    }
    if(id===3){
       // A scalloped court cape with a golden clasp.
       lathe(0,-.104,[[.323,.639,.531,-.093],[.4,.638,.498,-.107],[.822,.611,.441,-.08],[.988,.661,.493,0]],0x83235b,cloth,wide,false);
       lathe(0,-.114,[[.303,.647,.535,-.085],[.341,.646,.529,-.084]],brass,metal,wide,false);
       flat([[-.132,.93,.561],[.132,.93,.561],[0,.673,.498]],0x4e1949);
       badge(0,.879,.579,.11,brass);badge(0,.882,.597,.065,0x4ef6d3)
    }
    const collar=bandana?trim:id===3?0xffedc7:ivory;
    lathe(0,0,[[.94,.622,.541],[.965,.668,.562],[1.011,.684,.577],[1.046,.663,.566],[1.056,.63,.554]],collar,cloth,wide);
    if(bandana){
       flat([[-.342,.996,.516],[.264,.993,.542],[-.118,.726,.534]],trim);
       if(med){
          oval(-.466,.961,.437,.092,.072,.077,trim,cloth,plain,4);
          flat([[-.435,.976,.459],[-.498,.989,.457],[-.605,.678,.397],[-.509,.705,.435]],trim);
          flat([[-.326,.931,.537],[.125,.946,.559],[-.135,.779,.539]],ivory)
       }
    }else if(office||id===4||id===12||id===9){
       for(let j of [-1,1]){
          flat([[.035*j,1.028,.591],[.372*j,1.028,.495],[.205*j,.838,.55]],0xd8e2f4);
          flat([[.035*j,1.028,.597],[.366*j,1.028,.504],[.205*j,.85,.556]],white)
       }
       if(id===12||id===10){
          for(let j of [-1,1])switched(.091*j,.941,.588,0,j*.202,0,()=>oval(0,0,0,.112,.083,.053,trim,cloth,plain,5));
          oval(0,.94,.63,.055,.053,.038,id===12?brass:0xe44b34,leather,plain,5);
          if(med)for(let i=0;i<3;i++)badge(0,.554+i*.1,.438+i*.044,.018,ivory)
       }else if(id===9){
          flat([[-.13,.943,.573],[.124,.943,.573],[0,.72,.553]],navy)
       }else{
          const tie=trim;
          flat([[-.048,.93,.606],[.048,.93,.606],[.077,.538,.519],[0,.46,.508],[-.077,.538,.519]],tie);
          oval(0,.987,.611,.086,.076,.044,tie,leather,plain,4);
          if(med)for(let i=0;i<3;i++){
             const y=.582+i*.114,a=.535+i*.026,w=.073-i*.009;
             flat([[-w,y-.028,a],[w,y+.026,a+.013],[w-.002,y+.053,a+.022],[-w,y-.003,a+.007]],id===4?brass:0x80b3e8)
          }
          if(med)badge(.321,.834,.46,.044)
       }
    }
    // Arms rotate at the shoulder. A single mitten and thumb stay joined
    // as the elbow swings. One hand can carry an object without tilting it.
    for(let j=0;j<2;j++){
       const s=j?1:-1,carrying=j&&(id===6||id===10||id===0);
       bone=4+j;
       const a=[s*.546,.778,.034],b=carrying?[s*.801,.682,.327]:[s*.824,.583,.203];
       oval(...a,.166,.164,.158,coat,cloth,plain,segments(7,4,3));
       pipe(a,b,.169,.12,coat,cloth,plain,false);
       const u=unit(b.map((v,k)=>v-a[k]));
       const at=d=>b.map((v,k)=>v+d*u[k]);
       pipe(at(-.082),at(.015),.134,.14,ivory,cloth,plain);
       if(med&&j===0&&(office||id===8)){
          pipe(at(-.125),at(-.067),.143,.147,navy,leather);
          const watch=at(-.097);
          oval(watch[0],watch[1]+.045,watch[2]+.123,.066,.066,.035,brass,metal,plain,5);
          oval(watch[0],watch[1]+.045,watch[2]+.146,.05,.05,.025,navy,eye,plain,4)
       }
       bone=10+j;
       const m=at(.119);
       oval(...m,.127,.128,.142,fur,fuzz,segments(16,9,6),segments(9,5,3));
       if(med){
          oval(m[0]-s*.072,m[1]+.046,m[2]+.073,.074,.077,.083,fur,fuzz,plain,5);
          if(high)for(let k=-1;k<=1;k++)oval(m[0]+s*.026,m[1]+k*.055-.016,m[2]+.084,.089,.042,.065,fur,fuzz,9,5)
       }
       if(carrying&&id!==0){
          switched(.647,.52,.579,-.15,0,0,()=>{
             const gold=id===6?0xffba10:0xf07230;
             lathe(0,0,[[0,.118],[.011,.144],[.031,.15],[.284,.164],[.293,.158]],gold,leather,segments(27,13,7),false);
             if(med)hoop(.183,.154,0,.084,.09,.026,gold,leather,segments(20,10,6));
             pipe([0,.27,0],[0,.278,0],.145,.145,0x662d18,leather,segments(22,11,6));
             if(med){
                switched(0,.283,0,0,0,pi/2,()=>hoop(0,0,0,.152,.152,.012,ivory,leather,segments(28,12,6)));
                for(let p of [-1,1])oval(.046*p,.172,.154,.011,.024,.011,coal,leather,8,5);
                const l=[];for(let k=-4;k<=4;k++)l.push([k*.018,.088+.003*k*k,.159-.001*k*k]);strip(l,.0095,coal,leather)
             }
          })
       }else if(carrying&&id===0){
          switched(.733,.755,.534,0,-.296,.14,()=>{
             oval(0,0,0,.115,.371,.122,0xe29438,cloth,plain,segments(12,8,4));
             if(med)for(let i=0;i<3;i++)switched(0,.074+.087*i,.108-.011*i,0,-.396,0,()=>oval(0,0,0,.093,.021,.015,0xffda90,cloth,9,4))
          })
       }
    }
    // Local trades are recognisable from the silhouette alone.
    bone=12;
    function peak(blue,accent,brim=true){
       lathe(0,0,[[0,.424,.396],[.074,.541,.476],[.148,.554,.477],[.209,.465,.403],[.237,.306,.26]],blue,cloth,wide);
       if(brim)oval(0,.042,.359,.408,.037,.302,coal,leather,segments(22,10,6),segments(7,4,3));
       lathe(0,0,[[.048,.513,.468],[.079,.544,.484]],accent,metal,wide,false);
       if(med)badge(0,.142,.486,.067,brass)
    }
    if(id===0)switched(-.056,1.861,.01,0,.104,0,()=>{
       lathe(0,0,[[0,.342,.31],[.208,.343,.308]],ivory,cloth,wide);
       for(let j=-1;j<=1;j++)oval(.239*j,.225-.027*Math.abs(j),0,.199,.17,.311,white,cloth,plain,segments(9,5,3));
       lathe(0,0,[[.028,.346,.316],[.073,.349,.321]],trim,cloth,wide,false)
    });
    if(id===1||id===11)switched(id===1?.092:-.126,1.786,.026,0,id===1?-.153:.162,.119,()=>{
       const fabric=id===1?navy:0x843939;
       if(id===11){
          lathe(0,0,[[0,.454,.394],[.115,.433,.367],[.341,.37,.33],[.386,.336,.281]],fabric,cloth);
          lathe(0,0,[[0,.56,.528],[.034,.565,.522]],fabric,leather)
       }else oval(0,.014,.005,.563,.193,.494,fabric,cloth,wide,segments(9,6,4));
       lathe(0,0,[[.027,.478,.419],[.11,.457,.388]],0x513321,leather,wide,false);
       for(let j of [-1,1]){
          const x=.163*j;
          oval(x,.093,.42,.144,.141,.055,0x215581,eye,plain,segments(8,4,3));
          hoop(x,.093,.438,.139,.139,.028,brass,metal,segments(22,12,8));
       }
    });
    if(id===2)switched(.106,1.845,.036,0,-.137,0,()=>{
       lathe(0,0,[[0,.367,.34],[.28,.294,.272]],0xa31554,cloth);
       lathe(0,0,[[.014,.371,.35],[.067,.369,.338]],brass,metal,wide,false);
       strip([[0,.313,0],[.182,.312,0],[.373,.26,.04],[.438,.1,.041]],.018,brass);
       oval(.455,.043,.052,.052,.124,.071,trim,cloth,plain,5);badge(0,.161,.33,.06)
    });
    if(id===3)switched(-.038,1.838,0,0,.076,.057,()=>{
       lathe(0,0,[[0,.399,.372],[.048,.426,.415],[.144,.426,.416],[.167,.442,.43]],brass,metal,wide);
       lathe(0,0,[[.022,.43,.422],[.051,.43,.426]],ivory,leather,wide,false);
       for(let j=0;j<7;j++){
          const a=tau*j/7;
          switched(.415*sin(a),0,.415*cos(a),a,0,0,()=>{
             const h=j===0?.407:.334;
             flat([[-.203,.143,-.038],[.203,.143,-.038],[0,h,.061]],brass,metal);
             oval(0,h,.052,.048,.048,.048,brass,metal,plain,5);
             if(med)badge(0,.128,.034,.053,j%2?0xff3b43:0x16c4b3)
          })
       }
    });
    if(id===4||id===8)switched(0,1.772,.114,0,id===8?-.103:.024,.145,()=>peak(id===4?navy:ivory,brass));
    if(id===5){
       switched(0,1.838,0,0,0,0,()=>{
          pipe([0,0,0],[0,.328,0],.027,.016,0x186749);
          for(let j of [-1,1])switched(j*.139,j<0?.303:.364,0,0,j<0?.925:-.867,0,()=>{
             oval(0,0,0,.087,.215,.053,j<0?0x2baf52:0x91d738,cloth,plain,segments(9,5,3));
             if(med)pipe([0,-.145,.046],[0,.106,.046],.009,.003,0xceff7d)
          })
       })
    }
    if(id===7)switched(0,1.787,.038,0,0,.084,()=>{
       oval(0,.003,.055,.679,.047,.531,brass,leather,wide,6);
       oval(0,.048,0,.499,.293,.444,trim,leather,wide,segments(13,6,4));
       oval(0,.112,0,.072,.266,.463,0xffb930,leather,plain,6);
       badge(0,.118,.462,.091,navy)
    });
    if(id===9||id===11){
       bone=2;
       const rim=id===9?0x233350:brass;
       for(let j of [-1,1]){
          hoop(j*.188,1.398,.704,.148,.148,.017,rim,metal);
          if(med)strip([[j*.334,1.42,.695],[j*.573,1.438,.418],[j*.772,1.404,.146]],.015,rim);
       }
       pipe([-.044,1.407,.705],[.044,1.407,.705],.014,.014,rim,metal)
    }
    bone=12;
    if(id===10)switched(-.155,1.922,.047,0,.169,.114,()=>{
       oval(0,0,.016,.395,.146,.372,navy,cloth,wide,segments(8,5,3));
       oval(-.034,.145,0,.057,.048,.057,brass,metal,plain,4);
       badge(.077,0,.387,.049)
    });
    if(id===12){
       const headband=[];
       for(let j=0;j<=20;j++){
          const a=pi*j/20;
          headband.push([.818*cos(a),1.383+.671*sin(a),0])
       }
       strip(headband,.044,navy,leather,plain);
       for(let j of [-1,1]){
          oval(j*.795,1.371,0,.114,.226,.241,navy,leather,plain,segments(11,6,4));
          oval(j*.887,1.371,.016,.061,.177,.183,trim,metal,plain,segments(10,5,3));
          if(med)oval(j*.941,1.371,.024,.018,.093,.099,ivory,glint,plain,6)
       }
    }
    if(id===13)switched(.071,1.783,.067,0,-.174,.109,()=>{
       oval(0,.051,0,.423,.21,.398,trim,cloth,wide,segments(9,6,3));
       oval(0,-.005,.383,.412,.045,.271,0xe03c35,leather,wide,segments(8,4,3));
       oval(0,.26,0,.07,.039,.07,0xe03c35,cloth,plain,4);
       if(med)badge(0,.118,.381,.069,0xfff2cf)
    });
    if(id===14)switched(.061,1.858,-.021,0,-.156,.034,()=>{
       // Ribbed watch cap, contrasting fold, cream pom and scout badge.
       lathe(0,0,[[-.098,.486,.439],[.032,.513,.451],[.167,.435,.387],[.269,.291,.273],[.34,.085,.124]],0xd93222,cloth,wide);
       lathe(0,0,[[-.12,.516,.455],[-.11,.547,.479],[-.025,.554,.494],[.009,.521,.476]],trim,cloth,wide);
       if(med){
          lathe(0,0,[[-.078,.556,.49],[-.054,.56,.496]],ivory,thread,wide,false);
          for(let i=0;i<(high?24:12);i++){
             const a=i*tau/(high?24:12);
             strip([[sin(a)*.514,.021,cos(a)*.449],[sin(a)*.441,.168,cos(a)*.395],[sin(a)*.308,.255,cos(a)*.287]],.013,0xf64b28,cloth,4)
          }
          badge(.124,.08,.429,.071)
       }
       oval(.015,.371,0,.139,.133,.139,ivory,fuzz,segments(21,12,6),segments(12,7,4))
    });
    const shared=heads[level],out=new Float32Array(shared.length+t.length);
    out.set(shared);out.set(t,shared.length);
    cache.set(key,out);return out
 }
 // Place a short leg segment between two targets in the local sagittal
 // plane. Only its length changes. The radius of the cuff is preserved and
 // the two end points meet exactly, even on a seated or sloping character.
 function link(root,x,y,z,y2,z2,ay,az,by,bz){
    const dy=ay-by,dz=bz-az;
    const h=Math.sqrt(Math.max(.00001,dy*dy+dz*dz-(z2-z)**2));
    return join(root,pivot(x,y,z,0,0,Math.atan2(z2-z,h)-Math.atan2(dz,dy),0,ay-y,az-z,h/(y-y2)))
 }
 const ease=u=>u*u*(3-2*u);
 function legs(m,o,j,walk,bob,q,t){
    const x=(j?1:-1)*.237,sit=!!o.sit;
    // In stance the shoe moves exactly one stride backwards relative to
    // the pelvis. The swing curve also has this velocity at either seam.
    const u=clamp((q-.529)/.471),arc=sin(pi*u),swing=arc*arc*walk;
    const step=walk*(o.stride||.921)*(.2645-q+ease(u));
    const kick=sit?.181*sin(t*3.295+j*pi):0;
    let roll=swing*(.288-.553*u)-(sit?.254-kick:0);
    let lift=swing*(.104+.027*cos(pi*u))+(sit?.083-.196*kick:0);
    let ay=.147+lift,az=.021+step+(sit?.221-.181*kick:0);
    if(o.bike){
       const peg=o.bike.stand?[0,.026,.016]:Sky.bicycle.pedal(o.bike.angle,j);
       lift=(peg[1]-Sky.bicycle.seat+.0013)/o.scale;
       ay=.147+lift;az=peg[2]/o.scale-.023;roll=.043*sin(o.bike.angle+j*pi)
    }
    const hy=.423+bob,hz=0,dy=hy-ay,dz=az-hz;
    const bend=(.008+(o.bike?.043:0)+swing*.073+(sit?.064:0))/Math.max(.07,Math.hypot(dy,dz));
    const ky=(hy+ay)*.5+dz*bend,kz=(hz+az)*.5+dy*bend;
    m[6+j]=link(m[0],x,.423,0,.287,.016,hy,hz,ky,kz);
    m[13+j]=link(m[0],x,.287,.016,.147,.021,ky,kz,ay,az);
    m[8+j]=join(m[0],pivot(x,.147,.021,j?.083:-.083,0,roll,0,lift,az-.021))
 }
 // Anchor a sleeve to a moving shoulder and a stationary grip. The
 // correction is a rank-one stretch along the sleeve, leaving its width
 // unchanged, including on the smaller commuters.
 function onBars(m,o,j,wrist){
    const sign=j?1:-1,a=[sign*.532,.798,.052];
    const target=Sky.bicycle.bar(o.bike.steer||0,j);
    target[1]-=Sky.bicycle.seat;
    // The mitt is knit past the cuff. Aim its palm at the leather grip.
    const u=M.unit(wrist.map((v,i)=>v-[sign*.546,.778,.034][i]));
    const off=M.pos(M.matrix(0,0,0,0,.119,0,-.213),...u);
    const b=target.map((v,i)=>v/o.scale-off[i]);
    const hip=M.pos(m[1],...a),grip=M.pos(m[0],...b);
    const p=M.pos(m[1],...wrist),v=wrist.map((x,i)=>x-a[i]),inv=1/M.dot(v,v);
    const arm=m[1].slice();
    for(let k=0;k<3;k++){
       for(let i=0;i<3;i++)arm[i*3+k]+=v[i]*(grip[k]-p[k])*inv;
       arm[k+9]=hip[k]-a[0]*arm[k]-a[1]*arm[k+3]-a[2]*arm[k+6]
    }
    m[4+j]=arm;
    m[10+j]=join(m[0],pivot(...wrist,0,0,-.213,...b.map((x,i)=>x-wrist[i])))
 }
 // Rotate the circular sleeve onto a new shoulder-to-wrist segment.
 // Stretch along that segment only. A mitten then lands at the surface
 // of its own piano key, without inheriting the sleeve stretch.
 function onKeys(m,o,j,wrist){
    const base=[(j?1:-1)*.546,.778,.034],grip=o.wrists[j].slice();
    grip[1]-=o.y;grip[2]=1.313-grip[2];
    const q=grip.map(v=>v/o.scale),end=M.pos(m[0],...q),start=M.pos(m[1],...base);
    const axis=wrist.map((x,i)=>x-base[i]),target=end.map((x,i)=>x-start[i]);
    const a=M.unit(axis),b=M.unit(target),normal=M.cross(a,b),div=Math.max(.0001,1+M.dot(a,b));
    const mat=[],scale=Math.sqrt(M.dot(target,target)/M.dot(axis,axis));
    for(let i=0;i<3;i++){
       const dir=[0,0,0];dir[i]=1;
       const v=M.cross(normal,dir),u=M.cross(normal,v);
       for(let k=0;k<3;k++)mat.push((dir[k]+v[k]+u[k]/div)*o.scale+b[k]*a[i]*(scale-o.scale))
    }
    for(let k=0;k<3;k++)mat.push(start[k]-base[0]*mat[k]-base[1]*mat[k+3]-base[2]*mat[k+6]);
    m[4+j]=mat;
    m[10+j]=join(m[0],pivot(...wrist,0,0,-.108,...q.map((x,i)=>x-wrist[i])))
 }
 function bones(o,time){
    const {x,y,z,yaw,scale}=o;
    const t=time+(o.seed||0)*.5973,walk=o.walk||0,p=o.phase||0;
    const near=o.look||0,wave=o.wave||0,sway=cos(p*tau),s=sin(p*tau);
    const bob=walk*(.022-.024*cos(p*tau*2))+.012*sin(3.52*t)+.026*wave*Math.abs(sin(t*5));
    const spin=-.057*sway*walk+.017*sin(t*2.3)-(o.cabin?.461*wave:0);
    const lean=.023*s*walk-.026*sin(t*2.23)+.045*wave-(o.bank||0)*.953;
    const root=M.matrix(x,y,z,yaw,scale,0,-(o.slope||0));
    if(o.bike&&!o.bike.stand&&o.slope){
       // Pitch about the bicycle's ground contact, not the rider's waist.
       for(let j=0;j<3;j++)root[9+j]+=(root[3+j]/scale-(j===1?1:0))*Sky.bicycle.seat
    }
    const torso=join(root,pivot(0,.43,0,spin,lean,.019*walk+.174*(o.board||0)+(o.bike?.096:0),.032*s*walk,bob,0));
    const dt=o.since??8;
    const pitch=(o.tilt||0)+.019*sin(t*2.317)+wave*.047*sin(6.58*dt)-.043*near;
    const head=join(torso,pivot(0,1.069,0,(o.turn||0)+.061*sin(1.38*t)-spin*.52,lean*-.43+.021*sin(t*1.67)+.069*wave,pitch));
    const b=t%4.103,blink=Math.min(Math.abs(b-1.088),o.seed%3===0?Math.abs(b-1.351):1);
    const open=.071+.929*ease(clamp((blink-.019)/(b<1.088?.061:.114)));
    const glance=.015*Math.tanh(4*sin(t*1.83))*(1-.72*near);
    const eyes=join(head,pivot(0,1.391,.633,0,0,0,glance,.004*cos(t*2.38),0,open));
    const m=[root,torso,head,eyes];
    // Follow-through in the soft brim. Keep glasses attached to the face.
    const lag=walk*sin(2*tau*p-.5),tip=wave*sin(dt*6.58-.64);
    m[12]=join(head,pivot(0,1.803,.02,0,-.031*walk*sway-.036*tip,.034*lag-.034*tip,0,-.007*lag,0));
    for(let j=0;j<2;j++){
       const sign=j?1:-1,carry=j&&[0,6,10].includes(o.id);
       const hi=j?0:wave;
       const roll=sign*(.086-(o.cabin?.647-.964*hi:0)+.524*(o.board||0)+.044*sin(t*3.115)+hi*(1.155+.314*sin(dt*10.43)));
       const typing=(o.typing||0)*(1-hi),sit=o.sit?1:0;
       const swing=-sign*walk*sway*(carry?.104:.812);
       const reach=typing*(carry?.23:.637)+.137*sit+(o.cabin?.366*(1-hi):0);
       m[4+j]=join(torso,pivot(sign*.532,.798,.052,.054*hi-sign*reach,roll,swing+.146*hi+typing*(carry?0:-.825+.141*sin(t*9.79+j*pi)),-.047*hi,.035*hi+.067*sit,.047*hi+.076*typing));
       // The free hand follows the sleeve with a delay. A steady wrist
       // counters the shoulder pitch when an actor is holding hot coffee.
       const wrist=carry?[sign*.801,.682,.327]:[sign*.824,.583,.203];
       const flex=hi*.358*sin(10.43*dt-.827)+sign*.084*walk*sin(tau*p-.5);
       const turn=hi*.15*cos(10.43*dt)+typing*.096*sin(t*9.79+j*pi-1.125);
       m[10+j]=join(m[4+j],pivot(...wrist,turn,carry?-roll*.72:sign*flex,carry?-swing:turn-.114*swing));
       if(o.wrists)onKeys(m,o,j,wrist);
       else if(o.bike&&hi<1&&!carry){
          const shoulder=m[4+j],hand=m[10+j];
          onBars(m,o,j,wrist);
          if(hi>0){
             const t=ease(hi);
             m[4+j]=m[4+j].map((v,k)=>v+(shoulder[k]-v)*t);
             m[10+j]=m[10+j].map((v,k)=>v+(hand[k]-v)*t)
          }
       }
       legs(m,o,j,walk,bob,(p+(j?.5:0))%1,t)
    }
    return m
 }
 function palette(o){
    const a=o.id===14?scout:cast[o.id];
    return [o.color||a.plush,o.coat||a.coat,o.trim||a.trim]
 }
 // The standalone CPU renderer projects the same posed vertices using
 // diffuse sky fill and a broad rim. It is also used to paint small badges.
 function raw(o,time,level=1){
    const m=bones(o,time),colors=palette(o),d=build(o.id,level);
    const a=new Float32Array(d.length/3);
    let j=0;
    for(let i=0;i<d.length;i+=30){
       let lum=0;
       for(let k=i;k<i+30;k+=10){
          const b=m[d[k+3]],x=d[k],y=d[k+1],z=d[k+2];
          for(let l=0;l<3;l++)a[j++]=b[l]*x+b[l+3]*y+b[l+6]*z+b[l+9];
          const u=d[k+4],v=d[k+5],w=d[k+6],s=1/o.scale;
          const nx=(u*b[0]+v*b[3]+w*b[6])*s,ny=(u*b[1]+v*b[4]+w*b[7])*s,nz=(u*b[2]+v*b[5]+w*b[8])*s;
          lum+=d[k+7]*(.712+.13*ny+.319*Math.max(0,-.498*nx+.65*ny+.488*nz))
       }
       const c=d[i+8],rgb=c<0?colors[-1-c]:c;
       a[j++]=d[i+9]===glint?-rgb-1:M.tint(rgb,lum/3)
    }
    return a
 }
 const badges=new Map();
 function portrait(id){
    if(!badges.has(id)){
       const model=raw({id,seed:3,x:0,y:0,z:0,scale:1,yaw:.256,wave:.88,since:1.65},1.213,2);
       const img=Sky.raster.make(Sky.raster.view(228,228,2.369,0,.062,[0,1.163,0]),[model],{shadow:0,ao:true}).canvas;
       badges.set(id,img)
    }
    return badges.get(id)
 }
 return {cast,swatches,build,bones,raw,palette,portrait,has,store,transfer}
})();

