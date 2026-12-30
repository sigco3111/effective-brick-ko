'use strict';
// Exercise the movement code with the actual meshes, using only Node built-ins.
// Add --all to check all 840 neighborhood/site/era combinations.
const assert=require('node:assert/strict');
for(const module of ['rules','mesh','raster','models','abbey','belfry','atelier','districts','world','suburbs','utopia','hedge','parklife','traffic','rail','harbor','network','emblems','marvels','gondola','airways','scene','streetlife','footpaths'])require('../src/'+module);
const {rules:R,footpaths:F,world:W}=globalThis.Sky;
const eps=1e-5;
function filled(stage){
  const s=R.fresh();
  s.stage=stage;
  s.slots=R.spots.map(p=>p.core>=0?p.core:(p.n+1)%10);
  s.slots[18]=6;s.slots[15]=3;s.slots[13]=4;
  for(const i of s.slots)if(i<10)s.levels[i]++;
  return s
}
function checkArrival(s,n,yaw){
  const v=F.spawn(s,n,yaw);
  const {x,z}=v;
  assert.ok([x,z,v.yaw,v.pitch].every(Number.isFinite));
  assert.ok(F.canStand(s,x,z));
  assert.equal(F.siteAt(x,z),n);
  const floor=F.ground(s,x,z);
  assert.ok(floor>=-.025&&floor<=.084);
  if(Number.isFinite(yaw))assert.equal(v.yaw,yaw);
  return v
}
function endsAt(s,x,z,u,v){
  const [a,b]=F.walk(s,x,z,u-x,v-z);
  return Math.abs(a-u)<eps&&Math.abs(b-v)<eps
}
function route(s,points){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    assert.ok(endsAt(s,...a,...b),'Blocked segment '+a+' to '+b+' in stage '+s.stage)
  }
}
function river(s){
  for(let b of W.bridgeHeights.keys()){
    route(s,[[b,4.8],[b,14.8],[b,15.24],[b,5.12],[b,4.91]]);
    for(let z=5;z<=15;z+=.1)assert.ok(Math.abs(F.ground(s,b,z)-W.deckY(b,z)-.024)<eps);
    for(let dx of [-1,1]){
      const [x,z]=F.walk(s,b,10,dx*10,0);
      assert.ok(Math.abs(x-b)<.53&&z===10)
    }
  }
  for(let x of [-20,-10,0,10,20]){
    const [u,z]=F.walk(s,x,5,0,17);
    assert.ok(u===x&&z<=5.79);
    const [v,y]=F.walk(s,x,15,0,-17);
    assert.ok(v===x&&y>=14.21);
    assert.ok(!F.canStand(s,x,10))
  }
  assert.equal(F.siteAt(0,10),-1);
  for(let [x,z] of [[25.42,4],[-25.42,10],[0,-35.42],[23,35.42],[0,11],[18.4,19.7]]){
    let [u,v]=F.walk(s,x,z,0,0);
    assert.ok(F.canStand(s,u,v));
    [u,v]=F.walk(s,u,v,u*10,v*10);
    assert.ok(Math.abs(u)<=25.42&&Math.abs(v)<=35.42)
  }
  // Start at Finance Row and walk back over the signature cable-stayed bridge.
  route(s,[[10,3.8],[10,5],[5,5],[5,15.18],[5,10],[5,5],[10,5],[10,3.8]])
}
function graph(s){
  // Traverse only edges that the actual walk routine can walk, at 0.1-unit intervals.
  const k=10,w=50*k+1,h=70*k+1;
  const visited=new Uint8Array(w*h),q=new Int32Array(w*h);
  let end=0;
  q[end++]=25*k+w*(35*k);visited[q[0]]=1;
  function test(i,x,z,u,v){
    if(visited[i]||!F.canStand(s,u,v)||!endsAt(s,x,z,u,v))return;
    visited[i]=1;q[end++]=i
  }
  for(let c=0;c<end;c++){
    const i=q[c],u=i%w,v=i/w|0,x=u/k-25,z=v/k-35;
    if(u>0)test(i-1,x,z,x-1/k,z);
    if(u+1<w)test(i+1,x,z,x+1/k,z);
    if(v>0)test(i-w,x,z,x,z-1/k);
    if(v+1<h)test(i+w,x,z,x,z+1/k)
  }
  let sites=0;
  for(const p of R.spots){
    const n=p.n,{x,z}=checkArrival(s,n);
    let connects=false;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const u=Math.round((x+25)*k)+i,v=Math.round((z+35)*k)+j;
      if(visited[u+w*v]&&endsAt(s,u/k-25,v/k-35,x,z))connects=true
    }
    assert.ok(connects,'Disconnected arrival '+p.name+' at '+x+','+z);
    sites++
  }
  return sites
}
function all(){
  const s=R.fresh();let total=0;
  for(const stage of [0,3])for(let id=0;id<14;id++){
    s.stage=stage;s.slots.fill(id);s.levels[4]=id===4?30:0;
    for(let n=0;n<30;n++){
      checkArrival(s,n);
      for(let j=0;j<4;j++)checkArrival(s,n,j*Math.PI/2);
      total++
    }
  }
  console.log(total+' variations have valid arrivals')
}
function test(){
  const initial=R.fresh();
  assert.ok(R.act(initial,'build',18));
  for(const s of [initial,filled(1),filled(3)]){
    river(s);
    const n=graph(s);
    assert.equal(n,30);
    console.log(R.stages[s.stage]+': walk from the center to '+n+' of 30 sites and across all four bridges')
  }
  const s=filled(1);
  const castle=R.spots[15],hub=R.spots[13];
  route(s,[[castle.x,castle.z-4.62],[castle.x,castle.z+4.62]]);
  assert.ok(!F.canStand(s,castle.x+.7,castle.z+3.96));
  assert.ok(!F.canStand(s,castle.x-2.13,castle.z-2.17));
  assert.ok(endsAt(s,hub.x,hub.z-3.42,hub.x,hub.z+1.2));
  assert.ok(F.ground(s,hub.x,hub.z-2.12)>.05);
  const [x,z]=F.walk(s,castle.x-2.13,castle.z-2.17,0,0);
  assert.ok(F.canStand(s,x,z));
  assert.ok(Math.hypot(x-castle.x+2.13,z-castle.z+2.17)<2.9);
  const q=filled(2);
  let u=5,v=10,state=998;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/2**32-.5)*2;
  for(let j=0;j<4000;j++){
    [u,v]=F.walk(q,u,v,random(),random());
    assert.ok(F.canStand(q,u,v)&&Number.isFinite(F.ground(q,u,v)))
  }
  console.log('Castle gates, station crossing, obstacle recovery and 4,000 random moves passed')
}
if(require.main===module){test();if(process.argv.includes('--all'))all()}
module.exports={test,all,filled,graph};

