'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,helm:H}=S;
const assert=require('node:assert/strict');
const record=process.argv.includes('--render');
const [w,h]=process.argv.includes('--phone')?[390,844]:[1072,603],mobile=w<500;
const {img,c}=E.init(w,h);const gpu=record?require('../test/lights-native.cjs')(w,h,{samples:0}):null;
let g=G.make(),t=1;g.s=R.showcase();G.frame(g,w,h,t);A.enter(g,16);let r=g.trip;
const tick=n=>{for(let i=0;i<n;i++){t+=1/60;G.frame(g,w,h,t)}};
function shot(key){
    G.draw(c,g,w,h,t+=.001,(g,camera,m)=>{
       if(record){c.drawImage(gpu.draw(g.s,camera,t,m),0,0);gpu.check()}
    });
    const bad=g.hits.filter(q=>!q.aliasOf&&!q.disabled&&S.layout.find(g,q.x+q.w/2,q.y+q.h/2)?.id!==q.id);
    assert(Number.isFinite(r.x+r.y+r.z+r.yaw),key+' camera');
    assert.deepEqual(bad.map(q=>q.id),[],key);
    console.log(key,r.x.toFixed(2),r.y.toFixed(2),r.z.toFixed(2),r.craft?.speed,r.car?.speed,bad.map(q=>q.id));
    if(record)E.png(img,'helm-'+(mobile?'m':'d')+'-'+key)
}
try{
 for(let k of ['scooter','boat','plane','bus','car','bike']){
    H.take(g,k,k==='scooter'?16:k==='plane'?22:18);
    tick(37);shot(k);
    G.key(g,'w');tick(k==='scooter'?29:92);A.keyUp(g,'w');shot(k+'2');
    if(k==='plane'||k==='boat'){
       G.key(g,'a');tick(40);A.keyUp(g,'a');shot(k+'3')
    }
 }
}finally{gpu?.dispose()}
