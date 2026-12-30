'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,roam:A,garage:B,layout:L,rules:R}=S;
const assert=require('node:assert/strict'),output=process.argv.includes('--render');
let samples=0,high=0,clicks=0,drags=0,rides=0;
for(const {name} of S.coach.models)for(const trim of [0,1,2])for(let i=0;i<27;i++){
   const m=new S.mesh.Mesh(),p=i*.241;
   const rig={model:name,trim,steer:Math.sin(p),pitch:.03*Math.sin(p),roll:.049*Math.cos(p),
     lift:i/26,chase:true,brake:i%3===1,signal:i%3-1,reverse:i%2===1};
   S.world.car(m,0,0,0,0x44aaff,false,2,p,rig);
   const d=m.finish();
   assert(d.every(Number.isFinite));
   for(let j=0;j<d.length;j+=10)for(let k=j;k<j+9;k+=3){
      assert(Math.abs(d[k])<.083&&d[k+1]>-.009&&d[k+1]<.154&&Math.abs(d[k+2])<.147,[name,trim,i,j,d[k],d[k+1],d[k+2]])
   }
   high=Math.max(high,d.length/10);samples++
}
assert(high<1400);
for(const [w,h] of [[1280,720],[390,844],[375,667],[966,430],[768,1024],[1904,878],[325,560],[680,619]]){
   const {img,c}=E.init(w,h),g=G.make();g.s=R.showcase();
   const before=JSON.stringify(g.s);
   const gpu=output&&[1280,390].includes(w)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   let t=7.6;
   function draw(shot,dt=.05){
      G.draw(c,g,w,h,t+=dt,(_,cam,motion)=>{
         if(shot&&gpu)c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h);
         else{c.fillStyle='#27425d';c.fillRect(0,0,w,h)}
      });
      if(gpu&&shot){gpu.check();E.png(img,'shop-'+w+'-'+shot)}
      for(const v of g.hits){
         assert(v.x>=-.03&&v.y>=-.03&&v.x+v.w<=g.l.W+.03&&v.y+v.h<=g.l.H+.03,[w,h,v.id]);
         if(!['stick','sheet','dismiss'].includes(v.id))assert.equal(L.find(g,v.x+v.w*.5,v.y+v.h*.5)?.id,v.id,[w,h,v.id])
      }
   }
   function tap(id){
      const v=g.hits.find(h=>h.id===id);assert(v,id);
      const x=v.x+v.w*.5,y=v.y+v.h*.5;
      if(!g.overlay){A.input(g,'down',42,x,y);A.input(g,'up',42,x,y)}
      else{G.down(g,x,y);G.up(g,x,y)}
      clicks++
   }
   const key=k=>assert(G.key(g,k),k),advance=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.frame(g,w,h,t+=dt)};
   try{
      G.frame(g,w,h,t);A.enter(g,30);key('c');const r=g.trip,v=r.car;
      r.light=1;draw('hud');tap('garage');draw('default');
      const old={x:r.x,z:r.z,name:v.name,color:v.color};
      tap('shop.model.2');tap('shop.paint.1');tap('shop.trim.1');draw('estate');
      const b=g.hits.find(v=>v.id==='shop.view'),q=g.overlay,angle=q.yaw;
      G.down(g,b.x+.7*b.w,b.y+.62*b.h);G.move(g,b.x+.222*b.w,b.y+.419*b.h);
      draw();G.up(g,b.x+.222*b.w,b.y+.419*b.h);drags++;
      assert(q.yaw>angle+1&&q.pitch<.254);draw('rotate');assert(!g.press);
      key('3');key('q');key('t');key('p');key('Escape');
      assert(!g.overlay&&!v.kit&&!g.settings.follow);
      assert.deepEqual({x:r.x,z:r.z,name:v.name,color:v.color},old);
      key('b');draw();tap('shop.model.0');tap('shop.trim.1');tap('shop.paint.2');tap('shop.camera');draw('sprint');
      tap('shop.drive');assert(!g.overlay&&v.kit.model==='Sprint'&&v.kit.trim===1&&g.settings.follow);advance(50);
      r.light=0;draw('road');assert(g.cam.vehicle.kit===v.kit);
      for(let i=0;i<4;i++){
         key('b');key(String(i+1));key('e');key('t');key('ArrowLeft');key('Enter');advance(1);
         assert.equal(v.name,S.coach.models[i].name);
         key('w');advance(15);assert(Math.abs(v.speed-S.coach.models[i].gas*.25)<1e-4);assert(v.dive<0&&v.hub>0);
         A.keyUp(g,'w');key('s');advance(4);assert(v.dive>0&&v.lift>.3);A.keyUp(g,'s');key(' ');advance(15);A.keyUp(g,' ');assert.equal(v.speed,0);
         rides++
      }
      key('b');draw();tap('shop.trim.2');tap('shop.model.1');tap('shop.paint.6');draw('cab');tap('shop.drive');advance(70);
      key('c');draw('park');assert.equal(r.park.kit.trim,2);assert.equal(r.park.name,'Coupe');
      assert.equal(r.park.color,0xbce452);
      key('c');assert.equal(r.car.name,'Coupe');assert.equal(r.car.kit.trim,2);
      key('v');r.selected=19;key('d');assert(r.car.guide);advance(11);
      const original=r.car.guide;
      key('b');advance(41);key('1');key('Enter');assert(r.car.guide===original);
      for(let i=0;i<4000&&r.car;i++)advance(1,.04);
      assert(!r.car);assert.equal(A.locate(r),19);
      assert.equal(JSON.stringify(g.s),before);global.gc?.()
   }finally{gpu?.dispose()}
}
console.log('Garage and suspension passed',{samples,high,clicks,drags,rides});
