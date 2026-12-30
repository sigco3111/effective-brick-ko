'use strict';
const assert=require('node:assert/strict');
for(const f of ['rules','mesh','raster','models','abbey','belfry','atelier','districts','world','utopia','scene','streetlife','dot-model','dots','street'])require('../src/'+f+'.js');
const {rules:R,world:W,streetlife:A}=Sky;
const s=R.fresh(),lines=[];
function occluded(q,t,lo,hi,rad,station=false){
 let crit=0,xmin,zmin,xmax,zmax;
 const contacts=[];
 for(let i=0;i<t.length;i+=10){
   const y=Math.min(t[i+1],t[i+4],t[i+7]),yt=Math.max(t[i+1],t[i+4],t[i+7]);
   if(y>.155||yt<.073)continue;
   xmin=Math.min(t[i],t[i+3],t[i+6])-q.x;xmax=Math.max(t[i],t[i+3],t[i+6])-q.x;
   zmin=Math.min(t[i+2],t[i+5],t[i+8])-q.z;zmax=Math.max(t[i+2],t[i+5],t[i+8])-q.z;
   // The station's sloped timber foot crossing is part of the route.
   if(station&&yt<=.07461&&xmin>-.367&&xmax<.367&&zmin>=-2.661&&zmax<=-1.579)continue;
   if(xmin>hi+rad||zmin>hi+rad||xmax<-hi-rad||zmax<-hi-rad)continue;
   if(xmin>lo+rad&&zmin>lo+rad&&xmax<hi-rad&&zmax<hi-rad)continue;
   const plot=(a,b)=>Math.max(Math.abs(a),Math.abs(b))>=lo-rad&&(Math.sign(a)!==Math.sign(b)||Math.min(Math.abs(a),Math.abs(b))<=hi+rad);
   if(!plot(xmin,xmax)||!plot(zmin,zmax))continue;
   const edge=(a,b)=>[lo,-lo,hi,-hi].some(j=>j-rad<=b&&j+rad>=a);
   if(!edge(xmin,xmax)&&!edge(zmin,zmax))continue;
   crit++;
   if(contacts.length<4)contacts.push([xmin,zmin,xmax,zmax,yt].map(x=>Number(x.toFixed(3))).join(','));
 }
 return [crit,contacts]
}
s.slots.fill(6);
let high=0,count=0;
for(const ut of [false,true]){
 s.stage=ut?3:0;
 for(const q of (process.argv.includes('--all')?R.spots:[R.spots[17]]))for(let id=0;id<14;id++){
  const n=q.n;
  s.slots[n]=id;
  const d=W.district(id,n,ut);
  const shape=A.block(s,n);
  assert.equal(A.block(s,n),shape);
  assert.ok(shape.data.every(Number.isFinite));
  assert.ok(shape.data.length<25000);
  assert.equal(shape.n,-82);
  high=Math.max(high,shape.data.length/10);
  const [crit,contacts]=occluded(q,d.data,.317,4.414,.021);
  const extras=occluded(q,shape.data,.317,4.414,.021,id===4);
  // Shop windows, lantern feet and the suspended clock share the
  // street-only detail mesh. Include that geometry in the route check.
  const craft=Sky.atelier.nearby(d);
  assert.equal(Sky.atelier.nearby(d),craft);
  assert.ok(craft.data.every(Number.isFinite));
  const [blocked,trim]=occluded(q,craft.data,.317,4.414,.021);
  if(crit||extras[0]||blocked)lines.push([q.name,id,ut,crit,...contacts,...extras[1],...trim]);
  count++;
 }
}
assert.deepEqual(lines,[],'Sidewalk walking lanes must stay unobstructed.');
console.log('Combinations',count,'Peak static triangles',high);
let cam,peakWalk=0,peakNear=0;
for(let i=0;i<200;i++){
 const a=i*.15708;
 cam=Sky.street.camera(960,540,[.164+Math.sin(a*.63)*6,.124,.302+Math.cos(a*.43)*7],a,0);
 const time=23.78+i*.034;
 const tri=Sky.dots.software(s,cam,time);
 const total=tri.reduce((n,p)=>n+p.length/10,0);
 peakWalk=Math.max(peakWalk,total);
 const {near}=Sky.dots.visible(s,cam,time);
 const mesh=near.reduce((n,o)=>n+Sky.dotModel.build(o.id,o.level).length/30,0);
 peakNear=Math.max(peakNear,mesh);
 assert.ok(total<40000&&mesh<58000);
 for(const p of tri)assert.ok(p.length%10===0&&p.every(Number.isFinite));
}
assert.ok(peakWalk>500);
assert.deepEqual(Sky.dots.software(s,cam,72.15),Sky.dots.software(s,cam,72.15));
console.log('30 districts. Peak CPU crowd triangles',peakWalk,'peak close GPU model triangles',peakNear);

