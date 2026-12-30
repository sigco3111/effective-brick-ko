'use strict';
// Synchronized native OpenGL throughput of the real world pass. Intentionally
// leaves out the HUD, canvas copies and the browser compositor.
const E=require('../render/env.cjs'),S=E.Sky,now=()=>performance.now();
const w=+(process.argv[2]||1600),h=+(process.argv[3]||900),count=+(process.argv[4]||54);
const native=require('./lights-native.cjs')(w,h);
const g=S.game.make(),s=g.s=S.rules.showcase(),gpu=native.gpu;
S.game.frame(g,w,h,0);
const views={
  city:i=>S.scene.camera({x:1,z:3,span:44,yaw:.594+.001*i,pitch:.622},w,h),
  street:i=>S.street.camera(w,h,[4.62,.137,4.626-i*.028],Math.PI+.215,.145,0),
  river:i=>S.street.camera(w,h,[.92,.21,11.97],Math.PI-.247+.001*i,.107,2),
  room:i=>S.street.camera(w,h,[0,1.62,4.9-i*.029],Math.PI+.001*i,.124,0,1,null,null,{key:'r/3',n:1,id:3,active:true,at:0,count:1})
};
function run(tag,cam,q=2){
 gpu.setQuality(q);
 for(let i=-6;i<0;i++)native.render(s,cam(i),10+i/60);
 gpu.gl.finish();const start=now(),stat=[];
 for(let i=0;i<count;i++){
    native.render(s,cam(i),10+i/60);stat.push({...gpu.stats})
 }
 gpu.gl.finish();native.check();
 const elapsed=now()-start,ms=elapsed/count,cpu=stat.map(v=>v.msCpu).sort((a,b)=>a-b);
 console.log(tag,q,'ms',ms.toFixed(2),'median CPU',cpu[count>>1].toFixed(1),'p90 CPU',cpu[.9*count|0].toFixed(1),'dynamic buffers reused',stat.filter(v=>v.dynamicReused).length,'warm triangles',stat.at(-1).triangles)
}
for(let [tag,cam] of Object.entries(views))for(let q of [2,0])run(tag,cam,q);
native.dispose();

