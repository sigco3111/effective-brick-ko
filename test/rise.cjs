'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules;
const w=900,h=568,native=require('./lights-native.cjs')(w,h,{samples:0}),gpu=native.gpu;
const g=G.make(),{img,c}=E.init(w,h);
const series=[0,.28,.46,.625,.75,1],focus=18;
let total=0,peak=0;
try{
 G.frame(g,w,h,1);
 assert(G.perform(g,'build'));
 for(let i=0;i<14;i++){
    g.s.slots[focus]=i;
    const p=R.spots[focus];
    const v={x:p.x,y:1.8,z:p.z,span:16,yaw:.471,pitch:.481};
    const cam=S.scene.camera(v,w,h);
    const plot=S.world.district(i,focus);
    let off=0;
    for(const [a,b] of plot.spans){assert(a>=off&&b<=plot.data.length&&b>a);off=b}
    let prev,changed=0;
    for(const grow of series){
       const frame=native.draw(g.s,cam,2.34,{n:focus,grow});
       native.check();
       const a=frame.getContext('2d').getImageData(0,0,w,h).data;
       if(prev){
          let num=0;
          for(let k=0;k<a.length;k+=16)if(Math.abs(a[k]-prev[k])>20)num++;
          if(num>150)changed++
       }
       prev=a;
       if(i===6&&process.argv.includes('--render'))E.png(frame,'rise-'+Math.round(grow*100));
       peak=Math.max(peak,gpu.stats.drawCalls);total++
    }
    assert(changed>=4,'plot '+i+' changed '+changed);
    native.draw(g.s,cam,3.14,{preview:.45,site:focus});native.check()
 }
 console.log('Construction frames',total,'peak draws',peak,'including world shadows and reflection probes')
}finally{native.dispose()}
