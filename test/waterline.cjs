'use strict';
// Regress the two simultaneous passes next to Echo's landing. Overlap
// uses projections onto both hulls' axes, independent of the renderer.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {Sky:S}=E,{game:G,roam:A,helm:H,letters:T,postbag:B}=S;
const g=G.make(),wide=process.argv.includes('all');
const {abs,sin,cos,max,min}=Math;
let checks=0,legs=0,least=Infinity,jam=Infinity,worst;
G.frame(g,900,540,1);
for(let k=0;k<12;k+=2){g.post.order.push(k);g.post.marks[k]={at:17}}
T.attach(g);
function check(t){
   const r=g.trip,a=r.craft,dx=abs(sin(a.heading)),dz=abs(cos(a.heading));
   const h=.368,b=.118,side=.201;
   const ships=[];
   for(let i=0;i<10;i++){
     const p=S.harbor.position(i,g.still?0:t),x=p.x,z=p.z+a.avoid[i];
     const len=[.692,.822,.465][p.kind];
     if(abs(x-r.x)>2.1)continue;
     for(const other of ships){
       if(abs(x-other.x)<len+other.len)jam=min(jam,abs(z-other.z)-2*side)
     }
     ships.push({x,z,len});
     const u=x-r.x,v=z-r.z;
     const front=abs(u*sin(a.heading)+v*cos(a.heading));
     const across=abs(u*cos(a.heading)-v*sin(a.heading));
     const gap=max(abs(u)-(h*dx+b*dz+len),abs(v)-(h*dz+b*dx+side),
                  front-(h+len*dx+side*dz),across-(b+len*dz+side*dx));
     if(gap<least){least=gap;worst=[legs,t,r.x,r.z,a.heading,i,x,z]}
     checks++
   }
}
function leg(n,start,rate,route=false){
  g.now=start;g.still=n%9===8;
  if(route){
     assert.ok(T.visit(g,n%6));assert.ok(T.sail(g))
  }else{
     assert.ok(T.begin(g,3));assert.equal(g.trip.errand,3)
  }
  const dt=1/rate,r=g.trip,a=r.craft;
  for(let time=0;time<(route?14:9);time+=dt){
      H.tick(g,g.now+=dt,dt,()=>0);check(g.now)
  }
  assert.ok(!a.guide);assert.ok(T.driving(g).near);
  A.leave(g);legs++
}
leg(0,50.16667,30);
for(let k=0;k<(wide?168:30);k++){
   const hz=[22,30,60][k%3],start=.338+k*.677;
   leg(k,start,hz);leg(k,start,hz,true)
}
console.log('Hull checks',checks,'crossings',legs,'closest launch',least,'closest convoy',jam);
assert.ok(least>-.001,JSON.stringify(worst));
assert.ok(jam>=-.001,'shipping lanes overlap');
