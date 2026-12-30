'use strict';
// A real topiary garden on D6. The engraved map, physical hedges, hints
// and pathfinding all read the same little graph.
Sky.hedge=(()=>{
 const R=Sky.rules,{sin,cos,shine,rng,tau,tint}=Sky.mesh,{tile,line,tree,leaf}=Sky.world;
 const n=28,park=R.spots[n],N=9,D=.829,limit=(N/2)*D,origin=(N-1)/2;
 const source=76,gate=4;
 const doors=[-N,1,N,-1],H=tau*.25;
 const crown=0xeed998,cream=0xefe3bf,plinth=0x446256,shadow=0x15594b;
 const lamp=shine(0xffe579),jade=shine(0x91ffe5);
 const ready=(s,k)=>k===n&&R.openCity(s)&&s.slots[n]===-1;
 const cell=i=>[(i%N-origin)*D,(Math.floor(i/N)-origin)*D];
 const locate=(x,z)=>Math.round((z-park.z)/D+origin)*N+Math.round((x-park.x)/D+origin);
 function plan(){
    const r=rng(19675401),mask=new Uint8Array(N*N);
    const open=(j,d)=>{
       const k=j+doors[d];mask[j]|=1<<d;mask[k]|=1<<((d+2)%4);return k
    };
    const inside=(j,d)=>d===0?j>=N:d===2?j<N*N-N:d===1?j%N<N-1:j%N>0;
    const stack=[source];
    for(let k=0;k<3;k++)stack.push(open(stack.at(-1),0));
    while(stack.length){
       const j=stack.at(-1),a=[];
       for(let d=0;d<4;d++)if(inside(j,d)&&!mask[j+doors[d]])a.push(d);
       if(!a.length)stack.pop();
       else stack.push(open(j,a[Math.floor(r()*a.length)]))
    }
    // Braiding dead ends creates choices and short circuits on the return leg.
    for(let k=0;k<25;k++){
       const j=Math.floor(r()*N*N),d=Math.floor(r()*4);
       if(inside(j,d))open(j,d)
    }
    return mask
 }
 const mask=plan(),lamps=[source-2*N,19,34];
 function neighbors(i){
    const a=[];
    for(let d=0;d<4;d++)if(mask[i]&(1<<d))a.push(i+doors[d]);
    return a
 }
 function path(start,end){
    const seen=new Map([[start,-1]]),todo=[start];
    for(let i=0;i<todo.length;i++){
       const j=todo[i];
       if(j===end){
          const a=[];
          for(let k=j;k!==-1;k=seen.get(k))a.push(k);
          return a.reverse()
       }
       for(const k of neighbors(j))if(!seen.has(k)){seen.set(k,j);todo.push(k)}
    }
    return []
 }
 function wallList(){
    // Coalesce the short spans to keep the hedge maze cheap at skyline scale.
    const out=[];
    for(let horizontal of [true,false])for(let j=0;j<=N;j++){
       let start=-1;
       for(let i=0;i<=N;i++){
          const q=horizontal?j*N+i:i*N+j;
          const gap=horizontal&&i===origin&&(j===N||j===0);
          const solid=i<N&&!gap&&(j===N||!(mask[q]&(horizontal?1:8)));
          if(solid&&start<0)start=i;
          if(!solid&&start>=0){
             const mid=(start+i)*D*.5-limit,d=j*D-limit;
             out.push(horizontal?[mid,d,i-start,0]:[d,mid,i-start,H]);start=-1
          }
       }
    }
    return out
 }
 const walls=wallList();
 function arch(m,z,sign){
    m.at(0,0,z,sign===1?0:Math.PI,1,()=>{
       for(let d of [-1,1]){
          m.block(.362*d,.327,0,.121,.673,.148,plinth,.084,.107);
          m.box(.362*d,.129,0,.142,.146,.151,cream);
          m.box(.362*d,.602,0,.117,.067,.154,crown);
          m.cyl(.362*d,.723,0,.032,.213,lamp,6,.061);
          m.cyl(.362*d,.848,0,.072,.072,plinth,6,.011)
       }
       m.ring(0,.514,0,.362,.119,.178,cream,18,-H,H);
       for(let side of [-1,1]){
          m.ring(0,.524,.095*side,.325,.025,.012,lamp,16,-H,H);
          m.beam([0,.875,0],[0,.875,side*.117],.179,plinth,14);
          m.ring(0,.875,.121*side,.175,.026,.043,crown,16);
          for(let k=0;k<4;k++){
             const a=H*k;
             m.box(.127*cos(a),.875+.127*sin(a),.129*side,.024,.024,.017,lamp)
          }
          m.beam([0,.875,.139*side],[.05,.818,.139*side],.009,cream,4);
          m.beam([0,.875,.139*side],[-.052,.983,.139*side],.007,cream,4)
       }
       m.cyl(0,1.114,0,.076,.174,crown,7,.007)
    })
 }
 function build(m){
    const r=rng(28661);
    tile(m,0,.004,0,9.09,9.09,0x61935d);
    tile(m,0,.015,0,D*N,D*N,0xe6c281);
    for(let j=0;j<=N;j++){
       const x=j*D-limit;
       line(m,x,-limit,x,limit,.251,.019,0xdabb84);
       line(m,-limit,x,limit,x,.251,.019,0xdabb84)
    }
    for(let j=0;j<N*N;j++){
       const [x,z]=cell(j);
       tile(m,x,.0221,z,.426,.427,tint(0xf4ddae,.928+.068*r()));
       if(j%3===2)m.at(x,.025,z,tau/8,1,()=>tile(m,0,0,0,.081,.081,0xb5784b))
    }
    for(const [x,z,k,a] of walls)m.at(x,0,z,a,1,()=>{
       const h=.324+r()*.066,w=D*k;
       m.box(0,.066,0,w+.146,.128,.132,plinth);
       m.box(0,.178,0,w+.163,.247,.175,tint(shadow,.861+r()*.331));
       m.block(0,(h+.236)*.5,0,w+.184,h-.236,.197,tint(0x388652,.923+.187*r()),w+.108,.103);
       m.box(0,.103,0,w+.153,.027,.189,0xb89755);
       for(let j=0;j<k;j++){
          const u=(j-(k-1)*.5)*D;
          if(r()<.24)m.cyl(u,h+.066,0,.107,.242,0x529e5c,5,.029);
          for(let d of [-1,1])if(r()<.572){
             const x=u+(r()-.5)*.512,y=.147+r()*.104;
             m.poly([[x-.047,y,.093*d],[x,y+.061,.095*d],[x+.047,y,.093*d],[x,y-.042,.096*d]],r()<.422?0xd68f74:0x58ad63)
          }
       }
    });
    for(let d of [-1,1]){
       line(m,0,4.54*d,0,3.481*d,.498,.027,cream);
       arch(m,limit*d,d);
       for(let k=0;k<4;k++)m.at(0,0,0,k*H,1,()=>{
          for(let j=1;j<5;j++){
             const x=j*.913*d;
             if(j===4&&d===1)continue;
             if(j%2===1)tree(m,x,4.114,.737+r()*.524,leaf[k+1],r);
             else m.block(x,.231,4.137,.238,.436,.241,0x449465,.176,.179)
          }
       })
    }
    for(const j of lamps){
       const [x,z]=cell(j);
       m.cyl(x,.021,z,.217,.027,plinth,10);
       m.cyl(x,.036,z,.162,.018,crown,10);
       m.cyl(x,.045,z,.141,.012,shadow,10)
    }
 }
 function beacon(m,x,y,z,time,on){
    m.at(x,y,z,.967*time,1,()=>{
       const points=[[-.049,0,0],[0,0,.049],[.049,0,0],[0,0,-.049]];
       for(let j=0;j<4;j++){
          m.poly([points[j],points[(j+1)%4],[0,.067,0]],on?lamp:jade);
          m.poly([points[(j+1)%4],points[j],[0,-.061,0]],on?0xef9b41:0x269692)
       }
       if(on)m.ring(0,0,0,.091,.012,.012,0xf5bf52,9)
    },.329)
 }
 function live(m,s,cam,t,visible){
    if(!ready(s,n)||!visible(park.x,park.z,.25,5.172))return;
    const bits=cam.hedge||0;
    for(let j=0;j<lamps.length;j++){
       const [x,z]=cell(lamps[j]);
       if(bits&1<<j)continue;
       const y=.193+.016*sin(t*2.06+j);
       beacon(m,park.x+x,y,park.z+z,t+2*j,true)
    }
    if(bits===7){
       const [x,z]=cell(gate);beacon(m,park.x+x,.234,park.z+z-.056,t,false)
    }
 }
 return {n,N,D,park,gate,source,cell,locate,ready,neighbors,path,lamps,limit,walls,build,live}
})();
