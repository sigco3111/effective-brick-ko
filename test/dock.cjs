'use strict';
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {Sky:S}=E,{game:G,postbag:B,letters:T,layout:L}=S;
const screens=[[320,480],[320,565],[390,844],[430,932],[412,735],[844,390],[568,320],[1024,768],[768,1024],[820,800],[1280,720],[1920,1080],[1440,900],[2440,1080],[1171,1022],[2560,880],[1024,320],[320,760]];
let journeys=0,boards=0;
function letters(pier){
  const p=B.load();
  if(pier<0)return p;
  const order=Array.from({length:12},(_,i)=>(i+pier*2)%12);
  p.order=order;
  for(const k of p.order)p.marks[k]={at:23,city:0,prev:-1,film:1};
  assert(B.give(p,pier?0:3,pier));
  return p
}
const issues=[];
function check(w,h,pier=-1){
   const {c,img}=E.init(w,h);
   const g=G.make({letters:letters(pier)});G.frame(g,w,h,.462);
   if(pier>=0){G.perform(g,'build');for(let i=0;i<90;i++)G.frame(g,w,h,g.now+1/30)}
   const before=G.encode(g);
   function draw(){
      G.draw(c,g,w,h,g.now+.37);
      for(const f of g.hits.filter(q=>['depart','pierGuest'].includes(q.id))){
          assert.equal(L.find(g,f.x+f.w/2,f.y+f.h/2)?.id,f.id);
          if(f.x<0||f.y<0||f.x+f.w>g.l.W+.1||f.y+f.h>g.l.H+.1)issues.push([w,h,f.id,'edge',f.x+f.w-g.l.W,f.y+f.h-g.l.H]);
          for(const a of g.hits)if(a!==f){
             const dw=Math.min(f.x+f.w,a.x+a.w)-Math.max(f.x,a.x),dh=Math.min(f.y+f.h,a.y+a.h)-Math.max(f.y,a.y);
             if(dw>.01&&dh>.01)issues.push([w,h,f.id,a.id,dw,dh])
          }
      }
      boards++;
   }
   function tap(id){
      const b=g.hits.find(a=>a.id===id);
      if(!b){issues.push([w,h,'no '+id]);return false}
      const x=b.x+b.w/2,y=b.y+b.h/2;
      G.down(g,x,y);G.up(g,x,y);journeys++;
      return true
   }
   G.page(g,'menu');draw();
   if(tap('depart')){
      assert.equal(g.trip?.ride?.guest,12);assert.equal(g.trip.lastTrain,true);
      assert(G.key(g,'r'));assert.equal(g.page,'menu');assert.equal(g.trip,null);
      assert.deepEqual(G.encode(g).run,before.run);
      assert.deepEqual(G.encode(g).letters,before.letters)
   }
   draw();
   if(pier>=0&&tap('pierGuest')){
      assert.equal(T.near(g),pier);
      assert(G.key(g,'1'));assert.equal(g.overlay?.kind,'musicbox');
      assert(G.key(g,'Escape'));assert(G.key(g,'r'));
      assert.equal(g.page,'menu');assert.deepEqual(G.encode(g).letters,before.letters);
   }
   if(pier<0)assert(!G.key(g,'p'));
   G.frame(g,w,h,g.now+.2);assert(G.key(g,'x'));assert.equal(g.trip.ride.guest,12);
   assert(G.key(g,'y'));assert.equal(g.page,'menu');
   G.frame(g,w,h,g.now+.2);if(pier>=0){assert(G.key(g,'p'));assert.equal(T.near(g),pier);assert(G.key(g,'r'))}
   G.key(g,'n');draw();assert(!g.hits.some(q=>['depart','pierGuest'].includes(q.id)));
   assert(!G.key(g,'x'));assert(!G.key(g,'p'));
   assert.deepEqual(G.encode(g).run,before.run);
   global.gc?.()
}
for(const [j,[w,h]] of screens.entries()){
    check(w,h);check(w,h,j%6)
}
if(issues.length)console.error(issues.slice(0,22));
assert.equal(issues.length,0);
console.log('Dock arrivals.',boards,'boards,',journeys,'returns, six residents,',screens.length,'sizes, refreshed plans and parcels unchanged.');
