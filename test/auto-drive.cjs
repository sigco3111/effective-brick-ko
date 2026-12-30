'use strict';
const assert=require('node:assert/strict');
const {Sky:S}=require('../render/env.cjs'),R=S.rules,A=S.roam,G=S.game,D=S.drive,F=S.footpaths;
function simulation(s){
  const g=G.make();
  g.s=s;G.frame(g,1280,720,1);A.enter(g,30);
  const r=g.trip;
  function advance(dt=.07){
    g.now+=dt;A.tick(g,g.now)
  }
  function key(k){assert.ok(A.key(g,k))}
  function route(n){
    key('v');assert.ok(r.map);
    r.selected=n;key('d');
    assert.ok(!r.map&&r.car?.guide);
    assert.equal(r.car.guide.n,n);
  }
  return {g,r,key,advance,route}
}
function traverse(s,label){
  const {g,r,key,advance,route}=simulation(s);
  const before=JSON.stringify(s);
  let count=0,max=0,steps=0,served=0,time=0,parks=0;
  for(let j=0;j<=30;j++)for(let n=0;n<=30;n++){
    A.visit(g,j);key('c');
    const start=performance.now();
    route(n);
    time+=performance.now()-start;
    let k=0;
    const at=g.now;
    const dt=[.044,.075,.054,.01666,.088][(j*7+n)%5];
    while(r.car){
      const x=r.x,z=r.z;
      advance(dt);steps++;
      if(!F.canStand(s,r.x,r.z))throw Error('blocked '+label+' '+j+' '+n+' at '+r.x+','+r.z);
      if(r.car&&Math.hypot(r.x-x,r.z-z)>.445)throw Error('jump '+j+' '+n);
      if(++k*dt>85)throw Error('not reached '+j+' '+n)
    }
    max=Math.max(max,g.now-at);
    assert.equal(A.locate(r),n,label+' wrong arrival for '+j+' to '+n);
    assert.ok(r.park&&r.parkRoute);
    if(s.slots[n]>=0){
      key('Enter');assert.ok(r.room?.n===n||r.wheel&&n===22);key('Escape');
      served++
    }
    const park=r.park;
    if(!D.nearby(g)?.player)throw Error('parking '+label+' '+j+' to '+n+' '+JSON.stringify({park,x:r.x,z:r.z,near:D.nearby(g)}));
    key('c');assert.ok(Math.hypot(r.x-park.x,r.z-park.z)<.001,'Car moved');
    parks++;key('c');count++
  }
  assert.equal(before,JSON.stringify(s));
  console.log(label,{trips:count,arrivals:served,retaken:parks,steps,longest:max.toFixed(1),planMs:(time/count).toFixed(3)})
}
function interruption(){
  const {g,r,key,advance,route}=simulation(R.showcase());
  key('c');route(0);
  for(let i=0;i<500&&!r.car.curve?.bend;i++)advance(.025);
  assert.ok(r.car?.curve?.bend,'turn required');
  const mid=[r.x,r.z];
  key('v');advance();assert.deepEqual([r.x,r.z],mid);key('v');
  key(' ');advance(.03);A.keyUp(g,' ');
  assert.ok(!r.car.guide,'no manual override');
  route(29);
  for(let i=0;i<3500&&r.car;i++)advance(.03);
  assert.ok(!r.car);assert.equal(A.locate(r),29);
  key('c');key('s');for(let i=0;i<20;i++)advance(.04);
  A.keyUp(g,'s');assert.ok(r.car.speed<0);
  route(2);advance();assert.ok(r.car.speed>=0);
  key('a');advance(.016);assert.ok(!r.car.guide&&r.car.signal===1);A.keyUp(g,'a');
  key('c');assert.ok(!r.car);
  console.log('Mid-turn rerouting, braking, reversing and manual takeover passed')
}
function opener(){
  const g=G.make({run:R.save(R.fresh(67213,0))});
  G.frame(g,1280,720,.05);G.perform(g,'build');G.frame(g,1280,720,.75);
  G.perform(g,'menu');G.perform(g,'mode2');
  assert.equal(g.page,'confirm');G.perform(g,'confirm');
  assert.equal(g.s.mode,2);assert.equal(g.s.seed,R.SEED);
  for(let i=0;i<5;i++){G.frame(g,1280,720,1+.19*i);G.key(g,'ArrowRight')}
  assert.ok(g.s.win);assert.equal(g.s.win.districts,5);
  console.log('Switching from an existing timed game gets the five-build opener')
}
opener();interruption();
traverse(R.fresh(R.SEED,2),'Discovery');
const ut=R.showcase();
traverse(ut,'Utopia');
for(const p of R.spots)if(ut.slots[p.n]<0)ut.slots[p.n]=p.n%10;
traverse(ut,'Complete');
