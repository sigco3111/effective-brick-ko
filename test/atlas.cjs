'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,charter:C,roam:A,atlas:T,layout:L}=S;
const assert=require('node:assert/strict'),{play}=require('./charter.cjs');
const option=process.argv.includes('--render');
let plans=0,fog=0,current=0,taps=0,forecasts=0;
const samples=[];
const journey=play(13991,1,false).c;
for(let j=0;j<22;j++){
   const src=j===0?journey:play(13991+871*j,j%3,j%4===3).c,save=C.save(src);
   const script=save.history.slice(0,j===0?save.history.length:Math.floor(save.history.length*(j%14)/14));
   const c=C.load({...save,history:script});assert(c);
   if(C.terminal(c))continue;
   const a=C.audit(c),raw=JSON.stringify(c),city=T.evaluate(c,a,0,false);
   for(let n=0;n<30;n++){
      const q=city[n];
      assert.equal(!!q,C.district(c,n));if(!q)continue;
      assert(q.v.every(Number.isSafeInteger));current++
   }
   const sum=(id,key)=>city.reduce((v,q,i)=>v+(q?q.v[id]-a.local[i][key]:0),0);
   assert.equal(sum(0,'cash'),a.workers.cash);
   assert.equal(sum(1,'grid'),a.workers.grid);
   assert.equal(sum(2,'trust')+Math.floor(a.workers.filled/3),a.workers.trust);
   assert.equal(sum(3,'ideas'),a.workers.ideas);
   for(let id=0;id<10;id++){
      const results=T.evaluate(c,a,id,true);
      for(let n=0;n<30;n++){
         const v=results[n];
         const site=S.rules.spots[n];
         if(!c.seen[n]){assert(!v);fog++}
         if(!v)continue;
         assert(c.seen[n]&&site.core<0&&(C.free(c)||C.elig(c,n)));
         assert.equal(v.msg,C.check(c,'build',n,id));
         assert.equal(v.price,C.price(c,n,id));
         const test=C.load(C.save(c));
         test.slots[n]=id;test.owner[n]=0;test.retro[n]=false;test.facility[n]=0;
         const expected=C.audit(test);
         for(let j=0;j<5;j++){
            const k=T.measures[j][0];
            assert.equal(v.v[j],expected[k]-a[k]);forecasts++
         }
         plans++
      }
   }
   assert.equal(JSON.stringify(c),raw);
   samples.push(c)
}
const inspect=samples.find(c=>!C.free(c)&&C.audit(c).lots>=4&&c.event<0);
assert(inspect);
for(const [w,h] of [[1280,720],[390,844],[320,496],[666,382],[590,714],[917,897],[2105,507],[1024,1470]]){
   const {img,c}=E.init(w,h);let t=1;
   const g=G.make({charterOn:true,charter:C.save(inspect)});
   const native=option&&[1280,390].includes(w)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   const draw=id=>{
      G.draw(c,g,w,h,t+=.42,id&&native?(g,cam,m)=>{c.drawImage(native.draw(g.s,cam,t,m),0,0,w,h);native.check()}:()=>{});
      if(id&&native)E.png(img,'atlas-'+w+'-'+id);
      if(g.council.page!=='atlas')return;
      const ids=new Set();
      for(const v of g.hits){
          assert(!ids.has(v.id),'duplicate '+v.id);ids.add(v.id);
          assert(v.x>=-.06&&v.y>=-.06&&v.x+v.w<=g.l.W+.06&&v.y+v.h<=g.l.H+.06,[v.id,w,h,v.x,v.y]);
          assert.equal(L.find(g,v.x+v.w/2,v.y+v.h/2)?.id,v.id,'covered '+v.id)
      }
      assert(ids.size>=45);
      const toggles=g.hits.filter(q=>typeof q.pressed==='boolean');
      for(const alias of g.hits.filter(q=>q.aliasOf))assert(toggles.some(q=>q.id===alias.aliasOf&&q.label===alias.label));
      assert.equal(g.hits.filter(q=>!q.aliasOf&&q.label.endsWith(' layer')).length,5);
      for(const id of ['mode','lot','meter'])assert.equal(toggles.filter(q=>q.pressed&&q.id.startsWith('cc.at.'+id+'.')).length,1);
      assert(S.chamber.describe(g).startsWith('City atlas.'))
   };
   const tap=id=>{
      draw();const b=g.hits.find(v=>v.id===id&&!v.disabled);
      assert(b,[w,h,id,g.council.page,g.hits.map(v=>v.id)]);
      const x=b.x+b.w*.5,y=b.y+b.h*.5;
      G.down(g,x,y);G.up(g,x,y);taps++
   };
   try{
      draw();const before=G.encode(g);assert(G.key(g,'a'));draw('compare');
      for(let k=0;k<5;k++){
         tap('cc.at.meter.'+k);assert.equal(g.council.atlas.k,k);tap('cc.at.detail.'+k);
         tap('cc.at.card.1');tap('cc.at.card.0')
      }
      const hidden=g.charter.seen.findIndex(x=>!x);
      if(hidden>=0){tap('cc.at.lot.'+hidden);draw('hidden');assert(!g.council.atlas.data[hidden])}
      tap('cc.at.mode.0');draw('local');tap('cc.at.rank');draw();
      assert(G.key(g,'Escape'));assert.deepEqual(G.encode(g),before);
      tap('cc.menu');tap('cc.atlas');tap('cc.at.mode.1');tap('cc.at.close');tap('cc.resume');
      G.key(g,'p');tap('cc.atlas');draw();assert(!g.council.atlas.test);G.key(g,'Escape');tap('cc.resume');
      G.key(g,'b');draw('cards');tap('cc.compare');draw();G.key(g,'e');G.key(g,'2');draw('power');
      const u=g.council,x=u.atlas;
      assert.equal(x.k,1);assert.equal(x.id,(u.plan+1)%10);
      if(x.order.length)tap('cc.at.rank');
      tap('cc.at.select');draw('review');assert.equal(u.n,x.n);assert.equal(u.plan,x.id);
      assert.deepEqual(G.encode(g).charter,before.charter);
      g.charter=journey;S.chamber.resync(g);assert(G.key(g,'a'));draw('all');
      assert.equal(g.council.atlas.order.length,26);
      G.key(g,'t');G.key(g,'1');draw('income');assert(G.key(g,'a'));assert(!u.atlas)
   }finally{native?.dispose();global.gc?.()}
}
console.log({plans,forecasts,current,fog,taps})
