'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,charter:C,rules:R,roam:A,gondola:K,layout:L}=S;
const assert=require('node:assert/strict'),{play,valid}=require('./charter.cjs');
const c=C.fresh(951269),f=C.encodeLine,open=(i,path)=>C.act(c,'line',i,f(path));
assert(C.act(c,'build',18,6));
assert(C.act(c,'scan',19));
assert(C.act(c,'build',19,6));
const base=C.audit(c);
assert(base.jams>0);
for(const path of [[16],[17,17],[16,12],[16,17,12,17],[16,17,18,19,20],[0,1],[0,31],[6,7],[0,17,22],[15,16,17,18,19,14,9]]){
   assert(!open(0,path),'invalid route '+path)
}
const initial=c.cash;
assert(open(0,[16,17,18,19]));
assert.equal(c.cash,initial-6);
assert(!open(0,[]),'one edit per round');
const after=C.audit(c);
assert.equal(after.jams,base.jams-2);
assert.equal(after.riders[0],4);
assert(open(1,[12,17,18]));
assert.equal(C.audit(c).jams,0);
valid(c);
assert(C.act(c,'grant'));assert(open(1,[]));
assert.deepEqual(C.load(C.save(c)),c);
assert(!C.act(c,'line',0,999999999999999));
assert(!C.act(c,'line',0,-12));
assert(!C.act(c,'line',0,31));
for(let seed=1;seed<=130;seed++){
   const z=C.fresh(seed);
   for(let j=0;j<11&&!C.terminal(z);j++){
      let path=[17];
      for(let k=0;k<5;k++){
         const options=R.spots[path.at(-1)].neighbors.filter(n=>z.owner[n]===0&&!path.includes(n));
         if(!options.length)break;
         path.push(options[(seed+j+k)%options.length])
      }
      const code=f(path);
      assert.deepEqual(C.decodeLine(code),path);
      C.act(z,'line',j%2,code);
      C.act(z,'grant')
   }
   valid(z)
}
console.log('Traffic',base.jams,after.jams,'before and after Jade. Game saves verified.');
let visits=0;
const w0=1268,h0=774,cap=process.argv.includes('--render');
for(const [w,h] of [[w0,h0],[412,838],[320,567],[585,613],[630,285],[1000,1000],[819,967]]){
 const output=cap&&(w===w0||w===412),native=output?require('./lights-native.cjs')(w,h,{samples:0}):null;
 const {img,c:ctx}=E.init(w,h);
 try{
 const g=G.make();let t=1;
 const frame=(name,dt=.334)=>{
   G.draw(ctx,g,w,h,t+=dt,name&&output?(g,cam,m)=>{
      ctx.drawImage(native.draw(g.s,cam,t,m),0,0,w,h);native.check()
   }:null);
   if(name&&output)E.png(img,'line-'+w+'-'+name);
   for(const a of g.hits){
      if(['sheet','dismiss','stick'].includes(a.id))continue;
      assert(a.x>=-1&&a.y>=-1&&a.x+a.w<g.l.W+1&&a.y+a.h<g.l.H+1,[a.id,w,h,'outside'].join(' '));
   }
 };
 function click(id){
   frame();const q=g.hits.find(a=>a.id===id&&!a.disabled);assert.ok(q,id+' unavailable at '+w);
   const x=q.x+q.w/2,y=q.y+q.h/2;
   assert.equal(L.find(g,x,y)?.id,id);
   if(g.trip){A.input(g,'down',1,x,y);A.input(g,'up',1,x,y)}
   else{G.down(g,x,y);G.up(g,x,y)}
 }
 frame();click('charter');click('cc.start.0');click('cc.routes');frame('start');
 for(let n of [16,17,22])click('cc.lot.'+n);
 frame('draft');click('cc.undo');click('cc.lot.12');click('cc.commit');frame('opened');
 assert.deepEqual(g.charter.lines[0],[16,17,12]);
 const saved=G.encode(g);
 click('cc.board');assert(g.trip&&g.trip.ride?.line===0);
 frame('ride');click('pauseRide');const stop=g.trip.ride.d;
 frame(null,1);assert.equal(g.trip.ride.d,stop);
 click('pauseRide');assert(!g.trip.ride.paused);
 for(let k=0;k<342;k++){
    G.frame(g,w,h,t+=1/30);
    if(k%12===0){
       const r=g.trip;assert(!S.flight.blocked(g.s,r.x,r.y,r.z,.035));
       visits++
    }
 }
 frame('street');assert(G.key(g,'r'));frame();assert(!g.trip&&g.council.routes);
 assert.deepEqual(G.encode(g),saved);
 click('cc.finish');frame('city');click('cc.routes');click('cc.coral');
 click('cc.lot.17');click('cc.lot.22');click('cc.commit');
 assert.deepEqual(g.charter.lines[1],[17,22]);click('cc.board');frame();
 for(let k=0;k<240;k++)G.frame(g,w,h,t+=1/30);
 assert(G.key(g,'x'));frame();assert(g.trip&&!g.trip.ride&&[17,22].includes(g.trip.at));
 A.leave(g)
 }finally{native?.dispose()}
}
const win=play(13991,0,false).c;
for(const n of [16,17,18,19,22,13,14,23])if(win.owner[n]!==0)C.act(win,'build',n,4);
for(let i=0;i<30;i++){
 const ids=i%2?[16,17,22]:[12,17,18,19];
 if(win.lines[i%2].join('.')===ids.join('.'))C.act(win,'line',i%2,0);
 assert(C.act(win,'line',i%2,f(ids)))
}
const save=C.save(win),loaded=C.load(save);
assert.deepEqual(win.lines,loaded.lines);
save.end.lines[0]=[16,17,16];assert(!C.load(save));
console.log('Checked',visits,'passenger views, live buttons at seven sizes, crossing routes and post-win updates.');
