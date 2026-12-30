'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,airways:K,layout:L}=S;
const assert=require('node:assert/strict');
const n=220,w=1024,h=606,native=process.argv.includes('--render')?require('./lights-native.cjs')(w,h,{samples:0}):null;
const sample={hits:0,total:0,speed:0,acceleration:0,badStop:0,picks:0};
try{
  for(const stage of [1,3]){
     const s=R.showcase();s.stage=stage;s.progress=stage===1?50:100;
     for(const p of R.spots)if(p.core<0)s.slots[p.n]=8;
     if(stage===3)s.charter={lines:[[12,17,22,23,18,19],[11,16,17,18,13,8]],owner:Array(30).fill(0),retro:Array(30).fill(true),allies:[true,true],strain:[],shortage:0,goal:1};
     for(const site of R.spots)if(site.core<0){
        let prev,vel,init;
        for(let i=0;i<=n;i++){
           const p=K.path(site.n,i*K.loop/n,stage===3,stage===3);
           const eye=[p.x,p.y+.309,p.z];
           assert(eye.every(Number.isFinite));
           if(i===0)init=eye;
           if(prev){
              const v=eye.map((a,j)=>(a-prev[j])*n/K.loop);
              sample.speed=Math.max(sample.speed,Math.hypot(...v));
              if(vel)sample.acceleration=Math.max(sample.acceleration,Math.hypot(...vel.map((a,j)=>(v[j]-a)*n/K.loop)));
              vel=v
           }
           if(i===n&&init.some((a,j)=>Math.abs(a-eye[j])>1e-6))sample.badStop++;
           prev=eye;
           if(S.flight.blocked(s,...eye,.125)){
              if(sample.hits<10)console.log('Blocked',stage,site.name,p.t,eye);
              sample.hits++
           }
           sample.total++
        }
     }
  }
  const s=R.showcase(),site=s.slots.indexOf(8);
  const e=S.scene.blocks(s).fx.filter(a=>a.type==='airlift').find(a=>a.site===site);
  assert(e&&Math.abs(e.v[1]-K.path(site,0).y)<.002);
  const cap=(name,cam,t)=>{
      if(!native)return;
      E.png(native.draw(s,cam,t),'air-'+name);native.check()
  };
  for(const t of [0,2.812,6.54,12,17.64,23.74,34,40,43,44]){
     const p=K.path(site,t,true);
     for(const high of [false,true]){const mesh=K.exterior(p,high);assert(mesh.length>200&&mesh.every(Number.isFinite))}
     const e=[p.x,p.y+.309,p.z];
     const cam=S.street.camera(w,h,e,p.view,p.pitch,t===17.64?2:1,.958);
     cam.air={stop:site,pose:p};
     cap(t,cam,t);
     if([0,6.54,17.64].includes(t)){
        const t2=54*8+t+5-(site+7)*16.88,p2=K.schedule(site,t2,s);
        assert(Math.abs(p2.x-p.x)<1e-5);
        const ix=Math.sin(p.heading+.834)*2.073,iz=Math.cos(p.heading+.834)*2.073;
        cap(t+'-side',S.street.camera(w,h,[p.x+ix,p.y+.89,p.z+iz],Math.atan2(-ix,-iz),-.292,1,1.263),t2)
     }
  }
  for(const [W,H] of [[1280,761],[389,789],[320,535],[640,390],[1080,1100]]){
     const {img,c}=E.init(W,H);
     const g=G.make();let t=2;
     const frame=(name=null,dt=.372)=>{
        G.draw(c,g,W,H,t+=dt,name&&native?(q,cam)=>{
           const lens=A.camera(g,w,h);
           c.drawImage(native.draw(g.s,lens,t),0,0,W,H);native.check()
        }:()=>{});
        if(name&&native)E.png(img,'air-'+W+'-'+name);
        for(let a of g.hits){
           if(a.id==='stick')continue;
           assert(a.x>=-1&&a.y>=-1&&a.x+a.w<=g.l.W+1&&a.y+a.h<=g.l.H+1,a.id+' out of bounds')
        }
     };
     const click=id=>{
        frame();
        const b=g.hits.find(a=>a.id===id&&!a.disabled);assert.ok(b,'No button '+id);
        const x=b.x+b.w/2,y=b.y+b.h/2;
        assert.equal(L.find(g,x,y)?.id,id);
        A.input(g,'down',0,x,y);A.input(g,'up',0,x,y);sample.picks++
     };
     frame();const initial=JSON.stringify(G.encode(g).run);
     G.perform(g,'tour');frame();click('travel');click('goLot'+site);
     assert.equal(g.trip.selected,site);click('airlift');frame();
     assert(g.trip.ride?.air);assert(S.fieldAudio.scene(g).motor>0);
     const ride=g.trip.ride;
     for(let j=0;j<271;j++)G.frame(g,W,H,t+=1/20);
     frame(W===1280?'cruise':null);click('pauseRide');const now=ride.d;
     frame(null,.15);assert.equal(ride.d,now);assert(ride.paused);
     assert(S.lens.open(g));assert(S.lens.camera(g,W,H).air.clear);S.options.close(g);
     click('pauseRide');
     for(let j=0;j<676;j++)G.frame(g,W,H,t+=1/20);
     assert(ride.done&&ride.paused);click('pauseRide');assert(g.trip.ride.air&&!g.trip.ride.done);
     click('ride');assert(!g.trip.ride&&g.trip.at===site);
     assert(S.places.enter(g,site));frame();click('airlift');assert(g.trip.ride.air);
     click('fly');frame();assert(g.trip.fly);
     A.leave(g);frame();assert.equal(JSON.stringify(G.encode(g).run),initial)
  }
  console.log(sample);
  assert.equal(sample.hits,0);assert.equal(sample.badStop,0);
  assert(sample.speed<12);assert(sample.acceleration<8)
}finally{native?.dispose()}
