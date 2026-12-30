'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,helm:H,shores:B,footpaths:F}=S;
const pic=process.argv.includes('--phone');
const [w,h]=pic?[390,844]:[1072,603],live=process.argv.includes('--live'),gpu=live?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
const assert=require('node:assert/strict'),{img,c}=E.init(w,h);let g=G.make(),t=1;
const next=(n)=>{for(let i=0;i<n;i++)G.frame(g,w,h,t+=1/60)};
const shot=title=>{
 G.draw(c,g,w,h,t+=.001,(g,cam,m)=>{if(live){c.drawImage(gpu.draw(g.s,cam,t,m),0,0);gpu.check()}});
 const bad=g.hits.filter(q=>!q.aliasOf&&!q.disabled&&!['sheet','dismiss'].includes(q.id)&&S.layout.find(g,q.x+q.w/2,q.y+q.h/2)?.id!==q.id);
 assert.deepEqual(bad.map(q=>q.id),[],title);
 if(live)E.png(img,'watch-'+(pic?'m-':'d-')+title)
}
const fire=id=>assert.ok(G.perform(g,id),id);
const key=k=>assert.ok(G.key(g,k),k);
try{
 g.s=R.showcase();next(2);A.enter(g,17);
 key('v');next(2);shot('map');
 fire('goLot31');fire('jump');next(31);shot('pier');
 assert.equal(A.locate(g.trip),31);key('e');next(100);shot('show');
 key(' ');let at=g.trip.ride.at;next(60);assert.equal(g.trip.ride.at,at);key(' ');
 next(443);assert(g.trip.ride.ask);shot('choice');key('2');next(571);shot('moon');next(211);shot('end');assert.equal(g.service.shows,2);
 fire('quay.restart');next(529);key('1');next(535);shot('first');next(232);
 assert.equal(g.service.shows,3);assert.equal(g.service.bank,2);
 fire('quay.next');next(245);shot('sail');
 next(1380);
 console.log('arrival',g.trip.craft.guide,g.trip.x,g.trip.z);assert(!g.trip.craft.guide);
 shot('dock');key('e');assert(!g.trip.craft);assert.equal(A.locate(g.trip),32);
 key('e');next(70);shot('balloon');assert(g.trip.ride.pier);
 for(let j=0;j<3;j++){
    if(!g.trip.ride.done&&g.trip.ride.index===j)key(' ');
    next(111);shot('balloon'+j);
    if(!g.trip.ride.done&&g.trip.ride.index===j)next(120)
 }
 console.log('result',g.service);assert.equal(g.service.bank,5);
 key('x');assert(!g.trip.ride);
 key('e');next(49);shot('watch');
 key('l');key('1');key('Enter');next(30);shot('scoot');
 assert.equal(g.trip.craft.kind,'scooter');
 for(let s of [-1,1]){
   let p=[s*24.99,10-s*5.084];
   p=F.walk(g.s,...p,s*6.07,0);console.log(p);
   p=F.walk(g.s,...p,0,3*s);console.log(p);
   assert(Math.abs(p[0])>29)
 }
}finally{gpu?.dispose()}
