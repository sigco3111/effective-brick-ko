'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,chronicle:T,charter:C,rules:R}=S;
const assert=require('node:assert/strict'),{play}=require('./charter.cjs');
require('node:os').setPriority(0,require('node:os').constants.priority.PRIORITY_BELOW_NORMAL);
const record=process.argv.includes('--render');
let checks=0,taps=0;
const given=[];
for(let kind=0;kind<3;kind++){const c=play(13991,kind,false).c;assert(C.free(c));given.push(c)}
const lost=C.fresh(8918,true);
for(let j=0;j<16;j++)C.act(lost,'grant');
given.push(lost,C.fresh(),play(13991,0,true).c);
for(let i=0;i<18;i++)given.push(play(i*1737+19,i%3,!!(i%2)).c);
for(const campaign of given){
   const before=C.save(campaign);
   const frames=T.trace(campaign);
   assert.deepEqual(C.save(campaign),before);
   assert.equal(frames[0].lots,0);assert.equal(frames[0].s.slots.filter(s=>s!==-1).length,6);
   const final=frames.at(-1);
   for(const k of ['cash','ideas','trust','goal'])assert.equal(final[k],campaign[k]);
   assert.deepEqual(final.s,C.city(campaign));
   for(const f of frames){assert(f.pop>0&&Number.isSafeInteger(f.pop));checks++}
}
const atlas=[];
async function work(){
 for(const [w,h] of [[1280,772],[390,844],[322,497],[738,551],[830,810],[1920,580],[678,1300]]){
   const render=record&&(w===1280||w===390);
   const {img,c}=E.init(w,h);
   const gpu=render?require('./lights-native.cjs')(w,h):null;
   let g,time=2;
   function draw(id,dt=.186,W=w,H=h){
      time+=dt;
      G.draw(c,g,W,H,time,render&&id?(b,cam,m)=>{c.drawImage(gpu.draw(b.s,cam,time,m),0,0,w,h);gpu.check()}:()=>{});
      if(render&&id)E.png(img,'history-'+w+'-'+id);
      const set=new Set();
      if(!g.council?.watch)return;
      for(const a of g.hits){
         assert(!set.has(a.id),a.id);set.add(a.id);
         assert.ok(a.x>=-.02&&a.y>=-.02&&a.x+a.w<g.l.W+.02&&a.y+a.h<g.l.H+.02,[w,h,a.id,a.x,a.y,a.w,a.h,g.l.W,g.l.H])
      }
   }
   const tap=id=>{
      draw();const e=g.hits.find(h=>h.id===id&&!h.disabled);
      assert(e,[id,w,h,g.page,g.council?.page]);
      const x=e.x+e.w*.5,y=e.y+e.h*.5;
      assert.equal(L.find(g,x,y)?.id,id);
      G.down(g,x,y);G.up(g,x,y);taps++
   };
   try{
      for(let [idx,camp] of given.slice(0,6).entries()){
         g=G.make({charterOn:true,charter:C.save(camp)});
         draw();const old=G.encode(g),s=g.s;
         if(C.terminal(camp))tap('cc.history');
         else {tap('cc.menu');tap('cc.history')}
         const a=g.council.watch;
         assert(a);assert.equal(a.i,a.frames.length-1);
         draw(idx===0?'winner':idx===3?'loss':null);
         assert.deepEqual(G.encode(g),old);
         if(a.i>0){
            tap('cc.watch');assert.equal(a.i,0);
            draw(null,2);assert.equal(a.i,1);
            tap('cc.metric.3');tap('cc.scope');tap('cc.pace');
            draw(null,1.5);draw(idx===0?'moment':null,.68);
            for(let i=0;i<24;i++)draw(null,1);
            assert(!a.play);assert.equal(a.i,a.frames.length-1);
            assert.equal(a.metric,3);assert.deepEqual(G.encode(g),old);
            G.key(g,'ArrowLeft');assert.equal(a.i,a.frames.length-2);
            tap('cc.step.2');draw(null,.55,h,w);draw(null,.55);
            G.key(g,'2');assert.equal(a.metric,1);
            tap('cc.earlier');assert.equal(a.i,1);
            tap('cc.later');assert.equal(a.i,2);
            tap('cc.scope');draw(idx===0?'cost':null,1);
            G.key(g,'End');draw(null)
         }
         if(w===1280&&record&&idx<6)atlas.push([idx,camp,a.frames,a.i]);
         tap('cc.close');assert.equal(g.s,s);assert(!g.council.watch);
         assert.deepEqual(G.encode(g),old);assert.equal(g.council.page,C.terminal(camp)?'result':'menu');
         if(!C.terminal(camp)){
            tap('cc.resume');G.key(g,'i');assert.ok(g.council.watch);
            G.key(g,'Escape');assert(!g.council.watch);
            assert.equal(g.council.page,null)
         }
      }
   }finally{gpu?.dispose();global.gc?.()}
 }
 if(atlas.length){
    const native=require('./lights-native.cjs')(1636,698);
    const capture=(s,v,w,h,t)=>native.draw(s,S.scene.camera(v,w,h),t);
    try{
       for(const [idx,camp,frames,i] of atlas){
          const out=await S.gazette.print(camp,frames,i,capture,4.275);
          assert.equal(out.width,1800);assert.equal(out.height,2250);
          E.png(out,'gazette-'+idx);native.check();global.gc?.()
       }
    }finally{native.dispose()}
 }
 console.log(checks,'historical cities verified,',taps,'input checks, seven viewport pairs, portrait and landscaped live resizes, no save changes,',atlas.length,'newspaper editions.')
}
work().catch(e=>{console.error(e);process.exitCode=1});
