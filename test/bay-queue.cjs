'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,roam:A,helm:H,rules:R,radio:B,jobs:J,finch:F,frequency:Q}=S;
const assert=require('node:assert/strict');
const {init,png}=E;
const w=1176,h=720,live=process.argv.includes('--live');
let g=G.make(),t=1;
g.s=R.showcase();
let gpu=live?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
const {img,c}=init(w,h);
function shot(name){
    t+=.01;c.fillStyle='#477487';c.fillRect(0,0,w,h);
    G.draw(c,g,w,h,t,(g,camera,m)=>{
      if(gpu){c.drawImage(gpu.draw(g.s,camera,t,m),0,0);gpu.check()}
    });
    if(gpu)png(img,'queue-'+name)
}
function tick(n){for(let i=0;i<n;i++){t+=1/60;G.frame(g,w,h,t)}}
try{
    for(let id of [0,4]){
       tick(1);J.start(g,id);let j=J.job(g),r=g.trip;
       const k=id===0?'b':'t';
       for(let st=0;st<(id===0?3:2);st++){
          assert(J.assist(g));
          for(let frame=0;r.car.guide&&frame<4100;frame++)tick(1);
          tick(19);assert(j.near);
          shot(k+st+'-near');
          J.press(g);tick(31);assert(r.car.dwell);shot(k+st+'-open');
          tick(24);shot(k+st+'-close');tick(82);
       }
       assert.equal(g.overlay?.kind,'radio');
       S.options.close(g)
    }
    for(let n of [31,32]){
       H.take(g,'walk',n);tick(9);shot('land'+n);A.toggle(g,'visitPier');tick(33);shot('pier'+n);
       S.shores.leave(g)
    }
    console.log('PASS pickup, passengers, disembarkation and visitors.');
}finally{gpu?.dispose()}
