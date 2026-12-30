'use strict';
// The walking map is baked from each neighborhood's original triangles as it comes into view.
// Every cell holds a ground elevation in millimetres of model space and a solid flag.
Sky.footpaths=(()=>{
  const W=Sky.world,R=Sky.rules,clamp=W.clamp;
  const N=256,L=N/10,step=1/L,pad=.036*L,sole=.083,head=.211;
  const solid=128,shift=32;
  const cache=[],queue=new Uint16Array(N*N),seen=new Uint8Array(N*N);
  const row=z=>z>=14.21?Math.min(5,Math.max(4,Math.floor((z+25)*.1))):z<=5.79?Math.max(0,Math.min(3,Math.floor((z+35)*.1))):-1;
  function siteAt(x,z){
    if(Math.abs(x)>25.42||Math.abs(z)>35.42)return -1;
    const j=row(z);
    return j<0?-1:5*j+clamp(Math.floor((x+25)*.1),0,4)
  }
  const bridge=x=>x< -20?-25:x< -5?-15:x<15?5:25;
  const half=b=>b===5?.512:b===-15?.456:.472;
  // Index the actual lamp posts, traffic signals and rail columns only once per network.
  // The sloping river decks are treated continuously, independently of the terrain grid.
  const bins=new Map();
  function shared(key,data){
    if(bins.has(key))return bins.get(key);
    const groups=R.spots.map(()=>[]);
    for(let t=0;t<data.length;t+=10){
      const lo=Math.min(data[t+1],data[t+4],data[t+7]),hi=Math.max(data[t+1],data[t+4],data[t+7]);
      if(hi<sole||lo>head)continue;
      const x1=Math.min(data[t],data[t+3],data[t+6])-.04,x2=Math.max(data[t],data[t+3],data[t+6])+.04;
      if(x1>25||x2< -25)continue;
      const z1=Math.min(data[t+2],data[t+5],data[t+8])-.04,z2=Math.max(data[t+2],data[t+5],data[t+8])+.04;
      if(z1>35||z2< -35||z1>4.88&&z2<15.12)continue;
      for(const p of R.spots)if(p.x+5>=x1&&p.x-5<=x2&&p.z+5>=z1&&p.z-5<=z2)groups[p.n].push(t)
    }
    bins.set(key,groups);
    return groups
  }
  // Clip a wall to the body-height interval before projecting. This lets walkers
  // go under archways, elevated trains, skybridges and the wings of the terminal.
  function clip(p,y,above){
    const q=[];
    let a=p[p.length-1];
    for(const b of p){
      const sa=above?a[1]>=y:a[1]<=y,sb=above?b[1]>=y:b[1]<=y;
      if(sa!==sb){
        const k=(y-a[1])/(b[1]-a[1]);
        q.push([a[0]+k*(b[0]-a[0]),y,a[2]+k*(b[2]-a[2])])
      }
      if(sb)q.push(b);
      a=b
    }
    return q
  }
  function stamp(grid,points,height){
    // A conservative scanline also catches vertical faces whose horizontal
    // projections have zero area. Round up by one pedestrian radius.
    const wall=height===solid,d=wall?pad:0;
    let top=Infinity,bottom=-Infinity;
    for(const p of points){top=Math.min(top,p[2]);bottom=Math.max(bottom,p[2])}
    const end=Math.min(N-1,Math.floor(bottom+d));
    for(let j=Math.max(0,Math.floor(top-d));j<=end;j++){
      const z0=j-d,z1=j+1+d;
      let a=points[points.length-1],l=Infinity,r=-Infinity;
      for(const b of points){
        let x=a[0],y=b[0],z=a[2],w=b[2];a=b;
        if(z>w){const f=x;x=y;y=f;const t=z;z=w;w=t}
        if(w<z0||z>z1)continue;
        const change=(y-x)/(w-z||1);
        if(z<z0)x+=(z0-z)*change;
        if(w>z1)y-=(w-z1)*change;
        l=Math.min(x,y,l);r=Math.max(x,y,r)
      }
      let i=Math.max(0,Math.floor(l-d))+j*N;
      const last=Math.min(N-1,Math.floor(r+d))+j*N;
      if(wall)for(;i<=last;i++)grid[i]|=solid;
      else for(;i<=last;i++)if((grid[i]&127)<height)grid[i]=(grid[i]&solid)|height
    }
  }
  function bake(g,p,data,indices=null){
    const offX=5-p.x,offZ=5-p.z;
    function vertex(j){return [(offX+data[j])*L,data[j+1],(offZ+data[j+2])*L]}
    const length=indices?indices.length:data.length;
    for(let j=0;j<length;j+=indices?1:10){
      const t=indices?indices[j]:j;
      const a=data[t+1],b=data[t+4],c=data[t+7],lo=Math.min(a,b,c),hi=Math.max(a,b,c);
      if(lo>head||hi<-.03)continue;
      if(hi<sole){
        if(hi-lo>.029)continue;
        stamp(g,[vertex(t),vertex(t+3),vertex(t+6)],shift+Math.round(hi*1e3))
      }else{
        let poly=[vertex(t),vertex(t+3),vertex(t+6)];
        if(lo<sole)poly=clip(poly,sole,true);
        if(hi>head)poly=clip(poly,head,false);
        if(poly.length)stamp(g,poly,solid)
      }
    }
  }
  function connect(g){
    // Close hollow interiors. A visitor can only land where a path leads to a street.
    let tail=0;
    seen.fill(0);
    const visit=i=>{if(!seen[i]&&g[i]<solid){seen[i]=1;queue[tail++]=i}};
    for(let j=0;j<N;j++){visit(j);visit(j*N);visit(j*N+N-1);visit(N*(N-1)+j)}
    for(let h=0;h<tail;h++){
      const i=queue[h],u=i%N;
      if(u)visit(i-1);if(u<N-1)visit(i+1);
      if(i>=N)visit(i-N);if(i<N*(N-1))visit(i+N)
    }
    for(let i=0;i<g.length;i++)if(!seen[i])g[i]|=solid
  }
  let base=null;
  function map(s,n){
    const id=s.slots[n],future=R.openCity(s),key=id+20*(future?2:s.levels[4]?1:0)+(Sky.streetlife?64:0);
    if(cache[n]?.key===key)return cache[n].grid;
    const p=R.spots[n],grid=new Uint8Array(N*N);
    grid.fill(shift+2);
    if(id<0&&!future)for(let j=12;j<N-12;j++)grid.fill(shift-12,j*N+12,(j+1)*N-12);
    if(!base&&Sky.scene?.blocks&&Sky.suburbs)base=Sky.scene.blocks(s).parts[0].data;
    if(base)bake(grid,p,base,shared('streets',base)[n]);
    const rail=Sky.network?.transit(s);
    if(rail)bake(grid,p,rail.data,shared(rail.key,rail.data)[n]);
    bake(grid,p,W.district(id,n,future).data);
    if(Sky.streetlife)bake(grid,p,Sky.streetlife.block(s,n).data);
    connect(grid);
    cache[n]={key,grid};
    return grid
  }
  function canStand(s,x,z){
    if(s.opening&&Sky.opening.blocks(s.opening,x,z))return false;
    if(Math.abs(x)>25.42&&Sky.bay)return Sky.bay.walk(x,z);
    if(!(Math.abs(x)<=25.42&&Math.abs(z)<=35.42))return false;
    if(z>5.001&&z<14.999){
      if(s.quay&&Sky.quay.walk(s,x,z))return true;
      const b=bridge(x),d=Math.abs(x-b);
      if(d<=half(b))return true;
      // There is a continuous walkway on each quay, interrupted by the
      // bridge balustrades. A bridge is entered from its road, never the side.
      if((z>5.79&&z<14.21)||d<=(b===5?.76:.64))return false;
      const j=Math.round(x/.493),u=j*.493;
      if(Math.abs(x-u)<.061&&!W.bridgeHeights.has(Math.round(u))){
        const v=Math.abs(z-10);
        if(j%4===1&&Math.abs(v-4.509)<.064||j%8===0&&Math.abs(v-4.339)<.055)return false
      }
      return true
    }
    const n=siteAt(x,z),p=R.spots[n];
    const u=(x-p.x+5)*L,v=(z-p.z+5)*L;
    if(u<0||v<0||u>=N||v>=N)return true;
    return map(s,n)[(u|0)+(v|0)*N]<solid
  }
  function ground(s,x,z){
    if(Math.abs(x)>25.42&&Sky.bay)return .034;
    if(z>4.85&&z<15.15){
      if(s.quay&&Sky.quay.walk(s,x,z))return .023;
      const b=bridge(x),d=Math.abs(x-b);
      if(d<=half(b)){
        const level=W.deckY(b,z)+(d<.435?.024:.014);
        return .003+(level-.003)*clamp((5.15-Math.abs(z-10))/.15)
      }
      if(z>5&&z<15)return Math.abs(z-10)<4.5?.004:.002
    }
    const n=siteAt(x,z);
    if(n<0)return 0;
    const p=R.spots[n],a=(x-p.x+5)*L-.5,b=(z-p.z+5)*L-.5;
    if(a<0||b<0||a>=N-1||b>=N-1)return .003;
    const g=map(s,n),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,t=i+j*N;
    // Bilinear interpolation takes the edge off curbs and small surface changes.
    const h=((g[t]&127)*(1-u)+(g[t+1]&127)*u)*(1-v)+((g[t+N]&127)*(1-u)+(g[t+N+1]&127)*u)*v;
    return (h-shift)*.001
  }
  function clear(s,x,z){
    if(Sky.bay?.walk(x,z))return [x,z];
    x=Number.isFinite(x)?clamp(x,-25.42,25.42):0;z=Number.isFinite(z)?clamp(z,-35.42,35.42):0;
    if(canStand(s,x,z))return [x,z];
    if(z>5&&z<15){
      const b=bridge(x),shore=z<10?4.91:15.09;
      if(Math.abs(x-b)<Math.abs(z-shore))return [b,z];
      z=shore;if(canStand(s,x,z))return [x,z]
    }
    // Recover from a construction change or a landing inside a building.
    // Search outward in rings, with enough samples to hit a one-cell path.
    for(let j=1;j<=132;j++){
      const r=j*step,N=7*j;
      for(let i=0;i<N;i++){
        const a=i*Math.PI*2/N,u=x+r*Math.sin(a),v=z+r*Math.cos(a);
        if(canStand(s,u,v))return [u,v]
      }
    }
    return [5,10]
  }
  function walk(s,x,z,dx=0,dz=0){
    if(!canStand(s,x,z))[x,z]=clear(s,x,z);
    if(!Number.isFinite(dx+dz))return [x,z];
    // Steps smaller than a cell prevent crossing a wall on a slow frame.
    const speed=Math.max(Math.abs(dx),Math.abs(dz));
    const steps=Math.ceil(Math.min(80,speed)*L*1.32);
    if(!steps)return [x,z];
    dx/=steps;dz/=steps;
    if(speed>80){dx*=80/speed;dz*=80/speed}
    for(let i=0;i<steps;i++){
      const u=clamp(x+dx,-34.42,34.42),v=clamp(z+dz,-35.42,35.42);
      if(canStand(s,u,v)){x=u;z=v;continue}
      if(Math.abs(dx)>=Math.abs(dz)){
        if(u!==x&&canStand(s,u,z)){x=u;continue}
        if(v!==z&&canStand(s,x,v)){z=v;continue}
      }else{
        if(v!==z&&canStand(s,x,v)){z=v;continue}
        if(u!==x&&canStand(s,u,z)){x=u;continue}
      }
      break
    }
    return [x,z]
  }
  // Ground-level views use the district's own streets. Approach and target are
  // offsets from its center. The last value is the upward camera pitch.
  const arrivals=[
    [.159,1.703,-2.31,-2.36,.346],   // Windmill
    [0,2.14,-2.41,-1.87,.294],       // Foundry
    [.13,.78,-2,-2.38,.331],         // Bazaar
    [1.51,0,-2.13,-2.14,.442],       // Keep and gates
    [.09,-1.64,-1.42,2.07,.247],     // Station clock
    [.048,1.29,-2.31,-2.32,.419],    // Terraces
    [0,3.8,0,-1.94,.381],            // Twin towers and skybridge
    [.12,1.714,-2.37,-2.42,.433],    // Solar plant
    [.08,1.71,2.56,-2.71,.435],      // Concourse and control tower
    [.07,1.7,-2.32,-2.29,.423],      // Labs
    [2.128,.123,-2.17,-2.23,.519],   // Civic hall
    [1.449,-.08,-1.27,-1.41,.422],   // Port clocktower
    [.03,2.03,-2.41,-2.34,.29],      // Apartment blocks
    [-.43,-4.983,-2.09,-2.86,.443]   // Ferris wheel
  ];
  const approach=(s,id)=>id===10&&R.openCity(s)?[0,4.975,0,0,.832]:arrivals[id]||[0,3.91,0,0,.113];
  function spawn(s,n,yaw){
    if(!R.spots[n])n=17;
    const p=R.spots[n],id=s.slots[n];
    if(Number.isFinite(yaw)){
      const [x,z]=clear(s,p.x-4.29*Math.sin(yaw),p.z-4.29*Math.cos(yaw));
      return {x,z,yaw,pitch:.18}
    }
    const name=id<0&&R.openCity(s)?Sky.utopia.gardens(n)[0]:'';
    const a=name==='Rain Garden'?[.975,3.922,-.521,-1.127,.056]:
       name==='The Lyre'?[0,3.883,0,-.91,-.041]:
       name==='Sky Terrace'?[.069,2.702,-1.57,-1.941,.231]:
       name==='The Orangery'?[0,2.982,-1.412,-1.422,.091]:approach(s,id);
    const [x,z]=clear(s,p.x+a[0],p.z+a[1]);
    return {x,z,yaw:Math.atan2(p.x+a[2]-x,p.z+a[3]-z),pitch:a[4]}
  }
  return {ground,walk,spawn,siteAt,canStand,approach}
})();

