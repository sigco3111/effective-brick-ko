'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),{Sky:S}=E;
const {rules:R,charter:C,game:G,roam:A,chamber:B,layout:L}=S;
const {play,valid}=require('./charter.cjs');
let audits=0,plots=0,checks=0,hits=0,picks=0,sky=0;
// Independent brute-force optimum on small graphs. Assign one job at a
// time and memoize remaining seats instead of using the engine's flow code.
function optimum(c){
   const h=[],j=[],a=[];
   for(let n=0;n<30;n++){
      if(c.zones[n]===1)h.push(n,n,n);
      else if(c.zones[n]>1){j.push(n);a.push(C.zones[c.zones[n]].slots)}
   }
   const memo=new Map(),costs=h.map(n=>j.map(q=>C.commuter(c,n,q)?.cost??0));
   function f(i){
      const key=i+'/'+a.join('');
      if(i===h.length)return 0;
      if(memo.has(key))return memo.get(key);
      let score=f(i+1);
      for(let k=0;k<j.length;k++)if(a[k]&&costs[i][k]){
         a[k]--;score=Math.max(score,1000-costs[i][k]+f(i+1));a[k]++
      }
      memo.set(key,score);return score
   }
   return f(0)
}
const last=play(R.SEED,0,true,true).c;assert(C.free(last));
const copy=C.load(C.save(last));
for(let i=0;i<30;i++)if(R.spots[i].core<0)assert(C.act(copy,'build',i,i%10));
const future=C.save(copy);
const cc=C.load(future);cc.lines=[[5,6,7,8,9],[1,6,11,16,21,26]];
const seed=S.mesh.rng(111);
for(let i=0;i<500;i++){
   cc.zones.fill(0);
   const cells=[0,1,2,3,4,5,6,7,8,9,10,11,13,14,15,18,19,20,21,23,24,25,26];
   for(let k=0;k<8;k++){
      const z=k<4?1:k===5?3:2;
      cc.zones[cells.splice(seed()*cells.length|0,1)[0]]=z
   }
   const w=C.employment(cc),a=C.audit(cc);
   const matches=w.links.reduce((s,q)=>s+(1000-C.commuter(cc,q.a,q.b).cost)*q.count,0);
   assert.equal(matches,optimum(cc));assert.deepEqual(a.workers,w);
   assert.equal(w.filled*2,w.used.reduce((x,y)=>x+y));
   assert(w.filled<=w.jobs&&w.filled<=w.homes);
   assert.equal(w.rides[0]+w.rides[1],w.links.filter(p=>p.line>=0).reduce((t,v)=>t+v.count,0));audits++
}
const scenario=C.load(future);scenario.zones.fill(0);scenario.lines=[[],[]];
assert(C.commuter(scenario,16,21));assert(!C.commuter(scenario,16,20));assert(!C.commuter(scenario,0,15));
assert(C.act(scenario,'zone',5,1));assert(C.act(scenario,'zone',9,2));
assert.equal(C.employment(scenario).filled,0);assert.equal(C.employment(scenario).cash,-3);
assert(C.act(scenario,'line',0,C.encodeLine([5,6,7,8,9])));
assert.equal(C.employment(scenario).filled,3);
assert.equal(C.employment(scenario).cash,3);
assert.equal(C.employment(scenario).rides[0],3);
assert.equal(C.employment(scenario).trust,1);
assert(C.act(scenario,'zone',9,3));
assert.equal(C.employment(scenario).filled,2);assert.equal(C.employment(scenario).ideas,2);
assert.deepEqual(C.save(C.load(C.save(scenario))),C.save(scenario));
for(let q of [18,0,22,-1,45,NaN]){
  const s=C.save(scenario);
  if(q===22)s.end.zones[q]=2;else if(q<0||q>29||isNaN(q))s.end.zones.push(q);else s.end.zones[q]=4;
  assert.equal(C.load(s),null)
}
const base=C.fresh(R.SEED,true);
assert(!C.act(base,'zone',18,1));
assert(C.act(base,'build',18,0));assert(!C.act(base,'zone',16,2));
const before=C.audit(base),prior=C.save(base),p=C.preview(base,'zone',18,1);
assert.deepEqual(C.save(base),prior);assert.equal(p.cost,2);
assert(C.act(base,'zone',18,1));assert.equal(base.turn,2);
assert.equal(C.audit(base).trust,before.trust-3);assert.equal(C.audit(base).grid,before.grid-1);
assert(!C.act(base,'zone',18,0));assert.deepEqual(p.a,C.audit(base));valid(base);
assert(C.act(base,'build',11,0));assert(C.act(base,'zone',11,2));valid(base);
assert(C.act(base,'scan',13));assert(C.act(base,'build',13,0));valid(base);
assert(!C.projects(base)[0].ready);
const prepared=C.save(base);
for(let i=0;i<10;i++){
   const p=R.spots[18];
   for(const ut of [false,true]){
      const a=S.world.district(i,p.n,ut).data;
      for(let j=0;j<a.length;j+=10){
         if(Math.max(a[j+1],a[j+4],a[j+7])<.37)continue;
         const v=[0,3,6];
         const coincident=v.some(k=>Math.abs(a[j+k]-p.x)<.45&&Math.abs(a[j+k+2]-p.z)<.45);
         assert(!coincident,'zoning clearance '+i+' '+p.n);checks++
      }
      plots++
   }
}
for(const [w,h] of [[1280,720],[390,844],[960,490],[427,681],[1990,800],[556,663],[324,480]]){
   const {img,c}=E.init(w,h);
   const render=process.argv.includes('--render')&&(w===1280||w===390);
   const gpu=render?require('./lights-native.cjs')(w,h,{samples:0}):null;
   gpu?.gpu.configure({...S.optics.initial,...S.optics.presets[2],adaptive:0});
   let g,t=1;
   const fresh=(ch,n)=>{g=G.make({charter:ch,charterOn:true,charterSite:n});draw()};
   const draw=(id,dt=.493)=>{
      G.draw(c,g,w,h,t+=dt,(_,cam,motion)=>{
         if(id&&gpu)c.drawImage(gpu.draw(g.s,cam,t,motion),0,0,w,h)
      });
      if(id&&gpu){gpu.check();E.png(img,'zone-'+w+'-'+id)}
      for(const v of g.hits)if(!['sheet','dismiss'].includes(v.id)){
         assert(v.x>=-.021&&v.y>=-.021&&v.x+v.w<=g.l.W+.021&&v.y+v.h<=g.l.H+.021,[v.id,w,h]);
         if(v.id.startsWith('cc.zone')||v.id.startsWith('cc.tab'))assert.equal(L.find(g,v.x+v.w/2,v.y+v.h/2)?.id,v.id,[w,h,v.id])
      }
   };
   const tap=id=>{
      draw();const e=g.hits.find(v=>v.id===id&&!v.disabled);
      assert(e,[id,w,h,g.council.page,g.council.tab]);const x=e.x+e.w*.5,y=e.y+e.h*.5;
      assert.equal(L.find(g,x,y)?.id,id,'occluded '+id);
      G.down(g,x,y);G.up(g,x,y);hits++
   };
   try{
      fresh(C.save(C.fresh(R.SEED,true)),18);
      assert(G.key(g,'d'));draw('empty');assert.equal(g.council.zn,-1);
      tap('cc.zoneGuide');draw('guide');tap('back');assert.equal(g.council.page,'zones');
      tap('cc.policy');draw('policy');tap('cc.zones');tap('back');
      fresh(prepared,13);draw('start');tap('cc.zones');
      assert.equal(g.council.zn,13);tap('cc.tab.2');draw('proposal');
      const forecast=S.zoning.preview(g);assert(!forecast.block);
      tap('cc.zoneApply');draw('approved');assert.equal(g.charter.zones[13],2);
      assert.deepEqual(g.council.a,forecast.a);
      tap('cc.zoneLot.18');tap('cc.tab.0');draw('blocked');
      assert(S.zoning.preview(g).block);tap('cc.zoneLot.13');
      tap('cc.zoneVisit');assert(g.trip);draw('visit');
      assert(S.footpaths.canStand(g.s,g.trip.x,g.trip.z));
      G.key(g,'r');assert(!g.trip);
      G.key(g,'v');draw('goals');tap('cc.zones');tap('back');
      const city=C.load(future);city.zones.fill(0);city.lines=[[5,6,7,8,9],[1,6,11,16,21,26]];
      for(let [n,z] of [[5,1],[9,2],[21,1],[26,3],[1,2],[2,1],[4,3],[3,1]])assert(C.act(city,'zone',n,z));
      fresh(C.save(city),3);G.key(g,'d');draw('tram');
      tap('cc.zoneLot.4');tap('cc.tab.1');tap('cc.zoneApply');tap('back');
      for(const [n,tag] of [[5,'loft'],[9,'shop'],[26,'studios']]){
         B.select(g,n);G.key(g,'d');tap('cc.zoneVisit');draw(tag);
         const point=R.spots[n],cam=g.cam;
         const ppl=S.dots.visible(g.s,cam,g.now);
         const folk=ppl.near.concat(ppl.far).filter(p=>p.seed>=8200&&p.seed<8291&&p.n===n);
         assert(folk.length>0);sky+=folk.length;
         const hero=folk[0],[x,y]=cam.proj([hero.x,hero.y+.09,hero.z]);
         if(S.places.target(g,x,y)?.title?.startsWith('손 흔들기'))picks++;
         assert(S.places.pick(g,x,y));assert(g.toast.text.includes(' · '));assert(S.arcades.greeting(g.s.charter,hero).length>5);
         assert(G.key(g,'r'))
      }
   }finally{gpu?.dispose();global.gc?.()}
}
assert.equal(picks,21);
console.log({audits,plots,checks,hits,sky,picks});
