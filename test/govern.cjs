'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,R=S.rules,A=S.roam,C=S.charter,B=S.chamber;
const assert=require('node:assert/strict');
const {play}=require('./charter.cjs');
const phone=[360,660],desk=[1520,864],wide=[1900,640];
const results=[];
for(const [w,h] of [desk,phone,wide,[1024,768],[680,670],[320,490],[458,714]]){
  const {img,c}=E.init(w,h),wire={ask:()=>{},save:v=>cache=v};let cache,g=G.make(null,wire),t=1;
  function draw(){
     G.draw(c,g,w,h,t+=1);
     for(const a of g.hits){
        if(a.id==='sheet'||a.id==='dismiss'||!g.homeBoard||g.trip)continue;
        assert.ok(a.x>=-.01&&a.y>=-.01&&a.x+a.w<g.l.W+.01&&a.y+a.h<g.l.H+.01&&a.w>=0&&a.h>=0,
          [w,h,g.council?.page,a.id,a.x,a.y,a.w,a.h].join(' '))
     }
  }
  const tap=id=>{
     draw();
     const b=g.hits.find(b=>b.id===id&&!b.disabled);
     assert.ok(b,'No button '+[id,g.page,g.council?.page,w,h]);
     const x=b.x+b.w/2,y=b.y+b.h/2;
     assert.equal(S.layout.find(g,x,y)?.id,id);
     G.down(g,x,y);G.up(g,x,y)
  };
  draw();tap('build');draw();
  const before=G.encode(g);
  tap('charter');tap('cc.start.0');tap('cc.lot.13');tap('cc.scan');tap('cc.card.6');tap('cc.build');
  assert.equal(g.charter.slots[13],6);
  tap('cc.tech');tap('cc.tab.2');tap('back');tap('cc.neighbors');tap('cc.deal.1');tap('cc.do.deal.1');
  tap('cc.neighbors');tap('back');tap('cc.policy');tap('cc.do.tax.2');tap('cc.resume');
  tap('cc.tech');tap('cc.do.study.0');tap('cc.goals');tap('cc.tab.2');tap('cc.resume');
  assert.equal(g.council.page,null);draw();
  assert.deepEqual(G.encode(g).run,before.run);
  const saved=G.encode(g);
  assert.deepEqual(saved.charter,C.save(g.charter));g=G.make(saved,wire);draw();
  assert.deepEqual(G.encode(g),saved);
  tap('cc.lot.16');tap('cc.see');assert.ok(g.trip&&g.trip.at===16);
  S.places.enter(g,16);G.frame(g,h,w,++t);assert.equal(g.trip.room.id,11);
  G.key(g,'r');if(g.trip)A.leave(g);
  draw();assert.ok(g.homeBoard);tap('cc.menu');tap('cc.exit');assert.deepEqual(G.encode(g).run,before.run);
  for(let path=0;path<3;path++){
     const run=play(13991,path,false);
     if(!C.free(run.c))continue;
     const b=C.save(run.c);b.history.pop();delete b.end;
     const restored=C.load(b);
     if(C.free(restored))continue;
     g=G.make({...saved,charter:b},wire);draw();
     tap('cc.goals');tap('cc.tab.'+path);tap('cc.do.found.'+path);tap('cc.resume');tap('cc.lot.0');tap('cc.cards');tap('cc.card.2');tap('cc.build');
     assert.ok(C.free(g.charter));assert.equal(g.s.slots[0],2);assert.ok(g.s.stage===3);tap('cc.exit');
     assert.deepEqual(G.encode(g).run,before.run)
  }
  results.push([w,h])
}
console.log('Charter UI tested on',results.length,'viewports. Saves, campaigns, regular hand, trade, tax, research, project wins, bounds and city visits passed.');
