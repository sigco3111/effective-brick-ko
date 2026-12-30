'use strict';
// The victory screen is made from this run's occupants. Visiting a neighbour
// and saving the souvenir must leave the deck and building history untouched.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {game:G,rules:R,layout:L,keepsake:K,roam:A,performance:P}=E.Sky;
const stats={prints:0,stops:0,targets:0,wins:0};
for(const [w,h] of [[320,480],[320,568],[390,844],[430,932],[744,966],[900,900],[844,390],[1024,758],[1280,720],[1366,768],[1920,1080],[2048,790]]){
   const {c}=E.init(w,h),g=G.make(null,{portrait:()=>stats.prints++});
   g.still=w%3===0;
   function draw(dt=.88){
      G.draw(c,g,w,h,g.now+dt);
      for(const p of g.hits){
         if(p.disabled||p.aliasOf||p.id==='dismiss'||p.id==='sheet')continue;
         const desc=w+'x'+h+' '+p.id+' '+g.page;
         assert(p.x>-.11&&p.y>-.11&&p.x+p.w<=g.l.W+.1&&p.y+p.h<=g.l.H+.1,desc);
         assert.equal(L.find(g,p.x+p.w/2,p.y+p.h/2)?.id,p.id,desc);
         stats.targets++
      }
   }
   function tap(id){
      const p=g.hits.find(b=>b.id===id&&!b.disabled);
      assert(p,'Missing '+id);
      const x=p.x+p.w/2,y=p.y+p.h/2;G.down(g,x,y);G.up(g,x,y)
   }
   draw();
   for(let j=0;j<5;j++){tap('build');draw(1.84)}
   assert.equal(g.page,'victory');assert.equal(g.s.win.districts,5);stats.wins++;
   const state=JSON.stringify(R.save(g.s)),route=K.stops(g.s);
   assert.equal(route.length,5);
   for(const [i,{n,id,person}] of route.entries()){
      assert.equal(n,g.s.history[i][1]);assert.equal(id,g.s.slots[n]);
      assert.equal(person,Sky.dotModel.cast[id].name);
      if(i%2===0)tap('welcome'+i);else assert(G.key(g,String(i+1)));
      draw();assert.equal(g.trip.at,n);assert.equal(A.locate(g.trip),n);
      assert(G.key(g,'Escape'));draw();assert.equal(g.page,'victory');
      assert.equal(JSON.stringify(R.save(g.s)),state);stats.stops++
   }
   assert(!K.visit(g,12));tap('save');assert(G.key(g,'k'));
   tap('letters');assert.equal(g.overlay?.kind,'letters');G.key(g,'Escape');draw();
   assert.equal(g.page,'victory');assert.equal(JSON.stringify(R.save(g.s)),state);
   tap('new');assert.equal(g.page,'confirm');G.key(g,'Escape');draw();
   assert.equal(g.page,'victory');assert.equal(JSON.stringify(R.save(g.s)),state);
   assert(G.key(g,'Enter'));draw(1.13);assert(!g.page&&g.s.win);
   assert.equal(JSON.stringify(R.save(g.s)),state)
}
assert.equal(stats.prints,stats.wins*2);
{
   const s=R.showcase(),{c}=E.init(1920,1080);
   const text=[],line=c.fillText.bind(c);
   c.fillText=(t,...args)=>{text.push(t);line(t,...args)};
   K.poster(c,s,1920,1080);
   assert.equal(K.stops(s).length,5);
   for(const {name} of K.stops(s))assert(text.includes(name),name);
   assert(text.includes('Post-singularity utopia'))
}
// The travel map is paused. Keyboard and delayed ink changes must still
// invalidate the cached HUD, even with reduced motion enabled.
{
   const g=G.make(),{c}=E.init(1024,758);
   let pending=true;
   g.wire.inking=()=>pending;
   const hud=P.presenter({hide(){}},{});
   g.still=true;G.frame(g,1024,758,1);A.enter(g,16);G.key(g,'v');
   assert(!hud(g,c));assert(hud(g,c));G.key(g,'i');
   assert(!hud(g,c));assert(hud(g,c));pending=false;
   assert(!hud(g,c));assert(hud(g,c))
}
console.log('Five-build win, neighbour visits, return paths and print passed.',stats);
