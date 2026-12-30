'use strict';
// Live sun, twilight, moon and street lamps. Geometry and save remain the same.
const E=require('../render/env.cjs'),S=E.Sky,{rules:R,optics:O,game:G,roam:A}=S;
const ok=require('node:assert/strict'),w=992,h=600,render=process.argv.includes('--render');
const g=G.make(),s=g.s=R.showcase(),key=S.scene.key(s);
G.frame(g,w,h,1);g.settings.boardLight=5;
const map=S.scene.camera(g.v,w,h),anchor=S.street.camera(w,h,[4.711,.198,4.279],Math.PI+.116,.061,0);
let last=null,blocks=0;
for(let j=0;j<=O.cycle*60;j++){
   const t=j/60,p=O.solar(s,anchor,g.settings,t,2);
   ok(p.stage>=0&&p.stage<=2);ok(p.haze.every(a=>a>0&&a<=1));ok(p.blue.every(a=>a>0&&a<=1));
   ok(Math.abs(Math.hypot(...p.lamp)-1)<.00001);
   if(last){
      ok(Math.abs(last.stage-p.stage)<.005);
      ok(Math.abs(last.strength-p.strength)<.012);
      ok(p.haze.every((a,i)=>Math.abs(last.haze[i]-a)<.004));
      if(p.key!==last.key)blocks++
   }
   last=p
}
ok.equal(blocks,494);
ok.deepEqual(O.solar(s,anchor,g.settings,0),O.solar(s,anchor,g.settings,O.cycle));
ok.equal(O.solar(s,anchor,g.settings,0).stage,0);ok.equal(O.solar(s,anchor,g.settings,O.cycle/2).stage,2);
A.enter(g,16);G.frame(g,w,h,O.cycle/2);
ok(g.trip.liveSky);ok.equal(g.trip.light,2);ok(A.camera(g,w,h).clock);
ok(G.key(g,'t'));ok.equal(g.trip.light,3);ok(!g.trip.liveSky);ok(!A.camera(g,w,h).clock);
ok.equal(O.solar(s,A.camera(g,w,h),g.settings,O.cycle/2).stage,3);
A.leave(g);A.enter(g,16);G.frame(g,w,h,O.cycle);
ok.equal(g.trip.light,0);ok.equal(key,S.scene.key(g.s));
console.log('9,361 solar samples. Shadow updates:',blocks,'of',O.cycle*60+'. No effect on the city.');
if(render){
   const native=require('./lights-native.cjs')(w,h,{samples:0}),gpu=native.gpu;
   try{
      const photo=(name,cam,t,opts={})=>{
         gpu.configure({...g.settings,...opts});gpu.setQuality(2);
         const img=native.draw(s,cam,t);
         native.check();E.png(img,'day-'+name)
      };
      const skyline=S.street.camera(w,h,[12.38,3.31,14.19],Math.PI+.842,-.171,0,.96);
      for(let t of [0,25,36,42,46,54,78,101,112,118,127,142]){
         photo('bay'+t,skyline,t)
      }
      photo('map',map,78);photo('lane',anchor,78);
      photo('beacon',{...anchor,headlamps:[Math.sin(anchor.yaw),Math.cos(anchor.yaw),0,1]},78);
      photo('storm',{...anchor,headlamps:[Math.sin(anchor.yaw),Math.cos(anchor.yaw),0,1]},78,{weather:2,bloom:2});
      photo('bridge',S.street.camera(w,h,[4.66,.73,12.058],Math.PI+.086,.062,2),76);
      photo('moon',S.street.camera(w,h,[12.86,5.36,14.23],-1.087,.59,2),77)
   }finally{native.dispose()}
}
